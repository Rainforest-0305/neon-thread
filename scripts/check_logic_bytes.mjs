#!/usr/bin/env node
/**
 * 조작·코스·점수·저장·프로모션 «로직 함수·테이블»이 라이브(-19) 와 바이트 단위로 같은지 증명한다.
 *   node scripts/check_logic_bytes.mjs [pristine.js] [patched.js]
 * 방식: 두 파일에서 같은 이름의 최상위 function / const 테이블 본문을 잘라 sha256 비교.
 *       PROTECTED 목록은 «반드시 동일», ALLOWED 목록은 «달라도 됨(렌더/사운드/UI)», 그 외 이름이
 *       달라지면 실패(= 몰래 바뀐 함수 검출). 양성대조: 보호 함수에 공백 1개를 넣은 사본을 넣으면 FAIL.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const A = process.argv[2] || resolve(ROOT, 'scripts/_pristine_game_20260829-19.js');
const B = process.argv[3] || resolve(ROOT, 'public/game/neon-thread-game.js');

const PROTECTED = [
  // storage / promo / analytics
  'load', 'persist', 'promoPlayedBefore', 'promoNotifyEnter', 'promoNotifyBaseline', 'track',
  // random / tables
  'seed', 'rnd', 'rr2', 'pick', 'bl', 'rgba',
  'T', 'COURSES', 'ENDLESS', 'COURSE_ORDER', 'BONUS_COURSES', 'COURSE_PRICE', 'DIFFS', 'PROGRESSION', 'ALL_CLEAR',
  'LEGACY_PRISM_SKINS', 'MIG_VER', 'PROMO_ENTER_COURSES', 'PROMO_IGNORE_PRIOR', 'SKEY', 'HOLDK', 'STEP', 'OPAQUE',
  'padSave', 'nextCourse', 'starTotal', 'courseUnlocked', 'fmtN', 'prismBalance', 'skinPrice', 'coursePrice', 'courseOwned', 'isBonusCourse',
  'skinUnlocked', 'skinReqText',
  // world / generation
  'worldScale', 'resize', 'pushShard', 'place', 'genOne', 'bossSegLen', 'genBossSeg', 'pruneWorld', 'growEndless', 'buildCourse',
  // run lifecycle / scoring  (loseLife 는 2026-09-10 부터 PINNED — 아래 참고)
  'computeStars', 'endRun', 'gapY', 'meters', 'halfGap', 'segDist', 'warnMsg', 'addScore', 'bumpCombo',
  'laserOn', 'laserWarnP', 'crumbleSolid', 'crumbleAge', 'tunnelC', 'tunnelGap',
  // physics / boss / update
  'stepPlayer', 'bossX', 'bossGap', 'bossTelegraph', 'bossFire', 'updateBoss', 'damageBoss', 'resonanceActive', 'zoneAt', 'themeNow',
  'setupDemo', 'steerTarget', 'demoUpdate',
  // shop
  'clearBuyPend', 'buyState', 'tapBuy', 'priceRow', 'refreshWallets', 'affordSkins', 'affordCourses', 'setBadge',
  // lists / lang / nav / input / loop
  'starRow', 'buildStages', 'buildCodex', 'buildHowto', 'refreshTitle', 'safeSet', 'applyLang', 'showResultTextsOnly', 'setLang', 'initLang',
  'pauseGame', 'resumeGame', 'toMenu', 'toggleSound', 'setHold', 'firstGesture', 'defaultCourse', 'hideAll', 'showScreen', 'toast',
  'loop', 'ac', 'tone', 'noise', 'bgmHz', 'bgmInit', 'bgmStart', 'bgmStop', 'bgmVoice', 'bgmTick', 't', 'tf', 'clamp', 'wrapX', 'rr',
  'LANG_ORDER', 'Z_IGNORED',
];
/* 2차(2026-08-30) 의도적 확장 — PROTECTED 에서 ALLOWED 로 옮긴 3개(사유를 남긴다):
   SKINS: 신규 6종(15..20) 추가 + 프리즘 스킨에 ad(광고 횟수) 열. 기존 0..14 의 body/glow/t1/t2/shape/req 는 그대로(별도 검사 아래).
   DEF:   adv:[] 필드 추가만(SKEY·기존 필드 무변경). load()/persist()/padSave() 는 여전히 PROTECTED.
   I18N:  skinNames 6개 추가·광고 문구 키 추가·skinsSub 한 문장 — 문자열만. */
/* ── PINNED (2026-08-31 신설) ─────────────────────────────────────────────────
   «의도된 변경이지만 무제한 허용은 아닌» 함수. PROTECTED(바이트 동일)와 ALLOWED(자유)
   사이의 3단계다.

   왜 만들었나: 부활 리워드 훅(2026-08-31 President 지시). startRun=판당1회 플래그 초기화 1줄, update=사망 확정 직전 reviveTryOffer() 1줄.
   이 함수들은 부활 훅 때문에 바뀔 수밖에 없다. 그렇다고 ALLOWED 로 옮기면 이후 «어떤»
   변경도 안 잡힌다 — 게임 수명주기·물리 함수를 무방비로 두는 셈이다. 그래서 «패치 후
   해시»를 못박는다. 부활 훅 외의 변경이 한 글자라도 더 들어오면 그 즉시 FAIL 이다.

   ⛔pristine 파일(_pristine_game_*.js)은 «절대» 갱신하지 마라. 그건 모든 패치 이전의
     원본이고, 덮으면 gfx 패치 24함수의 baseline 이 통째로 날아가 검사기가 무뎌진다.

   해시를 갱신해야 한다면: 먼저 diff 를 떠서 «부활 훅뿐임»을 증명하고, 그 diff 를 보고에
   남긴 뒤에 갱신하라(2026-08-31 Partner 절차). */
const PINNED = new Map([
  ['startRun', 'd669ec7013ce2716'],
  ['update', 'a84ad4a0953db318'],
  /* 2026-09-10 시작 보호막 리워드(레인 C) — loseLife 첫 가드 «다음» 1줄 `if(shieldTryAbsorb())return;` 만 추가.
     diff 원문(_SUBMITTED_260910.md §game.js 접점 참고):
       pristine 4a8c71bf04394055 → 1c6178d3435a3f5d
       +  if(shieldTryAbsorb())return;
     그 외 loseLife 본문(hitLog·lives--·hitsTaken++·combo·invuln·burst·SFX·dying 분기)은 바이트 동일.
     shieldTryAbsorb 자체는 «신규» 최상위 함수(pristine 에 없다) — 게임 상태 중 invuln·shake·player.vy 만 만진다. */
  ['loseLife', '1c6178d3435a3f5d'],
]);

const ALLOWED = new Set([
  'burst', 'ripple', 'maxParticles', 'stepFx', 'SFX', 'Z', 'skyFill', 'drawBG', 'drawUpDownChevrons', 'drawDiamond', 'drawObs', 'shipPath', 'drawShip',
  'drawPlayer', 'drawTrail', 'drawShards', 'drawParticles', 'drawBoss', 'barBox', 'hudStackBottom', 'zoneSplashY', 'warnBannerY', 'drawHUD', 'drawFinish',
  'vignette', 'draw', 'drawSkinPreview', 'drawHazIcon', 'statTile', 'showResult',
  // 신규(패치가 추가)
  'zzfxG', 'zz', 'ZZ', 'ZZR', 'ZZ_MASTER', 'PP', 'RP', 'PCOL', 'pcol', 'HILLS', 'hillHash', 'buildHills', 'drawStars', 'drawHills', 'GH', 'spawnGhost', 'drawGhosts',
  'TRAILCOLS', 'trailCols', 'glow', 'vr', 'animateResult', 'HUD_FONT', 'POST', 'ctxMain', 'canvas', 'PPOOL', 'RPOOL', 'GPOOL',
  // 2차(2026-08-30)
  'SKINS', 'DEF', 'I18N', 'skinAdViews', 'adProgRow', 'adFmt',
  /* buildSkins: 카드 innerHTML(광고 진행도 줄)·배지 aria-label 만 달라진다. 구매/장착 click 핸들러 본문은 아래 별도 검사로 동일 증명. */
  'buildSkins',
]);

/* 최상위(들여쓰기 0) 함수·const 선언 본문 추출: 이름 → 텍스트 */
function extract(src) {
  src = src.replace(/\r\n/g, '\n');
  const out = new Map();
  const re = /^(?:function\s+([A-Za-z_$][\w$]*)\s*\(|const\s+([A-Za-z_$][\w$]*)\s*=|let\s+([A-Za-z_$][\w$]*)\s*=)/gm;
  let m;
  const starts = [];
  while ((m = re.exec(src))) starts.push({ name: m[1] || m[2] || m[3], idx: m.index, kind: m[1] ? 'fn' : 'decl' });
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k];
    let end;
    if (s.kind === 'fn') {
      // 중괄호 균형으로 함수 끝 찾기(문자열/주석 안 중괄호는 이 파일 스타일상 균형이 맞는 편이라 허용; 어긋나면 다음 선언 직전까지)
      let depth = 0, i = src.indexOf('{', s.idx), started = false;
      for (; i < src.length; i++) {
        const ch = src[i];
        if (ch === '{') { depth++; started = true; } else if (ch === '}') { depth--; if (started && depth === 0) { end = i + 1; break; } }
      }
      const next = starts[k + 1] ? starts[k + 1].idx : src.length;
      if (end === undefined || end > next) end = next;
    } else {
      // 선언: 세미콜론 + 줄끝 까지(테이블은 여러 줄) — 다음 최상위 선언 직전까지
      end = starts[k + 1] ? starts[k + 1].idx : src.length;
      // 뒤따르는 주석 블록을 잘라내기 위해 마지막 ';' 위치까지
      const seg = src.slice(s.idx, end);
      const last = seg.lastIndexOf(';');
      end = s.idx + (last >= 0 ? last + 1 : seg.length);
    }
    const text = src.slice(s.idx, end);
    if (!out.has(s.name)) out.set(s.name, text);
    else out.set(s.name, out.get(s.name) + '\n/*dup*/\n' + text);
  }
  return out;
}
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const a = extract(readFileSync(A, 'utf8')), b = extract(readFileSync(B, 'utf8'));
let fail = 0; const changed = [], same = [], missing = [], unexpected = [];
for (const name of PROTECTED) {
  if (name === 'Z_IGNORED') continue;
  if (!a.has(name)) { missing.push(name); continue; }
  if (!b.has(name)) { fail++; changed.push(`${name}: MISSING in patched`); continue; }
  if (a.get(name) === b.get(name)) same.push(name); else { fail++; changed.push(`${name}: ${sha(a.get(name))} → ${sha(b.get(name))}`); }
}
for (const [name, text] of a) {
  if (PROTECTED.includes(name) || ALLOWED.has(name) || PINNED.has(name)) continue;
  if (!b.has(name) || b.get(name) !== text) { unexpected.push(name); fail++; }
}
const pinnedRes = [];
for (const [name, want] of PINNED) {
  if (!b.has(name)) { fail++; pinnedRes.push(`${name}: MISSING in patched`); continue; }
  const got = sha(b.get(name));
  if (got === want) pinnedRes.push(`${name}: ${got} (pinned OK)`);
  else { fail++; pinnedRes.push(`${name}: ${got} != pinned ${want}  <- 부활 훅 «외»의 변경이 들어왔다`); }
}
const allowedChanged = [...ALLOWED].filter((n) => a.has(n) && b.has(n) && a.get(n) !== b.get(n));
console.log(`protected identical: ${same.length}/${PROTECTED.length - 1}`);
if (missing.length) console.log(`  (not found in pristine, ignored: ${missing.join(', ')})`);
console.log(`allowed changed (${allowedChanged.length}): ${allowedChanged.join(', ')}`);
console.log('pinned (부활 훅, 해시 고정):\n  ' + pinnedRes.join('\n  '));
if (changed.length) console.log('PROTECTED CHANGED:\n  ' + changed.join('\n  '));
if (unexpected.length) console.log('UNLISTED CHANGED/REMOVED: ' + unexpected.join(', '));
/* 2차 추가 검사: SKINS 0..14 의 기존 필드가 그대로인가(ad 열만 추가), DEF 는 adv 만 추가됐는가 */
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
  const rowsOf = (t) => strip(t).split('\n').map((l) => l.trim()).filter((l) => l.startsWith('{body:'));
  const ra = rowsOf(a.get('SKINS')), rb = rowsOf(b.get('SKINS'));
  let skinsOk = rb.length === ra.length + 6;
  for (let i = 0; i < ra.length && skinsOk; i++) if (rb[i].replace(/,ad:\d+\}/, '}').replace(/,$/, '') !== ra[i].replace(/,$/, '')) { skinsOk = false; console.log('  SKINS row changed: ' + i); }
  console.log(`SKINS rows: pristine ${ra.length} -> patched ${rb.length}, existing rows identical (minus ad column): ${skinsOk ? 'YES' : 'NO'}`);
  if (!skinsOk) fail++;
  const da = strip(a.get('DEF')).replace(/\s+/g, ''), db = strip(b.get('DEF')).replace(/\s+/g, '').replace(',adv:[]}', '}');
  console.log('DEF identical except adv: ' + (da === db ? 'YES' : 'NO'));
  if (da !== db) fail++;
  /* buildSkins 의 click 핸들러(구매·장착·persist)는 바이트 동일해야 한다 */
  const handler = (t) => { const i = t.indexOf('b.addEventListener("click"'); const j = t.indexOf('});', i); return t.slice(i, j + 3); };
  const ha = handler(a.get('buildSkins')), hb = handler(b.get('buildSkins'));
  console.log('buildSkins click handler identical: ' + (ha.length > 50 && ha === hb ? 'YES' : 'NO'));
  if (!(ha.length > 50 && ha === hb)) fail++;
}
/* 양성대조: 보호 함수 하나에 공백 하나를 넣으면 검출되는가 */
{
  const src = readFileSync(B, 'utf8').replace('function addScore(n){score+=', 'function addScore(n){ score+=');
  const c = extract(src);
  const detected = c.get('addScore') !== a.get('addScore');
  console.log('positive control (addScore + 1 space):', detected ? 'DETECTED' : 'NOT DETECTED');
  if (!detected) fail++;
}
console.log(fail ? `RESULT: FAIL (${fail})` : 'RESULT: PASS');
process.exit(fail ? 1 : 0);
