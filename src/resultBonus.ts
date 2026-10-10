/**
 * 네온 스레드 — 결과 화면 「이번 판 프리즘 2배」 선택형 리워드 광고. 레인 C, 2026-09-10.
 *
 * ═══ 무엇을 하는가 ═══
 *   Codex 전략의 「결과 화면 “이번 판 실 조각 2배”」— «실 조각»은 데이터만 보고 붙인 이름이다. 이 게임의 실제 재화는
 *   프리즘(save.prisms)이고, endRun() 이 `save.prisms += collected` 로 «이번 판에 모은 프리즘»을 준다(game.js L834 실측).
 *   ⇒ 「이번 판 프리즘 2배」 = collected 만큼 «한 번 더» 지급. 출석·공유와 «같은» 훅(window.__neonGrantPrisms)으로 넣는다.
 *   ⛔collected 가 0 이면 카드를 «그리지 않는다» — 0 의 2배는 가짜 보상이다(Partner 「가짜가 아닌 것으로」).
 *
 * ═══ 어떻게 아는가 ═══
 *   game.js showResult() 끝의 resultNotify() 가 document 에 'nt:result-shown'{collected,…} 을 쏜다(ALLOWED 함수 1줄 +
 *   신규 함수). 이 모듈과 crossPromo.ts 가 같은 이벤트를 듣는다 — window 훅 하나면 뒤가 앞을 덮어서 이벤트로 했다.
 *
 * ═══ 지면 ═══
 *   「네온 스레드_결과 보상 2배」 · REWARDED · 보상 단위 「2배권」×1 · 이 상수 하나가 정본이다. ⛔다른 파일에 복사 금지.
 *
 * ═══ 상한·세션 규칙 ═══
 *   · 세션 1회 «지급». 지급 뒤 같은 세션의 다음 결과 화면에는 카드가 없다(제안이 끝난 것이지 상한이 아니다).
 *   · 하루 상한은 공통 원장(부활+보호막+2배 합산 3회). 상한이면 카드는 남기고 버튼 비활성+사유(「오늘 광고 보상은 다 받았어요」).
 *   · 한 결과 화면에서 광고 «시도»는 2회까지(로드 실패 재시도) — reviveAd 와 같은 스팸 방지.
 *
 * ═══ 전면형과의 관계 (Codex 「리워드 완료 뒤 같은 결과 화면에서 전면형 연속 노출 금지」) ═══
 *   광고가 «실제로 표시»되면 'nt:reward-shown'{screen:'scrResult'} → interstitialAd.ts 가 이 결과 화면이 보이는 동안
 *   전면형을 «요청조차» 하지 않는다(빚은 다음 결과 화면으로). 「다시 하기」는 원래대로 즉시 동작한다.
 *
 * ═══ UI 규율 ═══
 *   #scrResult .panel «안» 카드 하나(#rBonus, .btnRow 위). 모달 0 · position:fixed 0 · backdrop-filter 0.
 *   골드(--gold) = 광고 신호(DESIGN.md 7-1), 완료 = 시안. 버튼 44px. 카드는 hidden 이면 display:none(빈 여백 0).
 *
 * ⛔절대 throw 하지 않는다. 지급 훅이 없으면(게임 미로드) 지급도 기록도 하지 않는다.
 */
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { loadAndShow } from './skinTrial';
import { isInToss } from './toss/env';
import { bumpReward, rewardCapReached } from './rewardLedger';

/** ★이 앱의 결과 보상 2배 지면 — 이 상수 하나가 정본이다. */
const DOUBLE_AD_GROUP_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX';

const CARD_ID = 'rBonus';
const RESULT_SCREEN_ID = 'scrResult';
const EV_RESULT_SHOWN = 'nt:result-shown';
const EV_REWARD_SHOWN = 'nt:reward-shown';
const ATTEMPTS_PER_RESULT = 2;
const TAG = '[bonus]';

interface ResultInfo {
  collected: number;
  total: number;
  win: boolean;
  course: number;
  endless: boolean;
}

/* ─────────────────────────── 상태 ─────────────────────────── */

let usedThisSession = false;
let info: ResultInfo | null = null;
let busy = false;
let attempts = 0;
let granted = false;
/**
 * ★지급 «금액 스냅샷»(2026-09-10). 광고는 15~30초 걸리고 늦은 보상(onLateReward)은 판정 뒤 15초까지 온다.
 *   그 사이에 다음 판이 끝나면 전역 `info` 가 «다른 판»의 값으로 갈아치워진다 ⇒ 지급 시점에 info 를 읽으면
 *   유저가 «본 카드의 숫자»가 아닌 값이 나간다(과지급·과소지급 둘 다 가능).
 *   [Codex GPT-6 Astra 적대적 리뷰 2026-09-10: 「2배 지급 함수가 광고를 누른 판의 값 대신 변경 가능한 전역 info 를 읽는다」]
 *   ⇒ 버튼을 «누른 순간»의 collected 를 이 변수에 얼려 두고, 지급·완료 문구는 이것만 쓴다.
 */
let pendingN = 0;
let grantedN = 0;
let failReason = '';

/* ─────────────────────────── 문구 ─────────────────────────── */

type Lang = 'ko' | 'en';
function uiLang(): Lang {
  try {
    if ((document.documentElement.lang || '').toLowerCase().startsWith('en')) return 'en';
  } catch {
    /* noop */
  }
  return 'ko';
}

const MSG = {
  ko: {
    title: '이번 판 프리즘 2배',
    titleDone: '보상 2배 완료',
    sub: (n: string) => `광고 한 편을 보면 이번 판에 모은 <b>+${n}</b>을 한 번 더 받아요`,
    subDone: (n: string) => `프리즘 <b>+${n}</b>을 더 받았어요`,
    /* ★표기 정확성(Partner 결정 ② 조건 2): 상한이 «무엇에» 걸리는지 이 한 줄이 정본이다.
       스킨 해금·출석 2배는 이 3회 밖이라, 「광고 보상 전부」라고 쓰면 그 광고가 나올 때 거짓말이 된다. */
    subCapped: '이어하기와 보호막, 프리즘 2배를 합쳐 하루 3번까지예요. 오늘 몫은 다 받았어요',
    failWatch: '광고를 끝까지 봐야 받을 수 있어요',
    failLoad: '광고를 불러오지 못했어요',
    failWait: '잠시 뒤 다시 시도할 수 있어요',
    failHook: '지금은 받을 수 없어요',
    cta: (n: string) => `광고 보고 +${n} 받기`,
    ctaLoading: '광고 불러오는 중',
    retry: '다시 시도',
    unit: '프리즘',
  },
  en: {
    title: 'Double this run’s prisms',
    titleDone: 'Prisms doubled',
    sub: (n: string) => `Watch one ad to get this run’s <b>+${n}</b> again`,
    subDone: (n: string) => `You got <b>+${n}</b> more prisms`,
    subCapped: 'Continues, shields and prism doubles add up to 3 a day. You have used today’s.',
    failWatch: 'Watch the ad to the end to get it',
    failLoad: 'Could not load the ad',
    failWait: 'You can try again in a moment',
    failHook: 'Not available right now',
    cta: (n: string) => `Watch an ad for +${n}`,
    ctaLoading: 'Loading ad',
    retry: 'Try again',
    unit: 'prisms',
  },
} as const;

function fmt(n: number): string {
  try {
    return Math.max(0, Math.round(n)).toLocaleString('en-US');
  } catch {
    return String(Math.max(0, Math.round(n)));
  }
}

/* ─────────────────────────── 헬퍼 ─────────────────────────── */

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && window.__neonTrack) {
      window.__neonTrack(name, params as Record<string, string | number | boolean | null | undefined>);
    }
  } catch {
    /* noop */
  }
}

function adsUsable(): boolean {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

function el(id: string): HTMLElement | null {
  return document.getElementById(id);
}

/** 프리즘 지급 — 출석·공유와 «같은» 훅. 훅이 없으면 false(지급 안 된 것 — 기록도 안 남긴다). */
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

/* ─────────────────────────── 카드 ─────────────────────────── */

function render(): void {
  try {
    const card = el(CARD_ID);
    if (!card) return;
    const m = MSG[uiLang()];
    /* ★완료 뒤에는 «지급한 그 값»(grantedN), 진행 중이면 «누른 순간의 값»(pendingN), 그 밖에는 지금 판의 값. */
    const n = granted ? grantedN : busy ? pendingN : info ? info.collected : 0;
    const eligible = !!info && n > 0 && isInToss() && adsUsable() && (granted || !usedThisSession);
    if (!eligible) {
      card.hidden = true;
      return;
    }
    const title = el('rBonusT');
    const sub = el('rBonusS');
    const go = el('rBonusGo') as HTMLButtonElement | null;
    if (!title || !sub || !go) return;
    card.classList.remove('done', 'off');
    go.hidden = false;
    go.disabled = false;
    sub.classList.remove('err');
    const capped = !granted && rewardCapReached();
    if (granted) {
      title.textContent = m.titleDone;
      sub.innerHTML = m.subDone(fmt(n));
      card.classList.add('done');
      go.textContent = m.cta(fmt(n));
      go.hidden = true;
    } else if (busy) {
      title.textContent = m.title;
      sub.innerHTML = m.sub(fmt(n));
      go.textContent = m.ctaLoading;
      go.disabled = true;
    } else if (capped) {
      title.textContent = m.title;
      sub.textContent = m.subCapped;
      card.classList.add('off');
      go.textContent = m.cta(fmt(n));
      go.disabled = true;
    } else if (failReason) {
      title.textContent = m.title;
      const r = failReason;
      sub.textContent = r === 'backoff' || r === 'busy' || r === 'hidden' || r === 'left_screen' ? m.failWait
        : r === 'no_hook' ? m.failHook
        : r === 'load_timeout' || r === 'load_fail' || r === 'onError' || r === 'failedToShow' || r === 'unsupported' ? m.failLoad
        : m.failWatch;
      sub.classList.add('err');
      if (attempts >= ATTEMPTS_PER_RESULT || r === 'no_hook') go.hidden = true; // 더 시도할 수 없다 — 사유만 남긴다
      else go.textContent = m.retry;
    } else {
      title.textContent = m.title;
      sub.innerHTML = m.sub(fmt(n));
      go.textContent = m.cta(fmt(n));
    }
    card.hidden = false;
  } catch {
    /* 카드 실패가 결과 화면을 막으면 안 된다 */
  }
}

/* ─────────────────────────── 지급 ─────────────────────────── */

/** n 은 «버튼을 누른 순간»의 collected 스냅샷이다 — 전역 info 를 여기서 다시 읽지 마라(위 pendingN 주석). */
function grant(how: string, guard: { done: boolean }, n: number, course: number, endless: boolean): void {
  if (guard.done || granted || !(n > 0)) return;
  if (!grantPrisms(n)) {
    // 훅이 없다 = 게임이 없다. 지급이 안 됐으니 기록도 안 남긴다(다음 결과 화면에서 다시 제안).
    console.error(`${TAG} __neonGrantPrisms 훅이 없다 — 지급 실패, 기록 없음`);
    track('double_grant_failed', { reason: 'no_hook' });
    failReason = 'no_hook';
    render();
    return;
  }
  guard.done = true;
  granted = true;
  grantedN = n;
  usedThisSession = true;
  bumpReward('double');
  track('double_grant', { how, n, course, endless });
  render();
}

async function onTap(): Promise<void> {
  try {
    if (busy || granted || !info || !(info.collected > 0)) return;
    if (usedThisSession || rewardCapReached() || !adsUsable() || !isInToss()) return;
    if (attempts >= ATTEMPTS_PER_RESULT) return;
    /* ★시도 횟수는 «SDK 를 실제로 부른» 경우에만 센다(2026-09-10, Codex 리뷰 P2-6 수정).
       ⛔예전에는 여기서 무조건 +1 했다. 그래서 로드 실패 직후 곧바로 다시 누르면 요청 «전» 차단(backoff)이
         두 번째 시도로 세어져, 버튼이 사라진 채 「잠시 뒤 다시 시도」만 남는 막다른 화면이 됐다.
         아래에서 요청 전 차단(seq 가 'guard:'로 시작)이면 이 증가를 되돌린다. */
    attempts += 1;
    /* ★스냅샷 — 이 아래 어디에서도 전역 info 를 «다시 읽지 않는다»(광고 중 다음 판이 끝나면 info 가 갈린다). */
    const n = info.collected;
    const course = info.course;
    const endless = info.endless;
    pendingN = n;
    busy = true;
    failReason = '';
    render();
    track('double_accept', { attempt: attempts, n });
    const guard = { done: false };
    const res = await loadAndShow({
      adGroupId: DOUBLE_AD_GROUP_ID,
      surface: 'double',
      allowInferred: true, // 게임 내 재화(프리즘) — 실돈 경로 아님. reviveAd·shieldAd 와 같은 판단.
      // ★결과 화면을 떠났거나(다시 하기·코스 목록) 플레이가 시작됐으면 «띄우지 않는다»(P1-1).
      shouldCancel: () => {
        try {
          const s = document.getElementById(RESULT_SCREEN_ID);
          return !s || s.classList.contains('hidden') || document.body.classList.contains('playing');
        } catch {
          return false;
        }
      },
      onLateReward: () => grant('late', guard, n, course, endless),
    });
    if (res.ok || /(^|>)(show|impression)(>|$)/.test(res.seq || '')) {
      try {
        document.dispatchEvent(new CustomEvent(EV_REWARD_SHOWN, { detail: { screen: RESULT_SCREEN_ID, surface: 'double' } }));
      } catch {
        /* noop */
      }
    }
    busy = false;
    if (res.ok) {
      grant(res.inferred ? 'inferred' : 'reward', guard, n, course, endless);
      return;
    }
    track('ad_request_fail', { kind: 'rewarded', surface: 'double', reason: res.reason || 'unknown' });
    // 요청 «전» 차단은 광고를 부르지 않았으므로 시도 횟수에서 뺀다(위 주석, P2-6).
    if ((res.seq || '').startsWith('guard:')) attempts = Math.max(0, attempts - 1);
    if (!guard.done) failReason = res.reason || 'unknown';
    render();
  } catch (e) {
    console.error(`${TAG} tap failed (결과 화면은 계속):`, e);
    busy = false;
    render();
  }
}

/* ─────────────────────────── 결과 화면 진입 ─────────────────────────── */

function onResultShown(e: Event): void {
  try {
    const d = ((e as CustomEvent).detail || {}) as Partial<ResultInfo>;
    info = {
      collected: typeof d.collected === 'number' && Number.isFinite(d.collected) ? Math.max(0, Math.floor(d.collected)) : 0,
      total: typeof d.total === 'number' ? d.total : 0,
      win: !!d.win,
      course: typeof d.course === 'number' ? d.course : -1,
      endless: !!d.endless,
    };
    /* 결과 화면마다 «새 제안». 세션 락(usedThisSession)만 남는다.
       ⛔단, 광고가 «아직 도는 중»(busy)이면 아무것도 되돌리지 않는다 — 그 판정은 스냅샷(n)으로 끝나야 하고,
         여기서 busy·guard 를 리셋하면 늦은 보상이 새 화면의 값으로 지급될 수 있다. */
    if (busy) {
      render();
      return;
    }
    attempts = 0;
    granted = false;
    grantedN = 0;
    pendingN = 0;
    failReason = '';
    render();
    if (!el(CARD_ID)?.hidden) track('double_offer', { n: info.collected, capped: rewardCapReached() });
  } catch (err) {
    console.error(`${TAG} onResultShown failed:`, err);
  }
}

/* ─────────────────────────── 설치 ─────────────────────────── */

export function installResultBonus(): void {
  try {
    const go = el('rBonusGo');
    if (go) go.addEventListener('click', () => void onTap());
    document.addEventListener(EV_RESULT_SHOWN, onResultShown);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {
    console.error(`${TAG} install failed (게임은 계속):`, e);
  }
}

installResultBonus();
