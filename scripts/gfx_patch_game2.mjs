#!/usr/bin/env node
/**
 * 그래픽 파일럿 2차(2026-08-30) — 1차 패치 결과(public/game/neon-thread-game.js) 위에 «추가로» 적용한다.
 *   node scripts/gfx_patch_game.mjs && node scripts/gfx_patch_game2.mjs
 * 내용: G1~G5 동적 품질 연동(렌더만) · G6~G9 스킨 6종 추가(SKINS·shipPath·trailCols·I18N)
 *       · G10~G12 광고 해금 차등(SAVE 필드 adv 추가 + 마이그레이션 패딩, window.__neonAdView 훅, 스킨 카드 진행도)
 * 규율: 앵커는 «정확히 1회». 조작·코스·점수·프로모션·광고 지면은 무접촉(scripts/check_logic_bytes.mjs 가 증명).
 *       ★이번엔 SKINS(6종 추가·ad 열)·DEF(adv 필드)·I18N(문자열)·PROMO 무관 UI 문구만 «의도적으로» 달라진다 — 검사기 ALLOWED 에 명시.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const FILE = resolve(ROOT, 'public/game/neon-thread-game.js');
let js = readFileSync(FILE, 'utf8');
const crlf = js.includes('\r\n');
js = js.replace(/\r\n/g, '\n');
if (js.includes('__neonAdView')) throw new Error('already patched (2차) — run gfx_patch_game.mjs first');
const log = [];
function count(s, sub) { return s.split(sub).length - 1; }
function patch(name, oldS, newS) {
  const n = count(js, oldS);
  if (n !== 1) throw new Error(`patch «${name}» anchor found ${n} times (need 1)`);
  js = js.replace(oldS, () => newS);
  log.push(name);
}
function replaceBlock(name, startAnchor, endAnchor, newText) {
  const i = js.indexOf(startAnchor);
  if (i < 0 || js.indexOf(startAnchor, i + 1) >= 0) throw new Error(`block «${name}» start anchor not unique`);
  const j = js.indexOf(endAnchor, i + startAnchor.length);
  if (j < 0) throw new Error(`block «${name}» end anchor missing`);
  js = js.slice(0, i) + newText + js.slice(j);
  log.push(name);
}

/* ───────── G1. draw(): scene 캔버스는 POST 가 정한 DPR(sdpr)로 그린다(HUD 캔버스는 view.dpr 그대로 — 글자 선명) ───────── */
patch('G1 scene dpr',
`  ctx=sctx||ctxMain;
  ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
  ctx.save();`,
`  ctx=sctx||ctxMain;
  /* 2차: 블룸 scene 은 POST.sdpr(픽셀 예산·품질 단계로 결정, 폰에서 1.5→1.25→1.0)로 그린다. HUD 는 view.dpr. */
  const sdp=sctx?POST.sdpr:view.dpr;ctx.setTransform(sdp,0,0,sdp,0,0);
  ctx.save();`);

/* ───────── G2. 파티클 상한: 품질 단계마다 절반 ───────── */
patch('G2 particles cap',
`function maxParticles(){return view.w<620?110:220}`,
`function maxParticles(){const q=POST?POST.q|0:0;return(view.w<620?110:220)>>q}`);

/* ───────── G3. 잔상 고스트: 주의 단계부터 스폰 중단 ───────── */
patch('G3 ghosts',
`if(state==="playing"&&dying<=0&&runT>=ghNext){ghNext=runT+.07;spawnGhost()}`,
`if(state==="playing"&&dying<=0&&runT>=ghNext){ghNext=runT+.07;if(!(POST&&POST.q>=1))spawnGhost()}`);

/* ───────── G4. 실루엣 원경 층: 위험 단계에서 생략(근·중경 2겹) ───────── */
patch('G4 hills far layer',
`  for(let L=0;L<3;L++){
    const H=HILLS[L],c=hillTile`,
`  for(let L=(POST&&POST.q>=2)?1:0;L<3;L++){
    const H=HILLS[L],c=hillTile`);

/* ───────── G5. 존 장식(12종, 실루엣 뒤 α.5): 위험 단계에서 생략 ───────── */
patch('G5 zone deco',
`  ctx.globalAlpha=.5;
  switch(th.idx){`,
`  ctx.globalAlpha=.5;
  switch((POST&&POST.q>=2)?-1:th.idx){
  case -1:break;`);

/* ───────── G6. SKINS: 광고 해금 횟수 열(ad) + 신규 6종(15..20) ─────────
   ad = 프리즘 가격에 «비례»(1~5회, 60→1 … 3200→5 선형 반올림). 표 하나에서 가격과 횟수를 같이 관리한다.
   achievement 스킨(별·코스·전체·무한)은 ad 없음 → 기존 24h 체험(1회) 유지. */
replaceBlock('G6 SKINS table', 'const SKINS=[', '/* Stored indices are range-checked',
`const SKINS=[
 {body:"#effff8",glow:"#7dffd4",t1:"#7dffd4",t2:"#64a6ff",shape:0,req:{k:"free"}},
 {body:"#fff0d8",glow:"#ff7a3c",t1:"#ff9d4a",t2:"#ff4b5c",shape:1,req:{k:"prisms",n:60},ad:1},
 {body:"#e8fbff",glow:"#9fe8ff",t1:"#bff2ff",t2:"#5aa9ff",shape:2,req:{k:"prisms",n:150},ad:1},
 {body:"#eaffef",glow:"#61f59b",t1:"#61f59b",t2:"#2ad6c0",shape:3,req:{k:"stars",n:3}},
 {body:"#f4e9ff",glow:"#b980ff",t1:"#b980ff",t2:"#ff5ed7",shape:4,req:{k:"stars",n:8}},
 {body:"#fff6df",glow:"#ffd166",t1:"#ffd166",t2:"#ff9d6b",shape:5,req:{k:"course",n:2}},
 {body:"#0b0a16",glow:"#ff5f9e",t1:"#ff5f9e",t2:"#7a5cff",shape:6,req:{k:"prisms",n:320},ad:1},
 {body:"#f0fff9",glow:"#8affd6",t1:"#8affd6",t2:"#8ea5ff",shape:7,req:{k:"stars",n:12}},
 {body:"#ffffff",glow:"#a8ecff",t1:"#ffffff",t2:"#58f5ff",shape:8,req:{k:"all"}},
 {body:"#ffe9c9",glow:"#ffb184",t1:"#ffb184",t2:"#d4643c",shape:9,req:{k:"endless",n:3000}},
 /* 10..14 (2026-08-24). 프리즘 «전용» 상위 티어. 기존 아트 방향(단색 hull +
    glow 외곽선 + 트레일 2색)을 그대로 따르되, ⛔색만 바꾼 재탕 금지 지시에 따라
    shape 를 전부 «새로» 그린다(shipPath case 10..14 신설, 기존 0..9 무접촉).
    색도 기존 10종이 안 쓴 대역만 골랐다: 인디고 / 크림슨 / 라임 / 시안-마젠타
    듀오톤 / 블랙-앰버. */
 {body:"#e3e9fb",glow:"#6e7bff",t1:"#93a0ff",t2:"#2a1f8f",shape:10,req:{k:"prisms",n:550},ad:2},
 {body:"#fff2f4",glow:"#ff2d55",t1:"#ff6b86",t2:"#8a0b34",shape:11,req:{k:"prisms",n:900},ad:2},
 {body:"#f4ffe2",glow:"#b8ff3d",t1:"#d7ff7d",t2:"#3f9c1f",shape:12,req:{k:"prisms",n:1300},ad:3},
 {body:"#0a0f1e",glow:"#00e5ff",t1:"#00e5ff",t2:"#ff00d4",shape:13,req:{k:"prisms",n:2000},ad:3},
 {body:"#0d0b08",glow:"#ffb300",t1:"#ffcc4d",t2:"#ff5a00",shape:14,req:{k:"prisms",n:2600},ad:4},
 /* 15..20 (2026-08-30, 그래픽 파일럿 2차). DESIGN.md 팔레트 규율 «안에서»(마젠타·시안·오렌지 3색 +
    틴트·검정·흰 잉크)만 변주 — 4번째 색상족 없음. 실루엣 6종 신설(shipPath case 15..20).
    ad 는 가격 비례(선형 60→1 … 3200→5, 반올림). t3 가 있으면 트레일은 t1→t2→t3 3색. */
 {body:"#fff0fc",glow:"#ff3ee8",t1:"#ff8cf1",t2:"#ff3ee8",shape:15,req:{k:"prisms",n:240},ad:1},
 {body:"#fff4ea",glow:"#ff9a3c",t1:"#ffc07a",t2:"#ff3ee8",shape:16,req:{k:"prisms",n:420},ad:1},
 {body:"#07061b",glow:"#3ff2ff",t1:"#9df8ff",t2:"#ff9a3c",shape:17,req:{k:"prisms",n:700},ad:2},
 {body:"#0a0416",glow:"#ff8cf1",t1:"#ff3ee8",t2:"#8a1f7c",shape:18,req:{k:"prisms",n:1100},ad:2},
 {body:"#1a0420",glow:"#ff9a3c",t1:"#ff9a3c",t2:"#ffc07a",shape:19,req:{k:"prisms",n:1650},ad:3},
 {body:"#f5f3ff",glow:"#ffffff",t1:"#3ff2ff",t2:"#ff3ee8",t3:"#ff9a3c",shape:20,req:{k:"prisms",n:3200},ad:5}
];
`);

/* ───────── G7. shipPath: 실루엣 15..20 ───────── */
patch('G7 shipPath 15..20',
`  default:c.moveTo(20*sc,0);c.lineTo(-14*sc,-11*sc);c.lineTo(-9*sc,0);c.lineTo(-14*sc,11*sc);c.lineTo(-2*sc,0);break;`,
`  /* ---- 15..20 (2026-08-30). 15 제비 델타(노치 꼬리) / 16 방패 오각 / 17 연(마름모+꼬리 바늘)
     / 18 총알(둥근 앞·등지느러미) / 19 망치머리(앞 가로대) / 20 프리즘(삼각형 안에 역방향 삼각 구멍). ---- */
  case 15:c.moveTo(21*sc,0);c.lineTo(-6*sc,-12*sc);c.lineTo(-16*sc,-12*sc);c.lineTo(-9*sc,-4*sc);c.lineTo(-13*sc,0);c.lineTo(-9*sc,4*sc);c.lineTo(-16*sc,12*sc);c.lineTo(-6*sc,12*sc);break;
  case 16:c.moveTo(19*sc,0);c.lineTo(4*sc,-11*sc);c.lineTo(-14*sc,-9*sc);c.lineTo(-14*sc,9*sc);c.lineTo(4*sc,11*sc);break;
  case 17:c.moveTo(16*sc,0);c.lineTo(2*sc,-11*sc);c.lineTo(-8*sc,0);c.lineTo(-9*sc,-1.8*sc);c.lineTo(-21*sc,-1.2*sc);c.lineTo(-21*sc,1.2*sc);c.lineTo(-9*sc,1.8*sc);c.lineTo(-8*sc,0);c.lineTo(2*sc,11*sc);break;
  case 18:c.arc(6*sc,0,9*sc,-1.5708,1.5708,false);c.lineTo(-15*sc,9*sc);c.lineTo(-15*sc,2*sc);c.lineTo(-9*sc,-2*sc);c.lineTo(-9*sc,-14*sc);c.lineTo(-3*sc,-9*sc);c.lineTo(6*sc,-9*sc);break;
  case 19:c.moveTo(16*sc,-13*sc);c.lineTo(20*sc,0);c.lineTo(16*sc,13*sc);c.lineTo(9*sc,13*sc);c.lineTo(6*sc,5*sc);c.lineTo(-16*sc,4*sc);c.lineTo(-18*sc,0);c.lineTo(-16*sc,-4*sc);c.lineTo(6*sc,-5*sc);c.lineTo(9*sc,-13*sc);break;
  case 20:{c.moveTo(20*sc,0);c.lineTo(-13*sc,-14*sc);c.lineTo(-13*sc,14*sc);c.closePath();
    c.moveTo(7*sc,0);c.lineTo(-7*sc,7.5*sc);c.lineTo(-7*sc,-7.5*sc);break}
  default:c.moveTo(20*sc,0);c.lineTo(-14*sc,-11*sc);c.lineTo(-9*sc,0);c.lineTo(-14*sc,11*sc);c.lineTo(-2*sc,0);break;`);

/* ───────── G8. trailCols: t3 가 있으면 3색 ───────── */
patch('G8 trail t3',
`function trailCols(i){let c=TRAILCOLS[i];if(!c){const S=SKINS[i];c=[];for(let k=0;k<48;k++)c.push(bl(S.t1,S.t2,k/47));TRAILCOLS[i]=c}return c}`,
`function trailCols(i){let c=TRAILCOLS[i];if(!c){const S=SKINS[i];c=[];for(let k=0;k<48;k++)c.push(S.t3?(k<24?bl(S.t1,S.t2,k/23):bl(S.t2,S.t3,(k-24)/23)):bl(S.t1,S.t2,k/47));TRAILCOLS[i]=c}return c}`);

/* ───────── G9. I18N: 스킨 이름 6종(ko/en) + 광고 해금 문구 ───────── */
patch('G9 ko skinNames',
`"skinNames":["스파크","엠버","프로스트","펄스","볼텍스","헤일로","보이드","오로라","퀘이사","노마드","타이탄","세이렌","미라주","스펙터","옵시디언"]`,
`"skinNames":["스파크","엠버","프로스트","펄스","볼텍스","헤일로","보이드","오로라","퀘이사","노마드","타이탄","세이렌","미라주","스펙터","옵시디언","네뷸라","선다운","코멧","이클립스","마그마","프리즘"]`);
patch('G9 en skinNames',
`"skinNames":["Spark","Ember","Frost","Pulse","Vortex","Halo","Void","Aurora","Quasar","Nomad","Titan","Siren","Mirage","Spectre","Obsidian"]`,
`"skinNames":["Spark","Ember","Frost","Pulse","Vortex","Halo","Void","Aurora","Quasar","Nomad","Titan","Siren","Mirage","Spectre","Obsidian","Nebula","Sundown","Comet","Eclipse","Magma","Prism"]`);
patch('G9 ko ad strings',
`"unlockedSkin":"새 스킨 해금: {n}",`,
`"unlockedSkin":"새 스킨 해금: {n}","adProg":"광고 {n}/{m}","adUnlockHint":"광고 {m}회 보면 영구 해금","adTrialHint":"광고 1회 · 24시간 체험","adProgToast":"광고 해금 진행 {n}/{m}","ariaAd":"광고 보고 해금",`);
patch('G9 en ad strings',
`"unlockedSkin":"New skin unlocked: {n}",`,
`"unlockedSkin":"New skin unlocked: {n}","adProg":"Ads {n}/{m}","adUnlockHint":"Watch {m} ads to unlock for good","adTrialHint":"1 ad · 24-hour trial","adProgToast":"Ad unlock {n}/{m}","ariaAd":"Unlock by watching an ad",`);
patch('G9 ko skinsSub',
`"skinsSub":"성능은 모두 같지만 기체와 트레일, 광채가 달라집니다. 별과 기록으로 열리는 스킨, 프리즘으로 사는 스킨이 있습니다."`,
`"skinsSub":"성능은 모두 같지만 기체와 트레일, 광채가 달라집니다. 별과 기록으로 열리는 스킨, 프리즘으로 사거나 광고를 보고 여는 스킨이 있습니다."`);
patch('G9 en skinsSub',
`"skinsSub":"Skins don't affect how you fly. Some unlock with stars and records, the rest are bought with prisms."`,
`"skinsSub":"Skins don't affect how you fly. Some unlock with stars and records, the rest are bought with prisms or unlocked by watching ads."`);

/* ───────── G10. SAVE: adv(스킨별 광고 시청 횟수) 필드 — 추가만, 기존 필드·SKEY 무변경. padSave 로 길이 보정(마이그레이션) ───────── */
patch('G10 DEF adv',
`  spent:0,buyC:[],mig:0};`,
`  spent:0,buyC:[],mig:0,
  /* ★2026-08-30 광고 해금 차등. adv[i] = 스킨 i 에 «유효 시청»(userEarnedReward)된 광고 횟수.
     SKINS[i].ad 에 도달하면 save.skins[i]=true 로 영구 해금. 옛 저장본엔 없으므로 아래 padSave 가 0 으로 채운다. */
  adv:[]};`);
patch('G10 pad adv',
`save.buyC=padSave(save.buyC,COURSES.length,false);`,
`save.buyC=padSave(save.buyC,COURSES.length,false);
save.adv=padSave(save.adv,SKINS.length,0);`);

/* ───────── G11. 광고 시청 훅 + 카드 진행도 ───────── */
patch('G11 __neonAdView hook',
`if(typeof window!=='undefined')window.__neonRefreshSkins=buildSkins;`,
`if(typeof window!=='undefined')window.__neonRefreshSkins=buildSkins;
/* 2차(2026-08-30) 광고 해금 차등. 필요 횟수 = SKINS[i].ad(가격 비례, 표에서 관리). 프리즘 스킨이 아니면 0. */
function skinAdViews(i){const S=SKINS[i];return(S&&S.req&&S.req.k==="prisms")?(S.ad|0):0}
/* tf() 는 {n} 하나만 치환한다 — 진행도 문구는 {n}/{m} 두 자리라 전용 포맷터. */
function adFmt(k,n,m){return String(t(k)).replace("{n}",n).replace("{m}",m)}
/* skinTrial.ts 가 «userEarnedReward 를 받은 뒤에만» 부른다(로드 실패·중도 이탈은 여기까지 안 온다).
   반환: null = 이 스킨은 횟수제 대상이 아님(achievement 스킨 → 호출부가 기존 24h 체험을 준다)
         {done:false,n,m} = 진행도 저장 / {done:true} = 영구 해금 완료. 절대 throw 하지 않는다. */
window.__neonAdView=function(i){
  try{
    i=i|0;const S=SKINS[i],m=skinAdViews(i);
    if(!S||m<=0)return null;
    if(save.skins[i])return{done:true};
    const names=t("skinNames");
    save.adv[i]=(save.adv[i]|0)+1;
    if(save.adv[i]>=m){
      save.skins[i]=true;persist();
      track("skin_ad_unlock",{skin:i,views:m,price:skinPrice(i)});
      SFX.unlock();toast(tf("unlockedSkin",names[i]));
      buildSkins();refreshTitle();
      return{done:true};
    }
    persist();
    track("skin_ad_view",{skin:i,views:save.adv[i],need:m});
    SFX.prism();toast(adFmt("adProgToast",save.adv[i],m));
    buildSkins();
    return{done:false,n:save.adv[i],m:m};
  }catch(_){return null}
};
/* 카드 안 진행도 줄: 채워진 칸 n/m + 텍스트. 표시 여부(hidden)는 skinTrial.ts 가 광고 가용성으로 정한다. */
function adProgRow(i){
  const m=skinAdViews(i),n=Math.min(m,save.adv[i]|0);
  let cells="";for(let k=0;k<m;k++)cells+='<i class="'+(k<n?"on":"")+'"></i>';
  return'<span class="adprog" hidden><span class="cells">'+cells+'</span><span class="lbl">'+adFmt("adProg",n,m)+"</span></span>";
}`);
patch('G11 card rows',
`      (forSale?priceRow("s",i,price):"");
    b.addEventListener("click",()=>{
      if(forSale){tapBuy("s",i,price,names[i]);return}`,
`      (forSale?priceRow("s",i,price):"")+
      (forSale&&skinAdViews(i)>0?adProgRow(i):(un?"":'<span class="adprog trial" hidden><span class="lbl">'+t("adTrialHint")+"</span></span>"));
    b.addEventListener("click",()=>{
      if(forSale){tapBuy("s",i,price,names[i]);return}`);
patch('G11 badge aria',
`      badge.hidden=true;badge.setAttribute("aria-label",t("skinsT"));`,
`      badge.hidden=true;
      badge.setAttribute("aria-label",skinAdViews(i)>0?adFmt("adUnlockHint",0,skinAdViews(i))+" · "+adFmt("adProg",Math.min(skinAdViews(i),save.adv[i]|0),skinAdViews(i)):t("adTrialHint"));`);

/* ───────── 마무리 ───────── */
if (crlf) js = js.replace(/\n/g, '\r\n');
writeFileSync(FILE, js);
console.log('patched (2차) →', FILE);
for (const l of log) console.log('  ✓', l);
