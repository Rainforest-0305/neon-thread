/**
 * 친구 공유 리워드 — 「친구에게 공유하면 프리즘 500개 지급」 (2026-09-01, President 확정)
 *
 * ═══ 왜 `share()` 가 아니라 `contactsViral()` 인가 [실측] ═══════════════════
 *   `@apps-in-toss/web-bridge/dist/bridge.js`:
 *     export var share         = createAsyncBridge("share");      // d.ts: Promise<void>
 *     export var contactsViral = createEventBridge("contactsViral");
 *   `share()` 는 «성공/취소를 구분할 신호가 없다»(RN 스펙도 `share(p): void`).
 *   공유창을 열기만 하고 취소해도 앱은 그걸 알 수 없다 ⇒ 「열었으면 지급」이 되어 버린다. ⛔쓰지 않는다.
 *   `contactsViral` 은 구분된다:
 *     { type:'sendViral', data:{ rewardAmount, rewardUnit } }  = 친구에게 «공유 완료»  → 지급
 *     { type:'close',     data:{ closeReason:'clickBackButton'|'noReward', sentRewardsCount } } = 종료 → ⛔미지급
 *   대가로 콘솔 「미니앱 > 공유 리워드」의 moduleId 가 필요하다(President 2026-09-01 생성).
 *
 * ═══ moduleId 를 «상수로 두지 않는» 이유 ═══════════════════════════════════
 *   프로모션 코드와 같은 사유다. 상수로 두면 `if (!ID) return;` 이 번들러 상수접기로 판정돼
 *   호출 블록이 통째로 삭제될 수 있다(08-11 광고 실사고). index.html <body data-share-*> 에
 *   두고 여기서 «읽기만» 한다. 웹/스토어 빌드는 vite 가 그 속성을 비운다 ⇒ 기능 자체가 안 켜진다.
 *
 * ═══ ★「공유 유도 창이 게임 플레이를 일절 방해하면 안 된다」 (President 원문) ═══
 *   이 파일이 만드는 UI 는 «타이틀 화면(#scrTitle) 안의 표시줄 한 줄»이 전부다.
 *     · 플레이 중 노출 0 — 표시줄은 #scrTitle 의 «자식»이고, 게임 showScreen() 이 플레이 시작 시
 *       #scrTitle 에 .hidden 을 붙인다(실측: game.js hideAll()/showScreen()). 부모가 사라지면 같이 사라진다.
 *       그 위에 2중 방어: body.playing 이면 스스로 hidden 을 걸고 클릭도 무시한다.
 *     · 모달 없음 · 오버레이 없음 · position:fixed 없음 — 문서 흐름 안의 형제 요소라
 *       어떤 버튼도 «덮지» 않는다. 무시하고 바로 「시작하기」를 누를 수 있다.
 *     · backdrop-filter·blur 0 — 게임 루프와 GPU 를 공유한다. 60fps 가 절대 조건.
 *     · 이미 받았으면 «아예 안 뜬다»(1회 한정). 안 뜨는 게 기본 상태다.
 *   ⛔여기에 결과 화면·플레이 중 배너·토스트·모서리 아이콘을 «추가하지 마라». 그 순간 위 보증이 깨진다.
 *
 * ═══ 지급 규율 (프로모션 promoCore.ts 와 같은 4중 방어 + 기준선) ══════════════
 *   ① 기록은 «moduleId 별» 키 `neon:share.v1:<moduleId>` — 콘솔에서 모듈을 갈아끼우면 옛 기록이
 *      새 지급을 막지 않는다(08-29 3앱 실결함). 기록 안에도 code 를 적어 «키와 code 둘 다» 맞을 때만 'already'.
 *      ⛔옛 키는 삭제·개명하지 않는다(이 기능은 신규라 옛 키가 없다 — 규율만 남긴다).
 *   ② in-flight 락 — 저장 왕복이 비동기라 그 사이 두 번 눌리면 둘 다 "아직 안 받았다"로 읽는다.
 *   ③ 세션 락 — 이 실행(페이지 수명)에서 한 moduleId 는 한 번만 지급한다.
 *   ④ ★기준선 — 「기준선 «이후»의 공유만 인정한다」(President 2026-09-01).
 *      공유는 «상태»가 아니라 «사건»이라 스킨 10종처럼 「이미 달성했는가」를 셀 수가 없다.
 *      그래서 기준선 = 「이 기능이 이 기기에서 처음 켜진 시각(baselineAt)」이고, 지급 조건은
 *      «sendViral 이벤트가 baselineAt «뒤에» 도착했을 것»이다. 과거 공유 이력은 근거로 쓰지 않는다 —
 *      close 이벤트의 sentRewardsCount(모듈 누적 공유 수)는 «읽기만» 하고 지급 판단에 쓰지 않는다.
 *
 * ⛔이 파일은 «절대 throw 하지 않는다». 공유 하나 때문에 게임이 안 뜨면 안 된다.
 */
import { contactsViral } from '@apps-in-toss/web-framework';
import { storage } from './toss/storage';
import { isInToss } from './toss/env';

/* ─────────────────────────── 설정(전부 DOM 속성) ─────────────────────────── */

const MODULE_ATTR = 'data-share-module-id';
const PRISMS_ATTR = 'data-share-prisms';
const LINE_ID = 'shareLine';
const TITLE_SCREEN_ID = 'scrTitle';
const HIDDEN_CLASS = 'hidden';
const RECORD_KEY_PREFIX = 'neon:share.v1:';
const TAG = '[share]';

/**
 * 콘솔이 돌려주는 rewardAmount 를 그대로 믿되 «상한을 둔다».
 * 콘솔 오타(500 → 5000) 하나가 게임 경제를 통째로 망가뜨리는 걸 막는다.
 * 범위 밖이면 DOM 속성값(정본 500)으로 떨어진다.
 */
const AMOUNT_MIN = 1;
const AMOUNT_MAX = 2000;

/** 표시줄이 「받았습니다」 상태로 남아 있는 시간(ms). 그 뒤 스스로 사라진다 — 조작을 계속 막지 않는다. */
const DONE_VISIBLE_MS = 4000;

export function recordKeyFor(moduleId: string): string {
  return RECORD_KEY_PREFIX + moduleId;
}

interface ShareRecord {
  code?: string;
  baselineAt?: number;
  grantedAt?: number;
  amount?: number;
  unit?: string;
}

/* ─────────────────────────── 상태 ─────────────────────────── */

let sessionDone = false;
let inFlight = false;
/** contactsViral 이 돌려주는 cleanup. «반드시» 부른다(SDK 문서 명시). */
let cleanup: (() => void) | null = null;
let opening = false;
let baselineAt = 0;
let rewarded = false;
let doneTimer = 0;

/* ─────────────────────────── i18n ─────────────────────────── */

function isEn(): boolean {
  try {
    return /^en/i.test(document.documentElement.lang || '');
  } catch {
    return false;
  }
}

const STR = {
  ko: {
    cta: (n: number) => `친구에게 공유하고 <b>+${n}</b> 받기`,
    done: (n: number) => `프리즘 <b>+${n}</b> 받았습니다`,
    fail: '공유를 마치지 못했어요',
    aria: '친구에게 공유하고 프리즘 받기',
  },
  en: {
    cta: (n: number) => `Share with a friend for <b>+${n}</b>`,
    done: (n: number) => `Got <b>+${n}</b> prisms`,
    fail: "Sharing didn't finish",
    aria: 'Share with a friend to get prisms',
  },
} as const;

function S(): (typeof STR)['ko'] {
  return isEn() ? (STR.en as unknown as (typeof STR)['ko']) : STR.ko;
}

/* ─────────────────────────── 설정 읽기 ─────────────────────────── */

function readConfig(): { moduleId: string; prisms: number } {
  try {
    const b = document.body;
    const moduleId = (b?.getAttribute(MODULE_ATTR) || '').trim();
    const n = Number.parseInt(b?.getAttribute(PRISMS_ATTR) || '', 10);
    return { moduleId, prisms: Number.isFinite(n) && n > 0 ? n : 0 };
  } catch {
    return { moduleId: '', prisms: 0 };
  }
}

/* ─────────────────────────── 저장 ─────────────────────────── */

async function loadRecord(moduleId: string): Promise<ShareRecord> {
  try {
    const raw = await storage.getItem(recordKeyFor(moduleId));
    if (!raw) return {};
    const o = JSON.parse(raw) as ShareRecord;
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
}

async function saveRecord(moduleId: string, rec: ShareRecord): Promise<void> {
  try {
    await storage.setItem(recordKeyFor(moduleId), JSON.stringify(rec));
  } catch {
    /* 저장 실패해도 세션 락이 이번 실행을 막는다 */
  }
}

/* ─────────────────────────── 게임 훅 ─────────────────────────── */

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    const w = window as unknown as { __neonTrack?: (n: string, p?: Record<string, unknown>) => void };
    if (w.__neonTrack) w.__neonTrack(name, params);
  } catch {
    /* noop */
  }
}

/**
 * 프리즘 지급 — 게임 세이브(save.prisms)에 «직접» 더하고 persist() 까지 게임이 한다.
 * 출석표(attendance.ts)가 쓰는 것과 «같은» 훅이다(신규 경로 0).
 * 반환: 훅이 실제로 있었는가(없으면 지급이 «안 된» 것이다 — 기록도 남기면 안 된다).
 */
function grantPrisms(n: number): boolean {
  try {
    const w = window as unknown as { __neonGrantPrisms?: (n: number) => void };
    if (typeof w.__neonGrantPrisms !== 'function') return false;
    w.__neonGrantPrisms(n);
    return true;
  } catch {
    return false;
  }
}

/* ─────────────────────────── UI (표시줄 한 줄) ─────────────────────────── */

function lineEl(): HTMLButtonElement | null {
  return document.getElementById(LINE_ID) as HTMLButtonElement | null;
}

/** 플레이 중인가 — game.js 가 런 시작/종료에 body.playing 을 붙였다 뗀다(실측). */
function isPlaying(): boolean {
  try {
    return document.body.classList.contains('playing');
  } catch {
    return false;
  }
}

/** 타이틀 화면이 보이는가 — #scrTitle 에 .hidden 이 «없는가» 하나뿐이다(titleBanner.ts 와 같은 계약). */
function onTitle(): boolean {
  try {
    const el = document.getElementById(TITLE_SCREEN_ID);
    return !!el && !el.classList.contains(HIDDEN_CLASS);
  } catch {
    return false;
  }
}

function hideLine(): void {
  const el = lineEl();
  if (el) el.hidden = true;
}

/**
 * 표시줄 갱신. ★노출 조건은 «전부 AND» 다 —
 *   토스 안 · 설정 있음 · 아직 안 받음 · 플레이 중 아님 · 타이틀 화면.
 * 하나라도 어긋나면 hidden. 「안 뜨는 게 기본 상태」다.
 */
function renderLine(): void {
  try {
    const el = lineEl();
    if (!el) return;
    if (doneTimer) return; // 「받았습니다」 표시 중에는 덮어쓰지 않는다
    const { moduleId, prisms } = readConfig();
    if (rewarded || !moduleId || !(prisms > 0) || !isInToss() || isPlaying() || !onTitle()) {
      el.hidden = true;
      return;
    }
    const s = S();
    el.setAttribute('aria-label', s.aria);
    el.innerHTML = `<i class="dot" aria-hidden="true"></i>${s.cta(prisms)}`;
    el.classList.remove('done');
    el.hidden = false;
  } catch {
    /* 표시줄 실패가 게임을 막으면 안 된다 */
  }
}

function showDone(n: number): void {
  try {
    const el = lineEl();
    if (!el) return;
    const s = S();
    el.innerHTML = `<i class="dot" aria-hidden="true"></i>${s.done(n)}`;
    el.classList.add('done');
    el.hidden = false;
    if (doneTimer) clearTimeout(doneTimer);
    // 스스로 사라진다 — 유저가 닫을 필요가 없고, 그동안에도 아무 것도 가리지 않는다.
    doneTimer = window.setTimeout(() => {
      doneTimer = 0;
      hideLine();
    }, DONE_VISIBLE_MS);
  } catch {
    /* noop */
  }
}

function showFail(): void {
  try {
    const el = lineEl();
    if (!el) return;
    el.innerHTML = `<i class="dot" aria-hidden="true"></i>${S().fail}`;
    el.classList.add('done');
    el.hidden = false;
    if (doneTimer) clearTimeout(doneTimer);
    doneTimer = window.setTimeout(() => {
      doneTimer = 0;
      renderLine(); // 실패는 «되돌린다» — 다시 시도할 수 있어야 한다
    }, DONE_VISIBLE_MS);
  } catch {
    /* noop */
  }
}

/* ─────────────────────────── 지급 ─────────────────────────── */

/** 콘솔이 준 수량을 검증한다. 범위 밖·비수치면 DOM 정본값으로 떨어진다. */
function resolveAmount(fromEvent: unknown, fallback: number): number {
  const n = typeof fromEvent === 'number' && Number.isFinite(fromEvent) ? Math.floor(fromEvent) : NaN;
  if (Number.isFinite(n) && n >= AMOUNT_MIN && n <= AMOUNT_MAX) return n;
  if (Number.isFinite(n)) {
    console.warn(`${TAG} 콘솔 수량 ${n} 이 허용범위(${AMOUNT_MIN}~${AMOUNT_MAX}) 밖 — DOM 정본 ${fallback} 로 지급한다`);
    track('share_amount_clamped', { got: n, used: fallback });
  }
  return fallback;
}

/**
 * ★실제 공유 완료(sendViral) 에서만 불린다. 취소(close)는 여기 «안 온다».
 * 순서가 중요하다: 기록을 «먼저» 쓰고 지급하면 지급 실패 시 영구 미지급이 된다.
 * 그래서 ① 재화를 먼저 넣고 ② 성공했을 때만 기록한다.
 */
async function grantOnce(moduleId: string, fallbackPrisms: number, evAmount: unknown, evUnit: unknown): Promise<void> {
  if (sessionDone || inFlight) return; // ②③
  inFlight = true;
  try {
    const rec = await loadRecord(moduleId);
    // ① moduleId 별 기록 — 키와 code 가 «둘 다» 맞을 때만 이미 받음.
    if (rec.grantedAt && rec.code === moduleId) {
      sessionDone = true;
      rewarded = true;
      hideLine();
      return;
    }
    // ④ 기준선 — 이 기능이 켜진 «뒤»의 공유만 인정한다.
    const base = rec.code === moduleId && typeof rec.baselineAt === 'number' ? rec.baselineAt : baselineAt;
    if (!(base > 0) || Date.now() < base) {
      console.warn(`${TAG} 기준선이 없거나 미래다 — 지급하지 않는다(baselineAt=${String(base)})`);
      track('share_no_baseline', {});
      return;
    }
    const amount = resolveAmount(evAmount, fallbackPrisms);
    // ⑤ 재화를 «먼저» 넣는다. 훅이 없으면(게임 미로드) 지급 자체가 안 된 것이므로 기록도 안 남긴다.
    if (!grantPrisms(amount)) {
      console.error(`${TAG} __neonGrantPrisms 훅이 없다 — 지급 실패, 기록 남기지 않음(다음에 재시도 가능)`);
      track('share_grant_failed', { reason: 'no_hook' });
      showFail();
      return;
    }
    sessionDone = true;
    rewarded = true;
    await saveRecord(moduleId, {
      ...rec,
      code: moduleId,
      baselineAt: base,
      grantedAt: Date.now(),
      amount,
      unit: typeof evUnit === 'string' ? evUnit : undefined,
    });
    // ⛔로그 문자열에 화살표(U+2192) 금지 — preflight 글리프 검사가 실코드를 본다(주석만 제외된다).
    console.log(`${TAG} 공유 완료, 프리즘 ${amount} 지급`);
    track('share_grant', { amount, unit: typeof evUnit === 'string' ? evUnit : '' });
    showDone(amount);
  } catch (e) {
    console.error(`${TAG} 지급 처리 중 예외(게임은 계속): ${String(e)}`);
  } finally {
    inFlight = false;
  }
}

function releaseCleanup(): void {
  try {
    if (cleanup) cleanup();
  } catch {
    /* noop */
  }
  cleanup = null;
  opening = false;
}

/** 표시줄 탭 → 토스 연락처 공유 모듈을 «토스가» 띄운다. 우리 오버레이는 없다. */
function openShare(): void {
  try {
    if (opening || rewarded) return;
    if (isPlaying()) return; // ⛔2중 방어: 플레이 중에는 어떤 경로로도 열지 않는다
    const { moduleId, prisms } = readConfig();
    if (!moduleId || !(prisms > 0)) {
      console.warn(`${TAG} moduleId/수량 미설정 — index.html 의 data-share-* 확인`);
      return;
    }
    if (!isInToss()) return;
    opening = true;
    track('share_open', {});
    cleanup = contactsViral({
      options: { moduleId },
      onEvent: (event) => {
        try {
          const type = (event as { type?: unknown })?.type;
          if (type === 'sendViral') {
            const d = (event as { data?: { rewardAmount?: unknown; rewardUnit?: unknown } }).data || {};
            track('share_sent', {});
            void grantOnce(moduleId, prisms, d.rewardAmount, d.rewardUnit);
            return;
          }
          if (type === 'close') {
            // ⛔취소·보상없음 종료 = 미지급. sentRewardsCount 는 «읽기만» 하고 판단에 쓰지 않는다.
            const d = (event as { data?: { closeReason?: unknown; sentRewardsCount?: unknown } }).data || {};
            track('share_close', { reason: String(d.closeReason ?? ''), sent: Number(d.sentRewardsCount ?? 0) });
            console.log(`${TAG} 공유 모듈 종료 reason=${String(d.closeReason ?? '')} — 지급 판단 없음`);
            releaseCleanup();
            renderLine();
          }
        } catch (e) {
          console.error(`${TAG} onEvent 예외(게임은 계속): ${String(e)}`);
        }
      },
      onError: (error) => {
        console.error(`${TAG} contactsViral 오류: ${String(error)}`);
        track('share_error', {});
        releaseCleanup();
        if (!rewarded) showFail();
      },
    });
  } catch (e) {
    console.error(`${TAG} 공유 실행 실패(게임은 계속): ${String(e)}`);
    opening = false;
    if (!rewarded) showFail();
  }
}

/* ─────────────────────────── 설치 ─────────────────────────── */

export async function installShareReward(): Promise<void> {
  try {
    const el = lineEl();
    if (!el) return;
    const { moduleId, prisms } = readConfig();
    // 웹/스토어 빌드는 vite 가 속성을 비운다 ⇒ 여기서 조용히 끝난다(표시줄은 hidden 그대로).
    if (!moduleId || !(prisms > 0) || !isInToss()) return;

    const rec = await loadRecord(moduleId);
    if (rec.grantedAt && rec.code === moduleId) {
      rewarded = true;
      sessionDone = true;
      hideLine(); // 이미 받았다 ⇒ «아예 안 뜬다»
      return;
    }
    // ④ 기준선 — 없으면 «지금» 찍는다. 이 시각 이후의 sendViral 만 인정한다.
    baselineAt = rec.code === moduleId && typeof rec.baselineAt === 'number' && rec.baselineAt > 0 ? rec.baselineAt : Date.now();
    if (baselineAt !== rec.baselineAt || rec.code !== moduleId) {
      await saveRecord(moduleId, { ...rec, code: moduleId, baselineAt });
    }

    el.addEventListener('click', openShare);
    // 언어 전환(applyLang 이 <html lang> 을 바꾼다)에 문구를 다시 그린다.
    new MutationObserver(renderLine).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    // ★화면 전환·플레이 시작을 관측해 표시줄을 접는다. #scrTitle 의 class 와 body 의 class 둘 다 본다.
    const title = document.getElementById(TITLE_SCREEN_ID);
    if (title) new MutationObserver(renderLine).observe(title, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(renderLine).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    renderLine();
  } catch (e) {
    console.error(`${TAG} 설치 실패(게임은 계속): ${String(e)}`);
  }
}

void installShareReward();
