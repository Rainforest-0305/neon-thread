(() => {
"use strict";
const I18N={"ko":{"name":"KO","nameFull":"한국어","title":"네온 스레드","kicker":"버튼 하나 · 완벽한 한 줄","intro":"누르면 상승, 떼면 하강. 손수 설계한 코스 열다섯 개를 꿰고, 코어 가디언을 부수고, 새벽까지 선을 끊지 마세요.","ariaGame":"네온 스레드 아케이드 코스","ariaSound":"소리 켜기/끄기","ariaPause":"게임 일시정지","ariaResume":"게임 계속하기","ariaLang":"언어 선택","play":"시작하기","coursesT":"코스","skinsT":"스킨","howtoT":"조작법","back":"뒤로","resume":"계속하기","restart":"처음부터","retry":"다시하기","nextCourse":"다음 코스","toCourses":"코스 목록","quit":"그만두기","diff":"난이도","dEasy":"여유","dNormal":"표준","dHard":"극한","diffNote":"난이도에 따라 속도와 통로 폭, 장애물 밀도, 불씨 개수가 달라집니다.","locked":"잠김","equip":"장착","equipped":"장착됨","best":"최고","score":"점수","prisms":"프리즘","distanceL":"거리","comboL":"콤보","maxCombo":"최고 콤보","nearMissL":"니어미스","accuracy":"정확도","starsL":"별","livesL":"불씨","zoneL":"구역","clearTitle":"코스 클리어!","failTitle":"선이 끊겼다","resultKicker":"이번 판 기록","newRecord":"신기록","clearedTag":"클리어","hold":"누르면 상승","release":"떼면 하강","paused":"일시정지","pauseKicker":"잠깐 숨 고르기","resumeHint":"P를 누르거나 계속하기를 터치하세요.","bossWarn":"코어 가디언 접근","bossDown":"가디언 격파","bossHP":"가디언","boostGet":"부스트","invertOn":"조작 반전","tunnelWarn":"좁은 터널","forkHint":"갈래길 선택","laserWarn":"레이저 격자","reqFree":"처음부터 사용 가능","reqPrisms":"프리즘 {n}개로 구매","walletL":"보유 프리즘","buyBtn":"구매","buyConfirm":"확인","shortBy":"{n} 부족","shortToast":"프리즘이 {n}개 모자랍니다","boughtToast":"{n} 구매 완료","prismOnly":"프리즘 전용","canBuyN":"구매 가능 {n}개","confirmHint":"한 번 더 누르면 구매됩니다","reqStars":"별 {n}개 획득","reqCourse":"{n} 클리어","reqAll":"모든 코스 클리어","reqEndless":"무한 표류에서 {n} m 도달","totalPrisms":"프리즘","totalStars":"별","totalRuns":"판수","bestOverall":"최고 점수","lengthL":"길이","endlessBestL":"최장 거리","coursesHead":"코스","coursesSub":"코스를 클리어하면 다음 코스가 열립니다. 마지막 세 코스는 프리즘으로만 열립니다.","skinsHead":"스킨","skinsSub":"성능은 모두 같지만 기체와 트레일, 광채가 달라집니다. 별과 기록으로 열리는 스킨, 프리즘으로 사거나 광고를 보고 여는 스킨이 있습니다.","howHead":"조작법","codexHead":"장애물 도감","langHead":"언어","unlockedCourse":"새 코스 해금: {n}","unlockedSkin":"새 스킨 해금: {n}","adProg":"광고 {n}/{m}","adUnlockHint":"광고 {m}회 보면 영구 해금","adTrialHint":"광고 1회 · 24시간 체험","adProgToast":"광고 해금 진행 {n}/{m}","ariaAd":"광고 보고 해금","trialTag":"체험 중","lockedToast":"아직 잠겨 있습니다: {n}","resonanceHint":"리듬을 맞추세요","soundOn":"소리 켜짐","soundOff":"소리 꺼짐","h1":"누르고 있으면 상승, 떼면 그대로 하강합니다. 중력은 쉬지 않으니 짧게 끊어 누르세요.","h2":"마우스 버튼이나 화면 아무 곳을 눌러도 똑같이 동작합니다.","hPause":"일시정지","hRestart":"처음부터 다시 시작","rulesHead":"점수 규칙","ruleCombo":"장애물을 꿰고 프리즘을 모아 콤보를 이어가면 점수 배율이 커집니다.","courseNames":["새벽 회로","크롬 시장","레이저 주조소","텅 빈 암초","정점의 첨탑","무한 표류","폭풍 회랑","용암 나선","일식 심장","공명 협곡","메아리 지대","박동 신전","화음 종극","심연 관문","영도 회랑","최후의 실"],"courseDesc":["파동 관문과 떠다니는 프리즘을 지나는 가벼운 첫 바퀴.","왕복 관문과 회전 로터가 시장 골목을 가득 메웁니다.","녹아내린 바닥 위, 촘촘한 레이저 격자와 무너지는 석판.","좁은 터널과 추적 드론, 두 갈래로 갈라지는 길.","모든 장애물이 한꺼번에, 그리고 정상에는 가디언이.","결승선은 없습니다. 선은 갈수록 팽팽해질 뿐.","번개 격자 사이로 관문이 좁아집니다. 폭은 줄고, 속도는 오릅니다.","달아오른 지맥에서 오로라까지, 쉴 틈 없이 감아 오르는 나선.","가장 좁고 가장 빠른 마지막 실. 숨 돌릴 틈이 없습니다.","누르고 떼는 리듬으로 여는 공명문이 처음 등장합니다.","메아리치는 공명문이 기존 장애물 사이사이에 촘촘히 박힙니다.","좁아진 통로 곳곳에서 공명문이 리듬을 시험합니다.","가장 빠르고 가장 촘촘한 공명의 마지막 시험대.","빛이 닿지 않는 구간에서 관문과 추적 드론이 동시에 조여옵니다.","속도는 최고, 통로는 최소. 한 번의 망설임도 허용되지 않습니다.","지금까지 만난 모든 장애물이 마지막 실 하나 위에 올라옵니다."],"zoneNames":["한밤의 항구","보랏빛 아케이드","호박빛 사구","옥빛 회로","빙하 저장고","용암 지맥","폭풍 격자","산호 심해","데이터 개화","녹슨 협곡","오로라 평원","일식 코어"],"skinNames":["스파크","엠버","프로스트","펄스","볼텍스","헤일로","보이드","오로라","퀘이사","노마드","타이탄","세이렌","미라주","스펙터","옵시디언","네뷸라","선다운","코멧","이클립스","마그마","프리즘"],"hazardNames":["파동 관문","왕복 관문","회전 로터","레이저 격자","추적 드론","좁은 터널","붕괴 석판","부스트 링","반전 필드","갈래길","코어 가디언","공명문"],"hazardDesc":["두 기둥 사이의 틈을 꿰세요.","틈이 위아래로 움직입니다. 리듬을 읽으세요.","중심축을 도는 막대. 진입 타이밍이 핵심입니다.","빔이 켜져도 틈새 안이면 안전합니다. 틈새 높이에 맞춰 그대로 유지하세요.","지금 높이를 그대로 따라옵니다. 최대한 늦게 높이를 바꾸세요.","길고 좁은 통로. 아주 짧게만 끊어 치세요.","단단했다가 무너지고 다시 생겨납니다.","공짜 속도와 보너스 점수. 그대로 통과하세요.","보랏빛 안개 안에선 조작이 반대로 됩니다.","두 갈래길. 좁은 쪽에 프리즘이 더 많습니다.","코스의 보스. 고리를 통과해 코어를 부수세요.","누르고 떼기를 리듬에 맞춰 두 번 반복해 문을 여세요."]},"en":{"name":"EN","nameFull":"English","title":"Neon Thread","kicker":"ONE BUTTON · ONE PERFECT LINE","intro":"Hold to rise, release to fall. Thread fifteen hand-built courses, break the Core Guardian and keep your line unbroken until dawn.","ariaGame":"Neon Thread arcade course","ariaSound":"Toggle sound","ariaPause":"Pause game","ariaResume":"Resume game","ariaLang":"Choose language","play":"Play","coursesT":"Courses","skinsT":"Skins","howtoT":"How to play","back":"Back","resume":"Resume","restart":"Restart","retry":"Try again","nextCourse":"Next course","toCourses":"Course list","quit":"Quit run","diff":"Difficulty","dEasy":"Relaxed","dNormal":"Standard","dHard":"Severe","diffNote":"Difficulty changes speed, gap width, hazard density and how many sparks you carry.","locked":"Locked","equip":"Equip","equipped":"Equipped","best":"Best","score":"Score","prisms":"Prisms","distanceL":"Distance","comboL":"Combo","maxCombo":"Top combo","nearMissL":"Near misses","accuracy":"Accuracy","starsL":"Stars","livesL":"Sparks","zoneL":"Zone","clearTitle":"Course clear!","failTitle":"Thread broken","resultKicker":"RUN REPORT","newRecord":"New record","clearedTag":"Cleared","hold":"HOLD TO RISE","release":"RELEASE TO FALL","paused":"Paused","pauseKicker":"TAKE A BREATH","resumeHint":"Press P or tap Resume to keep flying.","bossWarn":"CORE GUARDIAN INCOMING","bossDown":"GUARDIAN DOWN","bossHP":"GUARDIAN","boostGet":"BOOST","invertOn":"CONTROLS INVERTED","tunnelWarn":"NARROW TUNNEL","forkHint":"PICK A LANE","laserWarn":"LASER GRID","reqFree":"Available from the start","reqPrisms":"Buy for {n} prisms","walletL":"Your prisms","buyBtn":"Buy","buyConfirm":"Confirm","shortBy":"{n} short","shortToast":"You need {n} more prisms","boughtToast":"Purchased: {n}","prismOnly":"Prism only","canBuyN":"{n} available to buy","confirmHint":"Tap again to buy","reqStars":"Earn {n} stars","reqCourse":"Clear course: {n}","reqAll":"Clear every course","reqEndless":"Reach {n} m in Endless Drift","totalPrisms":"Prisms","totalStars":"Stars","totalRuns":"Runs","bestOverall":"Best score","lengthL":"Length","endlessBestL":"Best distance","coursesHead":"Courses","coursesSub":"Clear a course to unlock the next one. The last three courses open with prisms only.","skinsHead":"Skins","skinsSub":"Skins don't affect how you fly. Some unlock with stars and records, the rest are bought with prisms or unlocked by watching ads.","howHead":"How to play","codexHead":"Hazard codex","langHead":"Language","unlockedCourse":"New course unlocked: {n}","unlockedSkin":"New skin unlocked: {n}","adProg":"Ads {n}/{m}","adUnlockHint":"Watch {m} ads to unlock for good","adTrialHint":"1 ad · 24-hour trial","adProgToast":"Ad unlock {n}/{m}","ariaAd":"Unlock by watching an ad","trialTag":"Trial","lockedToast":"Still locked: {n}","resonanceHint":"MATCH THE RHYTHM","soundOn":"Sound on","soundOff":"Sound off","h1":"Hold to rise, release to fall. Gravity never rests, so fly with short holds.","h2":"You can also hold the mouse button or touch anywhere on the screen.","hPause":"Pause","hRestart":"Restart from the beginning","rulesHead":"Scoring","ruleCombo":"Thread every hazard, grab prisms and chain your combo for a bigger multiplier.","courseNames":["Dawn Circuit","Chrome Bazaar","Laser Foundry","Hollow Reef","Zenith Spire","Endless Drift","Storm Gallery","Magma Helix","Eclipse Heart","Resonance Canyon","Echo Field","Pulse Temple","Harmonic Finale","Abyss Gate","Zero Corridor","Last Thread"],"courseDesc":["A gentle opening lap through pulse gates and drifting prisms.","Shuttle gates and spinning rotors crowd the market lanes.","Laser grids and crumbling slabs above the molten floor.","Narrow tunnels, hunter drones and forked lanes.","Every hazard at once, then the Guardian at the summit.","No finish line. The thread only gets tighter.","Tighter gates strung between lightning lattices. Less room, more speed.","A relentless climb from the magma veins up into the aurora.","The tightest, fastest thread of all. Nothing here gives you a breath.","The first resonance gates open only to a hold-release rhythm.","Echoing resonance gates thread tightly between the old hazards.","Resonance gates test your rhythm through a narrowing corridor.","The fastest, densest test of resonance - the final gauntlet.","Gates and hunter drones close in together where the light stops reaching.","Top speed, minimum clearance. Not one moment of hesitation is allowed.","Every hazard you have ever met, stacked onto one final thread."],"zoneNames":["Midnight Harbor","Violet Arcade","Amber Dunes","Jade Circuit","Glacier Vault","Magma Vein","Storm Lattice","Coral Depths","Data Bloom","Rust Canyon","Aurora Field","Eclipse Core"],"skinNames":["Spark","Ember","Frost","Pulse","Vortex","Halo","Void","Aurora","Quasar","Nomad","Titan","Siren","Mirage","Spectre","Obsidian","Nebula","Sundown","Comet","Eclipse","Magma","Prism"],"hazardNames":["Pulse gate","Shuttle gate","Rotor bar","Laser grid","Hunter drone","Narrow tunnel","Crumbling slab","Boost ring","Inversion field","Fork lane","Core Guardian","Resonance Gate"],"hazardDesc":["Thread the gap between the two pillars.","The gap slides up and down. Read its rhythm.","A bar spinning around its hub. Time your entry.","The beam burns everywhere except its gap. Line up with the gap and stay in it.","It locks onto your height. Change height at the last moment.","A long, tight corridor. Short holds only.","Solid at first, then it crumbles away, then it re-forms.","Free speed and bonus points. Fly through it.","Inside the violet haze your controls flip.","Two lanes. The tight one hides more prisms.","Course boss. Fly through its rings to break its core.","Hold and release twice, in rhythm, to open the gate."]}};
const LANG_ORDER=['ko','en'];
/* ============================ SHELL / STORAGE ============================ */
let curLang='ko';
function t(k){const L=I18N[curLang]||I18N.ko;const v=L[k];return v!==undefined?v:I18N.en[k]}
function tf(k,n){return String(t(k)).replace("{n}",n)}
const $=id=>document.getElementById(id);
const canvas=$("game");
/* 그래픽 파일럿(2026-08-29): 블룸 후처리 레이어(public/game/neon-post.js). 있으면 세계는
   POST 의 오프스크린 scene 캔버스에 그리고 #game 은 HUD 전용 «투명» 캔버스가 된다(글자는
   안 번진다). 없으면(WebGL 불가·?bloom=off) 예전처럼 #game 하나에 그린다. ctx 는 draw() 가
   프레임마다 두 컨텍스트 사이를 오가므로 let 이다 — 다른 코드는 그대로 ctx 만 쓴다. */
const POST=(typeof window!=="undefined"&&window.NeonPost&&window.NeonPost.init(canvas))?window.NeonPost:null;
const ctxMain=canvas.getContext("2d",{alpha:!!POST});
let ctx=ctxMain;
const HUD_FONT='"Chakra Petch",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif';
/* 시각 전용 난수 — 코스 생성이 쓰는 시드 난수(rnd) 와 «분리». 이펙트가 시드 스트림을 먹지 않는다. */
let vs=0x9e3779b9;function vr(){vs^=vs<<13;vs>>>=0;vs^=vs>>>17;vs^=vs<<5;vs>>>=0;return vs/4294967296}
const view={w:innerWidth,h:innerHeight,dpr:1,small:false};
let PX=340;
function resize(){
  view.w=Math.max(240,innerWidth);view.h=Math.max(240,innerHeight);
  view.dpr=Math.min(devicePixelRatio||1,2);
  if(view.w*view.h>1300000)view.dpr=Math.min(view.dpr,1.5);
  view.small=view.w<620;
  canvas.width=Math.round(view.w*view.dpr);canvas.height=Math.round(view.h*view.dpr);
  canvas.style.width=view.w+"px";canvas.style.height=view.h+"px";
  ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
  PX=Math.round(Math.max(72,Math.min(view.w*0.25,260)));
}
/* Reaction budget: the ship sits at PX, hazards enter from the right edge, so the
   raw look-ahead is (view.w-PX) pixels. On a 360px phone that is ~4.4x shorter than
   on a 1440px desktop. WS compresses world spacing AND world speed by the same
   factor, so look-ahead measured in SECONDS stays comparable on every width while
   the seeded layout, obstacle count and run duration stay identical. WS===1 on
   desktop, so wide screens are unchanged. */
let WS=1;
function worldScale(){const reach=view.w-PX;return Math.max(.55,Math.min(1,reach/1180))}
addEventListener("resize",resize);addEventListener("orientationchange",resize);resize();

const SKEY="neonThread_v3";
const DEF={lang:null,diff:1,skin:0,skins:[true,false,false,false,false,false,false,false,false,false],
  stars:[0,0,0,0,0],clear:[false,false,false,false,false],bestScore:[0,0,0,0,0,0],
  prisms:0,runs:0,endlessBest:0,sound:true,
  /* ★2026-08-24 프리즘 화폐화. ⛔SKEY(neonThread_v3)도 기존 필드도 안 바꾼다 - 추가만.
     save.prisms 는 지금까지처럼 «누적»이고 절대 줄지 않는다. 쓴 만큼은 spent 에
     쌓고 지갑 잔액 = prisms - spent 로 «유도»한다. 이 구조라서 구버전으로
     롤백해도 prisms 는 원래 의미 그대로 읽히고, 신버전이 처음 뜰 때 spent 는
     0 이라 잔액이 곧 «누적 전액»이 된다 = 기존 유저가 1개도 손해보지 않는다. */
  spent:0,buyC:[],mig:0,
  /* ★2026-08-30 광고 해금 차등. adv[i] = 스킨 i 에 «유효 시청»(userEarnedReward)된 광고 횟수.
     SKINS[i].ad 에 도달하면 save.skins[i]=true 로 영구 해금. 옛 저장본엔 없으므로 아래 padSave 가 0 으로 채운다. */
  adv:[]};
let save=JSON.parse(JSON.stringify(DEF));
(function load(){
  try{
    const raw=localStorage.getItem(SKEY);
    if(raw){const o=JSON.parse(raw);if(o&&typeof o==="object")for(const k in DEF){
      if(o[k]===undefined)continue;
      /* DEF.lang is null, whose typeof is "object", so a stored language string
         would never match the plain typeof test and the player's chosen
         language was silently dropped on every reload. */
      if(DEF[k]===null){if(typeof o[k]==="string")save[k]=o[k];continue}
      if(typeof o[k]===typeof DEF[k])save[k]=o[k];
    }}
    if(!Array.isArray(save.skins))save.skins=DEF.skins.slice();
    if(!Array.isArray(save.stars))save.stars=[];
    if(!Array.isArray(save.clear))save.clear=[];
    if(!Array.isArray(save.bestScore))save.bestScore=[];
    save.skins[0]=true;
  }catch(_){}
})();
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(_){}try{if(typeof window!=='undefined'&&window.__nativeStorageMirror)window.__nativeStorageMirror(SKEY,JSON.stringify(save))}catch(_){}}
/* 프로모션 「도전하기」 훅(2026-08-29). 정본: 12=화음 종극(300원) · 15=최후의 실(500원).
   「도전」= 그 코스의 플레이가 «시작»되는 순간(startRun 끝) 1회. 클리어 여부와 무관.
   ⛔소급 금지(President 2026-08-29): 이 버전을 «처음 켤 때» 이미 그 코스를 해금·플레이한
   유저는 래퍼가 prior 로 기록해 두고 지급하지 않는다. 지급 호출 자체는 래퍼
   (src/toss/promotion.ts)가 startRun 경로에서만 한다 — 부팅 경로엔 지급 호출이 없다
   (promoNotifyBaseline 은 «기록만» 시킨다).
   ⛔save 무접촉 — 읽기만 한다. neonThread_v3 · mig 그대로. ⛔절대 throw 하지 않는다.
   ⛔TESTONLY 빌드는 scripts/promo_testonly_patch.mjs 가 아래 두 상수만 바꾼다
   (PROMO_ENTER_COURSES=null → «순서 모드»: 저장 상태와 무관하게 이 세션의 첫 플레이 시작이
   harmonic, 두 번째(재시작·다른 코스 포함)가 lastThread — President 기기 테스트용.
   PROMO_IGNORE_PRIOR=true → 소급 차단 해제). 정본은 반드시 {12,15} · false 다 —
   정본에서 순서 모드 분기는 «죽은 코드»다(검사기가 상수를 대조한다). */
const PROMO_ENTER_COURSES={12:"harmonic",15:"lastThread"};
const PROMO_IGNORE_PRIOR=false;
let promoRunSeq=0;
function promoPlayedBefore(ci){try{return !!(save.clear[ci]||(save.stars[ci]|0)>0||(save.bestScore[ci]|0)>0)}catch(_){return false}}
function promoNotifyEnter(ci){try{let slot;if(PROMO_ENTER_COURSES){slot=PROMO_ENTER_COURSES[ci]}else{promoRunSeq++;slot=promoRunSeq===1?"harmonic":"lastThread"}if(!slot)return;if(typeof window!=="undefined"&&typeof window.__ntPromoCourseEnter==="function")window.__ntPromoCourseEnter(slot,{course:ci,played:!PROMO_IGNORE_PRIOR&&promoPlayedBefore(ci)})}catch(_){}}
/* 프로모션 「스킨 10종 모으기」 훅(2026-09-01, 50원). 이 함수는 «세기만» 한다 —
   need(기본 10) 비교·소급 기준선·코드별 기록·세션 락·브릿지 호출은 전부 래퍼(src/toss/promotion.ts)다.
   ⛔save 무접촉(읽기만) · ⛔절대 throw 하지 않는다 · ⛔부팅/화면 갱신 경로를 막지 않는다.
   ★세는 기준은 skinUnlocked(i) — 「영구 해금」이다. 광고 24h 체험(skinTrial.ts 의 임시 해금)은
     save.skins 에 안 들어가므로 여기 안 잡힌다(체험으로 미션이 뚫리면 안 된다).
   ★boot=1 은 «소급 기준선» 신호다(President 2026-09-01 「프로모션 개설 전에 이미 달성한
     사람에게는 지급하지 않도록」). 래퍼가 이때는 기록만 하고 지급을 «절대» 걸지 않는다.
   호출 지점 3곳: 부팅(G16, boot=1) · buildSkins() 끝(G17, 구매·광고해금·장착) · showResult() 첫줄(G18, achievement). */
function promoNotifySkins(boot){try{if(typeof window==="undefined"||typeof window.__ntPromoSkins!=="function")return;let n=0;for(let i=0;i<SKINS.length;i++){try{if(skinUnlocked(i))n++}catch(_){}}window.__ntPromoSkins(n,!!boot)}catch(_){}}
function promoNotifyBaseline(){try{if(typeof window==="undefined"||typeof window.__ntPromoBaseline!=="function")return;const list=[];for(const k in PROMO_ENTER_COURSES){const ci=+k;list.push({slot:PROMO_ENTER_COURSES[k],course:ci,prior:!PROMO_IGNORE_PRIOR&&(courseUnlocked(ci)||promoPlayedBefore(ci))})}window.__ntPromoBaseline(list)}catch(_){}}

/* 계측(⑤, 2026-08-22). game.js 자체는 window.__neonTrack 을 직접 부르지 않고
   이 로컬 래퍼를 거친다(src/analyticsBoot.ts 가 아직 안 붙었어도 조용히
   무시된다 — 로드 순서 무관, persist()의 __nativeStorageMirror 훅과 같은
   패턴). ⛔개인정보 없음 — params 엔 코스 인덱스·승패·화면id 같은 게임
   내부 상태만 싣는다. 매 프레임 호출 금지 — 아래 호출부는 전부 상태전이
   1회성 지점(startRun/endRun/showScreen/toMenu)뿐이다. */
/* ★훅 부재 감지(3차검토 반영, src/analyticsBoot.ts 상단 주석 참고) — 이 래퍼가
   window.__neonTrack 부재로 조용히 no-op 되는 것 자체는 «막지 않는다»(그게
   이 함수의 안전장치 목적이다: 계측이 게임을 막으면 안 된다). 대신
   analyticsBoot.ts 의 app_enter 가 «세션당 항상 1건» 나가야 하는 카나리아라
   그게 0건이면 훅이 안 붙은 것으로 역추정 가능하게 설계했다 — 여기서
   또 경고를 띄우지 않는 이유(⛔새 모달·콘솔 스팸 금지, 감지는 수신 측 책임). */
function track(name,params){
  try{if(typeof window!=='undefined'&&window.__neonTrack)window.__neonTrack(name,params||{})}
  catch(e){/* 계측 실패가 게임을 막으면 안 된다 */}
}
let __ntRunNo=0,__ntRunStartedAt=0;

/* ============================ AUDIO ============================ */
let audio=null;
function ac(){
  if(!save.sound)return null;
  try{ if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();
       if(audio.state==="suspended")audio.resume(); return audio; }catch(_){return null}
}
function tone(freq,dur,type,vol,slide){
  if(!save.sound)return;const a=ac();if(!a)return;
  try{
    const o=a.createOscillator(),g=a.createGain(),now=a.currentTime;
    o.type=type||"sine";o.frequency.setValueAtTime(freq,now);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),now+dur);
    g.gain.setValueAtTime(0.0001,now);g.gain.exponentialRampToValueAtTime(vol||.03,now+.008);
    g.gain.exponentialRampToValueAtTime(.0001,now+dur);
    o.connect(g).connect(a.destination);o.start(now);o.stop(now+dur+.02);
  }catch(_){}
}
function noise(dur,vol){
  if(!save.sound)return;const a=ac();if(!a)return;
  try{
    const n=Math.floor(a.sampleRate*dur),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();
    f.type="lowpass";f.frequency.value=1400;s.buffer=buf;g.gain.value=vol||.05;
    s.connect(f).connect(g).connect(a.destination);s.start();
  }catch(_){}
}
/* ZzFX — Zuper Zmall Zound Zynth (Micro Edition). MIT License, Copyright 2019 Frank Force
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

/* ============================ BGM (synthesised, no files) ============================ */
/* One WebAudio voice-set scheduled 0.4s ahead from the main loop. Starts only after
   the first user gesture, follows the sound toggle, and stops with visibilitychange.
   Mixed below every SFX gain so hits and pickups always cut through.
   ★2026-08-23 President 실기기 지적("배경음악이 없다") — 이 시스템 자체는
   원작 게임에 이미 있었다(새로 만든 게 아님, [실측] 확인). 원인은 부재가
   아니라 «주파수 배치»였다: 게인이 큰 성분(베이스)이 root-12(=55~73Hz, 폰
   스피커가 재생 못 하는 서브베이스 대역)에 몰려있고, 폰 스피커가 잘
   재생하는 중역(아르페지오, 원래 220~660Hz대)은 게인이 .0075~.01로 지나치게
   작았다 — "울리긴 하는데 안 들린다".
   ★2026-08-23 재수정(Chief 교정) — 1차 수정은 베이스를 한 옥타브 올리면서
   «게인도 같이 올려»(.022→.052) 전대역 시간영역 RMS 로는 개선처럼 보였지만,
   대역제한 측정(20~200Hz vs 300~8000Hz, getFloatFrequencyData 기반)으로
   재보니 저역이 +86%, 정작 폰스피커가 재생하는 중역은 +12%에 그쳤다 —
   "더 커진 저역이 전대역 숫자를 밀어올린 착시"였다(Chief 예측 그대로 적중).
   ⇒ 방향을 바꿔 **베이스 게인은 원래보다 «낮춘다»**(.030/.022 → .022/.016,
   저역 예산을 일부러 줄임), **패드는 root+7(저역대 근처)→root+24(두 옥타브
   위, 항상 300Hz 이상)로 재배치**, **아르페지오 게인은 원래의 3~4배로
   대폭 인상**(.0075→.026 live, .010→.028 menu) — 저역을 줄이고 중고역을
   크게 올리는 형태로 재설계. 대역별 전/후 RMS 실측 증거는 _HANDOVER.md 참고. */
const BGM={on:false,started:false,next:0,step:0,bus:null,lp:null};
const BGM_SPB=60/104/2;            /* eighth notes at 104 BPM */
const BGM_ROOT=[0,0,-4,-4,-2,-2,3,3];  /* semitone offsets, 8-bar loop */
const BGM_ARP=[0,7,12,7,3,10,12,15];
function bgmHz(semi){return 110*Math.pow(2,semi/12)}
function bgmInit(){
  const a=ac();if(!a)return null;
  if(!BGM.bus){
    BGM.bus=a.createGain();BGM.bus.gain.value=0.0001;
    BGM.lp=a.createBiquadFilter();BGM.lp.type="lowpass";BGM.lp.frequency.value=1800;
    BGM.bus.connect(BGM.lp).connect(a.destination);
  }
  return a;
}
function bgmStart(){
  if(!save.sound)return;
  const a=bgmInit();if(!a)return;
  BGM.started=true;
  if(BGM.on)return;
  BGM.on=true;BGM.next=a.currentTime+.08;
  try{BGM.bus.gain.cancelScheduledValues(a.currentTime);
      BGM.bus.gain.setValueAtTime(0.0001,a.currentTime);
      BGM.bus.gain.exponentialRampToValueAtTime(.9,a.currentTime+1.4)}catch(_){}
}
function bgmStop(){
  BGM.on=false;
  if(!BGM.bus||!audio)return;
  try{const t=audio.currentTime;BGM.bus.gain.cancelScheduledValues(t);
      BGM.bus.gain.setValueAtTime(Math.max(.0001,BGM.bus.gain.value),t);
      BGM.bus.gain.exponentialRampToValueAtTime(.0001,t+.35)}catch(_){}
}
function bgmVoice(a,t,freq,dur,type,vol){
  try{
    const o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(BGM.bus);o.start(t);o.stop(t+dur+.02);
  }catch(_){}
}
function bgmTick(){
  if(!BGM.on||!save.sound)return;
  const a=audio;if(!a||a.state!=="running")return;
  if(BGM.next<a.currentTime)BGM.next=a.currentTime+.05;
  let guard=0;
  while(BGM.next<a.currentTime+.4&&guard++<16){
    const st=BGM.step,bar=(st>>3)&7,root=BGM_ROOT[bar],t=BGM.next,live=state==="playing";
    if((st&1)===0)bgmVoice(a,t,bgmHz(root),.30,"triangle",live?.022:.016);
    if((st&7)===4)bgmVoice(a,t,bgmHz(root+24),.24,"sine",.034);
    if(live&&(st&1)===1)bgmVoice(a,t,bgmHz(root+12+BGM_ARP[st&7]),.13,"square",.026);
    if(!live&&(st&3)===2)bgmVoice(a,t,bgmHz(root+12+BGM_ARP[st&7]),.22,"sine",.028);
    BGM.step=(st+1)&63;BGM.next+=BGM_SPB;
  }
  try{BGM.lp.frequency.value=state==="playing"?(boss.on?2600:2100):1350}catch(_){}
}

/* ============================ RANDOM ============================ */
let rs=0x1f2e3d4c;
function seed(v){rs=(v>>>0)||1}
function rnd(){rs^=rs<<13;rs>>>=0;rs^=rs>>>17;rs^=rs<<5;rs>>>=0;return rs/4294967296}
function rr2(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)|0]}

/* ============================ THEMES (12 ZONES) ============================ */
/* 그래픽 파일럿(2026-08-29) 팔레트 규율(DESIGN.md §2): 하늘 3색은 보라~인디고~남색 안에서,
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
];
function bl(a,b,n){
  n=n<0?0:n>1?1:n;const av=parseInt(a.slice(1),16),bv=parseInt(b.slice(1),16);
  const r=((av>>16)*(1-n)+(bv>>16)*n)|0,g=((av>>8&255)*(1-n)+(bv>>8&255)*n)|0,l=((av&255)*(1-n)+(bv&255)*n)|0;
  return"#"+(1<<24|r<<16|g<<8|l).toString(16).slice(1);
}
const _rgbaCache={};
function rgba(hex,a){const k=hex+a;let v=_rgbaCache[k];if(v)return v;const n=parseInt(hex.slice(1),16);
  v="rgba("+(n>>16)+","+(n>>8&255)+","+(n&255)+","+a+")";if(Object.keys(_rgbaCache).length<900)_rgbaCache[k]=v;return v}

/* ============================ CONTENT TABLES ============================ */
const T={GATE:0,MGATE:1,ROTOR:2,LASER:3,DRONE:4,TUNNEL:5,CRUMBLE:6,BOOST:7,INVERT:8,FORK:9,RING:10,RESONANCE:11};
const COURSES=[
 {zones:[0,10,3],len:15000,spd:196,haz:[0,7,1,2],
  mix:{0:7,1:2.2,7:1.5,2:.8}},
 {zones:[1,8,6],len:17500,spd:212,haz:[1,2,9,8],
  mix:{0:4,1:3.2,2:2.6,9:1.4,8:1.1,7:1.1,6:.8}},
 {zones:[5,9,2],len:19500,spd:228,haz:[3,6,2,0],
  mix:{0:3,3:3.2,6:2.6,2:1.6,7:1.1,5:1.1,1:1.2}},
 {zones:[7,4,11],len:21000,spd:240,haz:[5,4,9,3],
  mix:{0:2.4,4:3,5:2.2,9:1.6,3:1.6,7:1,8:1,1:1.4}},
 {zones:[4,10,6,11],len:24000,spd:252,haz:[0,1,2,3,4,5],
  mix:{0:2,1:2,2:2,3:2,4:2,5:1.4,6:1.8,7:1.2,8:1.2,9:1.4}},
 {zones:[0,1,2,3,4,5,6,7,8,9,10,11],len:0,spd:206,haz:[0,1,2,3,4,5],
  mix:{0:4,1:2,2:1.6,3:1.4,4:1.4,5:1,6:1.2,7:1.2,8:.8,9:1}},
 /* Indices 6..8 were appended after the original five so that every stored index
    0..5 keeps the meaning it had in older saves; the menu draws COURSE_ORDER, not
    array order. gapK/spaceK/rings are optional and absent from courses 0..5, so
    those five run through exactly the same arithmetic they always did.
    Difficulty here is carried by gap width, speed and density rather than by
    hazard count: the measured raster cost is dominated by the inversion field
    (2.17ms, 13% of a 16.7ms frame) and the tunnel (1.10ms), while gates, rotors
    and drones cost 0.17-0.91ms, so a dense field of cheap hazards buys a much
    harder course for almost no extra raster. */
 {zones:[6,3,9],len:25500,spd:264,gapK:.92,spaceK:.96,rings:10,haz:[0,3,2,4],
  mix:{0:5,1:3,2:1.8,3:1,4:1.8,5:.5,6:.8,7:.9,8:.4,9:.4}},
 {zones:[5,2,10,6],len:27200,spd:272,gapK:.86,spaceK:.9,rings:11,haz:[3,6,4,2],
  mix:{0:3.8,1:3,2:2,3:1.3,4:2,5:.8,6:1.3,7:.8,8:.5,9:.5}},
 {zones:[8,4,7,11],len:29000,spd:280,gapK:.8,spaceK:.8,rings:12,haz:[1,4,3,0],
  mix:{0:4,1:3.2,2:2.2,3:1.4,4:2.2,5:.7,6:1.4,7:.7,8:.6,9:.5}},
 /* Indices 9..12 (2026-08-22, Chief-approved design). Same append-only rule as
    6..8: nothing about 0..8 changes. Hazard 11 (Resonance Gate) is new content
    and appears ONLY in these four - existing 8 courses' haz/mix are untouched
    (grep-verified below in the report). rings continue the strict-monotone
    ladder 9<10<11<12<13<14<15<16 the 2026-08-09 verification harness checks
    for (a strong-monotone assertion caught a wrong value once before - see
    course_add_decision_log.md - so this is deliberately continued, not reset). */
 {zones:[9,1,10],len:30800,spd:286,gapK:.80,spaceK:.80,rings:13,haz:[11,0,7,2],
  mix:{0:3.5,1:2.6,2:1.8,3:1.2,4:1.8,5:.6,6:1.2,7:.6,8:.5,9:.4,11:1.6}},
 {zones:[2,11,7,9],len:32600,spd:291,gapK:.78,spaceK:.77,rings:14,haz:[11,3,5,4],
  mix:{0:3,1:2.4,2:1.6,3:1.4,4:2,5:.9,6:1.2,7:.5,8:.5,9:.4,11:2.0}},
 {zones:[6,10,1,8],len:34500,spd:296,gapK:.76,spaceK:.74,rings:15,haz:[11,6,4,3],
  mix:{0:2.6,1:2.2,2:1.6,3:1.4,4:2,5:1,6:1.4,7:.4,8:.5,9:.3,11:2.4}},
 {zones:[4,9,11,0],len:36600,spd:302,gapK:.74,spaceK:.70,rings:16,haz:[11,0,4,9],
  mix:{0:2.4,1:2,2:1.4,3:1.2,4:1.8,5:1,6:1.2,7:.4,8:.5,9:.3,11:2.8}},
 /* Indices 13..15 (2026-08-24, President 지시 「프리즘으로만 살 수 있는 고급 맵」).
    Same append-only rule as 6..8 and 9..12: nothing about 0..12 changes.
    These three are the first courses that are NOT reached by clearing the
    previous one - they are bought with prisms (BONUS_COURSES / COURSE_PRICE
    below) and therefore sit outside PROGRESSION entirely, so starTotal(),
    defaultCourse() and the star-gated skins keep their existing denominators.
    Difficulty axis is the same draw-neutral one the 2026-08-09 cost regression
    picked out: gap width (gapK), spacing (spaceK) and speed - NOT the two
    expensive hazards. Inversion field (2.17ms/ea) stays at weight .4-.5 and
    the tunnel (1.10ms/ea) at .6-1.0, i.e. no higher than course 12 already
    carries. rings continue the strict-monotone ladder ...14<15<16<17<18<19.
    ★gapK floor safety: place() clamps every passable gap
    (GATE .132 / MGATE .150 / TUNNEL .182 / LASER .20 of view height), and at
    gapK<=.72 with hard->1 all four are ALREADY at the clamp on course 12.
    So these three cannot generate a narrower hole than the shipped hardest
    course - they are harder through density, speed and spacing, never through
    an impossible aperture. Verified by measurement, see report. */
 {zones:[11,5,8,2],len:38500,spd:308,gapK:.72,spaceK:.68,rings:17,haz:[11,4,1,3],
  mix:{0:2.4,1:2.2,2:1.5,3:1.3,4:2.2,5:.8,6:1.2,7:.4,8:.5,9:.3,11:2.6}},
 {zones:[7,3,10,6],len:40600,spd:314,gapK:.70,spaceK:.66,rings:18,haz:[11,1,2,4],
  mix:{0:2.2,1:2.4,2:1.8,3:1.2,4:2.2,5:.7,6:1.3,7:.4,8:.4,9:.3,11:2.6}},
 {zones:[9,6,11,8],len:43000,spd:320,gapK:.68,spaceK:.63,rings:19,haz:[11,0,3,6],
  mix:{0:2.6,1:2.2,2:1.6,3:1.5,4:2,5:.6,6:1.5,7:.4,8:.4,9:.3,11:3.0}}
];
const ENDLESS=5;
/* Menu order only. COURSES[] order is storage order and must not change, so the
   three added courses are placed here between the summit and Endless Drift, which
   is where their measured difficulty puts them. */
const COURSE_ORDER=[0,1,2,3,4,6,7,8,9,10,11,12,13,14,15,ENDLESS];
/* 프리즘으로만 열리는 코스. ⛔PROGRESSION 에는 넣지 않는다 - 넣는 순간
   starTotal() 의 분모(별 게이트 스킨 3/8/12)와 defaultCourse() 가 같이 움직여
   «기존 유저의 진행 판정»이 바뀐다. 별도 사다리로 둔다. */
const BONUS_COURSES=[13,14,15];
const COURSE_PRICE={13:700,14:1700,15:3200};
const DIFFS=[{spd:.86,gap:1.24,space:1.24,lives:4},{spd:1,gap:1,space:1,lives:3},{spd:1.17,gap:.85,space:.83,lives:3}];
const SKINS=[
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
/* Stored indices are range-checked against the real tables. A corrupted or
   forward-version save must never leave DIFFS[]/SKINS[] undefined, which used
   to throw on startRun (diff) or on every ship draw (skin). */
save.diff=Math.max(0,Math.min(DIFFS.length-1,save.diff|0));
save.skin=Math.max(0,Math.min(SKINS.length-1,save.skin|0));
/* Grow the per-course arrays to fit the current table instead of resetting them.
   Short (older) saves get the missing slots appended and keep every existing
   index; long (newer/downgraded) saves are left alone rather than truncated, so
   rolling a build back does not destroy progress either. */
function padSave(a,len,fill){
  if(!Array.isArray(a))a=[];
  while(a.length<len)a.push(fill);
  return a;
}
save.skins=padSave(save.skins,SKINS.length,false);save.skins[0]=true;
save.buyC=padSave(save.buyC,COURSES.length,false);
save.adv=padSave(save.adv,SKINS.length,0);
if(typeof save.spent!=="number"||!isFinite(save.spent)||save.spent<0)save.spent=0;
if(typeof save.mig!=="number"||!isFinite(save.mig)||save.mig<0)save.mig=0;
save.stars=padSave(save.stars,COURSES.length,0);
save.clear=padSave(save.clear,COURSES.length,false);
save.bestScore=padSave(save.bestScore,COURSES.length,0);
/* Unlock chain, written out instead of inferred from i-1, so courses appended to
   the end of COURSES[] can sit anywhere in the progression without disturbing the
   stored indices 0..5. Courses 6..8 hang off course 4, so the ladder now reads
   0-1-2-3-4-6-7-8 while index 5 (Endless Drift) stays out of the chain. */
const PROGRESSION=[0,1,2,3,4,6,7,8,9,10,11,12];
/* Frozen on purpose: "clear every course" keeps meaning the original five. If it
   tracked PROGRESSION, adding courses would re-lock a skin a player already owns. */
const ALL_CLEAR=[0,1,2,3,4];
function nextCourse(m){
  /* 보너스 코스는 자기들끼리 이어진다. showResult 가 courseUnlocked() 로 한 번 더
     거르므로, 아직 안 산 다음 코스면 「다음 코스」 버튼은 그대로 숨는다. */
  const b=BONUS_COURSES.indexOf(m);
  if(b>=0)return(b+1<BONUS_COURSES.length)?BONUS_COURSES[b+1]:-1;
  const k=PROGRESSION.indexOf(m);return(k>=0&&k+1<PROGRESSION.length)?PROGRESSION[k+1]:-1;
}
function starTotal(){let n=0;for(let i=0;i<PROGRESSION.length;i++)n+=save.stars[PROGRESSION[i]]||0;return n}
function courseUnlocked(i){
  if(courseOwned(i))return true;      /* 프리즘으로 산 코스 */
  if(isBonusCourse(i))return false;   /* 사기 전에는 클리어로 열리지 않는다 */
  if(i===ENDLESS)return !!save.clear[1];
  const k=PROGRESSION.indexOf(i);
  if(k<0)return false;
  if(k===0)return true;
  return !!save.clear[PROGRESSION[k-1]];
}
/* ============================ PRISM WALLET ============================ */
/* ko/en 둘 다 3자리 콤마다. 가격이 네 자리를 넘어가는 순간 「2600」과 「260」을
   눈으로 구분하기 어려워지는데, 이 화면은 그 오독이 곧 «돈»이다. */
function fmtN(n){return String(n|0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}
/* 누적(save.prisms)에서 쓴 만큼(save.spent)을 뺀 «잔액». 화면에 보이는 프리즘
   숫자와 구매 판정은 전부 이 값 하나를 쓴다. */
function prismBalance(){return Math.max(0,(save.prisms|0)-(save.spent|0))}
function skinPrice(i){const r=SKINS[i]&&SKINS[i].req;return(r&&r.k==="prisms")?r.n:0}
function coursePrice(i){return COURSE_PRICE[i]||0}
function courseOwned(i){return !!(save.buyC&&save.buyC[i])}
function isBonusCourse(i){return BONUS_COURSES.indexOf(i)>=0}
/* ☠️마이그레이션 (한 번만, 로드 직후). 프리즘이 「임계값」에서 「화폐」로 바뀌면서
   ⛔유저가 이미 «열어 둔» 스킨이 닫히는 사고가 날 수 있는 지점이다.
   규칙: 임계 조건을 이미 충족한 프리즘 스킨은 save.skins[i]=true 로 «영구 지급»하고,
   잔액은 누적값을 그대로 넘긴다(spent 가 0 이므로 자동). 둘 다 준다 - 손해 0.
   ★이 함수가 없으면: 누적 400 인 유저가 60/150/320 스킨 3종을 통째로 잃는다. */
/* ⛔대상은 «구판에 이미 있던» 프리즘 스킨 3종뿐이다. 신규 10..14 는 구판에
   존재한 적이 없으므로 「이미 가지고 있던 것」이 될 수 없다 - 여기에 끼면
   누적이 큰 고인물이 신규 상위 스킨 5종을 통째로 공짜로 가져간다(실측으로
   잡힌 결함, 2026-08-24). 인덱스로 못박아 앞으로 스킨을 더 붙여도 안 샌다. */
const LEGACY_PRISM_SKINS=[1,2,6];
const MIG_VER=1;
(function migratePrismWallet(){
  /* ⛔«한 번만» 돈다. 매 로드마다 돌면 신규 유저도 누적 320 을 넘기는 순간
     60/150/320 스킨 3종이 공짜가 되어 차감이 무의미해진다(실측으로 잡힌 결함). */
  if((save.mig|0)>=MIG_VER)return;
  let granted=0;
  for(const i of LEGACY_PRISM_SKINS){
    const r=SKINS[i]&&SKINS[i].req;
    if(r&&r.k==="prisms"&&!save.skins[i]&&(save.prisms|0)>=r.n){save.skins[i]=true;granted++}
  }
  save.mig=MIG_VER;
  persist();
})();
function skinUnlocked(i){
  if(save.skins[i])return true;
  const r=SKINS[i].req;
  if(r.k==="free")return true;
  /* ★프리즘 스킨은 이제 «구매»로만 소유한다(위 마이그레이션이 기존 충족분을
     이미 save.skins 에 영구 기록해 뒀다). 여기서 잔액과 비교해 true 를 주면
     사고 나서도 잔액만 있으면 공짜가 되어 차감 자체가 무의미해진다. */
  if(r.k==="prisms")return false;
  if(r.k==="stars")return starTotal()>=r.n;
  if(r.k==="course")return !!save.clear[r.n];
  if(r.k==="all")return ALL_CLEAR.every(function(i){return !!save.clear[i]});
  if(r.k==="endless")return save.endlessBest>=r.n;
  return false;
}
function skinReqText(i){
  const r=SKINS[i].req;
  if(r.k==="free")return t("reqFree");
  if(r.k==="prisms")return tf("reqPrisms",fmtN(r.n));
  if(r.k==="stars")return tf("reqStars",r.n);
  if(r.k==="course")return tf("reqCourse",t("courseNames")[r.n]);
  if(r.k==="all")return t("reqAll");
  if(r.k==="endless")return tf("reqEndless",r.n);
  return"";
}

/* ============================ WORLD ============================ */
const obs=[],shards=[],particles=[],trail=[],ripples=[];
let obsHead=0,genX=0,zoneSpan=6000;
let mode=0,diff=1,courseIdx=0,finishDistance=15000,baseSpeed=200;
let state="menu";
let distance=0,lives=3,score=0,combo=0,maxCombo=0,mult=1,collected=0,totalShards=0,passed=0,hitsTaken=0,nearMiss=0;
let holding=false,invuln=0,flash=0,shake=0,boostT=0,invertT=0,slowT=0,dying=0,runT=0,finished=false;
let curZone=0,lastZone=-1,zoneFlash=0,warn="",warnT=0;
const player={y:0,vy:0,r:12,rot:0};
const boss={on:false,alive:false,hp:0,max:0,y:.5,t:0,next:0,atk:0,tel:null,shots:[],beams:[],dr:[],dead:0,startX:0,endX:0};
function maxParticles(){const q=POST?POST.q|0:0;return(view.w<620?110:220)>>q}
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
/* ============================ LEVEL GENERATION ============================ */
let genCenter=.5,bossZones=[],nextBossX=0,bossKilled=false;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function pushShard(x,c){shards.push({x,c:clamp(c,.16,.84),taken:false,sp:rnd()*6.2832})}

function place(x,ty,cfg,hard){
  const gm=cfg.gapMul,sm=cfg.spaceMul*WS;
  switch(ty){
  case T.GATE:{
    const gap=Math.max(.132,(.238-hard*.048)*gm);
    genCenter=clamp(genCenter+(rnd()-.5)*.30,.26,.74);
    obs.push({t:0,x,c:genCenter,gap,ph:rnd()*6.2832,amp:hard>.12?(.012+rnd()*.030):0,done:false});
    pushShard(x+140*WS,genCenter+(rnd()-.5)*.05);
    if(rnd()<.42)pushShard(x+238*WS,genCenter+(rnd()-.5)*.08);
    return (292+rnd()*76)*sm;
  }
  case T.MGATE:{
    const gap=Math.max(.150,(.256-hard*.042)*gm);
    genCenter=clamp(genCenter+(rnd()-.5)*.2,.32,.68);
    obs.push({t:1,x,c:genCenter,gap,ph:rnd()*6.2832,amp:.085+rnd()*.065,sp:1.5+rnd()*1.1,done:false});
    pushShard(x+150*WS,genCenter);
    return (330+rnd()*70)*sm;
  }
  case T.ROTOR:{
    /* the bar is a full diameter, so the only safe passage is outside its disc:
       keep the hub off-centre so one wide lane is always open */
    const cy=rnd()<.5?rr2(.30,.42):rr2(.58,.70);
    /* lead-in: the player has to be out of the disc BEFORE arriving, so the rotor
       gets clear air in front of it as well as behind it */
    const lead=180*WS;
    obs.push({t:2,x:x+lead,cy,len:rr2(.11,.155)*(gm>1?.92:1)*WS,w:rr2(.95,1.5)*(rnd()<.5?-1:1),ph:rnd()*6.2832,done:false});
    if(rnd()<.5)pushShard(x+lead+170*WS,cy<.5?cy+.28:cy-.28);
    return lead+(390+rnd()*70)*sm;
  }
  case T.LASER:{
    const n=hard>.45?3:2,gapx=rr2(170,210)*WS,gc=rr2(.34,.66),gp=Math.max(.20,(.30-hard*.05)*gm);
    for(let i=0;i<n;i++)obs.push({t:3,x:x+i*gapx,cyc:rr2(1.45,2.05),ph:rnd(),gy:clamp(gc+(rnd()-.5)*.07,.24,.76),gap:gp,done:false});
    for(let i=0;i<n;i++)if(rnd()<.7)pushShard(x+i*gapx+gapx*.5,gc);
    pushShard(x+n*gapx+120*WS,gc);
    return (n*gapx+(250+rnd()*70)*sm);
  }
  case T.DRONE:{
    const n=hard>.6&&rnd()<.4?2:1;
    for(let i=0;i<n;i++)obs.push({t:4,x:x+i*260*WS,y:rr2(.3,.7),cy:rr2(.3,.7),sp:rr2(.55,1.15)+hard*.35,ph:rnd()*6.2832,done:false});
    pushShard(x+(n-1)*260*WS+180*WS,rr2(.25,.75));
    return ((n-1)*260*WS+(352+rnd()*60)*sm);
  }
  case T.TUNNEL:{
    const len=rr2(900,1500)*WS,o={t:5,x,len,gap:Math.max(.182,(.238-hard*.026)*gm),amp:rr2(.10,.16),fr:rr2(.0013,.0021)/WS,ph:rnd()*6.2832,done:false};
    obs.push(o);
    for(let k=300*WS;k<len-140*WS;k+=230*WS)pushShard(x+k,.5+Math.sin((x+k)*o.fr+o.ph)*o.amp);
    return len+320*sm;
  }
  case T.CRUMBLE:{
    const n=2+(rnd()<.5?1:0),step=286*WS;
    for(let i=0;i<n;i++){
      const top=i%2===0,hf=rr2(.24,.36);
      obs.push({t:6,x:x+i*step,top,hf,cyc:rr2(2.1,2.9),ph:rnd(),done:false});
      if(rnd()<.75)pushShard(x+i*step,top?1-hf*.55:hf*.55);
    }
    return ((n-1)*step+(300+rnd()*60)*sm);
  }
  case T.BOOST:{
    const by=rr2(.32,.68);
    obs.push({t:7,x,y:by,taken:false,done:false});
    pushShard(x+190*WS,by);
    return (300+rnd()*60)*sm;
  }
  case T.INVERT:{
    obs.push({t:8,x,len:rr2(820,1320)*WS,done:false});
    return 180*WS;
  }
  case T.FORK:{
    const len=rr2(700,1020)*WS,c=rr2(.40,.60),narrowUp=c<.5;
    obs.push({t:9,x,len,c,done:false});
    const lane=narrowUp?c*.5:c+(1-c)*.5;
    for(let k=180*WS;k<len-110*WS;k+=210*WS)pushShard(x+k,lane);
    return len+330*sm;
  }
  case T.RESONANCE:{
    /* No target Y at all - the only correct answer is a hold/release EDGE (a
       "tap") twice while inside [x, x+len). Response axis is timing, not
       position, so len is picked generous on purpose: at this course's speed
       (see COURSES[9..12].spd) this is ~2-3s of real time, not a rhythm window
       with a narrow pass band. Tolerance is documented in the course-add report
       (2026-08-22), not just asserted here. */
    const len=rr2(760,900)*WS;
    obs.push({t:11,x,len,need:2,taps:0,entered:false,resolved:false,done:false});
    return len+280*sm;
  }}
  return 300*sm;
}
function genOne(x,cfg,hard){
  const mix=cfg.mix;let tot=0;for(const k in mix)tot+=mix[k];
  let r=rnd()*tot,ty=0;
  for(const k in mix){r-=mix[k];if(r<=0){ty=+k;break}}
  return place(x,ty,cfg,hard);
}
function bossSegLen(rings){return (1100+rings*430)*WS}
function genBossSeg(x0,rings){
  const len=bossSegLen(rings);
  /* the rings ARE the player's weapon, so the chain has to be flyable: each ring
     sits within reach of the previous one instead of jumping the full height */
  let ry=.5;
  for(let i=0;i<rings;i++){
    ry=clamp(ry+(rnd()-.5)*.44,.32,.68);
    obs.push({t:10,x:x0+(560+i*430)*WS,y:ry,taken:false,done:false});
  }
  /* the guardian dies before the ring chain runs out, so a couple of missed rings
     while dodging does not make the fight unwinnable */
  bossZones.push({x0:x0+180*WS,x1:x0+len,hp:Math.max(3,Math.round(rings*.62))});
  return x0+len;
}
function pruneWorld(){
  if(obsHead>260){obs.splice(0,obsHead);obsHead=0}
  if(shards.length>420){
    let k=0;while(k<shards.length&&shards[k].x<distance-900)k++;
    if(k>160)shards.splice(0,k);
  }
}
function growEndless(){
  const D=DIFFS[diff],C=COURSES[ENDLESS];
  let guard=0;pruneWorld();
  while(genX<distance+8000*WS&&guard++<400){
    if(genX>=nextBossX){genX=genBossSeg(genX,6);nextBossX=genX+11000*WS;continue}
    const hard=Math.min(1,genX/(24000*WS));
    genX+=genOne(genX,{mix:C.mix,gapMul:D.gap*(1-hard*.10),spaceMul:D.space*(1-hard*.17)},hard);
  }
}
function buildCourse(ci,dd){
  obs.length=0;shards.length=0;obsHead=0;genCenter=.5;bossZones=[];bossKilled=false;
  WS=worldScale();
  /* Endless Drift re-rolls its seed every run: same rules, never the same terrain. */
  if(ci===ENDLESS)seed(((Math.random()*4294967296)>>>0)^((Date.now()*2654435761)>>>0));
  else seed((0x9e3779b9^(ci*2654435761)^(dd*40503))>>>0);
  const C=COURSES[ci],D=DIFFS[dd];
  baseSpeed=C.spd*D.spd*WS;zoneSpan=6000*WS;
  if(ci===ENDLESS){finishDistance=Infinity;genX=800*WS;nextBossX=9000*WS;growEndless()}
  else{
    /* [6,7,7,8,9][ci] is undefined for ci>=5 and used to fall through to 8, so a
       course appended after the summit would have received FEWER guardian rings
       than course 4 and the difficulty ladder would have inverted at the boss.
       A per-course ring count is read first; courses 0..4 have none and keep the
       literal table. */
    const bossRings=(C.rings||[6,7,7,8,9][ci]||8),bossLen=bossSegLen(bossRings),end=C.len*WS;
    let x=820*WS,guard=0;
    while(x<end-bossLen-500*WS&&guard++<600){
      const hard=Math.min(1,(x/end)*1.2);
      /* gapK/spaceK are the per-course difficulty dials. They are absent on courses
         0..5, so those multiply by 1 and generate byte-for-byte the same layout. */
      x+=genOne(x,{mix:C.mix,gapMul:D.gap*(C.gapK||1),spaceMul:D.space*(C.spaceK||1)},hard);
    }
    genBossSeg(end-bossLen,bossRings);
    finishDistance=end;zoneSpan=end/C.zones.length;
  }
}

/* ============================ RUN LIFECYCLE ============================ */
let lastResult=null;
function startRun(ci){
  __ntRunNo++;__ntRunStartedAt=Date.now();
  track("run_start",{run_no:__ntRunNo,course:ci,diff:save.diff,endless:ci===ENDLESS});
  track("stage_enter",{id:ci});
  courseIdx=ci;mode=ci;diff=save.diff;
  distance=0;score=0;combo=0;maxCombo=0;mult=1;collected=0;passed=0;hitsTaken=0;nearMiss=0;
  buildCourse(ci,diff);
  totalShards=shards.length;
  lives=DIFFS[diff].lives;invuln=1.1;flash=0;shake=0;boostT=0;invertT=0;slowT=0;dying=0;runT=0;finished=false;
  player.y=view.h*.5;player.vy=0;player.rot=0;holding=false;
  trail.length=0;particles.length=0;ripples.length=0;
  boss.on=false;boss.alive=false;boss.tel=null;boss.shots.length=0;boss.beams.length=0;boss.dr.length=0;boss.dead=0;boss.hp=0;
  lastZone=-1;zoneFlash=0;warnT=0;hitLog=[];hitCause=-9;
  reviveUsed=false;/* 부활 리워드: 판당 1회 - 새 판마다 초기화 */
  state="playing";document.body.classList.add("playing");
  hideAll();SFX.start();
  promoNotifyEnter(ci);
}
let hitCause=-9,hitLog=[];
/* ★시작 보호막 리워드(2026-09-10). 래퍼(src/shieldAd.ts)가 준비한 보호막이 있으면 «첫 충돌 1회»를 무효로 한다.
   ⛔lives·hitsTaken·combo·score·distance 무접촉 — 「충돌이 없었던 것」과 같다(3성 조건 hitsTaken===0 도 그대로 살아 있다).
   피드백만 준다: 피격 무적 1.5s(기체 깜빡임)·짧은 흔들림·시안 버스트·SFX. 오렌지 플래시(flash)는 «피격» 신호라 안 켠다.
   래퍼가 없으면(웹/스토어 빌드·토스 밖) 훅이 없어 종전과 100% 동일. 절대 throw 하지 않는다. */
function shieldTryAbsorb(){try{if(typeof window==="undefined"||typeof window.__ntShieldConsume!=="function")return false;if(!window.__ntShieldConsume())return false;invuln=1.5;shake=8;player.vy*=.2;burst(PX,player.y,"#3ff2ff",22,220);SFX.hit();return true}catch(_){return false}}
function loseLife(){
  if(invuln>0||state!=="playing"||dying>0)return;
  if(shieldTryAbsorb())return;
  hitLog.push(hitCause+"@"+Math.round(distance));
  lives--;hitsTaken++;combo=0;mult=1;invuln=1.5;flash=.3;shake=14;player.vy*=.2;
  burst(PX,player.y,"#ff6685",22,220);SFX.hit();
  if(lives<=0){lives=0;dying=1.05;slowT=1;SFX.die();burst(PX,player.y,"#ffd166",26,300)}
}
/* ══ 부활 1회 리워드 광고(2026-08-31, venture-frontend) ════════════════════
   President 지시 원문: 「네온 스레드는 죽은 직전 위치에서 생명 하나로 부활」.

   ★게임 «상태»를 아무것도 되감지 않는다 — distance·score·collected·passed·obs 배열·
     player.y · 속도 단계(prog 는 distance 로 계산)가 전부 그대로다. 되돌리는 건 lives 하나뿐.
   ★★훅을 반드시 endRun() «전»에 둔다. endRun 은 save.prisms += collected · save.runs++ ·
     persist() 를 하므로, 부활을 endRun «뒤»에 놓으면 한 판에 persist 가 두 번 돌아
     프리즘이 이중 적립된다. 이 순서가 설계의 핵심이라 여기 적어둔다.
   ★래퍼(src/reviveAd.ts)가 없으면(웹/스토어 빌드·토스 밖) 훅이 없어 종전과 100% 동일하게
     곰장 endRun(false) 로 간다. 제안 UI 자체가 안 뜼다. */
const REVIVE_INVULN=2.2;
let reviveUsed=false;
function reviveTryOffer(){
  try{
    if(reviveUsed)return false;
    if(typeof window==="undefined"||typeof window.__ntReviveOffer!=="function")return false;
    const shown=window.__ntReviveOffer({meters:meters(),score:score,course:mode,endless:mode===ENDLESS});
    if(!shown)return false;
    holding=false;
    /* SCREENS/showScreen 밖의 «게임 전용» 상태. loop() 의 state==="playing" 가 거지가 돼
       update() 가 멈췄다(세계 정지). draw() 는 계속 돌아 «죽은 그 자리»가 보이고,
       setHold/pauseBtn/KeyR 은 전부 state 가드에 걸려 자동으로 무시된다. */
    state="reviveOffer";
    return true;
  }catch(_){return false}
}
/* 래퍼가 유저 선택·광고 판정을 마친 뒤 «한 번» 부른다. ok=false 면 원래대로 결과화면. */
window.__ntReviveApply=function(ok){
  if(state!=="reviveOffer")return false;
  try{
    if(!ok){endRun(false);return true}
    reviveUsed=true;
    lives=1;dying=0;slowT=0;flash=0;shake=0;
    /* 죽은 자리가 장애물 «안»일 수 있다 — 짧은 무적으로 즉사만 막는다
       (loseLife 의 첫 줄 invuln>0 가드, 화면엔 기체 깜빡임으로 보인다). */
    invuln=REVIVE_INVULN;
    player.vy=0;holding=false;
    combo=0;mult=1;hitCause=-9;
    burst(PX,player.y,"#3ff2ff",22,240);
    state="playing";
    track("revive_resume",{run_no:__ntRunNo,course:mode,meters:meters(),score:score});
    return true;
  }catch(e){
    /* 여기서 던지면 게임이 프리즈된 채 남는다 — 무슨 일이 있어도 결과화면으로는 보낸다. */
    console.error("[revive] apply failed",e);
    try{endRun(false)}catch(_){}
    return false;
  }
};
function computeStars(){
  if(mode===ENDLESS)return 0;
  const ratio=totalShards?collected/totalShards:1;
  let s=1;
  if(ratio>=.68)s=2;
  if(ratio>=.88&&hitsTaken===0&&bossKilled)s=3;
  return s;
}
function endRun(win){
  if(state==="result")return;
  const before={skins:SKINS.map((_,i)=>skinUnlocked(i)),courses:COURSES.map((_,i)=>courseUnlocked(i))};
  finished=true;holding=false;
  const met=meters();
  score+=met+lives*260+(bossKilled?1600:0);
  const stars=win?computeStars():0;
  save.prisms+=collected;save.runs++;
  let newBest=false;
  if(score>save.bestScore[mode]){save.bestScore[mode]=score;newBest=true}
  if(mode===ENDLESS){if(met>save.endlessBest){save.endlessBest=met;newBest=true}}
  else if(win){save.clear[mode]=true;if(stars>save.stars[mode])save.stars[mode]=stars}
  persist();
  /* 프로모션 리워드(2026-08-26): 코스 클리어를 «저장한 뒤» 래퍼에 알린다.
     래퍼(src/toss/promotion.ts)가 인덱스 2(레이저 주조소)일 때만 지급을 건다.
     ⛔절대 throw 하지 않는다 - 지급 배선이 없거나 실패해도 게임은 그대로 간다.
     ⛔save 를 건드리지 않는다. neonThread_v3 는 무접촉이다. */
  try{if(win&&mode!==ENDLESS&&typeof window!=="undefined"&&window.__ntPromoCourseClear)window.__ntPromoCourseClear(mode)}catch(_){}
  const unlocked=[];
  COURSES.forEach((c,i)=>{if(!before.courses[i]&&courseUnlocked(i))unlocked.push({k:"c",i})});
  SKINS.forEach((s,i)=>{if(!before.skins[i]&&skinUnlocked(i))unlocked.push({k:"s",i})});
  lastResult={win,stars,meters:met,newBest,unlocked};
  track("run_end",{run_no:__ntRunNo,result:win?"success":"fail",stage_or_course:mode,duration_ms:Date.now()-__ntRunStartedAt,meters:met,stars:stars});
  if(!win)track("stage_exit",{id:mode,reason:"fail"});
  state="result";document.body.classList.remove("playing");
  if(win)SFX.win();
  showResult();
}
/* ============================ HELPERS ============================ */
function gapY(o){return view.h*(o.c+Math.sin(distance*(.0026/WS)*(o.sp||1)+o.ph)*o.amp)}
function meters(){return Math.round(distance/(10*WS))}
function halfGap(o){return view.h*o.gap*.5}
function segDist(px,py,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;
  let tt=l2?((px-x1)*dx+(py-y1)*dy)/l2:0;tt=tt<0?0:tt>1?1:tt;
  const ex=x1+dx*tt-px,ey=y1+dy*tt-py;return Math.sqrt(ex*ex+ey*ey);
}
function warnMsg(key){warn=t(key);warnT=1.9}
function addScore(n){score+=Math.round(n*mult)}
function bumpCombo(){combo++;if(combo>maxCombo)maxCombo=combo;mult=Math.min(5,1+Math.floor(combo/7))}
function laserOn(o){const p=(runT/o.cyc+o.ph)%1;return p<.34}
function laserWarnP(o){const p=(runT/o.cyc+o.ph)%1;return p>.84?(p-.84)/.16:0}
function crumbleSolid(o){return((runT/o.cyc+o.ph)%1)<.62}
function crumbleAge(o){return(runT/o.cyc+o.ph)%1}
function tunnelC(o,d){return .5+Math.sin(d*o.fr+o.ph)*o.amp}
function tunnelGap(o,d){
  const inn=(d-o.x)/(340*WS),out=(o.x+o.len-d)/(260*WS);
  let f=1;
  if(inn<1)f=Math.max(f,1+2.6*(1-Math.max(0,inn)));
  if(out<1)f=Math.max(f,1+1.6*(1-Math.max(0,out)));
  return Math.min(1.7,o.gap*f);
}

/* ============================ PLAYER PHYSICS ============================ */
function stepPlayer(dt,demo){
  const inv=invertT>0?-1:1;
  const up=holding?(inv>0):(inv<0);
  const accel=up?-830:668;
  player.vy+=accel*dt;
  player.vy*=Math.pow(.9915,dt*60);
  player.vy=clamp(player.vy,-405,430);
  player.y+=player.vy*dt;
  player.rot+=(Math.atan2(player.vy,250)-player.rot)*.14;
  const m=Math.max(26,view.h*.045);
  if(player.y<m){player.y=m;if(player.vy<0)player.vy=0;if(!demo){hitCause=-1;loseLife()}}
  if(player.y>view.h-m){player.y=view.h-m;if(player.vy>0)player.vy=0;if(!demo){hitCause=-2;loseLife()}}
  trail.unshift({x:PX-8,y:player.y,life:1});
  if(trail.length>44)trail.pop();
  for(let i=0;i<trail.length;i++)trail[i].life-=dt*1.25;
}
function stepFx(dt){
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

/* ============================ BOSS ============================ */
/* The guardian sits near the right edge, so its stand-off distance in PIXELS is
   dictated by the viewport width (878px at 1440, ~200px at 360). Every projectile
   is therefore fired with a TRAVEL TIME budget instead of a pixel speed: the gap is
   divided by the seconds the player is meant to get, so the reaction window is the
   same on a desktop and on a 360px phone. Each attack is also telegraphed for
   BOSS_TELE seconds before it exists, and the aim is locked when the telegraph
   starts - move after the tell and the volley misses. */
function bossX(){return view.w*(view.small?.845:.79)}
function bossGap(){return Math.max(96,bossX()-PX)}
const BOSS_TELE=.62,BOSS_T_SHOT=1.45,BOSS_T_BEAM=1.55,BOSS_T_DRONE=2.0;
function bossTelegraph(){
  boss.atk=(boss.atk+1)%3;
  const pw=1-boss.hp/Math.max(1,boss.max);
  boss.tel={k:boss.atk,t:BOSS_TELE,max:BOSS_TELE,y:player.y,
    gy:clamp(player.y/view.h+(rnd()-.5)*.24,.24,.76),gap:.225-pw*.04,pw};
  if(boss.atk===0)tone(150,.5,"square",.014,110);
  else if(boss.atk===1)tone(420,.55,"sawtooth",.013,300);
  else tone(300,.5,"square",.012,200);
}
function bossFire(T){
  const bx=bossX(),by=view.h*boss.y,gap=bossGap(),pw=T.pw;
  if(T.k===0){
    const n=3+(pw>.5?1:0),tv=BOSS_T_SHOT/(1+pw*.16);
    for(let i=0;i<n;i++){
      const ty=T.y+(i-(n-1)/2)*58;
      boss.shots.push({x:bx,y:by,vx:(PX-bx)/tv,vy:(ty-by)/tv,r:11});
    }
    tone(220,.18,"square",.02,120);
  }else if(T.k===1){
    boss.beams.push({x:bx,gy:T.gy,gap:T.gap,v:gap/(BOSS_T_BEAM/(1+pw*.14)),warn:0});
    tone(700,.3,"sawtooth",.018,180);
  }else{
    const v=gap/BOSS_T_DRONE;
    for(let i=0;i<2;i++)boss.dr.push({x:bx-i*54,y:by,cy:by/view.h,sp:1.15+pw*.45,v,life:BOSS_T_DRONE*2.2,lock:PX+gap*.40});
    tone(420,.2,"square",.018,240);
  }
}
function updateBoss(dt){
  const bz=bossZones[0];
  if(bz&&!boss.on&&distance>=bz.x0){
    boss.on=true;boss.alive=true;boss.hp=bz.hp;boss.max=bz.hp;boss.t=0;boss.next=1.7;boss.dead=0;boss.tel=null;
    warnMsg("bossWarn");SFX.boss();shake=10;
  }
  if(boss.on){
    boss.t+=dt;boss.y=.5+Math.sin(boss.t*.62)*(view.small?.19:.24);
    if(boss.alive){
      if(boss.tel){
        boss.tel.t-=dt;
        if(boss.tel.t<=0){bossFire(boss.tel);boss.tel=null;
          const eb=mode===ENDLESS?0:Math.max(0,(2-mode)*.30);
          boss.next=Math.max(1.25+eb,2.85+eb-(1-boss.hp/boss.max)*1.05);}
      }else{boss.next-=dt;if(boss.next<=0)bossTelegraph()}
    }
    else{boss.dead+=dt;boss.tel=null}
  }
  const px=PX,pr=player.r,h=view.h;
  for(let i=boss.shots.length-1;i>=0;i--){
    const s=boss.shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.x<-40||s.y<-60||s.y>h+60){boss.shots.splice(i,1);continue}
    const dx=s.x-px,dy=s.y-player.y;
    if(dx*dx+dy*dy<(s.r+pr)*(s.r+pr)){boss.shots.splice(i,1);burst(s.x,s.y,"#ff6685",8,150);hitCause=-3;loseLife()}
  }
  for(let i=boss.beams.length-1;i>=0;i--){
    const b=boss.beams[i];
    if(b.warn>0){b.warn-=dt;continue}
    b.x-=b.v*dt;
    if(b.x<-60){boss.beams.splice(i,1);continue}
    if(Math.abs(b.x-px)<pr+9){
      const gy=h*b.gy,half=h*b.gap*.5;
      if(player.y-pr<gy-half||player.y+pr>gy+half){hitCause=-4;loseLife()}
      else if(!b.scored){b.scored=true;bumpCombo();addScore(30)}
    }
  }
  for(let i=boss.dr.length-1;i>=0;i--){
    const d=boss.dr[i];d.life-=dt;d.x-=(d.v||200)*dt;
    /* homes only until it crosses its lock line, then it commits - so a late
       vertical move actually shakes it off instead of being tracked into a hit */
    if(d.x>(d.lock||0))d.cy+=((player.y/h)-d.cy)*Math.min(1,dt*d.sp);
    d.y=h*d.cy;
    if(d.x<-50||d.life<=0){boss.dr.splice(i,1);continue}
    const dx=d.x-px,dy=d.y-player.y;
    if(dx*dx+dy*dy<(13+pr)*(13+pr)){boss.dr.splice(i,1);burst(d.x,d.y,"#ff6685",10,160);hitCause=-5;loseLife()}
  }
  if(bz&&distance>bz.x1){
    bossZones.shift();boss.on=false;boss.alive=false;
    boss.shots.length=0;boss.beams.length=0;boss.dr.length=0;
  }
}
function damageBoss(x,y){
  if(!boss.on||!boss.alive)return;
  boss.hp--;burst(x,y,"#7dffd4",14,200);SFX.bossHit();shake=Math.max(shake,5);
  if(boss.hp<=0){
    boss.hp=0;boss.alive=false;bossKilled=true;boss.dead=0;
    const bx=bossX(),by=view.h*boss.y;
    burst(bx,by,"#ffd166",40,420);burst(bx,by,"#ff6685",30,320);
    shake=20;flash=.22;addScore(900);warnMsg("bossDown");SFX.boss();
    boss.shots.length=0;boss.beams.length=0;boss.dr.length=0;
  }
}

/* ============================ MAIN UPDATE ============================ */
/* Tap cadence for the resonance-gate clearability-proof bot (botOn===true).
   botOn has no in-game trigger (no button/keybind/URL sets it) - it is the
   same pre-existing dead-in-production autopilot flag steerTarget() already
   served before this feature. Tolerance was swept out-of-band against a
   throwaway debug copy (never shipped) that read this value from a query
   param; the number below is the result of that sweep, not a live knob. */
var BOT_TAP_MS=180;
let botOn=false;
/* clearability-proof bot only. Never called from demoUpdate() (title-screen
   idle demo runs ENDLESS=COURSES[5], which does not carry hazard 11 in its
   mix - existing 6 courses are untouched by this feature, confirmed by grep). */
let botTapT=0;
function resonanceActive(){
  for(let i=obsHead;i<obs.length;i++){
    const o=obs[i];
    if(o.t!==11)continue;
    if(o.x>distance+700*WS)break;
    if(!o.resolved&&distance>o.x-60*WS&&distance<o.x+o.len)return o;
  }
  return null;
}
function update(dt){
  if(state!=="playing")return;
  if(botOn&&dying<=0){
    if(resonanceActive()){
      /* Deliberately not "tap every frame" - that would prove nothing (any
         two-edge requirement is trivially satisfiable in 2 frames). BOT_TAP_MS
         is the knob the tolerance sweep varies; see report for the pass/fail
         boundary found by jittering it. */
      botTapT-=dt;
      if(botTapT<=0){holding=!holding;botTapT=BOT_TAP_MS/1000;}
    }else{
      const want=(player.y+player.vy*.30)>steerTarget();holding=invertT>0?!want:want;
    }
  }
  if(dying>0){dying-=dt;if(dying<=0){dying=0;if(reviveTryOffer())return;endRun(false);return}dt*=.32}
  runT+=dt;
  const h=view.h,pr=player.r;
  const prog=mode===ENDLESS?Math.min(1,distance/(30000*WS)):Math.min(1,distance/finishDistance);
  let spd=baseSpeed*(1+prog*.30);
  if(boostT>0)spd*=1.42;
  if(boss.on&&boss.alive)spd*=.92;
  distance+=spd*dt;
  invuln=Math.max(0,invuln-dt);flash=Math.max(0,flash-dt*3.2);shake=Math.max(0,shake-dt*32);
  boostT=Math.max(0,boostT-dt);invertT=Math.max(0,invertT-dt);warnT=Math.max(0,warnT-dt);zoneFlash=Math.max(0,zoneFlash-dt);
  if(mode===ENDLESS)growEndless();
  stepPlayer(dt,false);
  const py=player.y;
  let inTunnel=false,inInvert=false;
  for(let i=obsHead;i<obs.length;i++){
    const o=obs[i],sx=PX+(o.x-distance);
    if(sx>view.w+520)break;
    const span=o.len||0;
    if(sx+span<-260){if(i===obsHead)obsHead++;continue}
    switch(o.t){
    case 0:case 1:{
      const gy=gapY(o),half=halfGap(o);
      if(Math.abs(sx-PX)<(pr+17)*WS&&(py-pr<gy-half||py+pr>gy+half)){hitCause=o.t;loseLife()}
      if(!o.done&&sx<PX-(pr+17)*WS){
        o.done=true;passed++;bumpCombo();addScore(18);
        const cl=Math.min(Math.abs(py-(gy-half)),Math.abs(py-(gy+half)));
        if(cl<30){nearMiss++;addScore(28);ripple(PX,py,"#ffd166");tone(980,.05,"triangle",.014)}
        SFX.pass(combo);
      }
      break}
    case 2:{
      const cy=h*o.cy,L=h*o.len,a=runT*o.w+o.ph;
      if(Math.abs(sx-PX)<L+30*WS){
        const dx=Math.cos(a)*L,dy=Math.sin(a)*L;
        if(segDist(PX,py,sx-dx,cy-dy,sx+dx,cy+dy)<pr+7){hitCause=2;loseLife()}
      }
      if(!o.done&&sx<PX-30*WS){o.done=true;passed++;bumpCombo();addScore(26);SFX.pass(combo)}
      break}
    case 3:{
      const on=laserOn(o);
      if(on&&Math.abs(sx-PX)<(pr+8)*WS){
        const gy=h*o.gy,half=h*o.gap*.5;
        if(py-pr<gy-half||py+pr>gy+half){hitCause=3;loseLife()}
      }
      if(!o.warned&&sx<view.w*.75&&sx>0&&laserWarnP(o)>0){o.warned=true}
      if(!o.done&&sx<PX-10*WS){o.done=true;passed++;bumpCombo();addScore(22);SFX.pass(combo)}
      break}
    case 4:{
      if(!o.dead){
        if(sx>PX+190*WS){o.cy+=((py/h)-o.cy)*Math.min(1,dt*o.sp)}
        const dy0=h*(o.cy+Math.sin(runT*2.6+o.ph)*.018);
        const dx=(sx-PX)/WS,dy=dy0-py;
        if(dx*dx+dy*dy<(13+pr)*(13+pr)){o.dead=true;burst(sx,dy0,"#ff6685",12,180);hitCause=4;loseLife()}
      }
      if(!o.done&&sx<PX-40*WS){o.done=true;if(!o.dead){passed++;bumpCombo();addScore(30)}SFX.pass(combo)}
      break}
    case 5:{
      if(distance>o.x&&distance<o.x+o.len){
        inTunnel=true;
        const cy=h*tunnelC(o,distance),half=h*tunnelGap(o,distance)*.5;
        if(py-pr<cy-half||py+pr>cy+half){hitCause=5;loseLife()}
        if(!o.entered){o.entered=true;warnMsg("tunnelWarn")}
      }
      if(!o.done&&distance>o.x+o.len){o.done=true;passed++;bumpCombo();addScore(60);SFX.pass(combo)}
      break}
    case 6:{
      if(crumbleSolid(o)&&Math.abs(sx-PX)<(pr+24)*WS){
        if(o.top?(py-pr<h*o.hf):(py+pr>h*(1-o.hf))){hitCause=6;loseLife()}
      }
      if(!o.done&&sx<PX-24*WS){o.done=true;passed++;bumpCombo();addScore(20);SFX.pass(combo)}
      break}
    case 7:{
      if(!o.taken){
        const ry=h*o.y,dx=(sx-PX)/WS,dy=ry-py;
        if(dx*dx+dy*dy<(30+pr)*(30+pr)){
          o.taken=true;boostT=2.1;addScore(150);bumpCombo();
          burst(sx,ry,"#7dffd4",16,230);ripple(sx,ry,"#7dffd4");warnMsg("boostGet");SFX.boost();
        }
      }
      break}
    case 8:{
      if(distance>o.x&&distance<o.x+o.len){
        inInvert=true;
        if(!o.entered){o.entered=true;warnMsg("invertOn");SFX.invert()}
      }
      break}
    case 9:{
      if(distance>o.x&&distance<o.x+o.len){
        const cy=h*o.c;
        if(distance>o.x+130*WS&&Math.abs(py-cy)<10+pr){hitCause=9;loseLife()}
        if(!o.entered){o.entered=true;warnMsg("forkHint")}
      }
      if(!o.done&&distance>o.x+o.len){o.done=true;passed++;bumpCombo();addScore(45);SFX.pass(combo)}
      break}
    case 10:{
      if(!o.taken){
        const ry=h*o.y,dx=(sx-PX)/WS,dy=ry-py;
        if(dx*dx+dy*dy<(34+pr)*(34+pr)){
          o.taken=true;addScore(120);bumpCombo();ripple(sx,ry,"#ffd166");SFX.ring();damageBoss(sx,ry);
        }
      }
      break}
    case 11:{
      /* Resonance Gate: pass condition is "at least 2 hold<->release edges
         happened while distance was inside [o.x, o.x+o.len)", not a Y check.
         o.wasHeld is the baseline recorded on entry; every frame it differs
         from the live `holding`, that is one edge (a tap). */
      if(distance>o.x&&distance<o.x+o.len){
        if(!o.entered){o.entered=true;o.wasHeld=holding;warnMsg("resonanceHint")}
        if(holding!==o.wasHeld){o.taps++;o.wasHeld=holding}
        if(o.taps>=o.need)o.resolved=true;
      }
      if(!o.done&&distance>o.x+o.len){
        o.done=true;
        if(o.resolved){passed++;bumpCombo();addScore(40);SFX.pass(combo)}
        else{hitCause=11;loseLife()}
      }
      break}
    }
  }
  if(inInvert)invertT=Math.max(invertT,.2);
  for(let i=0;i<shards.length;i++){
    const s=shards[i];if(s.taken)continue;
    const sx=PX+(s.x-distance);
    if(sx<-60)continue;if(sx>view.w+60)break;
    const sy=h*s.c,dx=(sx-PX)/WS,dy=sy-py;
    if(dx*dx+dy*dy<(19+pr)*(19+pr)){
      s.taken=true;collected++;addScore(70);bumpCombo();
      burst(sx,sy,"#ffd166",10,170);SFX.prism(collected);
    }
  }
  updateBoss(dt);
  stepFx(dt);
  const z=zoneAt(distance);
  if(z!==lastZone){lastZone=z;zoneFlash=1.6;if(runT>1)tone(600,.5,"sine",.02,900)}
  if(mode!==ENDLESS&&distance>=finishDistance&&!finished)endRun(true);
}
function zoneAt(d){
  const C=COURSES[mode],n=C.zones.length;
  const i=mode===ENDLESS?(Math.floor(d/zoneSpan)%n):clamp(Math.floor(d/zoneSpan),0,n-1);
  return C.zones[i];
}
function themeNow(){
  const C=COURSES[mode],n=C.zones.length;
  const f=d=>mode===ENDLESS?d/zoneSpan:d/zoneSpan;
  const raw=f(distance);
  let i=mode===ENDLESS?(Math.floor(raw)%n):clamp(Math.floor(raw),0,n-1);
  const local=raw-Math.floor(raw);
  const j=mode===ENDLESS?((i+1)%n):Math.min(n-1,i+1);
  const a=Z[C.zones[i]],b=Z[C.zones[j]];
  const m=local>.86?(local-.86)/.14:0;
  return{idx:C.zones[i],p:bl(a.p,b.p,m),s:bl(a.s,b.s,m),g:bl(a.g,b.g,m),
    top:bl(a.top,b.top,m),mid:bl(a.mid,b.mid,m),bot:bl(a.bot,b.bot,m)};
}
/* ============================ MENU DEMO ============================ */
function setupDemo(){
  mode=ENDLESS;diff=save.diff;distance=0;obsHead=0;lastZone=-1;bossZones=[];
  boss.on=false;boss.alive=false;boss.shots.length=0;boss.beams.length=0;boss.dr.length=0;
  buildCourse(ENDLESS,0);distance=6200*WS;zoneSpan=3000*WS;growEndless();
  player.y=view.h*.5;player.vy=0;trail.length=0;particles.length=0;ripples.length=0;
}
function steerTarget(){
  let target=view.h*.5;
  for(let i=obsHead;i<obs.length;i++){
    const o=obs[i],sx=PX+(o.x-distance);
    if(sx+(o.len||0)<PX-30)continue;
    if(sx>PX+560)break;
    if(o.t===0||o.t===1){target=gapY(o);break}
    if(o.t===3){target=view.h*o.gy;break}
    if(o.t===7&&sx<PX+300){target=view.h*o.y;break}
    if(o.t===10&&sx<PX+340){target=view.h*o.y;break}
    if(o.t===5&&distance>o.x-500){target=view.h*tunnelC(o,Math.max(distance,o.x)+160);break}
    if(o.t===9&&distance>o.x-500){target=view.h*(o.c>.5?o.c*.5:o.c+(1-o.c)*.5);break}
    if(o.t===2){target=view.h*(o.cy<.5?o.cy+.30:o.cy-.30);break}
    if(o.t===4){target=view.h*(o.cy<.5?.80:.20);break}
    if(o.t===6){target=o.top?view.h*.78:view.h*.24;break}
  }
  return target;
}
function demoUpdate(dt){
  runT+=dt;
  distance+=244*WS*dt;
  growEndless();
  while(obsHead<obs.length&&PX+(obs[obsHead].x-distance)+(obs[obsHead].len||0)<-260)obsHead++;
  {const want=(player.y+player.vy*.30)>steerTarget();holding=invertT>0?!want:want;}
  stepPlayer(dt,true);
  stepFx(dt);
  const z=zoneAt(distance);if(z!==lastZone){lastZone=z;zoneFlash=1.2}
}
/* ============================ DRAW: BACKGROUND ============================ */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.min(r,Math.abs(w)/2,Math.abs(h)/2))}
function wrapX(v,span){const m=v%span;return m<0?m+span:m}
/* The sky used to be a full-viewport gradient fill, every frame. A gradient fill
   evaluates the ramp per pixel, so at dpr 3 that is ~3.3M pixels of gradient per
   frame; measured 2.00ms, 12% of the whole 16.7ms budget, on every course.
   It cannot be cached as a whole bitmap because the zone crossfade changes
   th.top/mid/bot continuously. But a vertical gradient is CONSTANT horizontally,
   so we rebuild it into a 1 x (h*dpr) strip - a few thousand pixels, free - and
   stretch-blit that across. Crossfade still works frame by frame.
   Measured 2.000ms -> 0.260ms. Not bit-identical: stretch interpolation leaves a
   1-3/765 dither difference (max 0.4%). */
let bgStrip=null,bgStripH=0;
function skyFill(th,w,h){
  const ph=Math.max(1,Math.round(h*view.dpr));
  if(!bgStrip){bgStrip=document.createElement("canvas");bgStrip.width=1;bgStripH=0}
  if(bgStripH!==ph){bgStrip.height=ph;bgStripH=ph}
  const o=bgStrip.getContext("2d");
  const g=o.createLinearGradient(0,0,0,ph);
  g.addColorStop(0,th.top);g.addColorStop(.56,th.mid);g.addColorStop(1,th.bot);
  o.fillStyle=g;o.fillRect(0,0,1,ph);
  ctx.drawImage(bgStrip,0,0,1,ph,0,0,w,h);
}
/* 그래픽 파일럿(2026-08-29) — 배경 깊이. 하늘 그라데이션(기존 스트립 캐시) 위에 별·먼지,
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
  for(let L=(POST&&POST.q>=2)?1:0;L<3;L++){
    const H=HILLS[L],c=hillTile(L,cols[L],L===2?rim:"",h),off=wrapX(d*H.sp,H.span);
    for(let x=-off;x<w;x+=H.span)ctx.drawImage(c,x,c._top,H.span,c._h);
  }
}
function drawBG(th,tt,w,h){
  skyFill(th,w,h);
  const hz=h*.74,d=distance;
  drawStars(th,tt,w,h,d);
  ctx.globalAlpha=.5;
  switch((POST&&POST.q>=2)?-1:th.idx){
  case -1:break;
  case 0:{
    for(let i=0;i<46;i++){
      const sx=wrapX(i*131-d*(.03+(i%4)*.014),w+30),sy=(i*67)%(h*.66),s=1+(i%3===0?1.4:0);
      ctx.fillStyle=i%5?rgba(th.s,.42):rgba(th.p,.7);ctx.fillRect(sx,sy,s,s);
    }
    ctx.fillStyle=rgba(th.p,.16);
    for(let i=0;i<14;i++){const x=wrapX(i*180-d*.09,w+120);ctx.fillRect(x,hz-26-((i*37)%40),3,26+((i*37)%40))}
    break}
  case 1:{
    ctx.strokeStyle=rgba(th.p,.16);ctx.lineWidth=1.4;
    for(let i=0;i<20;i++){
      const x=wrapX(i*151-d*.05,w+70),y=(i*61)%(h*.66),s=6+(i%4)*4;
      ctx.save();ctx.translate(x,y);ctx.rotate(tt*.4+i);ctx.strokeRect(-s,-s,s*2,s*2);ctx.restore();
    }
    ctx.globalAlpha=.1;ctx.fillStyle=th.s;
    for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(w*(.1+i*.22),h*(.18+(i%2)*.22),26+13*Math.sin(tt+i),0,6.2832);ctx.fill()}
    ctx.globalAlpha=1;break}
  case 2:{
    const g=ctx.createRadialGradient(w*.72,h*.26,4,w*.72,h*.26,Math.min(w,h)*.3);
    g.addColorStop(0,rgba(th.p,.46));g.addColorStop(.5,rgba(th.p,.12));g.addColorStop(1,rgba(th.p,0));
    ctx.fillStyle=g;ctx.fillRect(w*.34,0,w*.7,h*.62);
    for(let k=0;k<3;k++){
      ctx.fillStyle=rgba(k?th.s:th.p,.10+k*.05);ctx.beginPath();ctx.moveTo(-10,h);
      for(let x=-10;x<=w+10;x+=26)ctx.lineTo(x,hz-40+k*34+Math.sin((x+d*(.12+k*.07))*.006+k)*(20-k*4));
      ctx.lineTo(w+10,h);ctx.closePath();ctx.fill();
    }
    break}
  case 3:{
    ctx.strokeStyle=rgba(th.p,.17);ctx.lineWidth=1.6;
    for(let i=0;i<15;i++){
      const x=wrapX(i*173-d*.07,w+150),y=(i*83)%(h*.6),L=40+(i%4)*26;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+L,y);ctx.lineTo(x+L+22,y+22);ctx.stroke();
      ctx.fillStyle=rgba(th.g,.4);ctx.fillRect(x+L+20,y+20,4,4);
    }
    break}
  case 4:{
    for(let i=0;i<16;i++){
      const x=wrapX(i*141-d*.06,w+80),y=(i*97)%(h*.62),s=8+(i%4)*7;
      ctx.fillStyle=rgba(th.p,.12);ctx.beginPath();
      ctx.moveTo(x,y-s);ctx.lineTo(x+s*.6,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s*.6,y);ctx.closePath();ctx.fill();
    }
    ctx.fillStyle=rgba(th.p,.055);
    for(let i=0;i<7;i++){const x=wrapX(i*230-d*.11,w+180);ctx.fillRect(x,0,26,hz)}
    break}
  case 5:{
    for(let i=0;i<34;i++){
      const x=wrapX(i*97-d*.04,w+40),y=h-((i*53+tt*(52+i%5*24))%(h*.85)),s=1.6+(i%3);
      ctx.fillStyle=i%4?rgba(th.p,.5):rgba(th.s,.62);ctx.beginPath();ctx.arc(x,y,s,0,6.2832);ctx.fill();
    }
    const lg=ctx.createLinearGradient(0,h*.82,0,h);lg.addColorStop(0,rgba(th.s,0));lg.addColorStop(1,rgba(th.s,.30));
    ctx.fillStyle=lg;ctx.fillRect(0,h*.82,w,h*.18);
    break}
  case 6:{
    ctx.strokeStyle=rgba(th.p,.12);ctx.lineWidth=1;
    for(let i=0;i<12;i++){const x=wrapX(i*128-d*.09,w+60);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,hz);ctx.stroke()}
    const fl=(tt*1.7)%3.4;
    if(fl<.16){
      ctx.globalAlpha=(.16-fl)*3.2;ctx.strokeStyle=rgba(th.p,.9);ctx.lineWidth=2.2;
      let x=w*(.25+((tt*7|0)%5)*.12),y=0;ctx.beginPath();ctx.moveTo(x,y);
      for(let k=0;k<6;k++){x+=(rnd()-.5)*70;y+=h*.11;ctx.lineTo(x,y)}
      ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle=rgba(th.p,.05);ctx.fillRect(0,0,w,h);
    }
    break}
  case 7:{
    for(let i=0;i<26;i++){
      const x=wrapX(i*113-d*.03,w+40),y=h-((i*71+tt*(34+i%4*16))%(h*.9)),s=2+(i%4);
      ctx.strokeStyle=rgba(th.p,.28);ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,s,0,6.2832);ctx.stroke();
    }
    ctx.fillStyle=rgba(th.s,.10);
    for(let i=0;i<9;i++){const x=wrapX(i*186-d*.16,w+120);ctx.beginPath();ctx.moveTo(x,h);ctx.quadraticCurveTo(x+18*Math.sin(tt+i),h*.72,x+7,h*.55);ctx.lineTo(x+14,h*.56);ctx.quadraticCurveTo(x+30,h*.75,x+16,h);ctx.closePath();ctx.fill()}
    break}
  case 8:{
    ctx.font="10px ui-monospace,monospace";
    for(let i=0;i<22;i++){
      const x=wrapX(i*97-d*.05,w+40),base=(i*53+tt*(60+i%4*30))%(h*.9);
      ctx.fillStyle=i%3?rgba(th.p,.30):rgba(th.s,.42);
      for(let k=0;k<4;k++)ctx.fillRect(x,(base+k*14)%(h*.9),2,7);
    }
    ctx.globalAlpha=.09;ctx.fillStyle=th.p;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(w*(.2+i*.25),h*(.3+(i%2)*.2),34+16*Math.sin(tt*.8+i),0,6.2832);ctx.fill()}
    ctx.globalAlpha=1;break}
  case 9:{
    for(let k=0;k<3;k++){
      ctx.fillStyle=rgba(k===2?th.p:th.s,.09+k*.06);ctx.beginPath();ctx.moveTo(-10,h);
      const sp=.10+k*.08;
      for(let x=-10;x<=w+10;x+=30){
        const n=Math.sin((x+d*sp)*.0045+k*2)+Math.sin((x+d*sp)*.011+k);
        ctx.lineTo(x,hz-70+k*46+n*(26-k*6));
      }
      ctx.lineTo(w+10,h);ctx.closePath();ctx.fill();
    }
    break}
  case 10:{
    for(let k=0;k<3;k++){
      const g=ctx.createLinearGradient(0,h*(.08+k*.11),0,h*(.36+k*.12));
      g.addColorStop(0,rgba(k?th.s:th.p,0));g.addColorStop(.5,rgba(k?th.s:th.p,.17));g.addColorStop(1,rgba(k?th.s:th.p,0));
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,h*(.08+k*.11));
      for(let x=0;x<=w;x+=24)ctx.lineTo(x,h*(.08+k*.11)+Math.sin(x*.005+tt*.5+k*1.7)*22);
      for(let x=w;x>=0;x-=24)ctx.lineTo(x,h*(.34+k*.12)+Math.sin(x*.004-tt*.4+k)*26);
      ctx.closePath();ctx.fill();
    }
    for(let i=0;i<26;i++){const sx=wrapX(i*151-d*.02,w+30);ctx.fillStyle=rgba("#ffffff",.32);ctx.fillRect(sx,(i*89)%(h*.5),1,1)}
    break}
  default:{
    const cx=w*.74,cy=h*.24,R=Math.min(w,h)*.135;
    const g=ctx.createRadialGradient(cx,cy,R*.86,cx,cy,R*1.7);
    g.addColorStop(0,rgba(th.p,.42));g.addColorStop(1,rgba(th.p,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.7,0,6.2832);ctx.fill();
    ctx.fillStyle=rgba(th.bot,.72);ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.fill();
    ctx.strokeStyle=rgba(th.p,.5);ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.stroke();
    ctx.strokeStyle=rgba(th.s,.11);ctx.lineWidth=1;
    for(let i=0;i<16;i++){const a=i*.3927+tt*.1;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*R*1.1,cy+Math.sin(a)*R*1.1);ctx.lineTo(cx+Math.cos(a)*R*3,cy+Math.sin(a)*R*3);ctx.stroke()}
    break}
  }
  ctx.globalAlpha=1;
  drawHills(th,w,h,d);
  if(boostT>0){
    ctx.strokeStyle=rgba("#ffffff",.16*Math.min(1,boostT));ctx.lineWidth=2;
    for(let i=0;i<14;i++){const y=(i*97+tt*300)%h,L=70+((i*53)%120);
      ctx.beginPath();ctx.moveTo(wrapX(i*211-tt*900,w+200)-100,y);ctx.lineTo(wrapX(i*211-tt*900,w+200)-100+L,y);ctx.stroke()}
  }
}
/* AI-tell fix (2026-08-22): fillText("⇅"/"◆"...) drew font glyphs whose
   shape varies by device font stack - the exact tell President flagged. These two
   helpers draw the same intent as actual vector paths instead, so there is no
   glyph to render differently. Cheap (few stroke/fill calls, no shadowBlur/gradient
   added - performance lane's shadowBlur A/B baseline stays untouched). */
function drawUpDownChevrons(cx,cy,r){
  ctx.beginPath();ctx.moveTo(cx-r,cy-r*.12);ctx.lineTo(cx,cy-r*.85);ctx.lineTo(cx+r,cy-r*.12);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx-r,cy+r*.12);ctx.lineTo(cx,cy+r*.85);ctx.lineTo(cx+r,cy+r*.12);ctx.stroke();
}
function drawDiamond(cx,cy,r,filled){
  ctx.beginPath();ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r,cy);ctx.lineTo(cx,cy+r);ctx.lineTo(cx-r,cy);ctx.closePath();
  if(filled)ctx.fill();else{ctx.lineWidth=Math.max(1.4,r*.22);ctx.stroke()}
}
/* ============================ DRAW: OBSTACLES ============================ */
function drawObs(th,tt,w,h){
  for(let i=obsHead;i<obs.length;i++){
    const o=obs[i],sx=PX+(o.x-distance),span=o.len||0;
    if(sx>w+160)break;
    if(sx+span<-160)continue;
    switch(o.t){
    case 0:case 1:{
      const gy=gapY(o),half=halfGap(o),gw=(o.t?30:34)*WS,col=o.t?th.s:th.g;
      /* 그래픽 파일럿: 통짜 밝은 막대(블룸이 «하얗게» 태운다) → 네온 튜브. 몸체는 어둡게(하늘 바닥색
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
      ctx.moveTo(sx-gw*.8,gy+half);ctx.lineTo(sx+gw*.8,gy+half);ctx.stroke();
      if(o.t===1){
        ctx.fillStyle=rgba("#ffffff",.5+.4*Math.sin(tt*6+o.ph));
        for(const dir of[-1,1]){const y=gy+dir*(half+18);
          ctx.beginPath();ctx.moveTo(sx-7*WS,y);ctx.lineTo(sx+7*WS,y);ctx.lineTo(sx,y+dir*9);ctx.closePath();ctx.fill()}
      }
      break}
    case 2:{
      const cy=h*o.cy,L=h*o.len,a=runT*o.w+o.ph,dx=Math.cos(a)*L,dy=Math.sin(a)*L;
      ctx.strokeStyle=th.g;ctx.lineWidth=9;ctx.lineCap="round";ctx.shadowColor=th.g;ctx.shadowBlur=glow(14);
      ctx.beginPath();ctx.moveTo(sx-dx,cy-dy);ctx.lineTo(sx+dx,cy+dy);ctx.stroke();
      ctx.strokeStyle=rgba("#ffffff",.55);ctx.lineWidth=2.5;ctx.stroke();ctx.shadowBlur=0;
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(sx,cy,7,0,6.2832);ctx.fill();
      ctx.strokeStyle=rgba(th.p,.28);ctx.lineWidth=1;ctx.beginPath();ctx.arc(sx,cy,L,0,6.2832);ctx.stroke();
      break}
    case 3:{
      const on=laserOn(o),wp=laserWarnP(o),gy=h*o.gy,half=h*o.gap*.5;
      const lw2=11*WS,lw3=13*WS;
      ctx.fillStyle=rgba(th.p,.55);
      rr(sx-lw2,-4,lw2*2,18,5);ctx.fill();rr(sx-lw2,h-14,lw2*2,18,5);ctx.fill();
      ctx.fillStyle=on?"#ffe6cc":rgba(th.p,.7);
      rr(sx-lw3,gy-half-9,lw3*2,10,5);ctx.fill();rr(sx-lw3,gy+half-1,lw3*2,10,5);ctx.fill();
      if(on){
        ctx.shadowColor="#ff9a3c";ctx.shadowBlur=glow(16);
        const bw3=7*WS,bw4=16*WS;
        const g=ctx.createLinearGradient(sx-bw3,0,sx+bw3,0);
        g.addColorStop(0,"rgba(255,154,60,0)");g.addColorStop(.5,"rgba(255,246,236,.95)");g.addColorStop(1,"rgba(255,154,60,0)");
        ctx.fillStyle=g;ctx.fillRect(sx-bw3,0,bw3*2,Math.max(0,gy-half));ctx.fillRect(sx-bw3,gy+half,bw3*2,Math.max(0,h-gy-half));
        ctx.shadowBlur=0;ctx.fillStyle="rgba(255,154,60,.20)";
        ctx.fillRect(sx-bw4,0,bw4*2,Math.max(0,gy-half));ctx.fillRect(sx-bw4,gy+half,bw4*2,Math.max(0,h-gy-half));
      }else{
        ctx.strokeStyle="rgba(255,154,60,"+(.14+wp*.66)+")";ctx.lineWidth=1+wp*2.4;ctx.setLineDash([9,9]);
        ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,gy-half);ctx.moveTo(sx,gy+half);ctx.lineTo(sx,h);ctx.stroke();ctx.setLineDash([]);
      }
      break}
    case 4:{
      if(o.dead)break;
      const dy=h*(o.cy+Math.sin(runT*2.6+o.ph)*.018);
      ctx.save();ctx.translate(sx,dy);ctx.rotate(Math.sin(runT*3+o.ph)*.25);
      ctx.fillStyle="#ff9a3c";ctx.shadowColor="#ff9a3c";ctx.shadowBlur=glow(14);
      ctx.beginPath();for(let k=0;k<6;k++){const a=k*1.047;const px2=Math.cos(a)*13,py2=Math.sin(a)*13;k?ctx.lineTo(px2,py2):ctx.moveTo(px2,py2)}
      ctx.closePath();ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-3,0,3.6,0,6.2832);ctx.fill();
      ctx.restore();
      ctx.strokeStyle="rgba(255,154,60,.22)";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(sx-13,dy);ctx.lineTo(PX+13,player.y);ctx.stroke();
      break}
    case 5:{
      const x0=Math.max(-20,sx),x1=Math.min(w+20,sx+o.len);
      if(x1<=x0)break;
      /* The tunnel wall used to be FILLED with shadowBlur=10 still switched on.
         A canvas shadow is a gaussian blur over the whole path bbox, and this
         path runs the full width of the viewport and all the way to the top or
         bottom edge, so a single tunnel frame blurred ~1.6 screens worth of
         pixels - measured 31.7x the shadowed area of a non-tunnel frame, and
         18.3ms vs 8.2ms of raster per draw. That overran the 16.7ms budget, the
         fixed-step accumulator in loop() then ran 2 physics steps on the next
         drawn frame, and the world jumped 4.9px instead of 2.5px. That double
         step is what read as the tunnel "vibrating".
         The wall is now filled WITHOUT a shadow; the flat th.g wash the old
         shadow left under the .97 fill is reproduced by one extra plain fill
         (two plain fills are still far cheaper than one blurred fill), and the
         neon edge glow keeps its real shadowBlur because it is now applied to
         the open wall polyline whose bbox is a fraction of the viewport.
         That shadow change left the geometry alone - same 14px step, same vertices.
         The sampling POSITIONS were fixed separately, below. */
      /* [A] Sample positions are pinned to a 14px lattice in WORLD space, not screen space.
         x0 is Math.max(-20,sx) above, so the moment the tunnel mouth scrolls past the left
         edge x0 sticks at -20 and the sample grid stops moving with the world. The world
         then slides underneath a frozen grid, and every world feature cycles through the
         entire sampling phase once per 14px of scroll - 5.5 frames at 60fps, ~10.8Hz.
         tunnelGap() is piecewise LINEAR with corners at inn==1 and out==1, and a chord
         drawn across a corner cuts it by (slope change)*a*b/14, so the cut depth swung
         0..4.6px per wall (0..9.1px of gap) at that rate. THAT was the tunnel "vibrating",
         and it is NOT a performance symptom: measured 5.364 device px of per-frame wall
         movement with a PERFECT 60fps clock, identical to 3 decimal places under a
         jittered clock and under 12% dropped frames. 0.0000 after this change.
         [B] The two corners are pushed in as exact vertices as well. A world-locked chord
         no longer flickers, but it still CUTS the corner by up to 6.2px, and collision
         reads tunnelGap() analytically - so the drawn tunnel stayed up to 12.3px wider
         than the one you actually hit. With the corners as vertices that error is 0.
         DO NOT ship [A] without [B]: [A] alone freezes the cut instead of removing it and
         makes the drawn-vs-collision gap WORSE (10.9px -> 12.3px; on desktop 0 -> 3.0px).
         KEEP THE 340/260 BELOW IN SYNC WITH tunnelGap(). If they change there and not
         here, the corners silently stop being sampled and the gap error comes back
         without the vibration to make it obvious. */
      const walls=[];
      const xs=[x0];
      /* first lattice point at or after x0: x0 into world coords, round up to a
         multiple of 14, map back to screen */
      for(let x=PX+(Math.ceil((distance+(x0-PX))/14)*14-distance);x<=x1;x+=14){
        if(x>x0+1e-9&&x<x1-1e-9)xs.push(x);
      }
      for(const K of[o.x+340*WS,o.x+o.len-260*WS]){
        const xk=PX+(K-distance);
        if(xk<=x0+1e-9||xk>=x1-1e-9)continue;   /* corner outside the clip window */
        let dup=false;
        for(let i=0;i<xs.length;i++)if(Math.abs(xs[i]-xk)<1e-6){dup=true;break}
        if(!dup)xs.push(xk);
      }
      xs.sort((a,b)=>a-b);                      /* corners land mid-list; restore order */
      xs.push(x1);                              /* x1 stays last - every entry above is < x1 */
      /* xs[0] === x0 and xs[last] === x1, exactly, on purpose. The polygon below closes
         with lineTo(x1,yEnd) -> lineTo(x0,yEnd) -> closePath, so the closing edge assumes
         the polyline already spans the full [x0,x1] clip; start it at the first lattice
         point instead and that edge cuts a slanted chord of up to 14px across the tunnel
         mouth. And the -20/+20 overscan on the clamps is what keeps that closing edge -
         and the 13px-wide glow stroke around the end vertices - off screen, since the
         viewport is 0..w while the clip is -20..w+20. Do NOT drop x0/x1 from the vertex
         list, and do NOT tighten the clamps to 0/w. */
      for(const side of[-1,1]){
        const p=[];
        for(const x of xs){
          const wx=distance+(x-PX),cy=h*tunnelC(o,wx),half=h*tunnelGap(o,wx)*.5;
          p.push(x,cy+side*half);
        }
        walls.push(p);
      }
      ctx.shadowBlur=0;
      for(let s=0;s<2;s++){
        const p=walls[s];ctx.beginPath();
        for(let i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1]);
        const yEnd=s?h+8:-8;ctx.lineTo(x1,yEnd);ctx.lineTo(x0,yEnd);ctx.closePath();
        ctx.fillStyle=th.g;ctx.fill();
        ctx.fillStyle=rgba(th.bot,.97);ctx.fill();
      }
      /* Last viewport-wide shadow left in the game. Measured across 540 frames of
         all 6 courses this was the #1 shadowed site by area - bbox up to 420x352
         (0.44 of the screen), 13x larger than the #2 site. The glow is now three
         stacked strokes, wide+faint to narrow+solid, which needs no offscreen
         blur pass at all. */
      ctx.save();ctx.lineJoin="round";ctx.lineCap="round";ctx.shadowBlur=0;
      for(const g of[[13,.09],[7,.20],[3,1]]){
        ctx.lineWidth=g[0];ctx.strokeStyle=g[1]<1?rgba(th.g,g[1]):th.g;
        for(const p of walls){
          ctx.beginPath();
          for(let i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1]);
          ctx.stroke();
        }
      }
      ctx.restore();break}
    case 6:{
      const age=crumbleAge(o),solid=age<.62,hgt=h*o.hf,y=o.top?0:h-hgt;
      if(!solid){
        ctx.globalAlpha=Math.max(0,1-(age-.62)/.12)*.35;
        ctx.fillStyle=rgba(th.s,.4);rr(sx-23*WS,y,46*WS,hgt,10);ctx.fill();ctx.globalAlpha=1;break;
      }
      const shakeAmt=age>.45?(age-.45)*14:0;
      const ox=shakeAmt?(rnd()-.5)*shakeAmt:0;
      const cw=23*WS;
      const g=ctx.createLinearGradient(sx-cw,0,sx+cw,0);
      g.addColorStop(0,rgba(th.s,.5));g.addColorStop(.5,th.g);g.addColorStop(1,rgba(th.s,.5));
      ctx.fillStyle=g;ctx.shadowColor=th.g;ctx.shadowBlur=glow(8);rr(sx-cw+ox,y,cw*2,hgt,10);ctx.fill();ctx.shadowBlur=0;
      if(age>.34){
        ctx.strokeStyle="rgba(10,4,6,.55)";ctx.lineWidth=2;
        for(let k=0;k<3;k++){const yy=y+hgt*(.25+k*.25);ctx.beginPath();ctx.moveTo(sx-20*WS+ox,yy);ctx.lineTo(sx-4*WS+ox,yy+9);ctx.lineTo(sx+18*WS+ox,yy-5);ctx.stroke()}
      }
      break}
    case 7:{
      if(o.taken)break;
      const ry=h*o.y,pulse=1+.08*Math.sin(tt*4+o.x);
      ctx.save();ctx.translate(sx,ry);ctx.scale(pulse,pulse);
      ctx.strokeStyle="#3ff2ff";ctx.lineWidth=5;ctx.shadowColor="#3ff2ff";ctx.shadowBlur=glow(18);
      ctx.beginPath();ctx.arc(0,0,30,0,6.2832);ctx.stroke();
      ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,22,0,6.2832);ctx.stroke();
      ctx.shadowBlur=0;ctx.fillStyle="rgba(63,242,255,.95)";
      ctx.beginPath();ctx.moveTo(-6,-9);ctx.lineTo(8,0);ctx.lineTo(-6,9);ctx.closePath();ctx.fill();
      ctx.restore();break}
    case 8:{
      const x0=Math.max(-10,sx),x1=Math.min(w+10,sx+o.len);
      if(x1<=x0)break;
      const g=ctx.createLinearGradient(x0,0,x1,0);
      g.addColorStop(0,"rgba(255,140,241,0)");g.addColorStop(.5,"rgba(255,140,241,.20)");g.addColorStop(1,"rgba(255,140,241,0)");
      ctx.fillStyle=g;ctx.fillRect(x0,0,x1-x0,h);
      ctx.strokeStyle="rgba(255,140,241,.4)";ctx.lineWidth=1.4;
      for(let k=0;k<5;k++){
        ctx.beginPath();
        for(let x=x0;x<=x1;x+=18)ctx.lineTo(x,h*(.14+k*.18)+Math.sin(x*.02+tt*2.2+k)*16);
        ctx.stroke();
      }
      if(sx>-70&&sx<w){
        ctx.strokeStyle="rgba(255,140,241,.55)";ctx.lineWidth=3;ctx.setLineDash([12,10]);
        ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,h);ctx.stroke();ctx.setLineDash([]);
        ctx.strokeStyle="rgba(255,140,241,.95)";ctx.lineWidth=3.4;ctx.lineCap="round";ctx.lineJoin="round";
        drawUpDownChevrons(sx+26,h*.5,10);drawUpDownChevrons(sx+26,h*.22,10);drawUpDownChevrons(sx+26,h*.78,10);
        ctx.lineCap="butt";ctx.lineJoin="miter";
      }
      break}
    case 9:{
      const x0=Math.max(-20,sx),x1=Math.min(w+20,sx+o.len),cy=h*o.c;
      if(x1<=x0)break;
      const solidFrom=Math.max(x0,sx+130*WS);
      ctx.strokeStyle=rgba(th.g,.55);ctx.lineWidth=4;ctx.setLineDash([10,9]);
      ctx.beginPath();ctx.moveTo(x0,cy);ctx.lineTo(Math.min(solidFrom,x1),cy);ctx.stroke();ctx.setLineDash([]);
      if(solidFrom<x1){ctx.fillStyle=th.g;ctx.shadowColor=th.g;ctx.shadowBlur=glow(12);rr(solidFrom,cy-9,x1-solidFrom,18,9);ctx.fill();ctx.shadowBlur=0;}
      ctx.fillStyle="rgba(255,255,255,.35)";
      for(let x=Math.max(x0,solidFrom);x<x1;x+=46)ctx.fillRect(x+8,cy-2.5,20,5);
      if(sx>-60&&sx<w){
        ctx.fillStyle="rgba(255,255,255,.8)";
        ctx.beginPath();ctx.moveTo(sx-14,cy-26);ctx.lineTo(sx+2,cy-26);ctx.lineTo(sx-6,cy-38);ctx.closePath();ctx.fill();
        ctx.beginPath();ctx.moveTo(sx-14,cy+26);ctx.lineTo(sx+2,cy+26);ctx.lineTo(sx-6,cy+38);ctx.closePath();ctx.fill();
      }
      break}
    case 10:{
      if(o.taken)break;
      const ry=h*o.y,pl=1+.09*Math.sin(tt*5+o.x);
      ctx.save();ctx.translate(sx,ry);ctx.scale(pl,pl);ctx.rotate(tt*.9);
      ctx.strokeStyle="#3ff2ff";ctx.lineWidth=6;ctx.shadowColor="#3ff2ff";ctx.shadowBlur=glow(20);
      ctx.beginPath();ctx.arc(0,0,34,0,6.2832);ctx.stroke();
      ctx.setLineDash([7,10]);ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,24,0,6.2832);ctx.stroke();ctx.setLineDash([]);
      ctx.shadowBlur=0;ctx.restore();break}
    case 11:{
      const x0=Math.max(-20,sx),x1=Math.min(w+20,sx+o.len);
      if(x1<=x0)break;
      const cy=h*.5,col=o.resolved?"63,242,255":"255,154,60";
      ctx.strokeStyle="rgba("+col+",.45)";ctx.lineWidth=3;ctx.setLineDash([9,8]);
      ctx.beginPath();ctx.moveTo(x0,4);ctx.lineTo(x0,h-4);ctx.stroke();
      if(x1<w+15){ctx.beginPath();ctx.moveTo(x1,4);ctx.lineTo(x1,h-4);ctx.stroke();}
      ctx.setLineDash([]);
      if(sx>-60&&sx<w){
        ctx.strokeStyle="rgba("+col+",.9)";ctx.lineWidth=2.4;
        for(let k=0;k<o.need;k++){
          ctx.globalAlpha=k<o.taps?1:.32;
          ctx.beginPath();ctx.arc(sx,cy,16+k*11,0,6.2832);ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      break}
    }
  }
  ctx.lineCap="butt";
}
/* ============================ DRAW: ENTITIES ============================ */
function shipPath(c,s,sc){
  c.beginPath();
  switch(s){
  case 0:c.moveTo(19*sc,0);c.lineTo(-13*sc,-10*sc);c.lineTo(-7*sc,0);c.lineTo(-13*sc,10*sc);break;
  case 1:c.moveTo(20*sc,0);c.quadraticCurveTo(2*sc,-12*sc,-14*sc,-6*sc);c.quadraticCurveTo(-6*sc,0,-14*sc,6*sc);c.quadraticCurveTo(2*sc,12*sc,20*sc,0);break;
  case 2:c.moveTo(18*sc,0);c.lineTo(6*sc,-11*sc);c.lineTo(-10*sc,-9*sc);c.lineTo(-15*sc,0);c.lineTo(-10*sc,9*sc);c.lineTo(6*sc,11*sc);break;
  case 3:c.arc(0,0,12*sc,0,6.2832);break;
  case 4:for(let k=0;k<3;k++){const a=k*2.094;c.moveTo(Math.cos(a)*15*sc,Math.sin(a)*15*sc);c.lineTo(Math.cos(a+.6)*7*sc,Math.sin(a+.6)*7*sc);c.lineTo(Math.cos(a-.6)*7*sc,Math.sin(a-.6)*7*sc);}break;
  case 5:c.arc(0,0,10*sc,0,6.2832);break;
  case 6:c.moveTo(17*sc,0);c.lineTo(0,-12*sc);c.lineTo(-15*sc,0);c.lineTo(0,12*sc);break;
  case 7:c.moveTo(20*sc,0);c.lineTo(-4*sc,-6*sc);c.lineTo(-16*sc,-13*sc);c.lineTo(-9*sc,0);c.lineTo(-16*sc,13*sc);c.lineTo(-4*sc,6*sc);break;
  case 8:for(let k=0;k<8;k++){const a=k*.7854,r=k%2?6*sc:17*sc;k?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}break;
  /* ---- 10..14 (2026-08-24). 기존 형상의 색만 바꾼 재탕이 아니라 실루엣이 다르다.
     10 쌍동선 / 11 가오리(3차 베지에) / 12 속 빈 육각링(역방향 와인딩 구멍)
     / 13 삼지창 / 14 초승달(두 원호). ---- */
  case 10:{ /* 쌍동선: 길고 얇은 선체 2개 + 작은 중앙 스파. 선체는 |y| 5~11,
               스파는 |y|<=5.2 로 대역을 나눠 nonzero 와인딩이 구멍을 안 뚫는다.
               앞뒤가 뚫려 있어야 「두 척」으로 읽힌다(첫 시안은 스파가 커서
               나비넥타이 한 덩어리로 뭉쳤다 - 실렌더 보고 고침). */
    for(let k=-1;k<=1;k+=2){
      c.moveTo(20*sc,5*k*sc);c.lineTo(4*sc,11*k*sc);c.lineTo(-16*sc,11*k*sc);c.lineTo(-12*sc,5.5*k*sc);c.closePath();
    }
    c.moveTo(3*sc,-5.2*sc);c.lineTo(3*sc,5.2*sc);c.lineTo(-9*sc,5.2*sc);c.lineTo(-9*sc,-5.2*sc);
    break}
  case 11: /* 혜성/물방울: 앞이 «둥글고» 뒤가 한 점으로 모인다. 이 게임의 다른
              기체는 전부 앞이 뾰족하다(0 다트 / 1 렌즈 / 7 제비꼬리) - 앞뒤가
              뒤집힌 실루엣이라 한눈에 갈린다. */
    c.arc(6*sc,0,11*sc,-1.5708,1.5708,false);
    c.quadraticCurveTo(-6*sc,10*sc,-20*sc,0);
    c.quadraticCurveTo(-6*sc,-10*sc,6*sc,-11*sc);
    break;
  case 12:{ /* 속 빈 육각링: 안쪽 육각을 «역방향»으로 그려 nonzero 로 구멍을 낸다.
               drawShip 의 코어 점(-3,0)이 그 구멍 안에 떠서 「갇힌 코어」로 읽힌다. */
    for(let k=0;k<6;k++){const a=k*1.0472,r=16*sc;k?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    c.closePath();
    for(let k=6;k>0;k--){const a=k*1.0472,r=8.6*sc;k===6?c.moveTo(Math.cos(a)*r,Math.sin(a)*r):c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
    break}
  case 13:{ /* 삼지창: 길이가 다른 갈래 3개 + 뒤판. 갈래끼리 y 대역이 안 겹친다. */
    for(let k=-1;k<=1;k++){
      const ty=k*9.5,ln=k?15:22;
      c.moveTo(ln*sc,ty*sc);c.lineTo(-2*sc,(ty-3.2)*sc);c.lineTo(-8*sc,(ty-2.2)*sc);
      c.lineTo(-8*sc,(ty+2.2)*sc);c.lineTo(-2*sc,(ty+3.2)*sc);c.closePath();
    }
    c.moveTo(-8*sc,-13*sc);c.lineTo(-8*sc,13*sc);c.lineTo(-16*sc,7*sc);c.lineTo(-16*sc,-7*sc);
    break}
  case 14: /* 초승달: 바깥 원호(원점 r17.7)와 안쪽 원호(중심 +8, r13.6)가 뿔
              (12,+-13) 두 점을 공유한다. 뿔이 진행방향을 가리킨다. */
    c.arc(0,0,17.7*sc,.825,-.825,false);
    c.arc(8*sc,0,13.6*sc,-1.272,1.272,true);
    break;
  /* ---- 15..20 (2026-08-30). 15 제비 델타(노치 꼬리) / 16 방패 오각 / 17 연(마름모+꼬리 바늘)
     / 18 총알(둥근 앞·등지느러미) / 19 망치머리(앞 가로대) / 20 프리즘(삼각형 안에 역방향 삼각 구멍). ---- */
  case 15:c.moveTo(21*sc,0);c.lineTo(-6*sc,-12*sc);c.lineTo(-16*sc,-12*sc);c.lineTo(-9*sc,-4*sc);c.lineTo(-13*sc,0);c.lineTo(-9*sc,4*sc);c.lineTo(-16*sc,12*sc);c.lineTo(-6*sc,12*sc);break;
  case 16:c.moveTo(19*sc,0);c.lineTo(4*sc,-11*sc);c.lineTo(-14*sc,-9*sc);c.lineTo(-14*sc,9*sc);c.lineTo(4*sc,11*sc);break;
  case 17:c.moveTo(16*sc,0);c.lineTo(2*sc,-11*sc);c.lineTo(-8*sc,0);c.lineTo(-9*sc,-1.8*sc);c.lineTo(-21*sc,-1.2*sc);c.lineTo(-21*sc,1.2*sc);c.lineTo(-9*sc,1.8*sc);c.lineTo(-8*sc,0);c.lineTo(2*sc,11*sc);break;
  case 18:c.arc(6*sc,0,9*sc,-1.5708,1.5708,false);c.lineTo(-15*sc,9*sc);c.lineTo(-15*sc,2*sc);c.lineTo(-9*sc,-2*sc);c.lineTo(-9*sc,-14*sc);c.lineTo(-3*sc,-9*sc);c.lineTo(6*sc,-9*sc);break;
  case 19:c.moveTo(16*sc,-13*sc);c.lineTo(20*sc,0);c.lineTo(16*sc,13*sc);c.lineTo(9*sc,13*sc);c.lineTo(6*sc,5*sc);c.lineTo(-16*sc,4*sc);c.lineTo(-18*sc,0);c.lineTo(-16*sc,-4*sc);c.lineTo(6*sc,-5*sc);c.lineTo(9*sc,-13*sc);break;
  case 20:{c.moveTo(20*sc,0);c.lineTo(-13*sc,-14*sc);c.lineTo(-13*sc,14*sc);c.closePath();
    c.moveTo(7*sc,0);c.lineTo(-7*sc,7.5*sc);c.lineTo(-7*sc,-7.5*sc);break}
  default:c.moveTo(20*sc,0);c.lineTo(-14*sc,-11*sc);c.lineTo(-9*sc,0);c.lineTo(-14*sc,11*sc);c.lineTo(-2*sc,0);break;
  }
  c.closePath();
}
function drawShip(c,idx,sc,glowOn){
  const S=SKINS[idx];
  if(glowOn){c.shadowColor=S.glow;c.shadowBlur=glow(20)}
  c.fillStyle=S.body;shipPath(c,S.shape,sc);c.fill();
  c.shadowBlur=0;
  c.strokeStyle=S.glow;c.lineWidth=2*sc;shipPath(c,S.shape,sc);c.stroke();
  if(S.shape===3){c.fillStyle=S.glow;c.beginPath();c.arc(0,0,5*sc,0,6.2832);c.fill()}
  else if(S.shape===5){c.fillStyle=S.glow;c.beginPath();c.arc(13*sc,0,4*sc,0,6.2832);c.fill()}
  else{c.fillStyle=S.glow;c.beginPath();c.arc(-3*sc,0,3.4*sc,0,6.2832);c.fill()}
}
/* 잔상(고스트) 풀 — 월드 고정(스폰 시점 distance 로 x 를 되짚는다), 70ms 마다 1개, 14개. */
const GPOOL=14,GH={d:new Float32Array(GPOOL),y:new Float32Array(GPOOL),rot:new Float32Array(GPOOL),life:new Float32Array(GPOOL)};
let ghN=0,ghNext=0;
function spawnGhost(){if(ghN<GPOOL){const k=ghN++;GH.d[k]=distance;GH.y[k]=player.y;GH.rot[k]=player.rot;GH.life[k]=1}}
function drawGhosts(){
  if(state==="playing"&&dying<=0&&runT>=ghNext){ghNext=runT+.07;if(!(POST&&POST.q>=1))spawnGhost()}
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
function trailCols(i){let c=TRAILCOLS[i];if(!c){const S=SKINS[i];c=[];for(let k=0;k<48;k++)c.push(S.t3?(k<24?bl(S.t1,S.t2,k/23):bl(S.t2,S.t3,(k-24)/23)):bl(S.t1,S.t2,k/47));TRAILCOLS[i]=c}return c}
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
function drawShards(th,tt,w,h){
  for(let i=0;i<shards.length;i++){
    const s=shards[i];if(s.taken)continue;
    const sx=PX+(s.x-distance);
    if(sx<-40)continue;if(sx>w+40)break;
    const sy=h*s.c;
    ctx.save();ctx.translate(sx,sy);ctx.rotate(tt*2+s.sp);
    ctx.shadowColor="#3ff2ff";ctx.shadowBlur=glow(15);ctx.fillStyle="#3ff2ff";
    ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,0);ctx.lineTo(0,14);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=1.4;ctx.stroke();
    ctx.restore();
  }
}
function drawParticles(th,tt){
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
function drawBoss(th,tt,w,h){
  const bx=bossX(),by=h*boss.y,dead=!boss.alive;
  for(let i=0;i<boss.beams.length;i++){
    const b=boss.beams[i],gy=h*b.gy,half=h*b.gap*.5;
    if(b.warn>0){
      ctx.strokeStyle="rgba(255,154,60,"+(.25+.5*Math.abs(Math.sin(tt*14)))+")";ctx.lineWidth=2;ctx.setLineDash([8,10]);
      ctx.beginPath();ctx.moveTo(b.x,0);ctx.lineTo(b.x,gy-half);ctx.moveTo(b.x,gy+half);ctx.lineTo(b.x,h);ctx.stroke();ctx.setLineDash([]);
      continue;
    }
    ctx.fillStyle="rgba(255,154,60,.85)";ctx.shadowColor="#ff9a3c";ctx.shadowBlur=glow(14);
    rr(b.x-8,-4,16,gy-half+4,7);ctx.fill();rr(b.x-8,gy+half,16,h-gy-half+4,7);ctx.fill();ctx.shadowBlur=0;
  }
  for(let i=0;i<boss.shots.length;i++){
    const s=boss.shots[i];
    ctx.fillStyle="#ffc07a";ctx.shadowColor="#ff9a3c";ctx.shadowBlur=glow(12);
    ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.2832);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.arc(s.x,s.y,s.r*.42,0,6.2832);ctx.fill();
  }
  for(let i=0;i<boss.dr.length;i++){
    const d=boss.dr[i];
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(tt*2);
    ctx.fillStyle="#ff9a3c";ctx.shadowColor="#ff9a3c";ctx.shadowBlur=glow(12);
    ctx.beginPath();for(let k=0;k<6;k++){const a=k*1.047;k?ctx.lineTo(Math.cos(a)*12,Math.sin(a)*12):ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12)}
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.restore();
  }
  /* telegraph: what the guardian is about to do, and where it is aiming */
  const T=boss.tel;
  if(T&&!dead){
    const k=1-T.t/T.max,pulse=.30+.55*Math.abs(Math.sin(tt*13));
    ctx.save();
    if(T.k===0){
      ctx.strokeStyle="rgba(255,154,60,"+(.20+k*.45)+")";ctx.lineWidth=2;ctx.setLineDash([10,9]);
      for(let i=-1;i<=1;i++){
        ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(PX,T.y+i*58);ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle="rgba(255,192,122,"+pulse+")";ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(PX,T.y,26+18*(1-k),0,6.2832);ctx.stroke();
    }else if(T.k===1){
      const gy=h*T.gy,half=h*T.gap*.5;
      ctx.fillStyle="rgba(255,154,60,"+(.06+k*.14)+")";
      ctx.fillRect(PX-30,0,bx-PX+30,gy-half);ctx.fillRect(PX-30,gy+half,bx-PX+30,h-gy-half);
      ctx.strokeStyle="rgba(63,242,255,"+pulse+")";ctx.lineWidth=3;ctx.setLineDash([14,10]);
      ctx.beginPath();ctx.moveTo(PX-24,gy-half);ctx.lineTo(bx,gy-half);
      ctx.moveTo(PX-24,gy+half);ctx.lineTo(bx,gy+half);ctx.stroke();ctx.setLineDash([]);
    }else{
      ctx.strokeStyle="rgba(255,154,60,"+pulse+")";ctx.lineWidth=2.5;
      for(let i=0;i<2;i++){
        ctx.beginPath();ctx.arc(bx-i*54,by,16+10*(1-k),0,6.2832);ctx.stroke();
      }
      ctx.setLineDash([6,10]);ctx.strokeStyle="rgba(255,154,60,"+(.18+k*.32)+")";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(PX,T.y);ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
  }
  const R=Math.min(w,h)*(view.small?.098:.115),sc=dead?Math.max(0,1-boss.dead*.9):1;
  if(sc<=0)return;
  ctx.save();ctx.translate(bx,by);ctx.scale(sc,sc);
  const g=ctx.createRadialGradient(0,0,R*.2,0,0,R*1.9);
  g.addColorStop(0,rgba(th.p,.34));g.addColorStop(1,rgba(th.p,0));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*1.9,0,6.2832);ctx.fill();
  ctx.strokeStyle=rgba(th.p,.75);ctx.lineWidth=4;
  for(let k=0;k<3;k++){
    ctx.save();ctx.rotate(tt*(k%2?-.7:.9)+k);
    ctx.beginPath();ctx.arc(0,0,R*(1+k*.28),.5,4.2);ctx.stroke();ctx.restore();
  }
  ctx.fillStyle="#0a0f24";ctx.beginPath();ctx.arc(0,0,R*.82,0,6.2832);ctx.fill();
  ctx.strokeStyle=th.g;ctx.lineWidth=3;ctx.shadowColor=th.g;ctx.shadowBlur=glow(18);
  ctx.beginPath();ctx.arc(0,0,R*.82,0,6.2832);ctx.stroke();ctx.shadowBlur=0;
  const eye=dead?"#5a2e10":"#ff9a3c";
  ctx.fillStyle=eye;ctx.shadowColor=eye;ctx.shadowBlur=glow(20);
  ctx.beginPath();ctx.ellipse(0,0,R*.42,R*(.20+.06*Math.sin(tt*3)),0,0,6.2832);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-R*.1,0,R*.09,0,6.2832);ctx.fill();
  ctx.restore();
}
/* ============================ DRAW: HUD ============================ */
function barBox(w){return view.small?{x:14,w:w-28,y:86}:{x:(w-Math.min(520,w*.5))/2,w:Math.min(520,w*.5),y:36}}
/* Lowest baseline the HUD stack has already used at the top of the screen.
   The zone-name / percent row sits under the progress bar; when the Core
   Guardian is up, its HP bar and label sit under that again. */
function hudStackBottom(w){
  const b=barBox(w);
  return boss.on?b.y+(view.small?38:46)+22:b.y+22;
}
/* The warning banner used to be pinned at a fixed h*.165 while the bar stack
   above it is positioned by the view.small branch in barBox(). The two rules
   disagree as the viewport gets narrower: at 1280x800 the guardian HP label and
   the banner sat ~30px apart, but at 390x844 they closed to ~7px and the two
   texts printed on top of each other - and anything narrower than 390 was worse
   still, because barBox() drops to the mobile branch while h*.165 keeps
   following height alone.
   The banner is now placed relative to what the HUD actually drew: never above
   its old position, but pushed down whenever the stack above it grew (i.e. when
   the guardian bar is present, or on short viewports). Clearance scales with the
   banner's own type size, so it holds at any width. */
/* Where the zone-entry splash prints. Fixing the guardian-label collision moved
   the warning banner DOWN, and directly below it sits this splash on yet another
   fixed-fraction rule (h*.30 / h*.35). At 320x568 the banner landed at 168 while
   the splash label's ink starts at 166.4 - so the first fix traded one rule
   mismatch for another, and 11 new text collisions shipped in 20260809-6.
   The banner cannot move back up: at that width the guardian HP label's ink ends
   around y=150 and the banner needs >=168 to clear it, so pushing it up just
   re-creates the original defect. The splash is the free one - it is transient
   (1.6s) and has nothing under it - so the splash yields instead.
   Only shifts while a warning is actually on screen; otherwise byte-identical. */
function zoneSplashY(w,h){
  const lf=view.small?11:13;
  /* Type size now answers to height as well as width. In portrait and on desktop
     w*.075 still wins, so nothing moves there; only landscape shrinks. */
  const zf=Math.min(46,w*.075,h*.09);
  let ly=h*.30;
  /* Second line sits a type-relative distance under the first, never closer than
     the old h*.35. label ink bottom ~ ly+lf*.3, name ink top ~ ny-zf*.75. */
  let ny=Math.max(h*.35,ly+lf*.3+6+zf*.75);
  if(warnT>0){
    const bannerBot=warnBannerY(w,h)+Math.min(24,w*.05)*.6;
    const need=bannerBot+8-(ly-lf*.6);
    if(need>0){ly+=need;ny+=need}
  }
  return {ly:ly,ny:ny,zf:zf};
}
function warnBannerY(w,h){
  const fs=Math.min(24,w*.05);
  return Math.max(h*.165,hudStackBottom(w)+fs*.5+(view.small?14:18));
}
function drawHUD(th,tt,w,h){
  const cm=view.small;
  ctx.textBaseline="middle";
  ctx.textAlign="left";
  ctx.fillStyle="#f2f8ff";
  const scoreX=cm?14:26,scoreY=cm?30:44,scoreDr=cm?7:9.5;
  drawDiamond(scoreX+scoreDr,scoreY,scoreDr,true);
  ctx.font="700 "+(cm?20:28)+"px "+HUD_FONT;
  {const ps=1+scorePunch*.18;ctx.save();ctx.translate(scoreX+scoreDr*2+8,scoreY);ctx.scale(ps,ps);ctx.fillText(""+Math.round(dispScore),0,0);ctx.restore()}
  const rowY=cm?56:76,lx=cm?14:26;
  const maxL=DIFFS[diff].lives;
  const lifeDr=cm?6:7.5,lifeStep=lifeDr*2+(cm?5:6);
  ctx.fillStyle=lives<=1?"#ff9a3c":"#ffc07a";
  ctx.strokeStyle=ctx.fillStyle;
  for(let i=0;i<maxL;i++)drawDiamond(lx+lifeDr+i*lifeStep,rowY,lifeDr,i<lives);
  const lw=maxL*lifeStep-(cm?5:6);
  if(mult>1||combo>2){
    ctx.font="700 "+(cm?12:15)+"px "+HUD_FONT;
    ctx.fillStyle=mult>=4?"#ff9a3c":"#3ff2ff";
    ctx.fillText("×"+mult+" · "+t("comboL")+" "+combo,lx+lw+12,rowY);
  }
  const b=barBox(w);
  ctx.fillStyle="rgba(255,255,255,.13)";rr(b.x,b.y,b.w,8,4);ctx.fill();
  const prog=mode===ENDLESS?(distance%(9000*WS))/(9000*WS):clamp(distance/finishDistance,0,1);
  const gg=ctx.createLinearGradient(b.x,0,b.x+b.w,0);gg.addColorStop(0,th.p);gg.addColorStop(1,"#ffffff");
  ctx.fillStyle=gg;rr(b.x,b.y,b.w*prog,8,4);ctx.fill();
  if(mode!==ENDLESS){
    const C=COURSES[mode];ctx.fillStyle="rgba(255,255,255,.35)";
    for(let i=1;i<C.zones.length;i++){const x=b.x+b.w*(i/C.zones.length);ctx.fillRect(x-1,b.y-3,2,14)}
    for(let i=0;i<bossZones.length;i++){const x=b.x+b.w*clamp(bossZones[i].x0/finishDistance,0,1);ctx.fillStyle="#ff9a3c";ctx.fillRect(x-1.5,b.y-5,3,18)}
  }
  ctx.font="800 "+(cm?11:13)+"px "+HUD_FONT;ctx.fillStyle="#b9b3d9";
  ctx.textAlign="left";ctx.fillText(t("zoneNames")[lastZone]||"",b.x,b.y+22);
  ctx.textAlign="right";
  ctx.fillText(mode===ENDLESS?(meters()+" m"):(Math.round(prog*100)+"%"),b.x+b.w,b.y+22);
  if(boss.on){
    const by=b.y+(cm?38:46),bw2=b.w;
    ctx.fillStyle="rgba(255,255,255,.13)";rr(b.x,by,bw2,10,5);ctx.fill();
    const hp=clamp(boss.hp/Math.max(1,boss.max),0,1);
    const bg2=ctx.createLinearGradient(b.x,0,b.x+bw2,0);bg2.addColorStop(0,"#ff9a3c");bg2.addColorStop(1,"#ffc07a");
    ctx.fillStyle=bg2;rr(b.x,by,bw2*hp,10,5);ctx.fill();
    ctx.textAlign="center";ctx.font="700 10px "+HUD_FONT;ctx.fillStyle="#ffdcbf";
    ctx.fillText(t("bossHP"),b.x+bw2/2,by+22);
  }
  if(zoneFlash>0){
    const a=Math.min(1,zoneFlash/1.6),fade=zoneFlash>1.2?(1.6-zoneFlash)/.4:Math.min(1,zoneFlash/.55);
    ctx.globalAlpha=fade*.78;ctx.textAlign="center";
    ctx.fillStyle=th.p;ctx.font="700 "+(cm?11:13)+"px "+HUD_FONT;
    const zs=zoneSplashY(w,h);
    ctx.fillText(t("zoneL").toUpperCase(),w/2,zs.ly);
    ctx.fillStyle="#f4fbff";ctx.font="700 "+zs.zf+"px "+HUD_FONT;
    ctx.fillText(t("zoneNames")[lastZone]||"",w/2,zs.ny);
    ctx.globalAlpha=1;
  }
  if(warnT>0){
    ctx.globalAlpha=Math.min(1,warnT/.5);ctx.textAlign="center";
    ctx.fillStyle="#fff";ctx.font="700 "+Math.min(24,w*.05)+"px "+HUD_FONT;
    ctx.strokeStyle="rgba(0,0,0,.5)";ctx.lineWidth=4;
    const wy=warnBannerY(w,h);
    ctx.strokeText(warn,w/2,wy);ctx.fillText(warn,w/2,wy);
    ctx.globalAlpha=1;
  }
  if(distance<1200*WS){
    ctx.textAlign="center";ctx.globalAlpha=clamp((1200*WS-distance)/(500*WS),0,1);
    ctx.fillStyle="rgba(233,250,255,.85)";ctx.font="700 "+Math.min(19,w*.042)+"px "+HUD_FONT;
    ctx.fillText(holding?t("hold"):t("release"),w*.5,h*.9);
    ctx.globalAlpha=1;
  }
  if(invertT>0){
    ctx.textAlign="center";
    const iy=h*.945,tw=ctx.measureText(t("invertOn")).width;
    ctx.fillStyle="rgba(30,10,52,.72)";rr(w*.5-tw*.5-16,iy-15,tw+32,30,15);ctx.fill();
    ctx.fillStyle="#ffb8f6";ctx.font="700 "+(cm?13:16)+"px "+HUD_FONT;
    ctx.fillText(t("invertOn"),w*.5,iy);
  }
}
function drawFinish(w,h){
  if(mode===ENDLESS)return;
  const sx=PX+(finishDistance-distance);
  if(sx>w+60||sx<-60)return;
  const g=ctx.createLinearGradient(sx-40,0,sx+40,0);
  g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=g;ctx.fillRect(sx-40,0,80,h);
  ctx.fillStyle="#3ff2ff";
  for(let y=0;y<h;y+=40)ctx.fillRect(sx-6,y+((distance*.3)%40),12,18);
}
/* ============================ DRAW: MAIN ============================ */
/* Same story as the sky, worse: a radial gradient fill over the whole viewport,
   every frame, measured 3.54ms = 21% of the budget. Unlike the sky this one has
   only two variants in the whole game (state==="menu" -> .26, everything else
   -> .45), so it caches exactly. The key carries w/h/dpr as well, so rotating
   the device or changing dpr rebuilds it instead of stretching a stale bitmap.
   Measured 3.537ms -> 0.313ms, and bit-identical (0 of 1,316,640 pixels differ). */
let vigC=null,vigKey="";
function vignette(w,h){
  const menu=state==="menu";
  const key=w+"x"+h+"@"+view.dpr+(menu?"m":"p");
  if(vigKey!==key){
    if(!vigC)vigC=document.createElement("canvas");
    vigC.width=Math.max(1,Math.round(w*view.dpr));
    vigC.height=Math.max(1,Math.round(h*view.dpr));
    const o=vigC.getContext("2d");
    o.setTransform(view.dpr,0,0,view.dpr,0,0);
    o.clearRect(0,0,w,h);
    const g=o.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.34,w*.5,h*.5,Math.max(w,h)*.72);
    g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,menu?"rgba(0,0,0,.26)":"rgba(0,0,0,.45)");
    o.fillStyle=g;o.fillRect(0,0,w,h);
    vigKey=key;
  }
  ctx.drawImage(vigC,0,0,w,h);
}
/* 시각 전용 상태(로직 무관): vdt = 마지막 draw 이후 게임시간, dispScore = 이징된 표시 점수,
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
  const sctx=POST?POST.begin(w,h,view.dpr,state==="playing"):null;
  bloomActive=!!sctx;
  ctx=sctx||ctxMain;
  /* 2차: 블룸 scene 은 POST.sdpr(픽셀 예산·품질 단계로 결정, 폰에서 1.5→1.25→1.0)로 그린다. HUD 는 view.dpr. */
  const sdp=sctx?POST.sdpr:view.dpr;ctx.setTransform(sdp,0,0,sdp,0,0);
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
/* ============================ SCREENS ============================ */
const SCREENS=["scrTitle","scrStages","scrSkins","scrHowto","scrResult","scrPause","scrLang"];
let curScreen="scrTitle";
function hideAll(){for(const id of SCREENS)$(id).classList.add("hidden");curScreen=""}
function showScreen(id){
  /* 확인 대기 중에 화면을 벗어나면 대기는 버린다 - 되돌아왔을 때 「확인」이
     남아 있어 한 번 눌렀는데 결제되는 상황을 막는다. */
  if(buyPendI>=0)clearBuyPend(true);
  hideAll();
  if(id){$(id).classList.remove("hidden");curScreen=id;const p=$(id).querySelector(".panel");if(p)p.scrollTop=0}
  $("langBtn").style.display=(id==="scrTitle")?"":"none";
  /* 계측(⑤) — showScreen 은 화면당 1회만 불리는 명시적 전환 함수라 매 프레임
     호출 위험이 없다(hideAll 은 내부호출이라 여기서 안 잡힌다, id 가 없다). */
  if(id)track("screen_view",{screen:id});
}
let toastTimer=0;
function toast(msg){
  const el=$("toast");el.textContent=msg;el.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900);
}
/* ============================ PREVIEWS ============================ */
function drawSkinPreview(cv,i){
  const c=cv.getContext("2d");if(!c)return;
  const W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
  const S=SKINS[i];
  c.save();c.translate(W*.62,H*.5);c.scale(W/180,W/180);
  for(let k=10;k>0;k--){
    c.globalAlpha=.06*k;c.strokeStyle=k%2?S.t1:S.t2;c.lineWidth=11-k;
    c.beginPath();c.moveTo(-14-k*11,Math.sin(k*.7)*4);c.lineTo(-8-k*11,Math.sin(k*.7)*4);c.stroke();
  }
  c.globalAlpha=1;drawShip(c,i,1.55,true);c.restore();
}
function drawHazIcon(cv,i){
  const c=cv.getContext("2d");if(!c)return;
  const W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
  const cx=W/2,cy=H/2;
  c.lineWidth=3;c.strokeStyle="#7dffd4";c.fillStyle="#7dffd4";
  switch(i){
  case 0:c.fillRect(cx-6,4,12,H*.3);c.fillRect(cx-6,H-4-H*.3,12,H*.3);break;
  case 1:c.fillStyle="#9d68ff";c.fillRect(cx-6,10,12,H*.22);c.fillRect(cx-6,H-10-H*.22,12,H*.22);
    c.strokeStyle="#9d68ff";c.beginPath();c.moveTo(cx,H*.42);c.lineTo(cx,H*.58);c.stroke();break;
  case 2:c.strokeStyle="#42e7ef";c.beginPath();c.moveTo(cx-15,cy-11);c.lineTo(cx+15,cy+11);c.stroke();
    c.fillStyle="#fff";c.beginPath();c.arc(cx,cy,4,0,6.2832);c.fill();break;
  case 3:c.fillStyle="#ff5f7a";c.fillRect(cx-3,2,6,H-4);c.fillStyle="#ffd7de";c.fillRect(cx-1,2,2,H-4);break;
  case 4:c.fillStyle="#ff6685";c.beginPath();for(let k=0;k<6;k++){const a=k*1.047;k?c.lineTo(cx+Math.cos(a)*13,cy+Math.sin(a)*13):c.moveTo(cx+Math.cos(a)*13,cy+Math.sin(a)*13)}c.closePath();c.fill();
    c.fillStyle="#fff";c.beginPath();c.arc(cx-3,cy,3,0,6.2832);c.fill();break;
  case 5:c.strokeStyle="#4ce68a";c.beginPath();c.moveTo(2,cy-13);c.quadraticCurveTo(cx,cy-4,W-2,cy-13);c.stroke();
    c.beginPath();c.moveTo(2,cy+13);c.quadraticCurveTo(cx,cy+4,W-2,cy+13);c.stroke();break;
  case 6:c.fillStyle="#ffb43f";c.fillRect(cx-11,3,22,H*.36);c.strokeStyle="#2a1405";c.lineWidth=2;
    c.beginPath();c.moveTo(cx-8,10);c.lineTo(cx,16);c.lineTo(cx+8,9);c.stroke();
    c.globalAlpha=.4;c.fillRect(cx-11,H-3-H*.3,22,H*.3);c.globalAlpha=1;break;
  case 7:c.strokeStyle="#7dffd4";c.lineWidth=4;c.beginPath();c.arc(cx,cy,14,0,6.2832);c.stroke();
    c.fillStyle="#7dffd4";c.beginPath();c.moveTo(cx-4,cy-6);c.lineTo(cx+6,cy);c.lineTo(cx-4,cy+6);c.closePath();c.fill();break;
  case 8:c.strokeStyle="#b980ff";c.lineWidth=2.4;
    for(let k=0;k<3;k++){c.beginPath();for(let x=2;x<W-2;x+=4)c.lineTo(x,cy-11+k*11+Math.sin(x*.4+k)*3);c.stroke()}break;
  case 9:c.fillStyle="#42e7ef";c.fillRect(3,cy-4,W-6,8);
    c.fillStyle="#fff";c.beginPath();c.moveTo(cx-6,cy-12);c.lineTo(cx+6,cy-12);c.lineTo(cx,cy-20);c.closePath();c.fill();break;
  case 10:c.strokeStyle="#ff5f9e";c.lineWidth=3;c.beginPath();c.arc(cx,cy,14,0,6.2832);c.stroke();
    c.fillStyle="#ff5f9e";c.beginPath();c.ellipse(cx,cy,7,4,0,0,6.2832);c.fill();break;
  case 11:c.strokeStyle="#ffd166";c.lineWidth=2.6;
    c.beginPath();c.arc(cx,cy,7,0,6.2832);c.stroke();
    c.globalAlpha=.55;c.beginPath();c.arc(cx,cy,14,0,6.2832);c.stroke();
    c.globalAlpha=1;break;
  default:c.strokeStyle="#ff5f9e";c.lineWidth=3;c.beginPath();c.arc(cx,cy,14,0,6.2832);c.stroke();
    c.fillStyle="#ff5f9e";c.beginPath();c.ellipse(cx,cy,7,4,0,0,6.2832);c.fill();break;
  }
}
/* ============================ SHOP ============================ */
/* 되돌릴 수 없는 «지출»이라 오터치 방지 2단계를 둔다. 첫 탭 = 확인 대기(카드의
   가격칩이 「확인」으로 바뀌고 토스트가 aria-live 로 읽힌다), 둘째 탭 = 결제.
   ⛔모달은 쓰지 않는다 - 60fps 오버레이 위에 레이어를 또 얹을 이유가 없고,
   화면 전환 없이 카드 자리에서 끝나는 편이 손가락 이동도 적다. */
let buyPendK="",buyPendI=-1,buyPendT=0;
function clearBuyPend(rebuild){
  if(buyPendT){clearTimeout(buyPendT);buyPendT=0}
  const had=buyPendI>=0;buyPendK="";buyPendI=-1;
  if(had&&rebuild){buildSkins();buildStages()}
}
function buyState(price){
  /* 카드 3분류의 «단일 진실». owned 는 호출부가 판정한다(스킨/코스 저장이 다름). */
  return prismBalance()>=price?"can":"no";
}
function tapBuy(kind,i,price,name){
  const bal=prismBalance();
  if(bal<price){toast(tf("shortToast",fmtN(price-bal)));SFX.back();return}
  if(buyPendK===kind&&buyPendI===i){
    clearBuyPend(false);
    save.spent=(save.spent|0)+price;
    if(kind==="s")save.skins[i]=true;else save.buyC[i]=true;
    persist();
    track("shop_purchase",{kind:kind,idx:i,price:price,balance_after:prismBalance()});
    SFX.unlock();toast(tf("boughtToast",name));
    buildSkins();buildStages();refreshTitle();
    return;
  }
  clearBuyPend(false);
  buyPendK=kind;buyPendI=i;
  buyPendT=setTimeout(()=>{buyPendT=0;clearBuyPend(true)},3400);
  SFX.ui();buildSkins();buildStages();toast(t("confirmHint"));
}
/* 가격칩 + 상태. owned 면 아예 안 부른다. */
function priceRow(kind,i,price){
  const pend=(buyPendK===kind&&buyPendI===i),bal=prismBalance();
  const chip='<span class="price"><i class="pz" aria-hidden="true"></i>'+fmtN(price)+"</span>";
  if(pend)return'<span class="shoprow">'+chip+'<span class="act go">'+t("buyConfirm")+"</span></span>";
  if(bal>=price)return'<span class="shoprow">'+chip+'<span class="act">'+t("buyBtn")+"</span></span>";
  return'<span class="shoprow">'+chip+'<span class="lack">'+tf("shortBy",fmtN(price-bal))+"</span></span>";
}
/* 지갑 잔액 표시(코스·스킨 화면 상단바). 두 화면이 같은 컴포넌트를 쓴다. */
function refreshWallets(){
  const v=fmtN(prismBalance());
  for(const id of["wStages","wSkins"]){
    const el=$(id);if(!el)continue;
    el.setAttribute("aria-label",t("walletL")+" "+v);
    const b=el.querySelector("b");if(b)b.textContent=v;
  }
}
/* 지금 «살 수 있는» 잠긴 항목 수. 타이틀 버튼 배지로 나가서
   「프리즘으로 살 게 없다」는 인식 자체를 없앤다(2026-08-24 President 지적). */
function affordSkins(){const b=prismBalance();let n=0;
  for(let i=0;i<SKINS.length;i++){const r=SKINS[i].req;if(r.k==="prisms"&&!save.skins[i]&&b>=r.n)n++}
  return n}
function affordCourses(){const b=prismBalance();let n=0;
  for(const i of BONUS_COURSES)if(!courseOwned(i)&&b>=coursePrice(i))n++;
  return n}
function setBadge(id,n){
  const el=$(id);if(!el)return;
  let e=el.querySelector(".nbadge");
  if(!n){if(e)e.remove();return}
  if(!e){e=document.createElement("span");e.className="nbadge";el.appendChild(e)}
  e.textContent=String(n);e.setAttribute("aria-label",tf("canBuyN",n));
}
/* ============================ LIST BUILDERS ============================ */
function starRow(n){let s="";for(let i=0;i<3;i++)s+='<i class="'+(i<n?"on":"")+'"></i>';return s}
function buildStages(){
  const wrap=$("stageGrid");wrap.innerHTML="";
  const names=t("courseNames"),descs=t("courseDesc"),hz=t("hazardNames"),zn=t("zoneNames");
  /* Cards are drawn in COURSE_ORDER, not array order, so the number on the card is
     its position in the menu and not its storage index. The course a locked card is
     waiting on comes from PROGRESSION: i-1 used to stand in for that and would name
     the wrong course the moment the array stopped being the ladder. */
  COURSE_ORDER.forEach((i,pos)=>{
    const C=COURSES[i],un=courseUnlocked(i),endless=i===ENDLESS;
    const bonus=isBonusCourse(i),price=coursePrice(i),forSale=bonus&&!courseOwned(i);
    const pk=PROGRESSION.indexOf(i);
    const prevName=endless?names[1]:(pk>0?names[PROGRESSION[pk-1]]:names[0]);
    const b=document.createElement("button");
    /* 3분류를 «클래스»로 못박는다: 산 것(=un, 평범한 카드) / 살 수 있는 것(.shop.can)
       / 아직 모자란 것(.shop.no). ⛔.locked 의 opacity:.55 는 판매 카드에 안 쓴다 -
       가격과 부족분이 흐려지면 그게 바로 「얼마 모자란지 유저가 계산하게 만드는」 것. */
    b.className="card"+(forSale?" shop "+buyState(price):(un?"":" locked"));b.type="button";
    const tags=C.haz.slice(0,3).map(x=>'<span class="tag">'+hz[x]+"</span>").join("")+
      '<span class="tag">'+zn[C.zones[0]]+"</span>"+
      (bonus?'<span class="tag gold">'+t("prismOnly")+"</span>":"");
    const meta=endless
      ?'<span>'+t("endlessBestL")+" "+save.endlessBest+" m</span><span>"+t("best")+" "+save.bestScore[i]+"</span>"
      :'<span class="stars">'+starRow(save.stars[i])+"</span><span>"+t("best")+" "+save.bestScore[i]+"</span>";
    b.innerHTML='<span class="n">'+(endless?"∞":(pos+1<10?"0"+(pos+1):""+(pos+1)))+(save.clear[i]&&!endless?" · "+t("clearedTag"):"")+"</span>"+
      '<span class="ttl kw">'+names[i]+"</span>"+
      '<span class="dsc kw">'+descs[i]+"</span>"+
      '<span class="tags">'+tags+"</span>"+
      '<span class="meta">'+meta+"</span>"+
      (forSale?priceRow("c",i,price)
             :(un?"":'<span class="lockrow"><i class="lock-ico" aria-hidden="true"></i>'+tf("reqCourse",prevName)+"</span>"));
    b.addEventListener("click",()=>{
      if(forSale){tapBuy("c",i,price,names[i]);return}
      if(!un){toast(tf("lockedToast",tf("reqCourse",prevName)));SFX.back();return}
      SFX.ui();startRun(i);
    });
    wrap.appendChild(b);
  });
  refreshWallets();
}
function buildSkins(){
  const wrap=$("skinGrid");wrap.innerHTML="";
  const names=t("skinNames");
  SKINS.forEach((S,i)=>{
    const realUn=skinUnlocked(i);
    /* ★네온 스킨 임시 해금(B안, 2026-08-22 Partner 승인, 2026-08-22 완성).
       game.js 는 IIFE라 save.skins[i]를 외부에서 직접 못 건드린다 — 이 최소 diff.
       window.__neonTempUnlocked(i) 는 src/skinTrial.ts 가 제공(광고 시청 후 24시간만 true).
       ⛔realUn(진짜 요건 충족)과 tempUn(임시 체험)을 상품이 분리해야 한다 —
       아래 click 핸들러에서 realUn 일 때만 save.skins[i]=true 를 영구 기록한다(persist()).
       tempUn 만이면 save.skin=i 는 세션 메모리에서만 바뀌고 persist() 를 안 불러 리로드 시
       자동으로 원상복귀된다(loadSave() 가 마지막 persist 값을 복원). 저장파일이
       오염되지 않는다. */
    const tempUn=typeof window!=='undefined'&&typeof window.__neonTempUnlocked==='function'&&!realUn&&window.__neonTempUnlocked(i);
    const un=realUn||tempUn,eq=save.skin===i;
    /* 프리즘 스킨은 이제 「임계값 도달」이 아니라 「구매」다. realUn 이 false 인
       프리즘 스킨 = 판매 중. 체험(tempUn)이 걸려 있으면 체험 표시가 우선한다 -
       체험은 24시간짜리라 «샀다»고 오해시키면 안 된다. */
    const price=skinPrice(i),forSale=price>0&&!realUn&&!tempUn;
    const b=document.createElement("button");
    b.className="card"+(forSale?" shop "+buyState(price):(un?"":" locked"))+(eq?" on":"")+(tempUn?" temp":"");b.type="button";
    if(un&&!eq)b.style.borderColor=S.glow+"44";
    const descTxt=un?(tempUn?t("trialTag"):(eq?t("equipped"):t("equip"))):(forSale?t("prismOnly"):skinReqText(i));
    b.innerHTML='<canvas class="skPrev" width="180" height="90" style="background:radial-gradient(70% 100% at 50% 50%,'+S.glow+'1f,rgba(0,0,0,.28))"></canvas>'+
      '<span class="ttl kw" style="font-size:15px">'+names[i]+"</span>"+
      '<span class="dsc kw" style="font-size:11.5px">'+descTxt+"</span>"+
      (forSale?priceRow("s",i,price):"")+
      (forSale&&skinAdViews(i)>0?adProgRow(i):(un?"":'<span class="adprog trial" hidden><span class="lbl">'+t("adTrialHint")+"</span></span>"));
    b.addEventListener("click",()=>{
      if(forSale){tapBuy("s",i,price,names[i]);return}
      if(!un){toast(tf("lockedToast",skinReqText(i)));SFX.back();return}
      save.skin=i;
      if(realUn){save.skins[i]=true;persist()}
      SFX.unlock();buildSkins();toast(names[i]+" · "+t("equipped"));
    });
    /* skWrap: <button> 안에 <button> 을 못 넣는다(D2 실측, 파서가 자동 호이스트해
       DOM 이 깨진다) — 그래서 형제로 둔다. 배지는 잠긴 스킨에만 만든다(광고로
       해금이 «가능한» 대상만). 실제 표시 여부(hidden)는 skinTrial.ts 가
       광고 가용성을 보고 정한다 — 여기선 DOM 만 준비한다. */
    const skWrap=document.createElement("div");skWrap.className="skWrap";
    skWrap.appendChild(b);
    if(!un){
      const badge=document.createElement("button");
      badge.type="button";badge.className="skinAdBadge";badge.dataset.i=String(i);
      badge.hidden=true;
      badge.setAttribute("aria-label",skinAdViews(i)>0?adFmt("adUnlockHint",0,skinAdViews(i))+" · "+adFmt("adProg",Math.min(skinAdViews(i),save.adv[i]|0),skinAdViews(i)):t("adTrialHint"));
      skWrap.appendChild(badge);
    }
    wrap.appendChild(skWrap);
    drawSkinPreview(b.querySelector("canvas"),i);
  });
  refreshWallets();
  promoNotifySkins();
}
/* skinTrial.ts 가 광고 지급 직후 새 카드를 다시 그리게 하는 훅. buildSkins() 는
   IIFE 지역함수라 외부에서 직접 못 부른다 — 이 한 줄로만 노출한다(다른 재노출 없음). */
if(typeof window!=='undefined')window.__neonRefreshSkins=buildSkins;
/* 2차(2026-08-30) 광고 해금 차등. 필요 횟수 = SKINS[i].ad(가격 비례, 표에서 관리). 프리즘 스킨이 아니면 0. */
function skinAdViews(i){const S=SKINS[i];return(S&&S.req&&S.req.k==="prisms")?(S.ad|0):0}
/* tf() 는 {n} 하나만 치환한다 — 진행도 문구는 {n}/{m} 두 자리라 전용 포맷터. */
function adFmt(k,n,m){return String(t(k)).replace("{n}",n).replace("{m}",m)}
/* skinTrial.ts 가 «userEarnedReward 를 받은 뒤에만» 부른다(로드 실패·중도 이탈은 여기까지 안 온다).
   반환: null = 이 스킨은 횟수제 대상이 아님(achievement 스킨 → 호출부가 기존 24h 체험을 준다)
         {done:false,n,m} = 진행도 저장 / {done:true} = 영구 해금 완료. 절대 throw 하지 않는다. */
window.__neonAdView=function(i){
  try{
    i=i|0;if(!Array.isArray(save.adv))save.adv=[];const S=SKINS[i],m=skinAdViews(i);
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
}
/* attendance.ts 가 출석 보상(프리즘) 지급 직후 부르는 훅. 게임 세이브 안에 직접 더하고 persist()로 당장 저장한다(임시해금과 달리 프리즘은 영구 재화라 바로 저장). 타이틀 화면이 떠 있으면 칩들을 즉시 갱신한다(새로고침 없이도 숫자가 바뀌게). */
window.__neonGrantPrisms=function(n){
  if(typeof n!=="number"||!isFinite(n)||n<=0)return;
  save.prisms+=Math.round(n);persist();
  try{if(typeof curScreen!=="undefined"&&curScreen==="scrTitle")refreshTitle();}catch(e){}
};
function buildCodex(){
  const wrap=$("codexList");wrap.innerHTML="";
  const n=t("hazardNames"),d=t("hazardDesc");
  for(let i=0;i<n.length;i++){
    const row=document.createElement("div");row.className="hz";
    row.innerHTML='<canvas width="88" height="88"></canvas><div><div class="hn kw">'+n[i]+'</div><div class="hd kw">'+d[i]+"</div></div>";
    wrap.appendChild(row);drawHazIcon(row.querySelector("canvas"),i);
  }
}
function buildHowto(){
  /* ★2026-08-23 President 실기기 지적 — 배지 5개 중 2개(▼/◆)가 키가 아니어서
     "각각 어떤 키인지 모르겠다"는 결과가 났다. 실제 키만 남기고(Space·W·↑는
     이미 관례에 맞는 조합, 상승 키 줄에 "떼면 하강"을 합쳤다), 일시정지에
     Esc 를 추가했다(키다운 핸들러 e.code==="KeyP"||"Escape" 는 이미 처리 중 —
     라벨만 뒤늦게 따라간다, 거짓 표기 아님). 프리즘 콤보는 조작이 아니라
     점수 규칙이라 아래 별도 루프로 뺐다. */
  const wrap=$("howLines");wrap.innerHTML="";
  /* ↑ 글리프 대신 "Up" 텍스트 — preflight_ait.py 가 실코드 글리프로 잡는다
     (폰트별 모양차 AI-tell, 이 파일의 다른 아이콘 전환과 같은 이유). */
  const rows=[["Space · W · Up","h1"],["TAP","h2"],["P · Esc","hPause"],["R","hRestart"]];
  for(const row of rows){
    const li=document.createElement("li");
    li.innerHTML='<span class="key">'+row[0]+'</span><span class="kw">'+t(row[1])+"</span>";
    wrap.appendChild(li);
  }
  const rulesWrap=$("ruleLines");
  if(rulesWrap){
    rulesWrap.innerHTML="";
    const li=document.createElement("li");li.className="note";
    li.innerHTML='<span class="kw">'+t("ruleCombo")+"</span>";
    rulesWrap.appendChild(li);
  }
}
function refreshTitle(){
  const chips=$("tChips");
  const bestAll=Math.max.apply(null,save.bestScore);
  chips.innerHTML=
    '<div class="chip"><b>'+bestAll+'</b><span>'+t("bestOverall")+'</span></div>'+
    /* ★누적이 아니라 «잔액». 프리즘이 화폐가 된 이상 유저가 알아야 하는 숫자는
       「지금 쓸 수 있는 양」이다(누적은 save.prisms 에 그대로 남아 있다). */
    '<div class="chip"><b>'+fmtN(prismBalance())+'</b><span>'+t("totalPrisms")+'</span></div>'+
    /* derived from PROGRESSION x 3 stars, so adding a course cannot leave the
       denominator behind the number printed next to it */
    '<div class="chip"><b>'+starTotal()+'/'+(PROGRESSION.length*3)+'</b><span>'+t("totalStars")+'</span></div>'+
    '<div class="chip"><b>'+save.runs+'</b><span>'+t("totalRuns")+'</span></div>';
  for(let i=0;i<3;i++)$("d"+i).classList.toggle("on",save.diff===i);
  setBadge("btnCourses",affordCourses());
  setBadge("btnSkins",affordSkins());
  refreshWallets();
}
/* ============================ RESULT ============================ */
function statTile(v,l){return'<div class="st"><b>'+v+'</b><span>'+l+"</span></div>"}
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
      const b=tile.querySelector("b"),txt=b.textContent,m=/^(\d[\d,]*)(.*)$/.exec(txt);
      G.fromTo(tile,{opacity:0,y:10},{opacity:1,y:0,duration:.42,delay:.06*i,ease:"power2.out",clearProps:"transform"});
      if(m){const target=parseInt(m[1].replace(/,/g,""),10),suffix=m[2],o={v:0};
        G.to(o,{v:target,duration:.8,delay:.06*i,ease:"power2.out",onUpdate(){b.textContent=fmtN(Math.round(o.v))+suffix},onComplete(){b.textContent=txt}})}
    });
  }catch(_){}
}
/* 결과 화면 알림(2026-09-10). 결과 화면이 «뜬 뒤» 래퍼(src/resultBonus.ts 「이번 판 프리즘 2배」·src/crossPromo.ts 「머니 리그」 추천)에
   이번 판의 수치를 넘긴다. window 훅이 아니라 CustomEvent 인 이유: 듣는 모듈이 둘이라 훅 하나면 뒤가 앞을 덮는다.
   ⛔save·lastResult 무접촉(읽기만) · 절대 throw 하지 않는다 · 래퍼가 없으면(웹/스토어) 아무도 안 듣는다 = 종전과 동일. */
function resultNotify(){try{if(typeof document==="undefined"||typeof CustomEvent!=="function")return;const R=lastResult||{};document.dispatchEvent(new CustomEvent("nt:result-shown",{detail:{collected:collected|0,total:totalShards|0,win:!!R.win,course:mode,endless:mode===ENDLESS,meters:R.meters|0,score:score|0,stars:R.stars|0}}))}catch(_){}}
function showResult(){
  promoNotifySkins();
  const R=lastResult;
  $("rKicker").textContent=t("resultKicker");
  $("rTitle").textContent=R.win?t("clearTitle"):t("failTitle");
  $("rTitle").style.color=R.win?"#3ff2ff":"#ff9a3c";
  $("rCourse").textContent=t("courseNames")[mode]+" · "+t(["dEasy","dNormal","dHard"][diff]);
  const acc=(passed+hitsTaken)===0?100:Math.round(100*passed/Math.max(1,passed+hitsTaken*4));
  $("rStats").innerHTML=
    statTile(R.meters+" m",t("distanceL"))+
    statTile(collected+(mode===ENDLESS?"":"/"+totalShards),t("prisms"))+
    statTile(maxCombo,t("maxCombo"))+
    statTile(nearMiss,t("nearMissL"))+
    statTile(acc+"%",t("accuracy"))+
    statTile(score,t("score"));
  animateResult();
  $("rNewBest").textContent=R.newBest?t("newRecord"):"";
  $("rNewBest").style.display=R.newBest?"inline-block":"none";
  const st=$("rStars"),kids=st.children;
  st.style.display=mode===ENDLESS?"none":"flex";
  for(let i=0;i<3;i++){kids[i].className="";}
  if(mode!==ENDLESS){
    for(let i=0;i<3;i++)setTimeout(()=>{
      kids[i].className="pop"+(i<R.stars?" on":"");
      if(i<R.stars)SFX.star();
    },260+i*230);
  }
  const ub=$("rUnlocks");ub.innerHTML="";
  R.unlocked.forEach((u,k)=>{
    const div=document.createElement("div");div.className="ub kw";
    div.textContent=u.k==="c"?tf("unlockedCourse",t("courseNames")[u.i]):tf("unlockedSkin",t("skinNames")[u.i]);
    ub.appendChild(div);
    setTimeout(()=>SFX.unlock(),900+k*260);
  });
  const nxi=nextCourse(mode);
  const nx=$("btnNext"),has=mode!==ENDLESS&&nxi>=0&&courseUnlocked(nxi);
  nx.style.display=has?"":"none";
  showScreen("scrResult");
  buildStages();buildSkins();refreshTitle();
  resultNotify();
}
/* ============================ LANGUAGE ============================ */
/* 트랙K 긴급수정(2026-08-03): 타이틀 화면 버튼별 실패 격리(safeSet). 피고지고와
   동일 사고 패턴(버튼 텍스트 100% JS의존, 하나 실패시 이후 전부 공백) 방지.
   [가설 수정 — 실기기 확인 필요] */
function safeSet(id,fn){
  try{const v=fn();const el=$(id);if(el)el.textContent=v}
  catch(e){console.error("[applyLang] failed to set #"+id,e)}
}
function applyLang(){
  document.documentElement.lang=curLang;
  try{document.title=t("title")}catch(e){console.error("[applyLang] document.title",e)}
  safeSet("langBtnTxt",()=>t("name"));
  try{$("langBtn").setAttribute("aria-label",t("ariaLang"))}catch(e){console.error("[applyLang] langBtn aria",e)}
  try{canvas.setAttribute("aria-label",t("ariaGame"))}catch(e){console.error("[applyLang] canvas aria",e)}
  try{$("soundBtn").setAttribute("aria-label",t("ariaSound"))}catch(e){console.error("[applyLang] soundBtn aria",e)}
  try{$("pauseBtn").setAttribute("aria-label",state==="paused"?t("ariaResume"):t("ariaPause"))}catch(e){console.error("[applyLang] pauseBtn aria",e)}
  safeSet("tKicker",()=>t("kicker"));safeSet("tTitle",()=>t("title"));safeSet("tLead",()=>t("intro"));
  safeSet("btnPlay",()=>t("play"));safeSet("btnCourses",()=>t("coursesT"));safeSet("btnSkins",()=>t("skinsT"));safeSet("btnHowto",()=>t("howtoT"));
  /* 트랙K 게이트3 재작업(2026-08-03): 이전 라운드에서 여기(난이도 3분할)를
     safeSet 격리에서 빠뜨렸다 — 실제로 President 실렌더에서 이 구역만 빈
     박스로 남는 사고가 났다(Partner 지적, §42 위반). 격리 추가. */
  safeSet("lblDiff",()=>t("diff"));
  safeSet("d0",()=>t("dEasy"));safeSet("d1",()=>t("dNormal"));safeSet("d2",()=>t("dHard"));
  safeSet("diffNote",()=>t("diffNote"));
  /* 트랙K 게이트3 재작업(2026-08-03): 나머지 화면(스테이지/스킨/조작법/일시정지)도
     동일 격리 적용 — diff 구역과 같은 사고가 다른 화면에서 재발하지 않게. */
  safeSet("sHead",()=>t("coursesHead"));safeSet("sSub",()=>t("coursesSub"));
  safeSet("kHead",()=>t("skinsHead"));safeSet("kSub",()=>t("skinsSub"));
  safeSet("hHead",()=>t("howHead"));safeSet("lblRules",()=>t("rulesHead"));safeSet("lblCodex",()=>t("codexHead"));
  safeSet("gHead",()=>t("langHead"));
  for(const id of["btnBack1","btnBack2","btnBack3","btnBack4"]){
    try{const el=$(id);const sp=el&&el.querySelector("span");if(sp)sp.textContent=t("back")}
    catch(e){console.error("[applyLang] failed to set back-btn span #"+id,e)}
  }
  safeSet("btnRetry",()=>t("retry"));safeSet("btnNext",()=>t("nextCourse"));safeSet("btnToCourses",()=>t("toCourses"));
  safeSet("pKicker",()=>t("pauseKicker"));safeSet("pTitle",()=>t("paused"));
  safeSet("btnResume",()=>t("resume"));safeSet("btnRestart",()=>t("restart"));safeSet("btnQuit",()=>t("toCourses"));
  safeSet("btnSoundMenu",()=>save.sound?t("soundOn"):t("soundOff"));
  document.querySelectorAll(".lang-btn").forEach(b=>b.classList.toggle("active",b.dataset.lang===curLang));
  buildStages();buildSkins();buildCodex();buildHowto();refreshTitle();
  if(state==="result"&&lastResult)showResultTextsOnly();
}
function showResultTextsOnly(){
  const R=lastResult;if(!R)return;
  $("rKicker").textContent=t("resultKicker");
  $("rTitle").textContent=R.win?t("clearTitle"):t("failTitle");
  $("rCourse").textContent=t("courseNames")[mode]+" · "+t(["dEasy","dNormal","dHard"][diff]);
  $("rNewBest").textContent=R.newBest?t("newRecord"):"";
}
function setLang(code){
  if(!I18N[code])return;
  curLang=code;save.lang=code;persist();applyLang();
}
function initLang(){
  const nav=(navigator.language||'ko').slice(0,2).toLowerCase();
  curLang=save.lang&&I18N[save.lang]?save.lang:(I18N[nav]?nav:'ko');
  const g=$("langGrid");g.innerHTML="";
  LANG_ORDER.forEach(code=>{
    const b=document.createElement("button");
    b.className="lang-btn";b.type="button";b.dataset.lang=code;
    b.innerHTML="<span>"+I18N[code].name+"</span><small>"+I18N[code].nameFull+"</small>";
    b.addEventListener("click",()=>{setLang(code);SFX.ui();showScreen("scrTitle")});
    g.appendChild(b);
  });
  applyLang();
}
/* ============================ PAUSE / NAV ============================ */
function pauseGame(){
  if(state!=="playing")return;
  state="paused";holding=false;
  $("pStats").innerHTML=statTile(meters()+" m",t("distanceL"))+
    statTile(collected,t("prisms"))+statTile(score,t("score"))+statTile(lives,t("livesL"));
  $("btnSoundMenu").textContent=save.sound?t("soundOn"):t("soundOff");
  $("pauseBtn").classList.add("play");$("pauseBtn").setAttribute("aria-label",t("ariaResume"));
  showScreen("scrPause");SFX.back();
}
function resumeGame(){
  if(state!=="paused")return;
  state="playing";hideAll();last=performance.now();
  $("pauseBtn").classList.remove("play");$("pauseBtn").setAttribute("aria-label",t("ariaPause"));
  SFX.ui();
}
function toMenu(screen){
  state="menu";document.body.classList.remove("playing");
  setupDemo();
  $("pauseBtn").classList.remove("play");
  showScreen(screen||"scrTitle");
}
function toggleSound(){
  save.sound=!save.sound;persist();
  $("soundBtn").classList.toggle("muted",!save.sound);
  $("soundBtn").setAttribute("aria-pressed",save.sound?"true":"false");
  $("btnSoundMenu").textContent=save.sound?t("soundOn"):t("soundOff");
  if(!save.sound){bgmStop();try{if(audio)audio.suspend()}catch(_){}}
  else{ac();SFX.ui();bgmStart()}
  toast(save.sound?t("soundOn"):t("soundOff"));
}
/* ============================ INPUT ============================ */
function setHold(v){if(state==="playing"&&dying<=0)holding=v}
function firstGesture(){if(!BGM.started)bgmStart()}
addEventListener("pointerdown",firstGesture,{passive:true});
addEventListener("keydown",firstGesture,{passive:true});
addEventListener("touchstart",firstGesture,{passive:true});
canvas.addEventListener("pointerdown",e=>{
  if(state==="playing"){e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(_){}setHold(true)}
},{passive:false});
canvas.addEventListener("pointerup",e=>{if(state==="playing"){e.preventDefault();setHold(false)}},{passive:false});
canvas.addEventListener("pointercancel",()=>setHold(false));
canvas.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")setHold(false)});
const HOLDK={Space:1,KeyW:1,ArrowUp:1,Enter:0};
addEventListener("keydown",e=>{
  if(e.code==="Space"||e.code==="KeyW"||e.code==="ArrowUp"){
    if(state==="playing"){setHold(true);e.preventDefault()}
    else if(state==="result"){e.preventDefault();startRun(mode)}
    else if(state==="menu"&&curScreen==="scrTitle"){e.preventDefault();startRun(defaultCourse())}
  }else if(e.code==="KeyP"||e.code==="Escape"){
    if(state==="playing")pauseGame();else if(state==="paused")resumeGame();
    else if(state==="menu"&&curScreen!=="scrTitle")showScreen("scrTitle");
    e.preventDefault();
  }else if(e.code==="KeyR"){
    if(state==="playing"||state==="paused"||state==="result"){startRun(mode);e.preventDefault()}
  }else if(e.code==="KeyM"){toggleSound();e.preventDefault()}
});
addEventListener("keyup",e=>{if(e.code==="Space"||e.code==="KeyW"||e.code==="ArrowUp"){setHold(false);e.preventDefault()}});
function defaultCourse(){
  let c=PROGRESSION[0];
  for(const i of PROGRESSION)if(courseUnlocked(i))c=i;
  for(const i of PROGRESSION)if(courseUnlocked(i)&&!save.clear[i]){c=i;break}
  return c;
}
$("btnPlay").addEventListener("click",()=>{SFX.ui();startRun(defaultCourse())});
$("btnCourses").addEventListener("click",()=>{SFX.ui();buildStages();showScreen("scrStages")});
$("btnSkins").addEventListener("click",()=>{SFX.ui();buildSkins();showScreen("scrSkins")});
$("btnHowto").addEventListener("click",()=>{SFX.ui();showScreen("scrHowto")});
$("langBtn").addEventListener("click",()=>{SFX.ui();showScreen("scrLang")});
for(const id of["btnBack1","btnBack2","btnBack3","btnBack4"])$(id).addEventListener("click",()=>{SFX.back();showScreen("scrTitle")});
for(let i=0;i<3;i++)$("d"+i).addEventListener("click",()=>{save.diff=i;persist();refreshTitle();SFX.ui()});
$("btnRetry").addEventListener("click",()=>{SFX.ui();startRun(mode)});
$("btnNext").addEventListener("click",()=>{const i=nextCourse(mode);if(i>=0){SFX.ui();startRun(i)}});
$("btnToCourses").addEventListener("click",()=>{SFX.back();toMenu("scrStages")});
$("btnResume").addEventListener("click",resumeGame);
$("btnRestart").addEventListener("click",()=>{if(state==="paused")track("stage_exit",{id:mode,reason:"quit"});SFX.ui();startRun(mode)});
$("btnQuit").addEventListener("click",()=>{if(state==="paused")track("stage_exit",{id:mode,reason:"quit"});SFX.back();toMenu("scrStages")});
$("btnSoundMenu").addEventListener("click",toggleSound);
$("soundBtn").addEventListener("click",toggleSound);
$("pauseBtn").addEventListener("click",()=>{state==="playing"?pauseGame():state==="paused"?resumeGame():0});
addEventListener("blur",()=>{if(state==="playing")pauseGame()});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){
    if(state==="playing")pauseGame();
    bgmStop();
    try{if(audio)audio.suspend()}catch(_){}
  }else if(save.sound){
    try{if(audio&&audio.state==="suspended")audio.resume()}catch(_){}
    if(BGM.started)bgmStart();
  }
});
/* ============================ BOOT + LOOP ============================ */
/* 트랙K 긴급수정(2026-08-03): 부트 시퀀스 개별 try/catch 격리. initLang이 던지면
   원래는 그 아래 showScreen/requestAnimationFrame까지 통째로 실행 안 돼 게임 렌더
   루프 자체가 시작 안 되는 구조였다(피고지고 사고에서 발견, 4종 공통 구조).
   [가설 수정 — 실기기 확인 필요] */
try{
  $("soundBtn").classList.toggle("muted",!save.sound);
  $("soundBtn").setAttribute("aria-pressed",save.sound?"true":"false");
  $("pauseBtn").classList.remove("play");
}catch(e){console.error("[boot] sound/pause btn init failed",e)}
try{initLang()}catch(e){console.error("[boot] initLang failed",e)}
try{setupDemo()}catch(e){console.error("[boot] setupDemo failed",e)}
promoNotifyBaseline();
promoNotifySkins(1);
showScreen("scrTitle");
let last=performance.now(),acc=0;
const STEP=1/60;
const OPAQUE={scrStages:1,scrSkins:1,scrHowto:1,scrLang:1,scrResult:1,scrPause:1};
let halfFrame=0;
function loop(now){
  requestAnimationFrame(loop);
  const delta=Math.min(.1,(now-last)/1000);last=now;
  const covered=OPAQUE[curScreen]===1;
  if(state==="playing"){acc+=delta;let n=0;while(acc>=STEP&&n++<4){update(STEP);acc-=STEP}}
  else if(state==="menu"&&!covered){acc+=delta;let n=0;while(acc>=STEP&&n++<4){demoUpdate(STEP);acc-=STEP}}
  else acc=0;
  halfFrame^=1;
  if(!covered&&(state==="playing"||halfFrame))draw();
  bgmTick();
}
requestAnimationFrame(loop);
})();
