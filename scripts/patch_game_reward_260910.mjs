#!/usr/bin/env node
/**
 * 6차(2026-09-10, 리워드 2종 「시작 보호막」·「결과 보상 2배」) — 5차 패치 결과(public/game/neon-thread-game.js)
 * 위에 «추가로» 적용한다. 멱등(이미 적용됐으면 그냥 빠져나온다).
 *
 *   node scripts/patch_game_reward_260910.mjs
 *
 * 내용 (게임 쪽 변경은 «신규 함수 2개 + 호출 2줄»뿐 — 게임 루프·입력·렌더 무접촉):
 *   R1  shieldTryAbsorb()  신규 최상위 함수. 래퍼(src/shieldAd.ts)가 준비한 보호막이 있으면 «첫 충돌 1회»를 무효로 한다.
 *       ⛔lives·hitsTaken·combo·score·distance 무접촉 — 「충돌이 없었던 것」과 같다. 피격 무적 1.5s·흔들림·시안 버스트·SFX 만 준다.
 *   R2  loseLife() 첫 가드 «다음» 1줄 — `if(shieldTryAbsorb())return;`  ← 충돌 처리의 유일한 접점.
 *       ★loseLife 는 check_logic_bytes.mjs 의 PROTECTED 였다 → PINNED(해시 고정)로 옮긴다(startRun·update 의 부활 훅 선례).
 *         이 패치 «외»의 변경이 한 글자라도 들어오면 그 즉시 FAIL 이다. diff 는 _SUBMITTED_260910.md 에 남긴다.
 *   R3  resultNotify()  신규 최상위 함수. 결과 화면이 뜬 «뒤» document 에 CustomEvent 'nt:result-shown' 을 쏜다
 *       (detail: collected·total·win·course·endless·meters·score·stars). 래퍼(src/resultBonus.ts·src/crossPromo.ts)가 듣는다.
 *       ⛔window 훅 하나에 여러 모듈이 매달리면 마지막 모듈이 앞을 덮는다 — 그래서 이벤트다(nt:ad-will-show 와 같은 관례).
 *   R4  showResult() 끝 1줄 — `resultNotify();` (showResult 는 ALLOWED — gfx·5차 패치가 이미 바꾼 함수).
 *
 * ⛔PROTECTED 함수는 한 글자도 안 건드린다(endRun·startRun·update·persist·promo* 무접촉).
 * ⛔save(neonThread_v3)·PROMO_*·광고 지면 무접촉. 규율: 앵커는 «정확히 1회» 매치돼야 한다(0건·2건이면 즉시 중단).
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

const MARK = 'function shieldTryAbsorb(';
if (js.includes(MARK)) {
  console.log('already patched (6차 reward) — nothing to do');
  process.exit(0);
}

/** [설명, 앵커(정확히 1회), 치환문] */
const RULES = [
  [
    'R1 shieldTryAbsorb() 신규 함수 (loseLife 바로 위)',
    'let hitCause=-9,hitLog=[];\nfunction loseLife(){',
    `let hitCause=-9,hitLog=[];
/* ★시작 보호막 리워드(2026-09-10). 래퍼(src/shieldAd.ts)가 준비한 보호막이 있으면 «첫 충돌 1회»를 무효로 한다.
   ⛔lives·hitsTaken·combo·score·distance 무접촉 — 「충돌이 없었던 것」과 같다(3성 조건 hitsTaken===0 도 그대로 살아 있다).
   피드백만 준다: 피격 무적 1.5s(기체 깜빡임)·짧은 흔들림·시안 버스트·SFX. 오렌지 플래시(flash)는 «피격» 신호라 안 켠다.
   래퍼가 없으면(웹/스토어 빌드·토스 밖) 훅이 없어 종전과 100% 동일. 절대 throw 하지 않는다. */
function shieldTryAbsorb(){try{if(typeof window==="undefined"||typeof window.__ntShieldConsume!=="function")return false;if(!window.__ntShieldConsume())return false;invuln=1.5;shake=8;player.vy*=.2;burst(PX,player.y,"#3ff2ff",22,220);SFX.hit();return true}catch(_){return false}}
function loseLife(){`,
  ],
  [
    'R2 loseLife() 첫 가드 다음 1줄',
    'function loseLife(){\n  if(invuln>0||state!=="playing"||dying>0)return;\n  hitLog.push(hitCause+"@"+Math.round(distance));',
    'function loseLife(){\n  if(invuln>0||state!=="playing"||dying>0)return;\n  if(shieldTryAbsorb())return;\n  hitLog.push(hitCause+"@"+Math.round(distance));',
  ],
  [
    'R3 resultNotify() 신규 함수 (showResult 바로 위)',
    'function showResult(){\n  promoNotifySkins();',
    `/* 결과 화면 알림(2026-09-10). 결과 화면이 «뜬 뒤» 래퍼(src/resultBonus.ts 「이번 판 프리즘 2배」·src/crossPromo.ts 「머니 리그」 추천)에
   이번 판의 수치를 넘긴다. window 훅이 아니라 CustomEvent 인 이유: 듣는 모듈이 둘이라 훅 하나면 뒤가 앞을 덮는다.
   ⛔save·lastResult 무접촉(읽기만) · 절대 throw 하지 않는다 · 래퍼가 없으면(웹/스토어) 아무도 안 듣는다 = 종전과 동일. */
function resultNotify(){try{if(typeof document==="undefined"||typeof CustomEvent!=="function")return;const R=lastResult||{};document.dispatchEvent(new CustomEvent("nt:result-shown",{detail:{collected:collected|0,total:totalShards|0,win:!!R.win,course:mode,endless:mode===ENDLESS,meters:R.meters|0,score:score|0,stars:R.stars|0}}))}catch(_){}}
function showResult(){
  promoNotifySkins();`,
  ],
  [
    'R4 showResult() 끝 1줄',
    '  showScreen("scrResult");\n  buildStages();buildSkins();refreshTitle();\n}',
    '  showScreen("scrResult");\n  buildStages();buildSkins();refreshTitle();\n  resultNotify();\n}',
  ],
];

for (const [why, anchor, out] of RULES) {
  const n = js.split(anchor).length - 1;
  if (n !== 1) throw new Error(`patch «${why}» anchor found ${n} times (need 1)`);
  js = js.replace(anchor, () => out);
}

writeFileSync(FILE, crlf ? js.replace(/\n/g, '\r\n') : js);
console.log(`patched: ${RULES.map((r) => r[0].split(' ')[0]).join(', ')}`);
