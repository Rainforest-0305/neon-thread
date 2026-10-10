/**
 * 프로모션 리워드(토스 포인트) 지급 — 네온 스레드 훅 3종
 *
 *   slot        | 미션(콘솔)                | 조건                                   | 금액 | index.html 속성
 *   ------------|---------------------------|----------------------------------------|------|----------------------------
 *   laser       | 레이저 주조소 클리어      | save.clear[2] 가 되는 순간(endRun)     | 200  | data-promo-code / -amount            (2026-08-26)
 *   harmonic    | 화음 종극 도전하기        | 코스 12 플레이 «시작»(startRun) 1회    | 300  | data-promo-harmonic-code / -amount   (2026-08-29)
 *   lastThread  | 최후의 실 도전하기        | 코스 15 플레이 «시작»(startRun) 1회    | 500  | data-promo-lastthread-code / -amount (2026-08-29)
 *   skins10     | 스킨 10종 모으기          | 해금 스킨 수 >= need(기본 10)          |  50  | data-promo-skins10-code / -amount / -need (2026-09-01)
 *
 *   ★skins10 은 «상태» 미션이다(진입·클리어 같은 «사건»이 아니다). 게임이 해금 개수를 세어
 *     __ntPromoSkins(n) 으로 넘기고, 이 파일이 need 와 비교해 n>=need 일 때만 브릿지를 탄다.
 *     호출 지점은 부팅·buildSkins()·showResult() 3곳 — 어디서 몇 번 불려도 코드별 기록과
 *     세션 락이 «1회»만 통과시킨다.
 *   ⛔skins10 «도» 소급 차단한다 (President 2026-09-01 「모든 프로모션을, 프로모션 개설
 *     전에 이미 달성한 사람에게는 지급하지 않도록 해」).
 *       - 부팅 1회: 게임이 __ntPromoSkins(n, true) 로 «기준선» 신호를 준다 → prior = (n >= need)
 *         를 코드별 레코드에 기록만 한다. ⛔부팅 경로에 지급 호출 없음.
 *       - 이후(buildSkins·showResult): __ntPromoSkins(n, false) → n >= need 이고 prior 가
 *         false 일 때만 브릿지를 탄다(prior 판정은 promoCore.run 이 한다).
 *       - ★기준선 저장이 비동기라 「부팅 기준선 기록 완료 «전»에 buildSkins 가 지급을 걸어
 *         이미 달성자에게 새는」 경합이 실재한다 → skinsBaseline 프라미스를 «반드시 await» 한다.
 *       - ★부팅 훅이 아예 안 불린 경우(구버전 게임 js·예외)에도 새면 안 되므로, 첫 지급
 *         시도가 기준선을 «그 자리에서» 만든다(prior = 그때의 n >= need). 즉 이미 10종인
 *         기기는 어느 경로로 들어와도 prior=true 가 되어 영구 미지급이다.
 *     ⚠결과: 기준선 시점에 이미 10종인 유저에게 이 미션은 «영구 달성 불가»다(스킨은 되돌릴 수
 *       없다). 혜택탭 카드는 계속 보인다 — 앱 안에서 무엇을 보여줄지는 Partner 보고의 설계안 참조.
 *
 *   ★코스 인덱스는 «저장 순서»다(courseNames[12]="화음 종극", [15]="최후의 실" — 실측, 게임 코드 주석
 *     「COURSES[] order is storage order and must not change」). 게임이 인덱스→slot 매핑을 갖고
 *     (PROMO_ENTER_COURSES) slot 이름으로 부르므로 이 파일은 인덱스를 모른다 — TESTONLY 빌드가
 *     0/1 코스로 매핑을 바꿔도 여기는 무변경이다.
 *   ★「도전하기」= 진입. 토스가 「클리어하기」를 반려해(게임 결과 기반) «플레이 시작» 시점으로 잡았다.
 *     클리어 여부와 무관. 재도전(btnRetry·btnRestart·btnNext)도 startRun 을 타지만 코드별 기록·세션 락이 막는다.
 *
 * ── ⛔ 소급 금지 (President 2026-08-29 「이미 달성한 사람들에게는 리워드 지급하지 않도록」) ──
 *   게임이 부팅(첫 화면 직전)에 __ntPromoBaseline([{slot, prior}]) 를 부른다. prior 는
 *   «그 시점에 이미 해금(courseUnlocked) 또는 플레이 흔적(클리어·별·최고점)» 이다. 코드별 기록이
 *   «없을 때만» {baselineAt, prior} 를 남긴다. 이후 진입(claim)에서 prior=true 면 브릿지를 타지 않는다.
 *   ⛔ 부팅 경로에는 지급 호출이 «없다» — baseline 은 기록만 한다(promoCore.ts). 헤드리스 S0 가 이를 센다.
 *
 * ── 저장 규율 ────────────────────────────────────────────────────────────────
 *   ⛔ 게임 세이브 키 `neonThread_v3` 무접촉. SAVE 마이그레이션(mig) 무접촉. 새 키를 «추가»만 한다.
 *   ★신규 기록 키 = `neon:promo.v1:<promotionCode>` — «코드별»(단일 키 ⛔, 08-29 3앱 결함).
 *   ★기존 laser 훅의 단일 키 `neonthread.promo.v1`(2026-08-26 라이브) 는 «삭제·개명하지 않는다».
 *     이미 200원을 받은 유저의 기록이 거기 있다 — 코드별 기록이 없을 때 «읽기만» 하고, 기존 코드
 *     (LEGACY_LASER_CODE)일 때만 「이미 받음」으로 인정한다. 새 기록은 코드별 키에만 쓴다.
 *
 * ── 코드를 «상수로 두지 않는» 이유 ────────────────────────────────────────────
 *   상수로 두면 번들러 상수접기로 호출 블록이 삭제될 수 있다(08-11 광고 실사고). index.html
 *   <body data-promo-*> 에 두고 여기서 «읽기만» 한다. TESTONLY 빌드는 scripts/promo_testonly_patch.mjs
 *   가 그 속성만 TEST_ 접두로 바꾼다.
 *
 * ⛔ 이 파일은 «절대 throw 하지 않는다». 웹(file://)에서는 브릿지가 없으니 조용히 생략한다.
 */
import { storage } from './storage';
import { safeBridge, isInToss } from './env';
import { grantPromotionReward, grantPromotionRewardForGame, type GrantPromotionResult } from './bridge';
import { createPromoClaimer, type PromoOutcome, type PromoRecord, type PromoClaimer, type BridgeMethod } from './promoCore';

export type { PromoOutcome } from './promoCore';

export type PromoSlot = 'laser' | 'harmonic' | 'lastThread' | 'skins10';

/** ★「레이저 주조소」의 저장 인덱스(기존 훅, 게임이 index 로 부른다). */
export const PROMO_COURSE_INDEX = 2;

/** ★코드별 기록 키 접두. storage.ts NS('neon:') 관례. */
const RECORD_KEY_PREFIX = 'neon:promo.v1:';
export function recordKeyFor(code: string): string {
  return RECORD_KEY_PREFIX + code;
}

/** 2026-08-26 라이브(-16)의 laser 훅 단일 키. ⛔삭제·개명·쓰기 금지 — 읽기 전용 호환. */
export const LEGACY_LASER_KEY = 'neonthread.promo.v1';
/** 그 키에 기록이 남았을 수 있는 유일한 코드(콘솔 「레이저 주조소 클리어」 200원). 비교에만 쓴다. */
export const LEGACY_LASER_CODE = '__PROMOTION_CODE__';

/** 지급 브릿지 타임아웃 — 서버 왕복이 있어 기본 3s 보다 넉넉히 둔다. */
const GRANT_TIMEOUT_MS = 8000;

interface SlotSpec {
  label: string;
  codeAttr: string;
  amountAttr: string;
  /** 상태형 미션의 임계값 속성(사건형 훅은 없음). ⛔상수로 두지 않는 이유는 코드와 같다. */
  needAttr?: string;
  /** needAttr 를 못 읽었을 때의 안전 기본값. 0 이면 「임계 없음」이 아니라 «지급 안 함»이다. */
  needDefault?: number;
  /** ⛔TESTONLY 전용 — 소급 차단 해제 스위치 속성. 정본은 "0"(꺼짐)이고 이 분기는 «죽은 코드»다.
   *  게임 쪽 PROMO_IGNORE_PRIOR 와 «같은 역할»이다(그쪽은 상수, 이쪽은 상태형이라 DOM 속성). */
  ignorePriorAttr?: string;
}

const SLOTS: Record<PromoSlot, SlotSpec> = {
  laser: { label: 'promo:laser', codeAttr: 'data-promo-code', amountAttr: 'data-promo-amount' },
  harmonic: { label: 'promo:harmonic', codeAttr: 'data-promo-harmonic-code', amountAttr: 'data-promo-harmonic-amount' },
  lastThread: { label: 'promo:lastThread', codeAttr: 'data-promo-lastthread-code', amountAttr: 'data-promo-lastthread-amount' },
  skins10: {
    label: 'promo:skins10',
    codeAttr: 'data-promo-skins10-code',
    amountAttr: 'data-promo-skins10-amount',
    needAttr: 'data-promo-skins10-need',
    needDefault: 10,
    ignorePriorAttr: 'data-promo-skins10-ignore-prior',
  },
};

/**
 * ⛔TESTONLY 전용 소급 차단 해제 스위치. 정본 index.html 은 "0" 이라 «항상 false» 다.
 * 속성이 없거나 "1" 이 아니면 무조건 false — 「못 읽으면 해제」로 새지 않는다.
 */
function readIgnorePriorFor(spec: SlotSpec): boolean {
  if (!spec.ignorePriorAttr) return false;
  try {
    return (document.body?.getAttribute(spec.ignorePriorAttr) || '').trim() === '1';
  } catch {
    return false;
  }
}

/** 「스킨 N종」 임계값을 DOM 에서 읽는다. 못 읽으면 needDefault(10) — «더 쉬운 쪽»으로 새지 않는다. */
function readNeedFor(spec: SlotSpec): number {
  const fallback = spec.needDefault && spec.needDefault > 0 ? spec.needDefault : 0;
  if (!spec.needAttr) return 0;
  try {
    const raw = (document.body?.getAttribute(spec.needAttr) || '').trim();
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  } catch {
    return fallback;
  }
}

function isSlot(x: unknown): x is PromoSlot {
  return x === 'laser' || x === 'harmonic' || x === 'lastThread' || x === 'skins10';
}

function readConfigFor(spec: SlotSpec): { code: string; amount: number } {
  try {
    const b = document.body;
    const code = (b?.getAttribute(spec.codeAttr) || '').trim();
    const amount = Number.parseInt(b?.getAttribute(spec.amountAttr) || '', 10);
    return { code, amount: Number.isFinite(amount) && amount > 0 ? amount : 0 };
  } catch {
    return { code: '', amount: 0 };
  }
}

async function readJson(key: string): Promise<PromoRecord> {
  try {
    const raw = await storage.getItem(key);
    if (!raw) return {};
    const o = JSON.parse(raw) as PromoRecord;
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
}

async function loadRecord(slot: PromoSlot, code: string): Promise<PromoRecord> {
  const rec = await readJson(recordKeyFor(code));
  if (rec.code === code) return rec;
  // ★laser 만: 코드별 기록이 없으면 2026-08-26 단일 키를 «읽기만» 한다. 기존 코드일 때만 인정.
  if (slot === 'laser' && code === LEGACY_LASER_CODE) {
    const legacy = await readJson(LEGACY_LASER_KEY);
    if (legacy.grantedAt) return { ...legacy, code };
  }
  return rec;
}

async function saveRecord(code: string, rec: PromoRecord): Promise<void> {
  await storage.setItem(recordKeyFor(code), JSON.stringify(rec)); // ⛔ LEGACY_LASER_KEY 에는 쓰지 않는다
}

function callBridge(method: BridgeMethod, params: { promotionCode: string; amount: number }): Promise<GrantPromotionResult> {
  return safeBridge<GrantPromotionResult>(
    method,
    () => (method === 'grantPromotionReward' ? grantPromotionReward({ params }) : grantPromotionRewardForGame({ params })),
    undefined,
    GRANT_TIMEOUT_MS
  );
}

function makeClaimer(slot: PromoSlot): PromoClaimer {
  const spec = SLOTS[slot];
  return createPromoClaimer({
    inToss: isInToss,
    readConfig: () => readConfigFor(spec),
    loadRecord: (code) => loadRecord(slot, code),
    saveRecord,
    callBridge,
    now: () => Date.now(),
    label: spec.label,
  });
}

const claimers: Record<PromoSlot, PromoClaimer> = {
  laser: makeClaimer('laser'),
  harmonic: makeClaimer('harmonic'),
  lastThread: makeClaimer('lastThread'),
  skins10: makeClaimer('skins10'),
};

/** 「레이저 주조소」 클리어 시 호출(기존 훅, 2026-08-26). 절대 throw 하지 않는다. */
export function claimReward(): Promise<PromoOutcome> {
  return claimers.laser.claim();
}

/** 「도전하기」 훅 — 코스 플레이 «시작» 시 호출. played = 이번 진입 «전» 플레이 흔적. */
export function claimEnterReward(slot: 'harmonic' | 'lastThread', played: boolean): Promise<PromoOutcome> {
  return claimers[slot].claim({ played });
}

/** 「스킨 N종」 소급 기준선 — 이 실행에서 «한 번만» 돈다. 지급 경로가 이 프라미스를 await 한다. */
let skinsBaselineOnce: Promise<unknown> | null = null;
function ensureSkinsBaseline(owned: number): Promise<unknown> {
  if (!skinsBaselineOnce) {
    const need = readNeedFor(SLOTS.skins10);
    // ⛔정본에서는 readIgnorePriorFor 가 «항상 false» — 아래 && 는 죽은 분기다(검사기가 속성값을 대조한다).
    const prior = !readIgnorePriorFor(SLOTS.skins10) && need > 0 && owned >= need;
    skinsBaselineOnce = claimers.skins10.baseline(prior).catch(() => 'failed');
  }
  return skinsBaselineOnce;
}

/**
 * 「스킨 N종 모으기」 소급 기준선 — 부팅(게임 첫 화면 직전) 1회. ⛔지급 호출 «없음», 기록만.
 *   owned >= need 였으면 prior=true → 이 기기는 영구 미지급(President 2026-09-01).
 */
export function baselineSkinsReward(owned: number): Promise<unknown> {
  const n = Number.isFinite(owned) ? Math.floor(owned) : 0;
  return ensureSkinsBaseline(n);
}

/**
 * 「스킨 N종 모으기」 지급 훅 — 게임이 «해금된 스킨 개수»를 넘긴다.
 *   owned  : skinUnlocked(i) 가 true 인 스킨 수(기본 스킨 스파크 포함, 24h 체험은 «제외» — 게임이 셈)
 * need(=data-promo-skins10-need, 기본 10) 미만이면 브릿지를 «타지 않고» 'ineligible'.
 * ★기준선을 «반드시 먼저» 확정한다(await) — 안 그러면 이미 달성자에게 새는 경합이 있다.
 * ⛔절대 throw 하지 않는다.
 */
export async function claimSkinsReward(owned: number): Promise<PromoOutcome> {
  const need = readNeedFor(SLOTS.skins10);
  const n = Number.isFinite(owned) ? Math.floor(owned) : 0;
  // 부팅 훅이 안 불렸어도 여기서 기준선을 만든다 — 그 경우 prior = (지금 이미 달성했는가).
  await ensureSkinsBaseline(n);
  if (!(need > 0) || n < need) return 'ineligible';
  return claimers.skins10.claim();
}

/** 이미 받았는지 조회(읽기 전용, laser). */
export async function alreadyRewarded(): Promise<boolean> {
  return claimers.laser.alreadyRewarded();
}

/**
 * 원본 게임(public/game/neon-thread-game.js)이 부를 수 있도록 전역에 건다.
 *
 * ★왜 전역인가: 원본 게임은 `public/` 의 «정적 파일»이라 번들 모듈 그래프 «밖»에 있다.
 *   `window.__nativeStorageMirror`(storage.ts) 선례를 따른다. sdk-boot 가 injectGameScript() «전에» 설치한다.
 *
 *   __ntPromoCourseClear(courseIndex)          endRun(win) 에서 persist() 뒤 — 인덱스 2 일 때만 laser 지급
 *   __ntPromoCourseEnter(slot, {played})       startRun(ci) 끝 — 코스 12/15 일 때만(게임 쪽 매핑) 진입 지급
 *   __ntPromoSkins(owned, boot)                해금 스킨 «개수». boot=true 면 «기준선 기록만»,
 *                                              false 면 need 이상 + prior=false 일 때만 지급(2026-09-01)
 *   __ntPromoBaseline([{slot, prior}])         부팅(첫 화면 직전) 1회 — 소급 기준선 «기록만», 지급 없음
 */
export function installPromoHook(): void {
  try {
    const w = window as unknown as Record<string, unknown>;
    w.__ntPromoCourseClear = (courseIndex: unknown): void => {
      if (courseIndex !== PROMO_COURSE_INDEX) return;
      void claimReward().catch(() => {
        /* 코어가 이미 삼키지만, 만약을 위해 한 번 더 */
      });
    };
    w.__ntPromoCourseEnter = (slot: unknown, info: unknown): void => {
      if (slot !== 'harmonic' && slot !== 'lastThread') return;
      const played = !!(info && typeof info === 'object' && (info as { played?: unknown }).played === true);
      void claimEnterReward(slot, played).catch(() => {
        /* fire-and-forget — 플레이 화면을 막지 않는다 */
      });
    };
    w.__ntPromoSkins = (owned: unknown, boot?: unknown): void => {
      const n = typeof owned === 'number' && Number.isFinite(owned) ? owned : Number.NaN;
      if (!Number.isFinite(n)) return;
      if (boot === true) {
        // ⛔부팅 = 소급 기준선 «기록만». 지급 호출이 여기 있으면 President 지시 위반이다.
        void baselineSkinsReward(n).catch(() => {
          /* 기록 실패해도 claim 경로가 다시 기준선을 만든다 */
        });
        return;
      }
      void claimSkinsReward(n).catch(() => {
        /* fire-and-forget — 스킨 화면·결과 화면을 막지 않는다 */
      });
    };
    w.__ntPromoBaseline = (entries: unknown): void => {
      if (!Array.isArray(entries)) return;
      for (const e of entries) {
        try {
          const slot = (e as { slot?: unknown })?.slot;
          if (!isSlot(slot) || slot === 'laser' || slot === 'skins10') continue;
          const prior = (e as { prior?: unknown }).prior === true;
          void claimers[slot].baseline(prior).catch(() => {
            /* 기록 실패는 무해 — claim 의 played 가 2차 방어 */
          });
        } catch {
          /* 항목 하나가 깨져도 나머지는 진행 */
        }
      }
    };
  } catch {
    /* 전역 설치 실패해도 게임은 그대로 돈다 */
  }
}
