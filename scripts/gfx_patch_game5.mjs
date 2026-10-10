#!/usr/bin/env node
/**
 * 5차(2026-09-01, 프로모션 「스킨 10종 모으기」 50원) — 4차 패치 결과(public/game/neon-thread-game.js)
 * 위에 «추가로» 적용한다. 멱등(이미 적용됐으면 그냥 빠져나온다).
 *
 *   node scripts/gfx_patch_game.mjs && node scripts/gfx_patch_game2.mjs \
 *     && node scripts/gfx_patch_game3.mjs && node scripts/gfx_patch_game4.mjs \
 *     && node scripts/gfx_patch_game5.mjs
 *
 * 내용 (게임 쪽 변경은 «신규 함수 1개 + 호출 3줄»뿐):
 *   G15  promoNotifySkins(boot)  신규 최상위 함수. 해금된 스킨 수를 세어 window.__ntPromoSkins(n, boot) 로 넘긴다.
 *        ⛔지급 판정(need 비교·기준선·기록·락)은 전부 래퍼(src/toss/promotion.ts)가 한다 — 게임은 «세기만» 한다.
 *   G16  부팅 시퀀스 promoNotifyBaseline() 다음 1줄 — `promoNotifySkins(1)` = «소급 기준선» 신호.
 *        ⛔부팅 경로는 기준선 «기록만» 한다. 지급 호출이 없다(래퍼가 boot=true 를 지급 경로로 안 보낸다).
 *   G17  buildSkins() 끝 1줄  — 구매(tapBuy)·광고 해금(__neonAdView)·장착 영구기록이 전부 이 함수를 다시 부른다.
 *   G18  showResult() 첫 줄 1줄 — 별·코스·전체클리어·무한 기록으로 열리는 achievement 스킨을 잡는다
 *        (endRun 이 persist() 뒤에 showResult() 를 부른다).
 *
 * ⛔PROTECTED 함수는 한 글자도 안 건드린다(scripts/check_logic_bytes.mjs 기준):
 *    endRun·tapBuy·skinUnlocked·persist·promoNotifyBaseline·promoNotifyEnter 무접촉.
 *    바꾸는 함수는 buildSkins·showResult 둘 다 ALLOWED 목록, 나머지는 최상위 «신규» 이름이다.
 * ⛔save(neonThread_v3)·PROMO_ENTER_COURSES·PROMO_IGNORE_PRIOR·광고 지면 무접촉.
 * 규율: 앵커는 «정확히 1회» 매치돼야 한다(0건·2건이면 즉시 중단).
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

const MARK = 'function promoNotifySkins(';
if (js.includes(MARK)) {
  console.log('already patched (5차) — nothing to do');
  process.exit(0);
}

/** [설명, 앵커(정확히 1회), 치환문] */
const RULES = [
  [
    'G15 promoNotifySkins() 신규 함수',
    'function promoNotifyBaseline(){',
    `/* 프로모션 「스킨 10종 모으기」 훅(2026-09-01, 50원). 이 함수는 «세기만» 한다 —
   need(기본 10) 비교·소급 기준선·코드별 기록·세션 락·브릿지 호출은 전부 래퍼(src/toss/promotion.ts)다.
   ⛔save 무접촉(읽기만) · ⛔절대 throw 하지 않는다 · ⛔부팅/화면 갱신 경로를 막지 않는다.
   ★세는 기준은 skinUnlocked(i) — 「영구 해금」이다. 광고 24h 체험(skinTrial.ts 의 임시 해금)은
     save.skins 에 안 들어가므로 여기 안 잡힌다(체험으로 미션이 뚫리면 안 된다).
   ★boot=1 은 «소급 기준선» 신호다(President 2026-09-01 「프로모션 개설 전에 이미 달성한
     사람에게는 지급하지 않도록」). 래퍼가 이때는 기록만 하고 지급을 «절대» 걸지 않는다.
   호출 지점 3곳: 부팅(G16, boot=1) · buildSkins() 끝(G17, 구매·광고해금·장착) · showResult() 첫줄(G18, achievement). */
function promoNotifySkins(boot){try{if(typeof window==="undefined"||typeof window.__ntPromoSkins!=="function")return;let n=0;for(let i=0;i<SKINS.length;i++){try{if(skinUnlocked(i))n++}catch(_){}}window.__ntPromoSkins(n,!!boot)}catch(_){}}
function promoNotifyBaseline(){`,
  ],
  [
    'G16 부팅 호출(기준선)',
    'promoNotifyBaseline();\nshowScreen("scrTitle");',
    'promoNotifyBaseline();\npromoNotifySkins(1);\nshowScreen("scrTitle");',
  ],
  [
    'G17 buildSkins() 끝 호출',
    '    wrap.appendChild(skWrap);\n    drawSkinPreview(b.querySelector("canvas"),i);\n  });\n  refreshWallets();\n}',
    '    wrap.appendChild(skWrap);\n    drawSkinPreview(b.querySelector("canvas"),i);\n  });\n  refreshWallets();\n  promoNotifySkins();\n}',
  ],
  [
    'G18 showResult() 첫줄 호출',
    'function showResult(){\n',
    'function showResult(){\n  promoNotifySkins();\n',
  ],
];

for (const [why, anchor, out] of RULES) {
  const n = js.split(anchor).length - 1;
  if (n !== 1) throw new Error(`patch «${why}» anchor found ${n} times (need 1)`);
  js = js.replace(anchor, () => out);
}

writeFileSync(FILE, crlf ? js.replace(/\n/g, '\r\n') : js);
console.log(`patched: ${RULES.map((r) => r[0].split(' ')[0]).join(', ')}`);
