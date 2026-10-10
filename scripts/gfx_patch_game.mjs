#!/usr/bin/env node
/**
 * 그래픽 파일럿(2026-08-29) — 게임 본체 «렌더링만» 바꾸는 패치를 정본 사본에 재현 가능하게 적용한다.
 *   node scripts/gfx_patch_game.mjs
 * 입력: scripts/_pristine_game_20260829-19.js (라이브 -19 의 public/game/neon-thread-game.js 그대로)
 * 출력: public/game/neon-thread-game.js
 * 규율: 앵커는 «정확히 1회» 존재해야 한다(아니면 throw). 조작·코스·점수·저장·프로모션 함수는
 *       한 글자도 건드리지 않는다 — 증명은 scripts/check_logic_bytes.mjs 가 한다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SRC = resolve(ROOT, 'scripts/_pristine_game_20260829-19.js');
const OUT = resolve(ROOT, 'public/game/neon-thread-game.js');
let js = readFileSync(SRC, 'utf8');
const crlf = js.includes('\r\n');
js = js.replace(/\r\n/g, '\n');
const log = [];
function count(s, sub) { return s.split(sub).length - 1; }
function patch(name, oldS, newS) {
  const n = count(js, oldS);
  if (n !== 1) throw new Error(`patch «${name}» anchor found ${n} times (need 1)`);
  js = js.replace(oldS, () => newS);
  log.push(name);
}
/* [start, end) 구간을 통째로 교체. end 는 start 이후 첫 등장. */
function replaceBlock(name, startAnchor, endAnchor, newText) {
  const i = js.indexOf(startAnchor);
  if (i < 0 || js.indexOf(startAnchor, i + 1) >= 0) throw new Error(`block «${name}» start anchor not unique`);
  const j = js.indexOf(endAnchor, i + startAnchor.length);
  if (j < 0) throw new Error(`block «${name}» end anchor missing`);
  js = js.slice(0, i) + newText + js.slice(j);
  log.push(name);
}
/* 구간 안에서만 문자열 치환(횟수 보고). */
function replaceIn(name, startAnchor, endAnchor, pairs) {
  const i = js.indexOf(startAnchor);
  if (i < 0 || js.indexOf(startAnchor, i + 1) >= 0) throw new Error(`range «${name}» start anchor not unique`);
  const j = js.indexOf(endAnchor, i + startAnchor.length);
  if (j < 0) throw new Error(`range «${name}» end anchor missing`);
  let seg = js.slice(i, j);
  const rep = [];
  for (const [a, b, min] of pairs) {
    const n = a instanceof RegExp ? (seg.match(a) || []).length : count(seg, a);
    if (n < (min ?? 1)) throw new Error(`range «${name}»: «${a}» found ${n} (< ${min ?? 1})`);
    seg = a instanceof RegExp ? seg.replace(a, b) : seg.split(a).join(b);
    rep.push(`${String(a).slice(0, 40)}×${n}`);
  }
  js = js.slice(0, i) + seg + js.slice(j);
  log.push(`${name}: ${rep.join(', ')}`);
}

/* ───────────────────────── E1. 캔버스/컨텍스트 — 블룸 레이어 배선 ───────────────────────── */
patch('E1 ctx',
`const canvas=$("game"),ctx=canvas.getContext("2d",{alpha:false});`,
`const canvas=$("game");
/* 그래픽 파일럿(2026-08-29): 블룸 후처리 레이어(public/game/neon-post.js). 있으면 세계는
   POST 의 오프스크린 scene 캔버스에 그리고 #game 은 HUD 전용 «투명» 캔버스가 된다(글자는
   안 번진다). 없으면(WebGL 불가·?bloom=off) 예전처럼 #game 하나에 그린다. ctx 는 draw() 가
   프레임마다 두 컨텍스트 사이를 오가므로 let 이다 — 다른 코드는 그대로 ctx 만 쓴다. */
const POST=(typeof window!=="undefined"&&window.NeonPost&&window.NeonPost.init(canvas))?window.NeonPost:null;
const ctxMain=canvas.getContext("2d",{alpha:!!POST});
let ctx=ctxMain;
const HUD_FONT='"Chakra Petch",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif';
/* 시각 전용 난수 — 코스 생성이 쓰는 시드 난수(rnd) 와 «분리». 이펙트가 시드 스트림을 먹지 않는다. */
let vs=0x9e3779b9;function vr(){vs^=vs<<13;vs>>>=0;vs^=vs>>>17;vs^=vs<<5;vs>>>=0;return vs/4294967296}`);

/* ───────────────────────── E13. SFX → ZzFX(코드 합성, MIT) ───────────────────────── */
replaceBlock('E13 SFX', 'const SFX={', '/* ============================ BGM (synthesised, no files)',
`/* ZzFX — Zuper Zmall Zound Zynth (Micro Edition). MIT License, Copyright 2019 Frank Force
   https://github.com/KilledByAPixel/ZzFX — 파라미터 배열 하나로 효과음을 «생성»한다(음원 파일 0).
   원본 zzfx() 는 자체 AudioContext 를 만들지만 여기서는 게임의 ac()(save.sound 존중·suspend 연동)로
   재생하고, 생성 샘플은 키별로 캐시해 재생 시 할당 0. */
const ZZR=44100;
function zzfxG(volume,randomness,frequency,attack,sustain,release,shape,shapeCurve,slide,deltaSlide,pitchJump,pitchJumpTime,repeatTime,noise,modulation,bitCrush,delay,sustainVolume,decay,tremolo){
  volume=volume===undefined?1:volume;randomness=randomness||0;frequency=frequency===undefined?220:frequency;attack=attack||0;sustain=sustain||0;release=release===undefined?.1:release;
  shape=shape||0;shapeCurve=shapeCurve===undefined?1:shapeCurve;slide=slide||0;deltaSlide=deltaSlide||0;pitchJump=pitchJump||0;pitchJumpTime=pitchJumpTime||0;repeatTime=repeatTime||0;
  noise=noise||0;modulation=modulation||0;bitCrush=bitCrush||0;delay=delay||0;sustainVolume=sustainVolume===undefined?1:sustainVolume;decay=decay||0;tremolo=tremolo||0;
  const PI2=Math.PI*2,sign=v=>v>0?1:-1;
  let startSlide=slide*=500*PI2/ZZR/ZZR,startFrequency=frequency*=(1+randomness*2*Math.random()-randomness)*PI2/ZZR;
  let t=0,tm=0,i=0,j=1,r=0,c=0,s=0,f,length;
  attack=attack*ZZR+9;decay*=ZZR;sustain*=ZZR;release*=ZZR;delay*=ZZR;
  deltaSlide*=500*PI2/(ZZR*ZZR*ZZR);modulation*=PI2/ZZR;pitchJump*=PI2/ZZR;pitchJumpTime*=ZZR;repeatTime=repeatTime*ZZR|0;
  length=attack+decay+sustain+release+delay|0;
  const b=new Float32Array(length);
  for(;i<length;b[i++]=s){
    if(!(++c%(bitCrush*100|0))){
      s=shape?shape>1?shape>2?shape>3?Math.sin((t%PI2)*(t%PI2)*(t%PI2)):Math.max(Math.min(Math.tan(t),1),-1):1-(2*t/PI2%2+2)%2:1-4*Math.abs(Math.round(t/PI2)-t/PI2):Math.sin(t);
      s=(repeatTime?1-tremolo+tremolo*Math.sin(PI2*i/repeatTime):1)*sign(s)*Math.pow(Math.abs(s),shapeCurve)*volume*(
        i<attack?i/attack:i<attack+decay?1-((i-attack)/decay)*(1-sustainVolume):i<attack+decay+sustain?sustainVolume:i<length-delay?(length-i-delay)/release*sustainVolume:0);
      s=delay?s/2+(delay>i?0:(i<length-delay?1:(length-i)/delay)*b[i-delay|0]/2):s;
    }
    f=(frequency+=slide+=deltaSlide)*Math.cos(modulation*tm++);
    t+=f-f*noise*(1-(Math.sin(i)+1)*1e9%2);
    if(j&&++j>pitchJumpTime){frequency+=pitchJump;startFrequency+=pitchJump;j=0}
    if(repeatTime&&!(++r%repeatTime)){frequency=startFrequency;slide=startSlide;j=j||1}
  }
  return b;
}
const ZZ_MASTER=.22,_zzCache={};
/* 사운드 사전. [volume,randomness,freq,attack,sustain,release,shape,curve,slide,dSlide,pJump,pJumpT,repeat,noise,mod,crush,delay,susVol,decay,tremolo] */
const ZZ={
  ui:    [.55,0,620,.004,.02,.06,0,1.6,0,0,0,0,0,0,0,0,0,1,0,0],
  back:  [.45,0,380,.004,.02,.07,0,1.6,-30,0,0,0,0,0,0,0,0,1,0,0],
  start: [.7,0,430,.01,.06,.16,1,1.2,0,0,215,.05,0,0,0,0,0,1,.02,0],
  prism: [.6,.02,900,0,.02,.08,0,1.4,0,0,420,.03,0,0,0,0,0,1,0,0],
  hit:   [1,.04,170,.004,.05,.24,3,1.7,-70,0,0,0,0,.35,0,0,0,1,.02,0],
  die:   [1.1,.04,240,.01,.14,.55,3,1.4,-40,-.15,0,0,0,.3,0,0,.04,1,.05,0],
  win1:  [.55,0,523,.005,.08,.16,0,1.3,0,0,0,0,0,0,0,0,0,1,0,0],
  win2:  [.55,0,659,.005,.08,.16,0,1.3,0,0,0,0,0,0,0,0,0,1,0,0],
  win3:  [.55,0,784,.005,.08,.16,0,1.3,0,0,0,0,0,0,0,0,0,1,0,0],
  win4:  [.65,0,1047,.005,.16,.32,0,1.3,0,0,0,0,0,0,0,0,.04,1,0,0],
  boost: [.55,0,280,.01,.14,.2,1,1,90,0,0,0,0,0,0,0,0,1,0,0],
  star:  [.5,0,880,0,.05,.18,0,1.4,70,0,0,0,0,0,0,0,0,1,0,0],
  unlock:[.5,0,660,.005,.06,.2,0,1.2,0,0,220,.06,0,0,0,0,0,1,0,0]
};
function zz(key,when){
  if(!save.sound)return;const a=ac();if(!a)return;
  try{
    let buf=_zzCache[key];
    if(!buf){const d=zzfxG.apply(null,ZZ[key]);buf=a.createBuffer(1,d.length,ZZR);buf.getChannelData(0).set(d);_zzCache[key]=buf}
    const s=a.createBufferSource(),g=a.createGain();s.buffer=buf;g.gain.value=ZZ_MASTER;
    s.connect(g).connect(a.destination);s.start(a.currentTime+(when||0));
  }catch(_){}
}
const SFX={
  ui(){zz("ui")},
  back(){zz("back")},
  start(){zz("start")},
  pass(n){tone(360+Math.min(n,16)*20,.045,"triangle",.016)},
  prism(){zz("prism")},
  hit(){zz("hit")},
  boost(){zz("boost")},
  ring(){tone(520,.14,"square",.024,980)},
  laser(){tone(1200,.07,"square",.012,400)},
  invert(){tone(700,.25,"sine",.026,220)},
  boss(){tone(90,.6,"sawtooth",.05,50);noise(.5,.05)},
  bossHit(){tone(260,.16,"square",.03,700)},
  die(){zz("die")},
  win(){zz("win1",0);zz("win2",.09);zz("win3",.18);zz("win4",.27)},
  star(){zz("star")},
  unlock(){zz("unlock",0);zz("unlock",.11)}
};

`);

/* ───────────────────────── E2. 존 팔레트 — 3색 + 검정 안에서 변주 ───────────────────────── */
replaceBlock('E2 Z palette', 'const Z=[\n', '];\nfunction bl(a,b,n){',
`/* 그래픽 파일럿(2026-08-29) 팔레트 규율(DESIGN.md §2): 하늘 3색은 보라~인디고~남색 안에서,
   네온은 마젠타(#ff3ee8)·시안(#3ff2ff)·오렌지(#ff9a3c) 세 색과 그 틴트만. 존은 «배역»만 바꾼다.
   p=주역(관문·구조) s=조역 g=관문/글로우. 존 인덱스·개수·순서는 그대로(코스 테이블 무접촉). */
const Z=[
 {top:"#1b1a52",mid:"#0f0d38",bot:"#06061a",p:"#3ff2ff",s:"#ff3ee8",g:"#9df8ff"},
 {top:"#2f0f5c",mid:"#180a3c",bot:"#08051c",p:"#ff3ee8",s:"#3ff2ff",g:"#ff8cf1"},
 {top:"#2a1240",mid:"#170a2c",bot:"#080416",p:"#ff9a3c",s:"#ff3ee8",g:"#ffc07a"},
 {top:"#10214a",mid:"#0b1236",bot:"#05061a",p:"#3ff2ff",s:"#9df8ff",g:"#3ff2ff"},
 {top:"#1a2660",mid:"#0f1440",bot:"#06071c",p:"#9df8ff",s:"#3ff2ff",g:"#e6fcff"},
 {top:"#2a0c3e",mid:"#190728",bot:"#0a0414",p:"#ff9a3c",s:"#ffc07a",g:"#ff9a3c"},
 {top:"#171c4b",mid:"#0b0e2a",bot:"#040613",p:"#9df8ff",s:"#ff3ee8",g:"#9df8ff"},
 {top:"#1e0d4a",mid:"#100a33",bot:"#05041a",p:"#ff3ee8",s:"#3ff2ff",g:"#ff8cf1"},
 {top:"#251048",mid:"#130829",bot:"#060314",p:"#ff3ee8",s:"#9df8ff",g:"#ff3ee8"},
 {top:"#2c1338",mid:"#1a0b26",bot:"#0a0512",p:"#ffc07a",s:"#ff3ee8",g:"#ff9a3c"},
 {top:"#14204f",mid:"#0e1240",bot:"#06061c",p:"#3ff2ff",s:"#ff8cf1",g:"#9df8ff"},
 {top:"#26083a",mid:"#12041f",bot:"#05020c",p:"#ff3ee8",s:"#ff9a3c",g:"#ff8cf1"}
`);

/* ───────────────────────── E3. 파티클/리플 풀 (호출 시그니처 유지) ───────────────────────── */
replaceBlock('E3 particle pool', 'function maxParticles(){', '/* ============================ LEVEL GENERATION',
`function maxParticles(){return view.w<620?110:220}
/* 그래픽 파일럿(2026-08-29) — 파티클·리플을 «고정 풀»(typed array, 런타임 할당 0)로.
   burst(x,y,color,n,spd) / ripple(x,y,c) 시그니처는 로직(loseLife·update·damageBoss)이 그대로
   부르므로 «절대» 바꾸지 않는다. 버스트마다 1/3 은 속도 방향 «스트릭 스파크», 2/3 는 점.
   색은 팔레트로 매핑(pcol) — 로직 쪽 리터럴은 무접촉. 시드 난수(rnd) 대신 vr() 를 쓴다. */
const PPOOL=260,PP={x:new Float32Array(PPOOL),y:new Float32Array(PPOOL),vx:new Float32Array(PPOOL),vy:new Float32Array(PPOOL),
  life:new Float32Array(PPOOL),max:new Float32Array(PPOOL),sz:new Float32Array(PPOOL),kind:new Uint8Array(PPOOL),col:new Array(PPOOL).fill("")};
let ppN=0;
const RPOOL=26,RP={x:new Float32Array(RPOOL),y:new Float32Array(RPOOL),r:new Float32Array(RPOOL),life:new Float32Array(RPOOL),col:new Array(RPOOL).fill("")};
let rpN=0;
const PCOL={"#ff6685":"#ff9a3c","#ffd166":"#ffc07a","#7dffd4":"#3ff2ff","#ff5f7a":"#ff9a3c","#b980ff":"#ff8cf1","#64a6ff":"#3ff2ff"};
function pcol(c,n){if(c==="#ffd166"&&n>0&&n<=12)return"#3ff2ff";return PCOL[c]||c}
function burst(x,y,color,n,spd){
  const cap=Math.min(PPOOL,maxParticles()),col=pcol(color,n);
  for(let i=0;i<n&&ppN<cap;i++){
    const k=ppN++,a=vr()*6.2832,spark=(i%3)===0,s=(spd||140)*(spark?(.9+vr()*.9):(.35+vr()));
    PP.x[k]=x;PP.y[k]=y;PP.vx[k]=Math.cos(a)*s;PP.vy[k]=Math.sin(a)*s;
    PP.max[k]=spark?(.2+vr()*.25):(.3+vr()*.45);PP.life[k]=PP.max[k];
    PP.sz[k]=spark?(1.2+vr()):(1+vr()*2.4);PP.kind[k]=spark?1:0;PP.col[k]=col;
  }
}
function ripple(x,y,c){if(rpN<RPOOL){const k=rpN++;RP.x[k]=x;RP.y[k]=y;RP.r[k]=6;RP.life[k]=1;RP.col[k]=pcol(c,0)}}
`);

/* ───────────────────────── E4. stepFx — 풀 스텝(스왑 제거) ───────────────────────── */
replaceBlock('E4 stepFx', 'function stepFx(dt){', '/* ============================ BOSS ',
`function stepFx(dt){
  for(let i=ppN-1;i>=0;i--){
    PP.life[i]-=dt;
    if(PP.life[i]<=0){const l=--ppN;if(i!==l){PP.x[i]=PP.x[l];PP.y[i]=PP.y[l];PP.vx[i]=PP.vx[l];PP.vy[i]=PP.vy[l];PP.life[i]=PP.life[l];PP.max[i]=PP.max[l];PP.sz[i]=PP.sz[l];PP.kind[i]=PP.kind[l];PP.col[i]=PP.col[l]}continue}
    PP.x[i]+=PP.vx[i]*dt;PP.y[i]+=PP.vy[i]*dt;PP.vx[i]*=.972;PP.vy[i]=PP.vy[i]*.972+120*dt;
  }
  for(let i=rpN-1;i>=0;i--){
    RP.life[i]-=dt*1.8;RP.r[i]+=340*dt;
    if(RP.life[i]<=0){const l=--rpN;if(i!==l){RP.x[i]=RP.x[l];RP.y[i]=RP.y[l];RP.r[i]=RP.r[l];RP.life[i]=RP.life[l];RP.col[i]=RP.col[l]}}
  }
}

`);

/* ───────────────────────── E5. 배경 — 별 + 실루엣 3겹 시차 + 지평선 광 ───────────────────────── */
replaceBlock('E5 drawBG head', 'function drawBG(th,tt,w,h){', '  switch(th.idx){',
`/* 그래픽 파일럿(2026-08-29) — 배경 깊이. 하늘 그라데이션(기존 스트립 캐시) 위에 별·먼지,
   지평선 광, 실루엣 3겹(원경→근경, 시차 .05/.11/.20). 실루엣 높이는 부팅 때 한 번 만든
   «주기적» 값노이즈(선형 보간 = 각진 능선) — 프레임마다 다각형 fill 3번, 캐시·이미지 없음. */
const HILLS=[
 {sp:.05,amp:.14,base:.60,span:1700,step:34,seed:11,pts:null},
 {sp:.11,amp:.11,base:.70,span:1300,step:26,seed:23,pts:null},
 {sp:.20,amp:.08,base:.80,span:1000,step:20,seed:37,pts:null}
];
function hillHash(i,seed){let x=(i*374761393+seed*668265263)|0;x=(x^(x>>>13))*1274126177|0;x^=x>>>16;return (x>>>0)/4294967296}
(function buildHills(){
  for(const L of HILLS){
    const n=Math.round(L.span/L.step),coarse=6,m=Math.ceil(n/coarse),a=new Float32Array(n);
    for(let i=0;i<n;i++){
      const c0=Math.floor(i/coarse)%m,c1=(c0+1)%m,f=(i%coarse)/coarse;
      const v=hillHash(c0,L.seed)*(1-f)+hillHash(c1,L.seed)*f;
      const d0=Math.floor(i/2)%Math.ceil(n/2),d1=(d0+1)%Math.ceil(n/2),g=(i%2)/2;
      const fine=hillHash(d0,L.seed*7)*(1-g)+hillHash(d1,L.seed*7)*g;
      a[i]=Math.pow(v,1.15)*.82+fine*.18;
    }
    L.pts=a;
  }
})();
/* ★CPU 8× 스로틀 A/B 실측(2026-08-30): 별 48개 fillRect(+globalAlpha 전환) ≈ −6fps, 실루엣 폴리곤 3장 ≈ −5fps.
   JS 셀프타임은 0.7ms/프레임뿐이라 비용은 «래스터» 쪽 — 그래서 매 프레임 그리지 않고 «타일 1회 래스터 →
   drawImage 2회»로 바꾼다. 존 크로스페이드 중엔 색이 바뀌므로 채널을 8단계로 양자화(q8)해 재래스터를
   존당 ≤ 32회로 묶는다. 트윙클은 뺐다(정적 별밭). */
function q8(hex){const n=parseInt(hex.slice(1),16);return"#"+(1<<24|(n>>16&248)<<16|(n>>8&248)<<8|(n&248)).toString(16).slice(1)}
let starC=null,starKey="";
function drawStars(th,tt,w,h,d){
  const sw=w+20,sh=Math.ceil(h*.6),key=sw+"x"+sh+"@"+view.dpr;
  if(starKey!==key){
    if(!starC)starC=document.createElement("canvas");
    starC.width=Math.max(1,Math.round(sw*view.dpr));starC.height=Math.max(1,Math.round(sh*view.dpr));
    const o=starC.getContext("2d");o.setTransform(view.dpr,0,0,view.dpr,0,0);o.clearRect(0,0,sw,sh);o.fillStyle="#ffffff";
    for(let i=0;i<48;i++){const sx=(i*173.3+i*i*7.1)%sw,sy=(i*97.7+(i%5)*31)%(h*.58);o.globalAlpha=.28+.3*((i*7)%5)/4;o.fillRect(sx,sy,(i%7)===0?2:1,(i%7)===0?2:1)}
    starKey=key;
  }
  const off=wrapX(d*.01,sw);
  ctx.drawImage(starC,-off,0,sw,sh);ctx.drawImage(starC,sw-off,0,sw,sh);
}
let glowC=null,glowKey="";
function drawHorizonGlow(th,w,h){
  const p=q8(th.p),ph=Math.max(1,Math.round(h*.18*view.dpr)),key=p+"|"+ph;
  if(glowKey!==key){
    if(!glowC){glowC=document.createElement("canvas");glowC.width=1}
    glowC.height=ph;const o=glowC.getContext("2d");o.clearRect(0,0,1,ph);
    const g=o.createLinearGradient(0,0,0,ph);g.addColorStop(0,rgba(p,0));g.addColorStop(.9,rgba(p,.13));g.addColorStop(1,rgba(p,.13));
    o.fillStyle=g;o.fillRect(0,0,1,ph);glowKey=key;
  }
  ctx.drawImage(glowC,0,0,1,ph,0,h*.58,w,h*.18);
}
const HILLC=[null,null,null],HILLK=["","",""];
function hillTile(L,col,rim,h){
  const H=HILLS[L],key=col+rim+"|"+h+"@"+view.dpr;
  if(HILLK[L]===key)return HILLC[L];
  const top=Math.floor(h*(H.base-H.amp))-4,th2=Math.ceil(h-top)+12,tw=H.span;
  let c=HILLC[L];if(!c){c=document.createElement("canvas");HILLC[L]=c}
  c.width=Math.max(1,Math.round(tw*view.dpr));c.height=Math.max(1,Math.round(th2*view.dpr));
  const o=c.getContext("2d");o.setTransform(view.dpr,0,0,view.dpr,0,-top*view.dpr);o.clearRect(0,top,tw,th2);
  const pts=H.pts,n=pts.length,ampH=h*H.amp,baseY=h*H.base;
  o.fillStyle=col;o.beginPath();o.moveTo(0,h+10);
  for(let k=0;k<=n;k++)o.lineTo(k*H.step,baseY-pts[k%n]*ampH);
  o.lineTo(tw,h+10);o.closePath();o.fill();
  if(rim){o.strokeStyle=rim;o.lineWidth=1.5;o.beginPath();for(let k=0;k<=n;k++)k?o.lineTo(k*H.step,baseY-pts[k%n]*ampH):o.moveTo(0,baseY-pts[0]*ampH);o.stroke()}
  c._top=top;c._h=th2;HILLK[L]=key;return c;
}
function drawHills(th,w,h,d){
  drawHorizonGlow(th,w,h);
  const cols=[q8(bl(th.mid,th.bot,.5)),q8(bl(th.bot,"#04030c",.5)),q8(bl(th.bot,"#04030c",.9))],rim=rgba(q8(th.p),.16);
  for(let L=0;L<3;L++){
    const H=HILLS[L],c=hillTile(L,cols[L],L===2?rim:"",h),off=wrapX(d*H.sp,H.span);
    for(let x=-off;x<w;x+=H.span)ctx.drawImage(c,x,c._top,H.span,c._h);
  }
}
function drawBG(th,tt,w,h){
  skyFill(th,w,h);
  const hz=h*.74,d=distance;
  drawStars(th,tt,w,h,d);
  ctx.globalAlpha=.5;
`);
/* 존 장식 switch 가 끝나는 지점: 부스트 스트릭 직전에 globalAlpha 복원 */
patch('E5 drawBG tail',
`  if(boostT>0){
    ctx.strokeStyle=rgba("#ffffff",.16*Math.min(1,boostT));ctx.lineWidth=2;`,
`  ctx.globalAlpha=1;
  drawHills(th,w,h,d);
  if(boostT>0){
    ctx.strokeStyle=rgba("#ffffff",.16*Math.min(1,boostT));ctx.lineWidth=2;`);

/* ───────────────────────── E7/E8. 트레일(실)·고스트·플레이어 스쿼시 ───────────────────────── */
replaceBlock('E8 drawPlayer', 'function drawPlayer(th,tt){', 'function drawShards(th,tt,w,h){',
`/* 잔상(고스트) 풀 — 월드 고정(스폰 시점 distance 로 x 를 되짚는다), 70ms 마다 1개, 14개. */
const GPOOL=14,GH={d:new Float32Array(GPOOL),y:new Float32Array(GPOOL),rot:new Float32Array(GPOOL),life:new Float32Array(GPOOL)};
let ghN=0,ghNext=0;
function spawnGhost(){if(ghN<GPOOL){const k=ghN++;GH.d[k]=distance;GH.y[k]=player.y;GH.rot[k]=player.rot;GH.life[k]=1}}
function drawGhosts(){
  if(state==="playing"&&dying<=0&&runT>=ghNext){ghNext=runT+.07;spawnGhost()}
  if(runT<ghNext-.5)ghNext=0;
  const S=SKINS[save.skin];
  for(let i=ghN-1;i>=0;i--){
    GH.life[i]-=vdt*2.4;
    if(GH.life[i]<=0){const l=--ghN;if(i!==l){GH.d[i]=GH.d[l];GH.y[i]=GH.y[l];GH.rot[i]=GH.rot[l];GH.life[i]=GH.life[l]}continue}
    const x=PX-(distance-GH.d[i]);if(x<-40)continue;
    ctx.save();ctx.translate(x,GH.y[i]);ctx.rotate(GH.rot[i]);
    ctx.globalAlpha=GH.life[i]*.28;ctx.strokeStyle=S.glow;ctx.lineWidth=1.6;
    shipPath(ctx,S.shape,.94);ctx.stroke();ctx.restore();
  }
  ctx.globalAlpha=1;
}
let pressT=0,prevHold=false;
function drawPlayer(th,tt){
  if(invuln>0&&Math.floor(invuln*14)%2)ctx.globalAlpha=.3;
  ctx.save();ctx.translate(PX,player.y);ctx.rotate(player.rot);
  /* 스쿼시/스트레치: 수직 속도에 비례해 진행축 늘림(≤+14%)·두께 줄임(≤−12%), 누르는 순간 80ms 스쿼시. */
  const sq=clamp(Math.abs(player.vy)/430,0,1),pk=pressT>0?Math.sin(pressT/.08*3.1416):0;
  ctx.scale(1+sq*.14-pk*.10,1-sq*.12+pk*.16);
  if(boostT>0){
    ctx.globalAlpha*=.85;ctx.fillStyle=rgba(SKINS[save.skin].t1,.5);
    ctx.beginPath();ctx.moveTo(-14,-7);ctx.lineTo(-40-Math.random()*18,0);ctx.lineTo(-14,7);ctx.closePath();ctx.fill();
    ctx.globalAlpha=invuln>0&&Math.floor(invuln*14)%2?.3:1;
  }
  drawShip(ctx,save.skin,1,true);
  ctx.restore();ctx.globalAlpha=1;
}
/* 실(트레일): 스킨 t1→t2 그라데이션 폴리라인, 넓은 소프트 + 좁은 코어 2겹. 색 문자열은 스킨별 1회 캐시. */
const TRAILCOLS={};
function trailCols(i){let c=TRAILCOLS[i];if(!c){const S=SKINS[i];c=[];for(let k=0;k<48;k++)c.push(bl(S.t1,S.t2,k/47));TRAILCOLS[i]=c}return c}
function drawTrail(){
  if(trail.length<3)return;
  const cols=trailCols(save.skin),n=trail.length;
  ctx.lineCap="round";ctx.lineJoin="round";
  /* 넓은 소프트 패스는 폴리라인 «1 스트로크»(CPU 8× A/B: 44 스트로크 → 1 스트로크 ≈ +3fps). 코어 패스만 테이퍼. */
  ctx.globalAlpha=.16;ctx.strokeStyle=cols[10];ctx.lineWidth=9;ctx.beginPath();
  for(let k=n-1;k>=0;k--){const a=trail[k];if(a.life<=0)continue;k===n-1?ctx.moveTo(a.x-k*1.6,a.y):ctx.lineTo(a.x-k*1.6,a.y)}
  ctx.stroke();
  for(let k=n-1;k>0;k--){
    const a=trail[k],b=trail[k-1];
    if(a.life<=0)continue;
    const f=1-k/n,al=Math.max(0,a.life);
    ctx.globalAlpha=al*.88;ctx.strokeStyle=cols[k];ctx.lineWidth=Math.max(1,5.5*f);
    ctx.beginPath();ctx.moveTo(a.x-k*1.6,a.y);ctx.lineTo(b.x-(k-1)*1.6,b.y);ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.lineCap="butt";ctx.lineJoin="miter";
}
`);

/* ───────────────────────── E6. drawParticles — 풀 + 스파크 스트릭 ───────────────────────── */
replaceBlock('E6 drawParticles', 'function drawParticles(th,tt){', 'function drawBoss(th,tt,w,h){',
`function drawParticles(th,tt){
  ctx.lineCap="round";
  for(let i=0;i<ppN;i++){
    const a=Math.max(0,PP.life[i]/PP.max[i]);ctx.globalAlpha=a;
    if(PP.kind[i]){
      ctx.strokeStyle=PP.col[i];ctx.lineWidth=PP.sz[i];
      ctx.beginPath();ctx.moveTo(PP.x[i],PP.y[i]);ctx.lineTo(PP.x[i]-PP.vx[i]*.035,PP.y[i]-PP.vy[i]*.035);ctx.stroke();
    }else{
      ctx.fillStyle=PP.col[i];const s=PP.sz[i]*(0.5+a);
      ctx.fillRect(PP.x[i]-s,PP.y[i]-s,s*2,s*2);
    }
  }
  ctx.lineCap="butt";ctx.globalAlpha=1;
  for(let i=0;i<rpN;i++){
    ctx.globalAlpha=Math.max(0,RP.life[i])*.6;
    ctx.strokeStyle=RP.col[i];ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(RP.x[i],RP.y[i],RP.r[i],0,6.2832);ctx.stroke();
  }
  ctx.globalAlpha=1;
}
`);

/* ───────────────────────── E9. draw() — 블룸 분기 + 시각 타이머 ───────────────────────── */
replaceBlock('E9 draw', 'function draw(){', '/* ============================ SCREENS ',
`/* 시각 전용 상태(로직 무관): vdt = 마지막 draw 이후 게임시간, dispScore = 이징된 표시 점수,
   scorePunch = 점수 증가 펀치, bloomActive = 이번 프레임 세계가 블룸 캔버스에 그려지는 중(glow()=0). */
let lastRunT=0,vdt=0,dispScore=0,scorePunch=0,lastScore=0,drawClock=0,bloomActive=false;
function glow(px){return bloomActive?0:px}
function draw(){
  const w=view.w,h=view.h,tt=runT;
  vdt=runT>=lastRunT?Math.min(.1,runT-lastRunT):0;lastRunT=runT;
  const nowMs=performance.now();
  if(POST&&state==="playing"&&drawClock)POST.sample(nowMs-drawClock);
  drawClock=state==="playing"?nowMs:0;
  if(score<dispScore||state!=="playing")dispScore=score;
  else{dispScore+=(score-dispScore)*(1-Math.exp(-vdt/.09));if(score-dispScore<.5)dispScore=score}
  if(score>lastScore&&state==="playing")scorePunch=1;lastScore=score;scorePunch=Math.max(0,scorePunch-vdt*5.5);
  if(holding&&!prevHold)pressT=.08;prevHold=holding;pressT=Math.max(0,pressT-vdt);
  const sctx=POST?POST.begin(w,h,view.dpr):null;
  bloomActive=!!sctx;
  ctx=sctx||ctxMain;
  ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
  ctx.save();
  if(shake>.2)ctx.translate((rnd()-.5)*shake,(rnd()-.5)*shake);
  const th=themeNow();
  drawBG(th,tt,w,h);
  drawFinish(w,h);
  drawObs(th,tt,w,h);
  drawShards(th,tt,w,h);
  if(boss.on)drawBoss(th,tt,w,h);
  drawGhosts();
  drawTrail();
  drawParticles(th,tt);
  const hidePlayer=(state==="result"&&lastResult&&!lastResult.win);
  if(!hidePlayer)drawPlayer(th,tt);
  ctx.restore();
  if(sctx){POST.end();bloomActive=false;ctx=ctxMain;ctx.setTransform(view.dpr,0,0,view.dpr,0,0);ctx.clearRect(0,0,w,h)}
  if(state==="playing")drawHUD(th,tt,w,h);
  if(flash>0){ctx.globalAlpha=Math.min(.4,flash);ctx.fillStyle="#ff9a3c";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
  if(boostT>0){ctx.globalAlpha=Math.min(.16,boostT*.1);ctx.fillStyle="#3ff2ff";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
  vignette(w,h);
}
`);

/* ───────────────────────── E11. shadowBlur → glow() (블룸 켜지면 0) ───────────────────────── */
{
  const before = (js.match(/\.shadowBlur=(\d+)/g) || []).filter(m => !/=0$/.test(m)).length;
  js = js.replace(/(ctx|c)\.shadowBlur=([1-9]\d*)/g, '$1.shadowBlur=glow($2)');
  const after = (js.match(/\.shadowBlur=glow\(/g) || []).length;
  if (before !== after) throw new Error(`E11 shadowBlur rewrite mismatch ${before} vs ${after}`);
  log.push(`E11 shadowBlur→glow ×${after}`);
}


/* ───────────────────────── E15. 관문(케이스 0/1) — 「네온 튜브」: 어두운 몸체 + 밝은 테두리 ───────────────────────── */
patch('E15 gate tube',
`      const g=ctx.createLinearGradient(sx-gw,0,sx+gw,0);
      g.addColorStop(0,rgba(col,.10));g.addColorStop(.5,col);g.addColorStop(1,rgba(th.p,.18));
      ctx.shadowColor=col;ctx.shadowBlur=glow(12);ctx.fillStyle=g;
      rr(sx-gw/2,-6,gw,gy-half+6,13);ctx.fill();
      rr(sx-gw/2,gy+half,gw,h-gy-half+6,13);ctx.fill();
      ctx.shadowBlur=0;
      ctx.strokeStyle="rgba(255,255,255,.5)";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(sx-gw*.8,gy-half);ctx.lineTo(sx+gw*.8,gy-half);
      ctx.moveTo(sx-gw*.8,gy+half);ctx.lineTo(sx+gw*.8,gy+half);ctx.stroke();`,
`      /* 그래픽 파일럿: 통짜 밝은 막대(블룸이 «하얗게» 태운다) → 네온 튜브. 몸체는 어둡게(하늘 바닥색
         쪽으로 72% 블렌드), 가장자리 2.5px 만 네온색 — 블룸은 테두리만 번지게 한다. 판정 기하 무변경. */
      ctx.shadowBlur=0;
      ctx.fillStyle=bl(col,th.bot,.72);
      rr(sx-gw/2,-6,gw,gy-half+6,13);ctx.fill();
      rr(sx-gw/2,gy+half,gw,h-gy-half+6,13);ctx.fill();
      ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.shadowColor=col;ctx.shadowBlur=glow(12);
      rr(sx-gw/2,-6,gw,gy-half+6,13);ctx.stroke();
      rr(sx-gw/2,gy+half,gw,h-gy-half+6,13);ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle="rgba(255,255,255,.85)";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(sx-gw*.8,gy-half);ctx.lineTo(sx+gw*.8,gy-half);
      ctx.moveTo(sx-gw*.8,gy+half);ctx.lineTo(sx+gw*.8,gy+half);ctx.stroke();`);

/* ───────────────────────── E10. HUD — 폰트 토큰 + 점수 이징/펀치 + 팔레트 ───────────────────────── */
patch('E10 HUD score',
`  ctx.font="900 "+(cm?18:26)+"px system-ui,sans-serif";
  ctx.fillText(""+score,scoreX+scoreDr*2+8,scoreY);`,
`  ctx.font="700 "+(cm?20:28)+"px "+HUD_FONT;
  {const ps=1+scorePunch*.18;ctx.save();ctx.translate(scoreX+scoreDr*2+8,scoreY);ctx.scale(ps,ps);ctx.fillText(""+Math.round(dispScore),0,0);ctx.restore()}`);
replaceIn('E10 HUD fonts/colours', 'function drawHUD(th,tt,w,h){', 'function drawFinish(w,h){', [
  [/px system-ui,sans-serif"/g, 'px "+HUD_FONT', 8],
  ['ctx.font="900 ', 'ctx.font="700 ', 6],
  ['ctx.fillStyle=lives<=1?"#ff6685":"#ffd166";', 'ctx.fillStyle=lives<=1?"#ff9a3c":"#ffc07a";'],
  ['ctx.fillStyle=mult>=4?"#ffd166":"#7dffd4";', 'ctx.fillStyle=mult>=4?"#ff9a3c":"#3ff2ff";'],
  ['bg2.addColorStop(0,"#ff6685");bg2.addColorStop(1,"#ffd166");', 'bg2.addColorStop(0,"#ff9a3c");bg2.addColorStop(1,"#ffc07a");'],
  ['ctx.fillStyle="#ff6685";ctx.fillRect(x-1.5,b.y-5,3,18)', 'ctx.fillStyle="#ff9a3c";ctx.fillRect(x-1.5,b.y-5,3,18)'],
  ['ctx.fillStyle="#b9c9e9";', 'ctx.fillStyle="#b9b3d9";'],
  ['ctx.fillStyle="#ffd7e0";', 'ctx.fillStyle="#ffdcbf";'],
  ['ctx.fillStyle="#d9b6ff";', 'ctx.fillStyle="#ffb8f6";'],
]);
/* 콤보 라벨을 tabular 로 — 폰트에 맡김(Chakra Petch 는 숫자 폭 균일) */

/* ───────────────────────── E12. 장애물/엔티티 색 — 팔레트 매핑(draw 구간만) ───────────────────────── */
replaceIn('E12 obstacles/entities palette', 'function drawObs(th,tt,w,h){', 'function drawHUD(th,tt,w,h){', [
  ['ctx.shadowColor="#ffd166";ctx.shadowBlur=glow(15);ctx.fillStyle="#ffd166";', 'ctx.shadowColor="#3ff2ff";ctx.shadowBlur=glow(15);ctx.fillStyle="#3ff2ff";'],
  ['ctx.strokeStyle="#ffd166";ctx.lineWidth=6;ctx.shadowColor="#ffd166";', 'ctx.strokeStyle="#3ff2ff";ctx.lineWidth=6;ctx.shadowColor="#3ff2ff";'],
  ['col=o.resolved?"125,255,212":"255,209,102"', 'col=o.resolved?"63,242,255":"255,154,60"'],
  ['ctx.fillStyle=on?"#ffd7de":rgba(th.p,.7);', 'ctx.fillStyle=on?"#ffe6cc":rgba(th.p,.7);'],
  ['"rgba(255,240,245,.95)"', '"rgba(255,246,236,.95)"'],
  ['"rgba(255,120,150,.20)"', '"rgba(255,154,60,.20)"'],
  ['"rgba(255,120,150,"', '"rgba(255,154,60,"'],
  ['"rgba(255,215,102,"', '"rgba(255,192,122,"'],
  ['"rgba(255,95,122,', '"rgba(255,154,60,', 3],
  ['"rgba(255,102,133,', '"rgba(255,154,60,', 2],
  ['"#ff5f7a"', '"#ff9a3c"', 4],
  ['"#ff8aa5"', '"#ffc07a"'],
  ['"#5a2030"', '"#5a2e10"'],
  ['"#ff6685"', '"#ff9a3c"', 3],
  ['"#7dffd4"', '"#3ff2ff"', 2],
  ['"rgba(125,255,212,', '"rgba(63,242,255,', 2],
  ['"rgba(185,128,255,', '"rgba(255,140,241,', 4],
]);
replaceIn('E12 finish line', 'function drawFinish(w,h){', 'let vigC=null,vigKey="";', [
  ['ctx.fillStyle="#ffd166";', 'ctx.fillStyle="#3ff2ff";'],
]);

/* ───────────────────────── E14. 결과 화면 — GSAP 카운트업/팝(있을 때만) ───────────────────────── */
patch('E14 result colours',
`  $("rTitle").style.color=R.win?"#7dffd4":"#ff8fa3";`,
`  $("rTitle").style.color=R.win?"#3ff2ff":"#ff9a3c";`);
patch('E14 result count-up',
`    statTile(score,t("score"));
  $("rNewBest").textContent=R.newBest?t("newRecord"):"";`,
`    statTile(score,t("score"));
  animateResult();
  $("rNewBest").textContent=R.newBest?t("newRecord"):"";`);
patch('E14 animateResult fn',
`function statTile(v,l){return'<div class="st"><b>'+v+'</b><span>'+l+"</span></div>"}`,
`function statTile(v,l){return'<div class="st"><b>'+v+'</b><span>'+l+"</span></div>"}
/* GSAP(공식 Standard "No Charge" 라이선스, 상업 무료 — gsap.com/licensing) 로 결과 숫자 카운트업·
   타일 스태거·타이틀 팝. gsap 이 없거나 reduce-motion 이면 «정적 그대로»(결과 동일, 움직임만 없음).
   숫자 파싱: "1,234 m" / "12/34" / "94%" → 앞 정수만 이징, 접미사는 유지. */
function animateResult(){
  try{
    const G=typeof window!=="undefined"&&window.gsap;
    if(!G||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))return;
    G.killTweensOf("#rTitle");
    G.fromTo("#rTitle",{scale:.82,opacity:0},{scale:1,opacity:1,duration:.5,ease:"back.out(1.6)",clearProps:"transform"});
    const tiles=$("rStats").querySelectorAll(".st");
    tiles.forEach((tile,i)=>{
      const b=tile.querySelector("b"),txt=b.textContent,m=/^(\\d[\\d,]*)(.*)$/.exec(txt);
      G.fromTo(tile,{opacity:0,y:10},{opacity:1,y:0,duration:.42,delay:.06*i,ease:"power2.out",clearProps:"transform"});
      if(m){const target=parseInt(m[1].replace(/,/g,""),10),suffix=m[2],o={v:0};
        G.to(o,{v:target,duration:.8,delay:.06*i,ease:"power2.out",onUpdate(){b.textContent=fmtN(Math.round(o.v))+suffix},onComplete(){b.textContent=txt}})}
    });
  }catch(_){}
}`);

/* ───────────────────────── 마무리 ───────────────────────── */
/* 안전망: 패치가 남긴 «잘못된» 잔여 참조가 없는지 */
for (const bad of ['particles.push', 'ripples.push', 'particles[i]', 'ripples[i]']) {
  if (js.includes(bad)) throw new Error(`leftover reference: ${bad}`);
}
if (crlf) js = js.replace(/\n/g, '\r\n');
writeFileSync(OUT, js);
console.log('patched →', OUT);
for (const l of log) console.log('  ✓', l);
