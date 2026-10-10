/* Neon Thread — post-process layer (bloom). 2026-08-29 그래픽 파일럿 / 2026-08-30 3차(관문 깜빡임 수정).
   게임 로직은 이 파일을 «모른다». 게임은 세계를 2D 캔버스(scene)에 그리고,
   이 레이어가 그 비트맵을 WebGL 텍스처로 받아 1/4·1/8 해상도 블러 2겹을 가산해
   화면용 WebGL 캔버스에 뿌린다. HUD·플래시·비네트는 원래 #game 캔버스(투명)에
   블룸 «뒤에» 그린다 — 글자는 번지지 않는다.
   WebGL 이 없거나 컨텍스트를 잃으면 init() 이 false 를 돌려주고 게임은 예전
   경로(단일 캔버스, shadowBlur 폴백)로 그린다. 폴백 결정은 «불가역»(3차).

   3차 수정 요지(실기기 「장애물이 깜빡거려」):
   1. bright-pass 가 «4×4 블록 평균 뒤»에 문턱을 걸어, 관문 테두리(2.5px×sdpr 1.5 = 3.75텍셀)가 블록 경계에 걸리는
      위상에 따라 블록 휘도가 .57↔.86 을 오가며 k 가 0↔1 로 튀었다 → 관문이 스크롤할 때마다 테두리 블룸이 켜졌다 꺼졌다.
      이제 텍셀 16개를 «각각» soft-knee 문턱에 통과시킨 뒤 평균한다 — 블룸 에너지가 «덮는 면적에 비례»해 위상과 무관.
   2. 프래그먼트 정밀도 highp(지원 시). iOS(Apple GPU) 는 mediump=fp16 이라 1/1400 텍셀 좌표가 양자화돼 얇은 선 샘플이
      위치마다 흔들렸다. 전해상도 샘플 좌표는 varying 대신 gl_FragCoord(항상 highp) 로 만들고 scene 텍스처는 NEAREST(1:1 정확 복사).
   3. 동적 품질: 전환 후 최소 체류 8초, 회복은 15초 조용해야, 세션당 승격 ≤2회, 가중치 400ms 크로스페이드(즉시 점프 없음),
      scene DPR 은 «런 중 절대 안 바뀐다»(런 시작 시 결정, 다음 런부터 적용). 최후 보험(완전 off)도 400ms 페이드 뒤 1회. */
(function(){
"use strict";
var PREC="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
var VS="attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
/* bright pass + 4x downsample: 출력 텍셀 하나 = 원본 4×4 블록. 텍셀마다 soft-knee 문턱 → 평균.
   원본은 위가 0행(캔버스 업로드), FBO 는 아래가 0행이라 y 를 여기서 한 번 뒤집는다(UNPACK_FLIP_Y 안 씀).
   블록이 가장자리를 넘치면 CLAMP_TO_EDGE 가 가장자리 텍셀을 되풀이한다(무시 가능). */
var FS_BRIGHT=PREC+"uniform sampler2D s;uniform vec2 res;uniform float thr;uniform float knee;"+
"vec3 br(vec2 t){vec3 c=texture2D(s,t).rgb;float l=dot(c,vec3(.2126,.7152,.0722));float k=clamp((l-thr)/knee,0.,1.);k=k*k*(3.-2.*k);return c*k;}"+
"void main(){vec2 b=floor(gl_FragCoord.xy)*4.;float y0=res.y-b.y-4.;vec3 a=vec3(0.);"+
"for(int j=0;j<4;j++){for(int i=0;i<4;i++){a+=br((vec2(b.x+float(i),y0+float(j))+.5)/res);}}gl_FragColor=vec4(a*.0625,1.);}";
/* 2x2 bilinear downsample (1/4 -> 1/8) */
var FS_DOWN=PREC+"varying vec2 v;uniform sampler2D s;uniform vec2 px;"+
"void main(){vec3 c=(texture2D(s,v+px*vec2(-.5,-.5)).rgb+texture2D(s,v+px*vec2(.5,-.5)).rgb+texture2D(s,v+px*vec2(-.5,.5)).rgb+texture2D(s,v+px*vec2(.5,.5)).rgb)*.25;gl_FragColor=vec4(c,1.);}";
/* separable gaussian, 5 linear taps (= 9 texel) */
var FS_BLUR=PREC+"varying vec2 v;uniform sampler2D s;uniform vec2 d;"+
"void main(){vec3 c=texture2D(s,v).rgb*.2270270270;"+
"c+=(texture2D(s,v+d*1.3846153846).rgb+texture2D(s,v-d*1.3846153846).rgb)*.3162162162;"+
"c+=(texture2D(s,v+d*3.2307692308).rgb+texture2D(s,v-d*3.2307692308).rgb)*.0702702703;gl_FragColor=vec4(c,1.);}";
/* 합성: scene 은 gl_FragCoord 로 1:1 정확 샘플(NEAREST), 블러 2겹은 가중 k1/k2 로 가산 */
var FS_COMP=PREC+"uniform sampler2D s;uniform sampler2D b1;uniform sampler2D b2;uniform vec2 res;uniform float k1;uniform float k2;"+
"void main(){vec2 u=gl_FragCoord.xy/res;vec3 c=texture2D(s,vec2(u.x,1.-u.y)).rgb+texture2D(b1,u).rgb*k1+texture2D(b2,u).rgb*k2;gl_FragColor=vec4(min(c,1.),1.);}";

var P={supported:false,on:false,auto:true,autoOff:false,threshold:.60,knee:.22,tight:.62,wide:.45,
  scene:null,sctx:null,glc:null,gl:null,W:0,H:0,lost:false,frames:0,uploadMode:"",
  /* 2차(2026-08-30) 동적 품질. q: 0 양호 / 1 주의 / 2 위험. sdpr = 이번 프레임 scene 캔버스 DPR.
     scene 은 «화면 DPR 이 아니라 픽셀 예산»으로 크기를 정한다(폰 q0: 1.5 / q1: 1.25 / q2: 1.0).
     3차: sdpr 은 런(lock) 중 고정 — 단계가 바뀌어도 다음 런부터. k1/k2 = 지금 프레임의 «실효» 블룸 가중(크로스페이드 중간값 포함). */
  adaptive:true,q:0,sdpr:1,sdpr0:2,qlog:[],qChanges:0,k1:.62,k2:.45,lockKey:"",sdprLocked:0,fading:false};
var prog={},fbo={},quad=null,sceneTex=null,gl=null;
var FADE_MS=400;

function compile(type,src){
  var sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){throw new Error("shader: "+gl.getShaderInfoLog(sh))}
  return sh;
}
function link(fs){
  var p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,VS));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));
  gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){throw new Error("link: "+gl.getProgramInfoLog(p))}
  var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(var i=0;i<n;i++){var inf=gl.getActiveUniform(p,i);u[inf.name]=gl.getUniformLocation(p,inf.name)}
  return{p:p,u:u};
}
function makeTex(w,h,nearest){
  var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  var f=nearest?gl.NEAREST:gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  return t;
}
function makeFbo(w,h){
  var t=makeTex(w,h,false),f=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  var ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!ok)throw new Error("fbo incomplete");
  return{f:f,t:t,w:w,h:h};
}
function delFbo(o){if(!o)return;gl.deleteFramebuffer(o.f);gl.deleteTexture(o.t)}
function alloc(W,H){
  var w1=Math.max(1,Math.ceil(W/4)),h1=Math.max(1,Math.ceil(H/4)),w2=Math.max(1,Math.ceil(W/8)),h2=Math.max(1,Math.ceil(H/8));
  delFbo(fbo.a1);delFbo(fbo.b1);delFbo(fbo.a2);delFbo(fbo.b2);
  fbo.a1=makeFbo(w1,h1);fbo.b1=makeFbo(w1,h1);fbo.a2=makeFbo(w2,h2);fbo.b2=makeFbo(w2,h2);
  if(sceneTex)gl.deleteTexture(sceneTex);
  sceneTex=makeTex(0,0,true);
  P.uploadMode="";
  P.W=W;P.H=H;
}
function pass(pr,target,bind){
  gl.useProgram(pr.p);
  gl.bindFramebuffer(gl.FRAMEBUFFER,target?target.f:null);
  gl.viewport(0,0,target?target.w:P.W,target?target.h:P.H);
  bind(pr.u);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
function tex(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
function setup(){
  prog.bright=link(FS_BRIGHT);prog.down=link(FS_DOWN);prog.blur=link(FS_BLUR);prog.comp=link(FS_COMP);
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
}
/* 폴백은 한 번 결정·불가역: 컨텍스트를 잃으면 이 세션은 끝까지 shadowBlur 경로. 복구 이벤트는 무시한다(프레임 단위 왕복 금지). */
function drop(why){
  P.lost=true;P.on=false;
  if(P.glc)P.glc.style.visibility="hidden";
  if(P.qlog.length<64)P.qlog.push([P.frames,4,why]);
  try{console.info("[neon-post] bloom dropped for this session ("+why+")")}catch(_){}
}

P.init=function(gameCanvas){
  try{
    if(typeof window==="undefined"||!window.WebGLRenderingContext)return false;
    if(/[?&]bloom=off\b/.test(location.search))return false;
    var glc=document.createElement("canvas");
    glc.id="neonGL";glc.setAttribute("aria-hidden","true");
    glc.style.cssText="position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    var attrs={alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:"high-performance",failIfMajorPerformanceCaveat:false};
    gl=glc.getContext("webgl",attrs)||glc.getContext("experimental-webgl",attrs);
    if(!gl)return false;
    P.gl=gl;P.glc=glc;
    setup();
    P.scene=document.createElement("canvas");
    P.sctx=P.scene.getContext("2d",{alpha:false});
    if(!P.sctx)return false;
    gameCanvas.parentNode.insertBefore(glc,gameCanvas);
    glc.addEventListener("webglcontextlost",function(e){e.preventDefault();drop("context lost")},false);
    P.supported=true;P.on=true;
    return true;
  }catch(e){try{console.warn("[neon-post] disabled:",e&&e.message)}catch(_){}P.supported=false;P.on=false;return false}
};
/* 프레임 시작: 세계를 그릴 2D 컨텍스트를 돌려준다(블룸 켜짐) 또는 null(꺼짐 → 게임이 #game 에 직접).
   lock=true(플레이 중) 이면 같은 뷰포트인 한 sdpr 을 고정한다 — 캔버스 재할당(프레임 홀·깜빡임)은 런 밖에서만. */
var Q_DPR=[0,1.25,1.0];
P.begin=function(w,h,dpr,lock){
  if(!P.supported||!P.on||P.lost)return null;
  var cap0=(w*h*Math.min(dpr,2)*Math.min(dpr,2)>1000000)?1.5:2;
  P.sdpr0=cap0;
  var key=w+"x"+h+"@"+dpr,sd;
  if(lock&&P.lockKey===key&&P.sdprLocked)sd=P.sdprLocked;
  else sd=Math.min(dpr,P.q?Q_DPR[P.q]:cap0);
  if(lock){if(!P.lockKey){qw=0;qbad=0;warm=2}P.lockKey=key;P.sdprLocked=sd}else{P.lockKey="";P.sdprLocked=0}
  P.sdpr=sd;dpr=sd;
  var W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
  if(P.scene.width!==W||P.scene.height!==H){P.scene.width=W;P.scene.height=H}
  if(P.glc.width!==W||P.glc.height!==H){P.glc.width=W;P.glc.height=H}
  if(P.W!==W||P.H!==H)alloc(W,H);
  P.sctx.setTransform(dpr,0,0,dpr,0,0);
  return P.sctx;
};
/* 단계별 목표 가중 (q0: 타이트+와이드 / q1: 타이트만, 빛의 양 보존 / q2: 와이드만) */
function tierK(q){return q===0?[P.tight,P.wide]:q===1?[P.tight+P.wide*.35,0]:[0,P.tight*.7+P.wide]}
var kFrom=[.62,.45],kTo=[.62,.45],fadeT0=0,offPending=false;
function retarget(k){kFrom=[P.k1,P.k2];kTo=k;fadeT0=nowMs();P.fading=true}
function nowMs(){return(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now()}
function stepFade(){
  if(!P.fading)return;
  var a=(nowMs()-fadeT0)/FADE_MS;if(a>=1){a=1;P.fading=false}
  a=a*a*(3-2*a);
  P.k1=kFrom[0]+(kTo[0]-kFrom[0])*a;P.k2=kFrom[1]+(kTo[1]-kFrom[1])*a;
  if(!P.fading&&offPending){offPending=false;P.autoOff=true;P.setEnabled(false)}
}
/* 프레임 끝: 업로드 → bright(텍셀별 문턱)+1/4 → (k1>0) 1/4 블러 → (k2>0) 1/8 다운+블러 → 합성. */
P.end=function(){
  if(!P.supported||!P.on||P.lost)return;
  stepFade();
  var W=P.W,H=P.H,k1=P.k1,k2=P.k2;
  tex(0,sceneTex);
  if(P.uploadMode!=="sub"){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,P.scene);P.uploadMode="sub"}
  else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,P.scene);
  var a1=fbo.a1,b1=fbo.b1,a2=fbo.a2,b2=fbo.b2;
  pass(prog.bright,a1,function(u){tex(0,sceneTex);gl.uniform1i(u.s,0);gl.uniform2f(u.res,W,H);gl.uniform1f(u.thr,P.threshold);gl.uniform1f(u.knee,P.knee)});
  if(k1>0){
    pass(prog.blur,b1,function(u){tex(0,a1.t);gl.uniform1i(u.s,0);gl.uniform2f(u.d,1/a1.w,0)});
    pass(prog.blur,a1,function(u){tex(0,b1.t);gl.uniform1i(u.s,0);gl.uniform2f(u.d,0,1/a1.h)});
  }
  if(k2>0){
    pass(prog.down,a2,function(u){tex(0,a1.t);gl.uniform1i(u.s,0);gl.uniform2f(u.px,1/a1.w,1/a1.h)});
    pass(prog.blur,b2,function(u){tex(0,a2.t);gl.uniform1i(u.s,0);gl.uniform2f(u.d,1/a2.w,0)});
    pass(prog.blur,a2,function(u){tex(0,b2.t);gl.uniform1i(u.s,0);gl.uniform2f(u.d,0,1/a2.h)});
  }
  pass(prog.comp,null,function(u){tex(0,sceneTex);tex(1,a1.t);tex(2,a2.t);gl.uniform1i(u.s,0);gl.uniform1i(u.b1,1);gl.uniform1i(u.b2,2);gl.uniform2f(u.res,W,H);gl.uniform1f(u.k1,k1);gl.uniform1f(u.k2,k2)});
  P.frames++;
};
P.setEnabled=function(v){if(!P.supported)return;P.on=!!v&&!P.lost&&!P.autoOff;
  if(P.glc)P.glc.style.visibility=P.on?"visible":"hidden"};
/* 60fps 감시 (3차: 히스테리시스 강화).
   게임이 플레이 중 프레임 간격(ms)을 매 프레임 넣어준다. 30프레임(0.5s) 창마다 19ms 초과 비율을 본다:
     ≥ 5/30(17%) → 한 단계 강등(q+1, 최대 2). 단, 직전 전환 뒤 «최소 체류 16창(8s)» 를 채워야(세션 첫 전환은 즉시).
     런 시작 직후 2창(1s)은 버린다(코스 생성·JIT 스파이크).
     0/30 이 30창 연속(15s) → 한 단계 회복(q-1) — 체류 8s 충족 + 세션당 승격 ≤2회.
     전환은 즉시 점프가 아니라 k1/k2 400ms 크로스페이드, scene DPR 은 다음 런부터.
   최후 보험: q=2 에서도 22ms 초과가 90프레임 중 25% 를 넘으면(체류 8s 뒤) 400ms 페이드 뒤 블룸 완전 off(세션 내 1회, 불가역).
   판정은 렌더에만 영향 — 게임 로직·판정과 무관. */
var win=new Float32Array(90),wi=0,wn=0;
var qw=0,qbad=0,qgood=0,dwell=999,promos=0,warm=0; /* warm: 런 시작 직후 버리는 창 수(코스 생성·JIT 스파이크로 강등되지 않게) */
var DWELL_MIN=16,GOOD_MIN=30,PROMO_MAX=2;
function setQ(nq,why){
  nq=nq<0?0:nq>2?2:nq;if(nq===P.q)return;
  P.q=nq;P.qChanges++;qgood=0;dwell=0;
  retarget(tierK(nq));
  if(P.qlog.length<64)P.qlog.push([P.frames,nq,why]);
  try{if(window.__neonTrack&&P.qChanges<=10)window.__neonTrack("gfx_tier",{q:nq,why:why,sdpr:P.sdpr})}catch(_){}
  try{console.info("[neon-post] quality -> q"+nq+" ("+why+")")}catch(_){}
}
P.setQ=function(q){P.lockKey="";P.sdprLocked=0;setQ(q,"manual")};
P.setAdaptive=function(v){P.adaptive=!!v};
P.sample=function(ms){
  if(!P.on||offPending)return;
  if(P.adaptive){
    qw++;if(ms>19)qbad++;
    if(qw>=30){
      dwell++;
      if(warm>0){warm--;qw=0;qbad=0;return}
      if(qbad>=5){if(P.q<2&&dwell>=DWELL_MIN)setQ(P.q+1,"bad "+qbad+"/30");qgood=0}
      else if(qbad===0){if(++qgood>=GOOD_MIN&&P.q>0&&dwell>=DWELL_MIN&&promos<PROMO_MAX){promos++;setQ(P.q-1,"good "+GOOD_MIN+"x30 #"+promos)}}
      else qgood=0;
      qw=0;qbad=0;
    }
  }
  if(!P.auto||(P.adaptive&&P.q<2))return;
  win[wi]=ms;wi=(wi+1)%90;if(wn<90)wn++;
  if(wn<90)return;
  var bad=0;for(var i=0;i<90;i++)if(win[i]>22)bad++;
  if(bad>22&&dwell>=DWELL_MIN){offPending=true;retarget([0,0]);wn=0;dwell=0;if(P.qlog.length<64)P.qlog.push([P.frames,3,"off "+bad+"/90"]);try{console.info("[neon-post] bloom auto-off ("+bad+"/90 frames > 22ms)")}catch(_){}}
};
P.resetWindow=function(){wn=0;wi=0;qw=0;qbad=0;qgood=0};
window.NeonPost=P;
})();
