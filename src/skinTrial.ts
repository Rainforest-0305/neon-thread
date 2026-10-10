/**
 * 네온 스레드 — 스킨 임시해금(B안) 리워드 광고 배선. venture-mobile, 2026-08-22.
 * 4차(2026-08-30, -24): 실기기 「광고 봐도 해금 안 됨」(iOS 정상·Android 실패, 퀘이사 24h 체험 경로) 대응.
 *
 * ═══ 확정 지면 (Chief 2026-08-22, list 로 state=ENABLED 실측 확인) ═══
 *   (지면ID는 아래 REWARD_AD_GROUP_ID 상수 참고) · REWARDED · MOMENT_VIDEO · 「해금권」×1
 *
 * ═══ 어떤 함수를 쓰는가 — «전용 rewarded 함수는 없다» (실측) ═══
 *   @apps-in-toss/types 2.10.8 의 ShowFullScreenAdEvent 정의를 직접 열어봤다:
 *     type ShowFullScreenAdEvent = AdMobFullScreenEvent | AdUserEarnedReward | {type:'requested'}
 *     AdUserEarnedReward = {type:'userEarnedReward', data:{unitType, unitAmount}}
 *   prebuilt RN 번들(prod.android / prod.ios)도 «같은 JS»로 onUserEarnedReward → {type:"userEarnedReward"} 를 낸다.
 *   즉 interstitialAd.ts 와 «같은» loadFullScreenAd/showFullScreenAd 를 그대로 쓴다.
 *
 * ═══ -23 에서 «왜 아무 반응이 없었나» (4차 원인 판정, _GFX_PILOT.md §4 참고) ═══
 *   -23 은 dismissed 를 받는 «즉시» 판정을 끝냈고(finish), show/impression 이 8초 안에 안 오면 광고가
 *   돌아가는 중에도 open_timeout 으로 끝냈다. 그 뒤에 오는 userEarnedReward 는 finished 가드에 «버려졌다».
 *   실패 시 토스트도 없었고, 실패 계측(ad_request_fail)은 log_type 'error' 라 콘솔 카탈로그에 «안 잡힌다»
 *   (event_log_list 실측: 14일간 카탈로그에 없음) — 실기기에서 무슨 순서로 이벤트가 왔는지 읽을 길이 없었다.
 *
 * ═══ 4차 규격 (-24) ═══
 *   1. dismissed / hard_cap 판정 «유예 3,000ms» — 유예 중 reward 오면 즉시 ok.
 *   2. 이벤트 «타입 문자열 정규화»(소문자·영문 외 제거) 후 'userearnedreward' 포함 여부로 판정.
 *      e.type 이 아니라 e.name / e.event / e.eventType / e.data.type 에 있어도 읽는다.
 *   3. open_timeout 은 «아무 이벤트도 안 왔을 때»만(8s). requested 만 오고 show/impression 이 없으면 20s 더 기다린다.
 *      판정이 끝난 뒤 15s 안에 뒤늦게 reward 가 오면 onLateReward 로 «그때» 지급한다(ad_late_reward 계측).
 *   4. 보상 이벤트가 끝내 안 와도 show/impression 뒤 «12초 이상» 표시된 뒤 dismissed 면 1회로 «인정»
 *      (reward_inferred 계측). ⛔opt-in(allowInferred) — 이 파일(코스메틱 스킨)만 켠다. 프로모션 지급 같은
 *      실돈 경로엔 절대 적용 금지. attendance.ts 는 옵션 없이 부르므로 종전과 같이 reward 이벤트만 인정.
 *   5. 광고 1회마다 이벤트 시퀀스·타임스탬프·platform(UA) 을 track('ad_seq') 로 남긴다(log_type 'event' 폴백이라
 *      콘솔 카탈로그에 잡힌다). 실패 시 사용자에게 사유 토스트(「광고를 끝까지 봐야 해요」/「광고를 불러오지 못했어요」).
 *   6. 진행제 스킨은 광고 후 큰 토스트(「광고 1/2 · 1번 더 보면 영구 해금」), 체험은 「{스킨} · 24시간 체험 시작」.
 *
 * ═══ IIFE 훅 방식 (D1 교훈 재사용) ═══
 *   game.js 는 IIFE 라 save.skins 를 직접 못 건드린다. 그래서:
 *     window.__neonTempUnlocked(i) : buildSkins() 가 매 렌더마다 읽는다(이미 배선돼 있음).
 *     window.__neonRefreshSkins()  : buildSkins 자체를 window 에 노출.
 *     window.__neonAdView(i)       : 프리즘 스킨 횟수제(2차). null = achievement 스킨 → 24h 체험.
 *
 * ═══ 세이브 위치 — 게임 세이브(neonThread_v3) «밖» ═══
 *   tempUnlockUntil 은 임시(24h) 상태라 게임 진행 저장과 분리한다. 별도 localStorage 키 하나(NEON_TRIAL_KEY).
 *   네이티브 미러링은 «안 한다» — 저스테이크 임시 혜택이라 유실돼도 재시청하면 된다.
 *
 * ═══ 멱등·실패 규율 ═══
 *   로드 실패·미시청·중도이탈 → 보상 없음. 같은 시청 두 번 = 1회(settle 가드 + granted 가드).
 *   토스 밖/미지원이면 버튼 자체가 안 보인다(.skinAdBadge[hidden]{display:none} 은 index.html).
 *
 * ═══ 실운영 광고ID 경고 (interstitialAd.ts 와 동일 규율) ═══
 *   로컬 렌더는 «광고 초기화를 무력화한 사본»에서만 한다. 원본 서빙 금지.
 */
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';

const REWARD_AD_GROUP_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX';
const TRIAL_MS = 24 * 60 * 60 * 1000; // 24시간
const NEON_TRIAL_KEY = 'neonthread.skintrial.v1';
/** 열려는 순간에만 로드하므로 preload 상한보다 넉넉히 잡는다(사용자가 이미 탭한 뒤 기다리는 중). */
const LOAD_TIMEOUT_MS = 8000;
/** show() 뒤 «아무 이벤트도» 안 오면 광고가 안 뜬 것 — 이때만 open_timeout. */
const SHOW_OPEN_TIMEOUT_MS = 8000;
/** requested 는 왔는데 show/impression 이 없을 때의 추가 대기. */
const SHOW_REQUESTED_TIMEOUT_MS = 20000;
const SHOW_HARD_CAP_MS = 180000;
/** dismissed / hard_cap 뒤 reward 를 기다리는 유예(안드로이드 브릿지 지연 대비). */
const DISMISS_GRACE_MS = 3000;
/** reward 이벤트 없이도 «이만큼 표시된 뒤 닫힘»이면 시청으로 인정(opt-in). */
const INFER_MIN_SHOWN_MS = 12000;  // 2026-08-31 President 결정: 20000 -> 12000.
// 리워드 광고는 15~30초이고 스킵 불가 구간이 끝나야 닫기가 뜬다. 20초 문턱이면
// 「15초 광고를 끝까지 봤는데 보상 이벤트가 유실된」 안드로이드 케이스가 미지급으로 샌다.
// 악용 이득은 판 안 소프트 혜택뿐이라 12초 대기가 이득보다 크다(실돈 경로 아님).
/** 판정이 끝난 뒤에도 이만큼은 늦은 reward 를 받아 지급한다. */
const LATE_REWARD_WINDOW_MS = 15000;
const SEQ_MAX = 24;

declare global {
  interface Window {
    __neonTempUnlocked?: (i: number) => boolean;
    __neonRefreshSkins?: () => void;
    /** 2차(2026-08-30) 광고 해금 차등: userEarnedReward «후에만» 부른다. null = 횟수제 대상 아님(achievement 스킨 → 24h 체험). */
    __neonAdView?: (i: number) => { done: boolean; n?: number; m?: number } | null;
    __neonTrack?: (name: string, params?: Record<string, string | number | boolean | null | undefined>) => void;
  }
}

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && window.__neonTrack) window.__neonTrack(name, params as Record<string, string | number | boolean | null | undefined>);
  } catch {
    /* 계측 실패가 기능을 막으면 안 된다 */
  }
}

/** UA 기반 플랫폼 태그(계측용 열거값만 — 식별정보 아님). */
export function platformTag(): 'android' | 'ios' | 'other' {
  try {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  } catch {
    /* noop */
  }
  return 'other';
}

/* ─────────────────────── 임시해금 상태 (게임 세이브 밖) ─────────────────────── */

let tempUnlockUntil: Record<string, number> = {};

function loadTrials(): void {
  try {
    const raw = window.localStorage.getItem(NEON_TRIAL_KEY);
    if (!raw) return;
    const o = JSON.parse(raw) as Record<string, number>;
    if (o && typeof o === 'object') tempUnlockUntil = o;
  } catch {
    tempUnlockUntil = {};
  }
}

function persistTrials(): void {
  try {
    window.localStorage.setItem(NEON_TRIAL_KEY, JSON.stringify(tempUnlockUntil));
  } catch {
    /* quota/private mode - 임시 혜택이라 유실 허용 */
  }
}

/** buildSkins() 이 매 렌더마다 부르는 훅. 실기기/샌드박스 어디서든 절대 throw 하지 않는다. */
function isTempUnlocked(i: number): boolean {
  try {
    const exp = tempUnlockUntil[String(i)];
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

/* ─────────────────────── 광고 가용성 ─────────────────────── */

function adsUsable(): boolean {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

/* ─────────────────────── 이벤트 정규화 ─────────────────────── */

/** 이벤트 객체에서 타입 문자열을 꺼낸다(e.type 우선, 다른 필드·중첩도 허용). 없으면 'unknown'. */
export function rawEventType(e: unknown): string {
  try {
    if (typeof e === 'string') return e;
    const o = e as Record<string, unknown> | null;
    if (!o || typeof o !== 'object') return 'unknown';
    const cands = [o.type, o.name, o.event, o.eventType, o.eventName, (o.data as Record<string, unknown> | undefined)?.type];
    for (const c of cands) if (typeof c === 'string' && c) return c;
  } catch {
    /* noop */
  }
  return 'unknown';
}

/** 소문자·영문 외 제거: 'userEarnedReward' / 'USER_EARNED_REWARD' / 'user-earned-reward' → 'userearnedreward'. */
export function normType(raw: string): string {
  return String(raw).toLowerCase().replace(/[^a-z]/g, '');
}

export function isRewardType(n: string): boolean {
  return n.includes('userearnedreward') || n.includes('earnedreward') || n === 'rewarded' || n === 'reward';
}

/* ─────────────────────── 로드+표시 (단발, 사용자 탭 트리거) ───────────────────────
 * 인터스티셜과 다르다 - 리워드는 유저가 탭한 «그 순간»에만 로드한다(미리 채워두지 않음).
 * 실패하면 배지를 원상복구하고 끝, 다음 탭에서 다시 시도한다.
 *
 * ═══ 요청 효율 규율(2026-09-10, Partner 「광고 시청률 개선안」 12번) — 호출부 «전부» 자동 적용 ═══
 *   콘솔 실측(09-02~08) 네온 리워드 288 요청 → 216 노출(75.0%). 목표 85% 이상. 손실은 «표시로 이어지지 않는 요청»이다.
 *   ① 연타 잠금 — 리워드 광고는 앱 전체에서 «한 번에 하나». 진행 중이면 두 번째 호출은 요청 없이 즉시 실패('busy').
 *   ② 숨김 중 요청 0 — 이 함수는 «유저 탭»에서만 불리고 타이머·폴링·자동 재시도가 «없다». 숨긴 문서는 탭을 받을 수 없으므로
 *      백그라운드 요청은 구조적으로 0 이다. ⛔document.hidden 을 요청 «가드»로 걸지 않는다 — 실기기에서 리워드 광고가 덮인 동안
 *      문서가 hidden 이 되는데(verify_revive K 계약), 그 값이 탭 시점에 잘못 남아 있으면 모든 리워드가 «조용히» 막힌다.
 *   ③ 실패 백오프 30→60→120초(지면별) — 로드 실패 뒤 그 지면은 대기 시간 동안 요청하지 않는다('backoff', 남은 ms 동봉).
 *      «표시까지 간» 시청은 성공으로 쳐서 백오프를 푼다(보상 여부와 무관 — 요청이 노출로 이어졌으므로).
 *   ⛔①③은 요청 «전»에 판정한다 — 요청 뒤 차단(헛요청) 구조를 만들지 않는다.
 */
let inFlight = false;
/** ① 앱 전체 리워드 in-flight 락(부활·보호막·2배·스킨·출석 공용). */
let anyRewardInFlight = false;
/** ③ 지면별 백오프 — 다음 요청 허용 시각(ms)과 연속 실패 수. ⛔영속화 안 함(세션 메모리). */
const backoffUntil: Record<string, number> = {};
const backoffFails: Record<string, number> = {};
const BACKOFF_MS = [30000, 60000, 120000];

/** 지면에 남은 백오프(ms). 0 이면 요청 가능. */
export function rewardBackoffLeft(groupId: string): number {
  const until = backoffUntil[groupId] || 0;
  return until > Date.now() ? until - Date.now() : 0;
}

function noteRequestFailed(groupId: string): void {
  const n = (backoffFails[groupId] || 0) + 1;
  backoffFails[groupId] = n;
  backoffUntil[groupId] = Date.now() + BACKOFF_MS[Math.min(n, BACKOFF_MS.length) - 1];
}

function noteRequestShown(groupId: string): void {
  backoffFails[groupId] = 0;
  backoffUntil[groupId] = 0;
}

/** 리워드 광고가 지금 진행 중인가(전면형 게이트가 동시 요청을 피할 때 본다). */
export function rewardAdInFlight(): boolean {
  return anyRewardInFlight;
}

/**
 * 진행 중 표지를 <html data-nt-reward-busy="1"> 로도 남긴다 — src/toss/interstitialAd.ts 가 import 없이 읽는다
 * (모듈 결합 0, 하네스에서도 보인다). 두 광고가 같은 순간 겹쳐 «요청»되는 일을 막는 용도뿐이다.
 */
function setRewardBusyFlag(on: boolean): void {
  try {
    if (typeof document === 'undefined') return;
    if (on) document.documentElement.setAttribute('data-nt-reward-busy', '1');
    else document.documentElement.removeAttribute('data-nt-reward-busy');
  } catch {
    /* noop */
  }
}

export interface GrantResult {
  ok: boolean;
  reason?: string;
  /** reward 이벤트 없이 «표시 시간»으로 인정한 경우 true (allowInferred 일 때만 가능). */
  inferred?: boolean;
  /** 받은 이벤트 순서(계측과 동일 문자열). 요청 전 차단이면 'guard:<reason>'. */
  seq?: string;
  /** reason==='backoff' 일 때 남은 대기(ms) — 호출부가 「N초 뒤」를 보여줄 수 있게. */
  waitMs?: number;
}

export interface LoadAndShowOptions {
  /** 표시 12s+ 후 dismissed 를 시청으로 인정. ⛔코스메틱 전용 — 실돈 경로 금지. */
  allowInferred?: boolean;
  /** 계측 surface 태그. */
  surface?: string;
  /** 판정(실패) 뒤 15s 안에 뒤늦게 reward 가 오면 «한 번» 불린다. */
  onLateReward?: () => void;
  /**
   * ★2026-08-31 신설(부활 리워드 레인). «순수 추가»다 — 안 넘기면 종전과 100% 동일하게
   *   REWARD_AD_GROUP_ID(스킨 해금 지면)를 쓴다. 기존 호출부(이 파일의 배지 클릭·
   *   attendance.ts 「2배」)는 이 옵션을 넘기지 않으므로 «동작이 바뀌지 않는다».
   *
   *   왜 파라미터를 추가했나: 부활 리워드는 «다른 지면»(src/reviveAd.ts 의
   *   REVIVE_AD_GROUP_ID)이지만, 안드로이드 `dismissed`→늦은 `userEarnedReward` 유실
   *   방어(위 4차 규격 1~6)는 «똑같이» 필요하다. 이 200줄을 복사하면 다음 수정 때 한쪽만
   *   고쳐져 조용히 갈린다 — 그래서 지면ID만 주입한다. ⛔지면ID 리터럴을 이 파일에
   *   추가하지 않는다(각 지면은 자기 파일의 상수 하나로만 관리한다).
   */
  adGroupId?: string;
  /**
   * ★화면 수명 토큰(2026-09-10, Codex 리뷰 P1-1 수정). 「지금도 이 광고를 띄워도 되는가」를 묻는다.
   *   true 를 돌려주면 «로드가 끝나도 표시하지 않고» 취소한다(reason='left_screen').
   *
   *   ⛔없으면 이런 일이 난다(Codex 실측): 타이틀에서 보호막 광고를 탭 → 로딩 중(최대 8초) 유저가 「시작하기」를
   *     누름 → 게임이 시작된 «뒤»에 loaded 가 도착 → 전면 광고가 «플레이 중 화면을 덮는다».
   *     그건 정책 위반이자 최악의 경험이다. 요청을 시작한 화면이 사라졌으면 그 광고는 버린다.
   */
  shouldCancel?: () => boolean;
}

/** 다른 모듈(attendance.ts)도 재사용 - 리워드 지면은 하나, 결과 처리만 다르다(옵션 없이 부르면 -23 과 같은 «reward 이벤트만 인정» + 유예·정규화). */
export function loadAndShow(opts: LoadAndShowOptions = {}): Promise<GrantResult> {
  const allowInferred = !!opts.allowInferred;
  const surface = opts.surface || 'skin';
  /** 지면ID. 안 넘기면 종전 그대로(스킨 해금 지면) — 기존 호출부 무영향. */
  const groupId = opts.adGroupId || REWARD_AD_GROUP_ID;
  const platform = platformTag();
  /* ① ③ — 요청 «전» 판정(2026-09-10). 어느 하나라도 걸리면 SDK 를 부르지 않고 즉시 실패로 닫는다. */
  if (anyRewardInFlight) {
    track('ad_guard_blocked', { kind: 'rewarded', surface, reason: 'busy', platform });
    return Promise.resolve({ ok: false, reason: 'busy', seq: 'guard:busy' });
  }
  const waitMs = rewardBackoffLeft(groupId);
  if (waitMs > 0) {
    track('ad_guard_blocked', { kind: 'rewarded', surface, reason: 'backoff', waitMs, platform });
    return Promise.resolve({ ok: false, reason: 'backoff', waitMs, seq: 'guard:backoff' });
  }
  anyRewardInFlight = true;
  setRewardBusyFlag(true);
  track('ad_request', { kind: 'rewarded', surface, platform });
  return new Promise((resolveRaw) => {
    /** 단 하나의 출구 — 락 해제·백오프 기록을 여기서만 한다. */
    const resolve = (r: GrantResult): void => {
      anyRewardInFlight = false;
      setRewardBusyFlag(false);
      const shownLike = r.ok || /(^|>)(show|impression)(>|$)/.test(r.seq || '');
      if (shownLike) noteRequestShown(groupId);
      else noteRequestFailed(groupId);
      resolveRaw(r);
    };
    const t0 = Date.now();
    const seq: string[] = [];
    const ms: number[] = [];
    const mark = (tag: string): void => {
      if (seq.length >= SEQ_MAX) return;
      seq.push(tag);
      ms.push(Date.now() - t0);
    };
    let settled = false;
    let unsubLoad: (() => void) | null = null;
    const safeUnsub = (fn: (() => void) | null): void => {
      try {
        if (typeof fn === 'function') fn();
      } catch {
        /* noop */
      }
    };
    const report = (result: 'ok' | 'inferred' | 'fail', reason: string, shownMs: number): void => {
      track('ad_seq', {
        seq: seq.join('>'),
        ms: ms.join(','),
        platform,
        surface,
        result,
        reason,
        shownMs,
        inferAllowed: allowInferred,
      });
    };

    const finishLoad = (ok: boolean, reason?: string): void => {
      if (settled) return;
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }
      if (!ok) {
        settled = true;
        mark('end:' + (reason || 'load_fail'));
        safeUnsub(unsubLoad);
        report('fail', reason || 'load_fail', 0);
        resolve({ ok: false, reason, seq: seq.join('>') });
        return;
      }
      /* ★표시 «직전» 마지막 관문 — 요청을 시작한 화면이 아직 살아 있는가(P1-1).
         로드에 최대 8초가 걸리는 동안 유저가 게임을 시작했을 수 있다. 그때는 «띄우지 않는다». */
      let leave = false;
      try {
        leave = typeof opts.shouldCancel === 'function' && opts.shouldCancel() === true;
      } catch {
        leave = false; // 판정이 던지면 «막지 않는다»(광고를 잃는 쪽보다 안전하다)
      }
      if (leave) {
        settled = true;
        mark('end:left_screen');
        safeUnsub(unsubLoad);
        report('fail', 'left_screen', 0);
        resolve({ ok: false, reason: 'left_screen', seq: seq.join('>') });
        return;
      }
      // loaded -> show immediately
      showNow();
    };

    let loadTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => finishLoad(false, 'load_timeout'), LOAD_TIMEOUT_MS);

    function showNow(): void {
      let earned = false;
      let shownAt = 0; // show/impression 시각
      let requestedAt = 0;
      let finished = false;
      let unsubShow: (() => void) | null = null;
      let openTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => settle('open_timeout'), SHOW_OPEN_TIMEOUT_MS);
      let reqTimer: ReturnType<typeof setTimeout> | null = null;
      let capTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => deferSettle('hard_cap'), SHOW_HARD_CAP_MS);
      let graceTimer: ReturnType<typeof setTimeout> | null = null;
      let lateFired = false;
      const clearAll = (): void => {
        for (const t of [openTimer, reqTimer, capTimer, graceTimer]) if (t) clearTimeout(t);
        openTimer = reqTimer = capTimer = graceTimer = null;
      };
      const shownMsNow = (): number => {
        const from = shownAt || requestedAt;
        return from ? Date.now() - from : 0;
      };
      /** 최종 판정. reward 가 있으면 ok, 없으면 (opt-in) 표시시간 추론, 아니면 실패. */
      const settle = (reason: string): void => {
        if (finished) return;
        finished = true;
        clearAll();
        settled = true;
        const shownMs = shownMsNow();
        mark('end:' + reason);
        // 판정 뒤에도 잠시 듣는다(늦은 reward 지급 + 계측). 창이 닫히면 구독 해제.
        setTimeout(() => safeUnsub(unsubShow), LATE_REWARD_WINDOW_MS);
        if (earned) {
          report('ok', reason, shownMs);
          resolve({ ok: true, seq: seq.join('>') });
          return;
        }
        const closedLike = reason === 'dismissed' || reason === 'hard_cap';
        if (allowInferred && closedLike && shownMs >= INFER_MIN_SHOWN_MS) {
          track('reward_inferred', { platform, surface, shownMs, shownFrom: shownAt ? 'show' : 'requested', reason });
          report('inferred', reason, shownMs);
          resolve({ ok: true, inferred: true, seq: seq.join('>') });
          return;
        }
        report('fail', reason, shownMs);
        resolve({ ok: false, reason, seq: seq.join('>') });
      };
      /** dismissed / hard_cap 은 «유예» 뒤 판정 — 유예 중 reward 가 오면 settle 이 먼저 불린다. */
      const deferSettle = (reason: 'dismissed' | 'hard_cap'): void => {
        if (finished || graceTimer) return;
        graceTimer = setTimeout(() => {
          graceTimer = null;
          settle(reason);
        }, DISMISS_GRACE_MS);
      };
      const onEvent = (e: unknown): void => {
        const raw = rawEventType(e);
        const n = normType(raw);
        mark(raw.slice(0, 24));
        if (openTimer) {
          clearTimeout(openTimer);
          openTimer = null;
        }
        if (isRewardType(n)) {
          if (finished) {
            // 늦은 reward: 판정은 끝났지만 창 안이면 «그때» 지급.
            if (!earned && !lateFired) {
              lateFired = true;
              earned = true;
              track('ad_late_reward', { platform, surface, delayMs: ms.length ? ms[ms.length - 1] : 0 });
              try {
                if (typeof opts.onLateReward === 'function') opts.onLateReward();
              } catch {
                /* noop */
              }
            }
            return;
          }
          earned = true; // 멱등: 여러 번 와도 boolean 한 번만 true
          settle('reward');
          return;
        }
        if (finished) return;
        if (n === 'requested') {
          if (!requestedAt) requestedAt = Date.now();
          if (!shownAt && !reqTimer) reqTimer = setTimeout(() => settle('open_timeout'), SHOW_REQUESTED_TIMEOUT_MS);
          return;
        }
        if (n === 'show' || n === 'impression') {
          if (!shownAt) shownAt = Date.now();
          if (reqTimer) {
            clearTimeout(reqTimer);
            reqTimer = null;
          }
          return;
        }
        if (n === 'clicked' || n === 'loaded' || n === 'unknown') return;
        if (n === 'dismissed' || n === 'closed' || n === 'dismiss') {
          deferSettle('dismissed');
          return;
        }
        if (n === 'failedtoshow' || n === 'failed' || n === 'error') settle('failedToShow');
      };
      mark('show_call');
      try {
        const ret = showFullScreenAd({
          options: { adGroupId: groupId },
          onEvent,
          onError: () => settle('onError'),
        }) as unknown;
        if (typeof ret === 'function') unsubShow = ret as () => void;
      } catch {
        settle('failedToShow');
      }
    }

    mark('load_call');
    /* ★중복 loaded 방어(2026-09-10) — SDK 가 `loaded` 를 두 번 보내면 showNow() 가 두 번 돌아
       showFullScreenAd 가 «2회» 나간다(요청 2 : 노출 1). 시청률을 갉아먹는 헛요청이고, 두 표시가
       서로의 판정을 덮어써 보상 유실도 생긴다.
       [Codex GPT-6 Astra 적대적 리뷰 2026-09-10 실측: 「리워드의 중복 loaded 는 광고 표시를 2회 호출」] */
    let loadedOnce = false;
    try {
      const ret = loadFullScreenAd({
        options: { adGroupId: groupId },
        onEvent: (e) => {
          const n = normType(rawEventType(e));
          if (n === 'loaded') {
            if (loadedOnce) return;
            loadedOnce = true;
            mark('loaded');
            safeUnsub(unsubLoad);
            unsubLoad = null;
            finishLoad(true);
          }
        },
        onError: () => finishLoad(false, 'onError'),
      }) as unknown;
      if (typeof ret === 'function') unsubLoad = ret as () => void;
    } catch {
      finishLoad(false, 'onError');
    }
  });
}

/* ─────────────────────── 토스트 (게임 IIFE 의 toast() 는 밖에서 못 부른다 — 전용 요소) ─────────────────────── */

type Lang = 'ko' | 'en';
function uiLang(): Lang {
  try {
    const l = (document.documentElement.lang || '').toLowerCase();
    if (l.startsWith('en')) return 'en';
  } catch {
    /* noop */
  }
  return 'ko';
}
const MSG: Record<Lang, { notWatched: string; loadFail: string; trial: (name: string) => string; prog: (n: number, m: number) => string; unlocked: (name: string) => string }> = {
  ko: {
    notWatched: '광고를 끝까지 봐야 해요',
    loadFail: '광고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요',
    trial: (name) => `${name} · 24시간 체험 시작`,
    prog: (n, m) => `광고 ${n}/${m} · ${m - n}번 더 보면 영구 해금`,
    unlocked: (name) => `영구 해금: ${name}`,
  },
  en: {
    notWatched: 'Watch the ad to the end to unlock',
    loadFail: 'Could not load the ad. Please try again shortly',
    trial: (name) => `${name} · 24-hour trial started`,
    prog: (n, m) => `Ads ${n}/${m} · ${m - n} more to unlock for good`,
    unlocked: (name) => `Unlocked for good: ${name}`,
  },
};

let toastEl: HTMLElement | null = null;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
function ensureToast(): HTMLElement | null {
  try {
    if (toastEl && toastEl.isConnected) return toastEl;
    const style = document.createElement('style');
    style.textContent =
      '#neonAdToast{position:fixed;z-index:15;left:50%;top:14%;width:max-content;transform:translate(-50%,-8px) scale(.96);opacity:0;' + /* width:max-content — left:50% 고정 요소는 남은 50vw 안에서 shrink-to-fit 해 두 줄로 접힌다(헤드리스 실측) */
      'transition:.22s cubic-bezier(.2,.8,.2,1);padding:12px 20px;border-radius:999px;max-width:86vw;text-align:center;' +
      'background:rgba(8,5,28,.96);color:#f5f3ff;font-weight:800;font-size:15px;line-height:1.35;' +
      'box-shadow:0 10px 22px rgba(4,3,12,.55);pointer-events:none;font-family:inherit}' +
      '#neonAdToast.show{opacity:1;transform:translate(-50%,0) scale(1)}' +
      '#neonAdToast.big{font-size:17px;padding:14px 24px;max-width:90vw;border:1px solid rgba(255,255,255,.14)}';
    document.head.appendChild(style);
    const el = document.createElement('div');
    el.id = 'neonAdToast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    toastEl = el;
    return el;
  } catch {
    return null;
  }
}
export function showToast(msg: string, ms = 2600, big = false): void {
  try {
    const el = ensureToast();
    if (!el) return;
    // 게임 토스트(#toast)와 같은 자리 — 겹치지 않게 게임 쪽은 접는다(게임 타이머가 다시 접어도 무해).
    const g = document.getElementById('toast');
    if (g) g.classList.remove('show');
    el.textContent = msg;
    el.classList.toggle('big', big);
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  } catch {
    /* noop */
  }
}

function failMessage(reason: string | undefined): string {
  const m = MSG[uiLang()];
  const r = reason || '';
  if (r === 'load_timeout' || r === 'onError' || r === 'failedToShow' || r === 'load_fail' || r === 'backoff' || r === 'hidden' || r === 'busy' || r === 'left_screen') return m.loadFail;
  return m.notWatched; // dismissed / open_timeout / hard_cap / unknown
}

function skinName(skinIndex: number): string {
  try {
    const wraps = document.querySelectorAll('#skinGrid .skWrap');
    const wrap = wraps[skinIndex] as HTMLElement | undefined;
    const ttl = wrap ? wrap.querySelector('.card .ttl') : null;
    const s = ttl && ttl.textContent ? ttl.textContent.trim() : '';
    return s || `#${skinIndex + 1}`;
  } catch {
    return `#${skinIndex + 1}`;
  }
}

/* ─────────────────────── 지급 + 카드 재렌더 ─────────────────────── */

function grantTrial(skinIndex: number): void {
  tempUnlockUntil[String(skinIndex)] = Date.now() + TRIAL_MS;
  persistTrials();
  track('skin_trial_grant', { skin: skinIndex, platform: platformTag() });
  const name = skinName(skinIndex);
  try {
    if (typeof window.__neonRefreshSkins === 'function') window.__neonRefreshSkins();
    // 재렌더된 카드는 un=true 를 보는 «새」 클로저다 - 이전 카드를 클릭해도 안 먹힌다.
    const wraps = document.querySelectorAll('#skinGrid .skWrap');
    const wrap = wraps[skinIndex] as HTMLElement | undefined;
    const card = wrap ? wrap.querySelector('.card') : null;
    if (card && typeof (card as HTMLElement).click === 'function') (card as HTMLElement).click();
  } catch {
    /* 재렌더 실패해도 다음 화면 진입 시 buildSkins() 가 다시 불려 정상화된다 */
  }
  showToast(MSG[uiLang()].trial(name), 3200, true);
}

/** reward(또는 추론) 확정 뒤 «한 번만» 지급: 프리즘 스킨 = 횟수제(__neonAdView), 그 외 = 24h 체험. */
function applyGrant(skinIndex: number, how: 'reward' | 'inferred' | 'late'): void {
  let counted: { done: boolean; n?: number; m?: number } | null = null;
  try {
    counted = typeof window.__neonAdView === 'function' ? window.__neonAdView(skinIndex) : null;
  } catch {
    counted = null;
  }
  if (!counted) {
    grantTrial(skinIndex);
    return;
  }
  const m = MSG[uiLang()];
  if (counted.done) showToast(m.unlocked(skinName(skinIndex)), 3200, true);
  else if (typeof counted.n === 'number' && typeof counted.m === 'number') showToast(m.prog(counted.n, counted.m), 3600, true);
  track('skin_ad_grant', { skin: skinIndex, how, done: !!counted.done, platform: platformTag() });
}

/* ─────────────────────── 배지 클릭 위임 ─────────────────────── */

function setBadgeLoading(badge: HTMLElement, loading: boolean): void {
  badge.classList.toggle('loading', loading);
  (badge as HTMLButtonElement).disabled = loading;
}

async function onBadgeClick(badge: HTMLElement): Promise<void> {
  if (inFlight) return; // 동시 클릭 방지 - 한 번에 하나만
  const idxAttr = badge.getAttribute('data-i');
  const skinIndex = idxAttr ? parseInt(idxAttr, 10) : NaN;
  if (!Number.isFinite(skinIndex)) return;
  inFlight = true;
  setBadgeLoading(badge, true);
  const state = { granted: false };
  try {
    const res = await loadAndShow({
      allowInferred: true, // 코스메틱 스킨 — 실돈 경로 아님
      surface: 'skin',
      // 스킨 화면을 떠났으면(플레이 시작 등) 로드가 끝나도 띄우지 않는다(P1-1).
      shouldCancel: () => {
        try {
          const s = document.getElementById('scrSkins');
          return !s || s.classList.contains('hidden') || document.body.classList.contains('playing');
        } catch {
          return false;
        }
      },
      onLateReward: () => {
        if (state.granted) return;
        state.granted = true;
        applyGrant(skinIndex, 'late');
      },
    });
    if (res.ok) {
      if (!state.granted) {
        state.granted = true;
        applyGrant(skinIndex, res.inferred ? 'inferred' : 'reward');
      }
    } else {
      track('ad_request_fail', { kind: 'rewarded', reason: res.reason || 'unknown', platform: platformTag() });
      showToast(failMessage(res.reason), 2800, false);
    }
  } finally {
    inFlight = false;
    setBadgeLoading(badge, false);
  }
}

function installBadgeDelegation(): void {
  const grid = document.getElementById('skinGrid');
  if (!grid) return;
  grid.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const badge = target && typeof target.closest === 'function' ? (target.closest('.skinAdBadge') as HTMLElement | null) : null;
    if (!badge) return;
    event.stopPropagation();
    void onBadgeClick(badge);
  });

  // ⛔지면이 미지원/토스 밖이면 버튼 자체가 안 보여야 한다(유령 여백 0).
  // buildSkins() 는 매 렌더마다 배지를 새로 만든다 - MutationObserver 로 새 배지가
  // 생길 때마다 가시성을 다시 맞춘다. hidden 프로퍼티만으론 안 보인다는 게 이 프로젝트
  // 실측(D3) - index.html 에 .skinAdBadge[hidden]{display:none} 특정도 별도로 넣는다.
  const usable = adsUsable();
  const syncVisibility = (): void => {
    grid.querySelectorAll<HTMLElement>('.skinAdBadge,.adprog').forEach((b) => {
      b.hidden = !usable;
    });
  };
  syncVisibility();
  const mo = new MutationObserver(syncVisibility);
  mo.observe(grid, { childList: true, subtree: true });
}

/* ─────────────────────── 부팅 ─────────────────────── */

export function installSkinTrial(): void {
  loadTrials();
  window.__neonTempUnlocked = isTempUnlocked;
  try {
    installBadgeDelegation();
  } catch (e) {
    console.error('[skinTrial] install failed (스킨 화면은 계속 정상 동작):', e);
  }
}

installSkinTrial();
