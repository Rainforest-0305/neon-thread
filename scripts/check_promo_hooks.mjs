#!/usr/bin/env node
/**
 * ★프로모션 훅 4종(laser 200 · harmonic 300 · lastThread 500 · skins10 50) «단위검사» — 실제 `src/toss/promoCore.ts` 를 «불러서» 돌린다. (2026-08-29)
 *
 *   node scripts/check_promo_hooks.mjs            본검사(코어 실행 + 소스 정적검사) + 양성대조
 *
 * ⛔규칙을 이 파일에 «다시 구현하지» 않는다 — 실제 모듈을 import 한다(Node 24 타입 스트리핑).
 *   promoCore.ts 는 런타임 import 0(bridge 는 type-only) 이라 그대로 읽힌다.
 *
 * ★양성대조(검사기가 «잡는지» 먼저 증명 — 「0건은 부재의 증거가 아니다」)
 *   P1 락 제거 사본 → 같은 세션 2회 호출이 «2회» 검출된다
 *   P2 게임 상수 변조 사본(코스 매핑 0/1 · prior 무시) → 정적검사가 «불합격»을 낸다
 *   P3 옛 «단일키·코드무관» 사본 → 코드 교체 시 «차단(already)» 결함이 재현된다(현 코어는 granted)
 *   P4 소급 차단 제거 사본 → prior=true 기록인데도 «granted»(=소급 지급)가 재현된다(현 코어는 ineligible·브릿지 0)
 *
 * ⚠️이 검사기가 «못 보는» 것: 게임이 훅을 «실제로 부르는지»(→ verify_promo_headless.py) ·
 *   .ait 에 «실렸는지»(→ ait_scan_promo.py) · 실기기 브릿지 응답·토스 알림 횟수(→ TESTONLY 실기기).
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const LASER = '__PROMOTION_CODE__';
const HARM = '__PROMOTION_CODE__';
const LAST = '__PROMOTION_CODE__';
const SK10 = '__PROMOTION_CODE__';
const SHARE_MODULE = 'd6ade5e3-0930-47ab-9a9c-a0d0d3304298';
const KEYP = 'neon:promo.v1:';

const coreSrc = readFileSync(resolve(ROOT, 'src/toss/promoCore.ts'), 'utf8');
const C = await import(pathToFileURL(resolve(ROOT, 'src/toss/promoCore.ts')).href);

const errs = [];
const push = (m) => errs.push(m);
const eq = (a, b, m) => {
  if (a !== b) push(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};

/* ── 가짜 의존성: 저장은 «코드별 키»(promotion.ts 와 같은 규칙) ─────────────── */
function fakeDeps(opts = {}) {
  const store = opts.store ?? new Map(); // key = KEYP + code
  const calls = [];
  let cfg = { code: opts.code ?? HARM, amount: opts.amount ?? 300, ...(opts.cfg || {}) };
  let seq = 0;
  const keyOf = opts.singleKey ? () => 'single' : (code) => KEYP + code;
  const deps = {
    inToss: () => (opts.inToss === undefined ? true : opts.inToss),
    readConfig: () => cfg,
    loadRecord: async (code) => {
      if (opts.loadFails) throw new Error('load fail');
      return store.get(keyOf(code)) ?? {};
    },
    saveRecord: async (code, rec) => {
      if (opts.saveFails) throw new Error('save fail');
      store.set(keyOf(code), rec);
    },
    callBridge: async (method, params) => {
      calls.push({ method, params });
      if (opts.delayMs) await new Promise((r) => setTimeout(r, opts.delayMs));
      const fn = opts.respond ?? (() => ({ key: 'K' + ++seq }));
      return fn(method, params, calls.length);
    },
    now: () => 1_700_000_000_000,
    log: () => {},
  };
  return { deps, store, calls, setCfg: (c) => (cfg = { ...cfg, ...c }) };
}

/* ── ① 지급 코어(락·기록·브릿지) ─────────────────────────────────────────── */
async function testCore(Core = C, label = '') {
  const L = (m) => `${label}${m}`;
  {
    const { deps, calls, store } = fakeDeps();
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'granted', L('진입 outcome'));
    eq(calls.length, 1, L('진입 → 브릿지 1회'));
    eq(calls[0].method, 'grantPromotionReward', L('현행 API 먼저'));
    eq(calls[0].params.promotionCode, HARM, L('코드 전달'));
    eq(calls[0].params.amount, 300, L('금액 = 카드 금액 300(고정)'));
    const rec = store.get(KEYP + HARM);
    eq(rec?.grantedAt, 1_700_000_000_000, L('성공 «직후» 기록'));
    eq(rec?.key, 'K1', L('리워드 키 기록'));
    eq(rec?.code, HARM, L('★기록에 프로모션 코드 저장'));
    eq([...store.keys()].join(','), KEYP + HARM, L('★저장 키가 코드별'));
    eq(await c.claim(), 'locked', L('재진입(같은 세션) → locked'));
    eq(calls.length, 1, L('★재진입 → 브릿지 «여전히» 1회'));
    eq(c.settled(), true, L('settled'));
  }
  {
    const { deps, calls } = fakeDeps({ saveFails: true });
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'granted', L('저장 실패해도 granted'));
    eq(await c.claim(), 'locked', L('★저장 실패 + 재호출 → locked'));
    eq(calls.length, 1, L('저장 실패 시나리오 브릿지 1회'));
  }
  {
    const { deps, calls } = fakeDeps({ delayMs: 20 });
    const c = Core.createPromoClaimer(deps);
    const r = await Promise.all([c.claim(), c.claim(), c.claim()]);
    eq(r.join(','), 'granted,granted,granted', L('동시 3회 = 같은 promise'));
    eq(calls.length, 1, L('★동시 3회 호출 → 브릿지 1회'));
  }
  {
    const { deps, calls, store } = fakeDeps();
    store.set(KEYP + HARM, { grantedAt: 1, code: HARM });
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'already', L('기록 있음(같은 코드) → already'));
    eq(calls.length, 0, L('기록 있음 → 브릿지 0회'));
    eq(await c.alreadyRewarded(), true, L('alreadyRewarded'));
  }
  {
    const { deps, calls, store } = fakeDeps({ respond: () => ({ errorCode: '4113', message: 'dup' }) });
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'already', L('4113 → already'));
    eq(store.get(KEYP + HARM)?.viaAlreadyGranted, true, L('4113 → 기록 복원'));
    eq(store.get(KEYP + HARM)?.code, HARM, L('4113 기록에도 코드 저장'));
    eq(calls.length, 1, L('4113 브릿지 1회'));
    eq(await Core.createPromoClaimer(deps).claim(), 'already', L('4113 뒤 새 세션 → already(브릿지 안 탐)'));
    eq(calls.length, 1, L('4113 기록 → 새 세션 브릿지 0회 추가'));
  }
  {
    const { deps, calls, store } = fakeDeps({ respond: () => ({ errorCode: '4112', message: 'budget' }) });
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'failed', L('4112 → failed'));
    eq(store.size, 0, L('실패는 기록하지 않는다'));
    eq(await c.claim(), 'locked', L('실패 뒤 같은 세션 재호출 → locked'));
    eq(calls.length, 1, L('실패 시나리오 브릿지 1회'));
    eq(await Core.createPromoClaimer(deps).claim(), 'failed', L('새 세션 재시도'));
    eq(calls.length, 2, L('새 세션 → 브릿지 +1'));
  }
  {
    const { deps, calls } = fakeDeps({ respond: (m) => (m === 'grantPromotionReward' ? undefined : { key: 'LEG' }) });
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim(), 'granted', L('레거시 폴백 성공'));
    eq(calls.map((x) => x.method).join(','), 'grantPromotionReward,grantPromotionRewardForGame', L('폴백 순서'));
  }
  {
    const { deps } = fakeDeps({ respond: () => undefined });
    eq(await Core.createPromoClaimer(deps).claim(), 'unsupported', L('둘 다 undefined → unsupported'));
  }
  {
    const { deps, calls } = fakeDeps({ respond: () => 'ERROR' });
    eq(await Core.createPromoClaimer(deps).claim(), 'failed', L('ERROR → failed'));
    eq(calls.length, 2, L('ERROR 는 폴백까지 2회'));
  }
  {
    const { deps, calls, store } = fakeDeps({ inToss: false });
    eq(await Core.createPromoClaimer(deps).claim(), 'unsupported', L('토스 밖'));
    eq(calls.length, 0, L('토스 밖 브릿지 0회'));
    eq(store.size, 0, L('토스 밖 저장 0건'));
  }
  {
    const { deps, calls } = fakeDeps({ cfg: { code: '', amount: 0 } });
    eq(await Core.createPromoClaimer(deps).claim(), 'unconfigured', L('미설정'));
    eq(calls.length, 0, L('미설정 브릿지 0회'));
  }
  {
    const { deps } = fakeDeps({ respond: () => { throw new Error('boom'); } });
    eq(await Core.createPromoClaimer(deps).claim(), 'failed', L('브릿지 throw → failed(게임은 산다)'));
  }
  {
    const { deps, calls } = fakeDeps({ loadFails: true });
    eq(await Core.createPromoClaimer(deps).claim(), 'granted', L('loadRecord throw → 진행'));
    eq(calls.length, 1, L('loadRecord throw 브릿지 1회'));
  }
  {
    const deps = fakeDeps().deps;
    deps.readConfig = () => { throw new Error('dom gone'); };
    eq(await Core.createPromoClaimer(deps).claim(), 'unconfigured', L('readConfig throw → unconfigured'));
  }
}

/* ── ② 코드 «교체» — 지급 기록은 «코드별»이다(08-29 3앱 실결함) ────────────── */
async function testCodeRotation(Core = C, label = '') {
  const L = (m) => `${label}${m}`;
  const { deps, calls, store, setCfg } = fakeDeps();
  const A = 'CODE_A_OLD', B = 'CODE_B_NEW';
  setCfg({ code: A });
  eq(await Core.createPromoClaimer(deps).claim(), 'granted', L('코드 A 지급'));
  eq(calls.length, 1, L('코드 A 1회'));
  setCfg({ code: B });
  const c = Core.createPromoClaimer(deps);
  eq(await c.alreadyRewarded(), false, L('코드 A 기록은 코드 B 에 대해 false'));
  eq(await c.claim(), 'granted', L('★코드 A 기록 + 코드 B → granted(차단 안 됨)'));
  eq(calls.length, 2, L('★코드 B → 브릿지 +1'));
  eq(calls[1].params.promotionCode, B, L('코드 B 전달'));
  eq([...store.keys()].sort().join(','), `${KEYP}${A},${KEYP}${B}`, L('★기록 키가 코드별 2개'));
  eq(await Core.createPromoClaimer(deps).claim(), 'already', L('새 세션 + 같은 코드 B → already'));
  eq(calls.length, 2, L('같은 코드 → 브릿지 0회 추가'));
  {
    const f = fakeDeps();
    f.store.set(KEYP + HARM, { grantedAt: 1 });
    eq(await Core.createPromoClaimer(f.deps).claim(), 'granted', L('code 없는 옛 기록 → granted'));
  }
}

/* ── ③ 소급 차단(baseline/prior) + 훅 3종 독립 ─────────────────────────────── */
async function testBaseline(Core = C, label = '') {
  const L = (m) => `${label}${m}`;
  // 기존 유저(prior=true): 기준선 기록 → 진입해도 브릿지 0
  {
    const { deps, calls, store } = fakeDeps();
    const c = Core.createPromoClaimer(deps);
    eq(await c.baseline(true), 'recorded', L('기준선 기록(prior=true)'));
    eq(calls.length, 0, L('★기준선은 브릿지 0회(부팅 경로 grant 0)'));
    const rec = store.get(KEYP + HARM);
    eq(rec?.prior, true, L('기준선 prior=true'));
    eq(rec?.code, HARM, L('기준선 code'));
    eq(typeof rec?.baselineAt, 'number', L('baselineAt'));
    eq(rec?.grantedAt, undefined, L('기준선은 grantedAt 없음'));
    eq(await c.claim(), 'ineligible', L('★기존 유저 진입 → ineligible'));
    eq(calls.length, 0, L('★기존 유저 진입 → 브릿지 0회'));
    eq(await Core.createPromoClaimer(deps).claim(), 'ineligible', L('새 세션에서도 ineligible'));
    eq(calls.length, 0, L('새 세션에서도 브릿지 0회'));
    eq(await Core.createPromoClaimer(deps).baseline(false), 'exists', L('기준선 재기록 안 함(exists)'));
    eq(store.get(KEYP + HARM)?.prior, true, L('★기준선은 덮어쓰지 않는다'));
  }
  // 새 유저(prior=false): 기준선 기록 → 첫 진입 지급 1회 → 재진입 0
  {
    const { deps, calls, store } = fakeDeps();
    eq(await Core.createPromoClaimer(deps).baseline(false), 'recorded', L('기준선 기록(prior=false)'));
    const c = Core.createPromoClaimer(deps);
    eq(await c.claim({ played: false }), 'granted', L('★새 유저 첫 진입 → granted'));
    eq(calls.length, 1, L('새 유저 브릿지 1회'));
    const rec = store.get(KEYP + HARM);
    eq(rec?.grantedAt, 1_700_000_000_000, L('지급 기록'));
    eq(rec?.prior, false, L('기준선 필드 보존'));
    eq(await Core.createPromoClaimer(deps).claim(), 'already', L('재진입(새 세션) → already'));
    eq(calls.length, 1, L('재진입 브릿지 0회 추가'));
  }
  // 기준선이 없는데(저장 실패 등) 플레이 흔적(played) → ineligible + prior 기록
  {
    const { deps, calls, store } = fakeDeps();
    eq(await Core.createPromoClaimer(deps).claim({ played: true }), 'ineligible', L('★played=true → ineligible'));
    eq(calls.length, 0, L('played=true 브릿지 0회'));
    eq(store.get(KEYP + HARM)?.prior, true, L('played=true → prior 기록'));
    eq(await Core.createPromoClaimer(deps).claim({ played: false }), 'ineligible', L('그 뒤 played=false 로 와도 ineligible(기록이 막는다)'));
  }
  // 미설정 코드 → baseline unconfigured, 기록 0
  {
    const { deps, store } = fakeDeps({ cfg: { code: '' } });
    eq(await Core.createPromoClaimer(deps).baseline(true), 'unconfigured', L('미설정 기준선'));
    eq(store.size, 0, L('미설정 기준선 저장 0'));
  }
  // 기준선 저장 실패 → 'failed' 로 삼킨다(throw 없음)
  {
    const { deps } = fakeDeps({ saveFails: true });
    eq(await Core.createPromoClaimer(deps).baseline(true), 'failed', L('기준선 저장 실패 → failed(무해)'));
  }
  // 훅 3종 독립: 코드가 다르면 기록·락이 서로 안 섞인다
  {
    const store = new Map();
    const a = fakeDeps({ store, code: LASER, amount: 200 });
    const b = fakeDeps({ store, code: HARM, amount: 300 });
    const c = fakeDeps({ store, code: LAST, amount: 500 });
    const ca = Core.createPromoClaimer(a.deps), cb = Core.createPromoClaimer(b.deps), cc = Core.createPromoClaimer(c.deps);
    eq(await cb.baseline(false), 'recorded', L('harmonic 기준선'));
    eq(await cc.baseline(true), 'recorded', L('lastThread 기준선(prior)'));
    eq(await ca.claim(), 'granted', L('laser 지급'));
    eq(await cb.claim(), 'granted', L('harmonic 지급'));
    eq(await cc.claim(), 'ineligible', L('lastThread 소급 차단'));
    eq(a.calls.length + b.calls.length + c.calls.length, 2, L('★3훅 합계 브릿지 2회'));
    eq(a.calls[0].params.amount, 200, L('laser 200'));
    eq(b.calls[0].params.amount, 300, L('harmonic 300'));
    eq([...store.keys()].sort().join(','), [KEYP + LASER, KEYP + HARM, KEYP + LAST].sort().join(','), L('★키 3개 코드별'));
  }
}

/* ── ④ 소스 정적검사(게임·부트·HTML 배선) ───────────────────────────────────── */
function testStatic(gameJs = readFileSync(resolve(ROOT, 'public/game/neon-thread-game.js'), 'utf8'), label = '') {
  const L = (m) => `${label}${m}`;
  const count = (s, a) => s.split(a).length - 1;
  eq(count(gameJs, 'const PROMO_ENTER_COURSES={12:"harmonic",15:"lastThread"};'), 1, L('★코스 매핑 정본 {12,15}'));
  eq(count(gameJs, 'const PROMO_IGNORE_PRIOR=false;'), 1, L('★소급 차단 켜짐(정본)'));
  eq(count(gameJs, 'const PROMO_IGNORE_PRIOR=true;'), 0, L('소급 무시 상수 0건'));
  eq(count(gameJs, 'const PROMO_ENTER_COURSES=null;'), 0, L('★순서 모드(TESTONLY) 상수 0건 — 순서 분기는 정본에서 죽은 코드'));
  eq(count(gameJs, 'let promoRunSeq=0;'), 1, L('순서 카운터 선언 1건'));
  eq(count(gameJs, '  promoNotifyEnter(ci);'), 1, L('startRun 진입 훅 1건'));
  eq(count(gameJs, 'promoNotifyEnter('), 2, L('★진입 훅 호출 지점이 startRun «하나뿐»(정의 1 + 호출 1)'));
  eq(count(gameJs, 'promoNotifyBaseline();'), 1, L('부팅 기준선 호출 1건'));
  eq(count(gameJs, 'window.__ntPromoCourseEnter('), 1, L('전역 진입 훅 호출 1건'));
  eq(count(gameJs, 'window.__ntPromoBaseline('), 1, L('전역 기준선 훅 호출 1건'));
  eq(count(gameJs, 'window.__ntPromoCourseClear(mode)'), 1, L('기존 laser 훅 그대로 1건'));
  /* ── skins10(2026-09-01) ── 게임은 «세기만» 한다 */
  eq(count(gameJs, 'function promoNotifySkins(boot){'), 1, L('★skins10 계수 함수 정의 1건'));
  eq(count(gameJs, 'promoNotifySkins();'), 2, L('★skins10 지급경로 호출 2건(buildSkins·showResult)'));
  eq(count(gameJs, 'promoNotifySkins(1);'), 1, L('★부팅은 «기준선» 신호 boot=1 하나뿐 — 부팅 지급 0'));
  eq(count(gameJs, 'window.__ntPromoSkins(n,!!boot)'), 1, L('전역 훅에 boot 플래그 전달 1건'));
  eq(count(gameJs, 'window.__ntPromoSkins('), 1, L('전역 skins10 훅 호출 1건'));
  eq(count(gameJs, 'promoNotifyBaseline();\npromoNotifySkins(1);'), 1, L('부팅에서 도전 기준선 «뒤»에 스킨 기준선'));
  eq(count(gameJs, 'function showResult(){\n  promoNotifySkins();'), 1, L('showResult 첫 줄에 계수(achievement 해금 포착)'));
  {
    const ns = gameJs.split('\n').find((l) => l.startsWith('function promoNotifySkins(')) || '';
    eq(ns.includes('skinUnlocked(i)'), true, L('★계수 기준이 skinUnlocked(영구 해금) — 24h 체험 제외'));
    eq(ns.includes('persist(') || ns.includes('setItem(') || ns.includes('save.skins[') , false, L('★계수 함수는 save 를 쓰지 않는다'));
    eq(ns.includes('grantPromotion'), false, L('계수 함수 안에 브릿지 호출 없음'));
  }
  eq(count(gameJs, 'const ENDLESS=5;'), 1, L('게임 상수 무접촉(ENDLESS)'));
  eq(count(gameJs, 'const PROGRESSION=[0,1,2,3,4,6,7,8,9,10,11,12];'), 1, L('게임 진행 사다리 무접촉'));
  eq(count(gameJs, 'const BONUS_COURSES=[13,14,15];'), 1, L('보너스 코스 무접촉'));
  eq(count(gameJs, "const SKEY="), 1, L('세이브 키 상수 1건'));
  // 기준선 함수는 «읽기만»: 그 한 줄 안에 persist/setItem 이 없다
  const bl = gameJs.split('\n').find((l) => l.startsWith('function promoNotifyBaseline()')) || '';
  eq(bl.includes('persist(') || bl.includes('setItem('), false, L('기준선 함수는 save 를 쓰지 않는다'));
  eq(bl.includes('__ntPromoCourseEnter') || bl.includes('startRun('), false, L('★기준선 함수 안에 진입/지급 호출 없음'));
  // 부트(sdk-boot.ts): 지급 «호출» 0 — 소급 없음
  const boot = readFileSync(resolve(ROOT, 'src/sdk-boot.ts'), 'utf8');
  eq(count(boot, 'claimReward') + count(boot, 'claimEnterReward') + count(boot, 'claimSkinsReward'), 0, L('★부팅 경로 grant 호출 0건(소급 없음)'));
  eq(count(boot, 'alreadyRewarded'), 0, L('부팅 경로 기록 조회 0건'));
  eq(boot.indexOf('await initTossSdk()') > 0 && boot.indexOf('await initTossSdk()') < boot.lastIndexOf('injectGameScript();'), true, L('SDK(훅 설치) 가 게임 주입보다 먼저'));
  const tidx = readFileSync(resolve(ROOT, 'src/toss/index.ts'), 'utf8');
  eq(count(tidx, 'installPromoHook();'), 1, L('toss/index.ts installPromoHook 1건'));
  eq(count(tidx, 'claimReward(') + count(tidx, 'claimEnterReward(') + count(tidx, 'claimSkinsReward('), 0, L('toss/index.ts 지급 호출 0건'));
  const promo = readFileSync(resolve(ROOT, 'src/toss/promotion.ts'), 'utf8');
  eq(count(promo, "'neon:promo.v1:'"), 1, L('저장 키 접두 neon:promo.v1:'));
  eq(count(promo, "'neonthread.promo.v1'"), 1, L('기존 단일 키 상수 보존(읽기 전용)'));
  eq(count(promo, 'storage.setItem(LEGACY_LASER_KEY') + count(promo, "storage.setItem('neonthread.promo.v1'") + count(promo, 'storage.removeItem('), 0, L('★기존 단일 키에 쓰기·삭제 0건'));
  eq(count(promo, "'neonThread_v3'") + count(promo, '"neonThread_v3"'), 0, L('promotion.ts 가 neonThread_v3 를 코드로 안 만진다'));
  eq(count(promo, 'claimers[slot].baseline(prior)'), 1, L('도전 2종 기준선 훅 배선 1건'));
  eq(count(promo, 'claimEnterReward(slot, played)'), 1, L('진입 훅 배선 1건'));
  eq(count(promo, 'readNeedFor(SLOTS.skins10)'), 2, L('★skins10 임계값을 DOM 에서 읽는다(기준선·지급 각 1)'));
  eq(count(promo, "if (!(need > 0) || n < need) return 'ineligible';"), 1, L('★임계 미달이면 브릿지 «전»에 차단'));
  eq(count(promo, 'claimSkinsReward(n)'), 1, L('전역 훅 → claimSkinsReward 배선 1건'));
  eq(count(promo, 'baselineSkinsReward(n)'), 1, L('★boot=true → 기준선 «기록만» 배선 1건'));
  eq(count(promo, 'await ensureSkinsBaseline(n);'), 1, L('★지급 전에 기준선을 await(경합 차단)'));
  eq(count(promo, 'claimers.skins10.baseline(prior)'), 1, L('skins10 기준선이 코어 baseline 을 탄다'));
  eq(count(promo, '!readIgnorePriorFor(SLOTS.skins10) && need > 0 && owned >= need'), 1, L('★prior = (해제 안 됨) && 임계 도달'));
  eq(count(promo, "=== '1'"), 1, L('소급 해제는 \'1\' 일 때만(기본 false)'));
  {
    /* 부팅 분기 안에 지급 호출이 «없어야» 한다 — 소급 지급 방지의 핵심 한 줄. */
    const i = promo.indexOf('if (boot === true) {');
    const j = promo.indexOf('return;', i);
    eq(i > 0 && j > i, true, L('부팅 분기 존재'));
    const seg = i > 0 && j > i ? promo.slice(i, j) : 'MISSING';
    eq(seg.includes('claimSkinsReward') || seg.includes('.claim('), false, L('★부팅 분기 안에 지급 호출 0건'));
  }
  eq(count(promo, "const NEED") + count(promo, 'need = 10') + count(promo, 'need=10'), 0, L('임계값 하드코딩 상수 0건'));
  eq(count(promo, `'${SK10}'`) + count(promo, `\"${SK10}\"`), 0, L('★skins10 코드는 소스에 «없다»(DOM 속성에만)'));
  const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
  eq(count(html, `data-promo-code="${LASER}"`), 1, L('index.html laser 코드 1건(정본)'));
  eq(count(html, `data-promo-harmonic-code="${HARM}"`), 1, L('index.html harmonic 코드 1건(정본)'));
  eq(count(html, `data-promo-lastthread-code="${LAST}"`), 1, L('index.html lastThread 코드 1건(정본)'));
  eq(count(html, 'data-promo-amount="200"'), 1, L('index.html laser 금액 200'));
  eq(count(html, 'data-promo-harmonic-amount="300"'), 1, L('index.html harmonic 금액 300'));
  eq(count(html, 'data-promo-lastthread-amount="500"'), 1, L('index.html lastThread 금액 500'));
  eq(count(html, `data-promo-skins10-code="${SK10}"`), 1, L('index.html skins10 코드 1건(정본)'));
  eq(count(html, 'data-promo-skins10-amount="50"'), 1, L('index.html skins10 금액 50'));
  eq(count(html, 'data-promo-skins10-need="10"'), 1, L('★index.html skins10 임계 10(정본)'));
  eq(count(html, 'data-promo-skins10-ignore-prior="0"'), 1, L('★index.html skins10 소급 차단 «켜짐»(정본)'));
  eq(count(html, 'data-promo-skins10-ignore-prior="1"'), 0, L('TESTONLY 소급 해제 0건'));
  eq(count(html, 'data-promo-skins10-need="1"'), 0, L('TESTONLY 임계(1) 0건 — "10" 은 이 패턴에 안 걸린다(닫는 따옴표 포함)'));
  eq(count(html, 'TEST_01M'), 0, L('index.html TEST_ 코드 0건'));
  /* ── (2026-09-10 레인 C) 시작화면 배너 «제거» — 옛 검사(지면 1건 «고정»)를 «0건 고정»으로 뒤집는다.
        검사기가 옛 값을 고정한 채 남으면 제거가 회귀로 잡힌다(Partner 해석 5). */
  eq(count(html, 'data-ad-group='), 0, L('★시작화면 배너 지면 속성 0건(2026-09-10 제거)'));
  eq(count(html, 'id="adSlot"'), 0, L('★배너 컨테이너 #adSlot 0건(유령 여백 0)'));
  eq(count(html, 'XXXXXXXXXXXXXXXX'), 0, L('★제거 지면 XXXXXXXX 0건'));
  eq(count(html, 'src="/src/titleBanner.ts"'), 0, L('★배너 모듈 스크립트 태그 0건(요청 타이머·재시도 0)'));
  /* ── (2026-09-10 레인 C) 신규 엔트리 4종 + 마크업 존재 — 「0건은 부재의 증거가 아니다」의 반대편(양성). */
  for (const f of ['shieldAd', 'resultBonus', 'pushUi', 'crossPromo']) eq(count(html, `src="/src/${f}.ts"`), 1, L(`신규 모듈 엔트리 ${f} 1건`));
  for (const id of ['shieldLine', 'pushNudge', 'pushRow', 'rBonus', 'xpromo']) eq(count(html, `id="${id}"`), 1, L(`신규 마크업 #${id} 1건`));
  eq(/\.(nudge|setrow|rbonus|xpromo)[^{]*\{[^}]*(backdrop-filter|blur\()/.test(html), false, L('★신규 카드 4종에 backdrop-filter·blur 0(60fps)'));
  {
    /* 리워드 pill·2배 카드는 #scrTitle / #scrResult «안»이어야 한다(플레이 중 자동 소멸·결과 화면 종속). */
    const a = html.indexOf('<section id="scrTitle"'), b = html.indexOf('</section>', a);
    for (const id of ['shieldLine', 'pushNudge', 'pushRow']) { const c = html.indexOf(`id="${id}"`); eq(a > 0 && c > a && c < b, true, L(`#${id} 가 #scrTitle 안`)); }
    const r0 = html.indexOf('<section id="scrResult"'), r1 = html.indexOf('</section>', r0);
    for (const id of ['rBonus', 'xpromo']) { const c = html.indexOf(`id="${id}"`); eq(r0 > 0 && c > r0 && c < r1, true, L(`#${id} 가 #scrResult 안`)); }
  }
  /* ── 친구 공유 리워드(2026-09-01). 프로모션이 «아니다» — 게임 내 재화 500프리즘. ── */
  eq(count(html, `data-share-module-id="${SHARE_MODULE}"`), 1, L('index.html 공유 moduleId 1건(정본)'));
  eq(count(html, 'data-share-prisms="500"'), 1, L('index.html 공유 수량 500'));
  eq(count(html, 'id="shareLine"'), 1, L('공유 표시줄 DOM 1건'));
  eq(count(html, 'src="/src/shareReward.ts"'), 1, L('공유 모듈 스크립트 엔트리 1건'));
  /* ★표시줄은 #scrTitle «안»에 있어야 한다 — 플레이 중 노출 0 의 구조적 근거다(부모가 hidden 을 받는다). */
  {
    const a = html.indexOf('<section id="scrTitle"');
    const b = html.indexOf('</section>', a);
    const c = html.indexOf('id="shareLine"');
    eq(a > 0 && c > a && c < b, true, L('★공유 표시줄이 #scrTitle 안에 있다(플레이 중 자동 소멸)'));
  }
  eq(count(html, 'position:fixed') === 0 || !/\.share-line\{[^}]*position:fixed/.test(html), true, L('공유 표시줄에 position:fixed 없음'));
  eq(/\.share-line\{[^}]*(backdrop-filter|blur\()/.test(html), false, L('★공유 표시줄에 backdrop-filter·blur 0(60fps)'));
  const share = readFileSync(resolve(ROOT, 'src/shareReward.ts'), 'utf8');
  eq(count(share, SHARE_MODULE), 0, L('★moduleId 는 소스에 «없다»(DOM 속성에만 — 상수접기 방지)'));
  eq(count(share, "type === 'sendViral'"), 1, L('★공유 «완료» 이벤트만 지급 트리거(비교 1지점)'));
  eq(count(share, "type === 'close'"), 1, L('종료 이벤트를 «따로» 처리(미지급)'));
  /* ⛔가장 중요한 회귀 방지: 일반 share() 로 갈아끼우면 «성공/취소 구분이 사라진다». */
  eq(count(share, "import { contactsViral } from '@apps-in-toss/web-framework';"), 1, L('공유는 contactsViral 만 import'));
  eq(/import\s*\{[^}]*\bshare\b[^}]*\}\s*from\s*'@apps-in-toss/.test(share), false, L('★일반 share() import 0건 — 취소 구분 불가라 ⛔금지'));
  eq(count(share, "'neon:share.v1:'"), 1, L('공유 기록 키 접두 neon:share.v1:'));
  eq(count(share, 'recordKeyFor(moduleId)'), 2, L('★기록은 moduleId 별 키로만(읽기1·쓰기1)'));
  eq(count(share, 'storage.removeItem('), 0, L('★옛 키 삭제·개명 0건'));
  eq(count(share, 'if (!(base > 0) || Date.now() < base)'), 1, L('★기준선 «이후»의 공유만 인정(게이트 1지점)'));
  eq(count(share, 'isPlaying()'), 3, L('★플레이 중 방어 3지점(정의·렌더·열기)'));
  eq(count(share, 'w.__neonGrantPrisms(n);'), 1, L('프리즘 지급은 출석표와 «같은» 훅 1지점'));
  eq(count(share, 'grantPromotionReward'), 0, L('★프로모션(현금) 경로 무접촉 — 이건 게임 내 재화다'));
  eq(count(html, 'XXXXXXXXXXXXXXXX'), 0, L('★-17 홀드 지면(이미지 강조형) 0건'));
}

/* ── ⑤ 양성대조 ─────────────────────────────────────────────────────────── */
async function positiveControls() {
  const tmp = resolve(ROOT, '.promo_selftest_tmp');
  mkdirSync(tmp, { recursive: true });
  try {
    // P1: 락 제거 사본 → 같은 세션 2회 호출이 «2회» 나온다
    {
      let s = coreSrc;
      const a = "if (sessionDone.has(code)) return Promise.resolve('locked'); // ③";
      const b = 'if (busy) return busy; // ②';
      eq(s.split(a).length - 1, 1, 'P1 세션락 줄 1건');
      eq(s.split(b).length - 1, 1, 'P1 인플라이트 줄 1건');
      s = s.replace(a, '').replace(b, '');
      const p = resolve(tmp, 'promoCore_nolock.ts');
      writeFileSync(p, s);
      const V = await import(pathToFileURL(p).href);
      const { deps, calls } = fakeDeps({ saveFails: true });
      const c = V.createPromoClaimer(deps);
      await c.claim();
      await c.claim();
      eq(calls.length, 2, 'P1 락 제거 사본 → 2회 호출 «검출»');
      const { deps: d2, calls: c2 } = fakeDeps({ delayMs: 20, saveFails: true });
      const v2 = V.createPromoClaimer(d2);
      await Promise.all([v2.claim(), v2.claim()]);
      eq(c2.length, 2, 'P1 인플라이트 제거 사본 → 동시 2회 «검출»');
    }
    // P2: 게임 상수 변조 사본 → 정적검사 불합격
    {
      const g = readFileSync(resolve(ROOT, 'public/game/neon-thread-game.js'), 'utf8');
      for (const [name, from, to] of [
        ['순서 모드(null)', 'const PROMO_ENTER_COURSES={12:"harmonic",15:"lastThread"};', 'const PROMO_ENTER_COURSES=null;'],
        ['코스 매핑 0/1', 'const PROMO_ENTER_COURSES={12:"harmonic",15:"lastThread"};', 'const PROMO_ENTER_COURSES={0:"harmonic",1:"lastThread"};'],
        ['prior 무시', 'const PROMO_IGNORE_PRIOR=false;', 'const PROMO_IGNORE_PRIOR=true;'],
        ['부팅 소급 진입 삽입', 'promoNotifyBaseline();', 'promoNotifyBaseline();promoNotifyEnter(12);'],
      ]) {
        eq(g.split(from).length - 1, 1, `P2 ${name} 원문 1건`);
        const before = errs.length;
        testStatic(g.replace(from, to), `[P2-variant ${name}] `);
        const caught = errs.length - before;
        errs.splice(before);
        eq(caught >= 1, true, `P2 ${name} 변조 사본 → 정적검사가 «잡는다»`);
      }
    }
    // P3: 옛 «단일키·코드무관» 사본 → 코드 교체 시 차단(already) 결함 재현. 현 코어는 granted.
    {
      let s = coreSrc;
      const a = "if (rec.grantedAt && rec.code === code) return 'already';";
      eq(s.split(a).length - 1, 1, 'P3 코드 대조 줄 1건');
      s = s.replace(a, "if (rec.grantedAt) return 'already';");
      const p = resolve(tmp, 'promoCore_oldstyle.ts');
      writeFileSync(p, s);
      const OLD = await import(pathToFileURL(p).href);
      const old = fakeDeps({ singleKey: true });
      old.setCfg({ code: 'CODE_A_OLD' });
      await OLD.createPromoClaimer(old.deps).claim();
      old.setCfg({ code: 'CODE_B_NEW' });
      eq(await OLD.createPromoClaimer(old.deps).claim(), 'already', 'P3 옛 방식 사본: 코드 교체 → «차단(already)» 결함 재현');
      eq(old.calls.length, 1, 'P3 옛 방식: 코드 B 브릿지 0회(막힘)');
      const cur = fakeDeps({ singleKey: true });
      cur.setCfg({ code: 'CODE_A_OLD' });
      await C.createPromoClaimer(cur.deps).claim();
      cur.setCfg({ code: 'CODE_B_NEW' });
      eq(await C.createPromoClaimer(cur.deps).claim(), 'granted', 'P3 현 코어: 단일키 저장이어도 code 대조로 granted');
    }
    // P4: 소급 차단 제거 사본 → prior=true 인데 granted(소급 지급) 재현. 현 코어는 ineligible·브릿지 0.
    {
      let s = coreSrc;
      const a = "if (rec.code === code && rec.prior === true) {";
      eq(s.split(a).length - 1, 1, 'P4 소급 차단 줄 1건');
      s = s.replace(a, 'if (false) {');
      const p = resolve(tmp, 'promoCore_noprior.ts');
      writeFileSync(p, s);
      const NP = await import(pathToFileURL(p).href);
      const f = fakeDeps();
      f.store.set(KEYP + HARM, { baselineAt: 1, prior: true, code: HARM });
      eq(await NP.createPromoClaimer(f.deps).claim(), 'granted', 'P4 소급 차단 제거 사본 → «소급 지급» 재현(검출)');
      eq(f.calls.length, 1, 'P4 사본 브릿지 1회(검출)');
      const g = fakeDeps();
      g.store.set(KEYP + HARM, { baselineAt: 1, prior: true, code: HARM });
      eq(await C.createPromoClaimer(g.deps).claim(), 'ineligible', 'P4 현 코어 → ineligible');
      eq(g.calls.length, 0, 'P4 현 코어 브릿지 0회');
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

await testCore();
await testCodeRotation();
await testBaseline();
testStatic();
await positiveControls();

if (errs.length) {
  console.error(`[check_promo_hooks] FAIL ${errs.length}`);
  for (const e of errs) console.error('  - ' + e);
  process.exit(1);
}
console.log('[check_promo_hooks] PASS — 코어(락·기록·폴백·코드별·소급차단·3훅독립) · 정적(매핑{12,15}·prior차단·훅1지점·부팅grant0·배너XXXXXXXX «0건»·신규 엔트리4) · 양성대조 P1/P2/P3/P4');
