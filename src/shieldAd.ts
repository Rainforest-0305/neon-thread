/**
 * 네온 스레드 — 「시작 보호막」 선택형 리워드 광고. 레인 C, 2026-09-10.
 *
 * ═══ 무엇을 하는가 (Codex 전략 원문 → Partner 해석) ═══
 *   「시작 전 “첫 충돌 1회 보호막” … 세션 1회 제공」
 *   ⇒ 타이틀 화면의 표시줄 한 줄(#shieldLine). 유저가 «누르면» 광고를 로드·재생하고, 보상이 확인되면
 *     보호막이 «준비»된다. 다음 판(들)에서 «첫 충돌 1회»가 무효가 된다 — game.js loseLife() 첫 가드 다음의
 *     `if(shieldTryAbsorb())return;` 한 줄이 이 모듈의 window.__ntShieldConsume() 을 묻는다(충돌 처리의 유일한 접점).
 *   ★lives·hitsTaken·combo·score·distance 무접촉 — 「충돌이 없었던 것」과 같다(3성 조건 hitsTaken===0 도 살아 있다).
 *   ★부활과 «겹치지 않는다»: 보호막이 소모된 판에서도 불씨를 다 잃으면 부활 제안은 기존 규칙(reviveAd.ts) 그대로.
 *
 * ═══ 지면 ═══
 *   「네온 스레드_시작 보호막」 · REWARDED · 보상 단위 「보호막」×1 · 이 상수 하나가 정본이다. ⛔다른 파일에 복사 금지.
 *
 * ═══ 상한·세션 규칙 ═══
 *   · 세션 1회 «지급»(페이지 수명). 지급 뒤엔 소모될 때까지 「준비됨」을 보이고, 소모되면 표시줄이 사라진다.
 *   · 하루 상한은 공통 원장(src/rewardLedger.ts, 부활+보호막+2배 합산 3회). 상한이면 버튼을 «숨기지 않고» 비활성+사유
 *     (「오늘 광고 보상은 다 받았어요」) — 정직하게(Partner 해석 3).
 *   · 준비 상태(원장 s=1)는 «오늘 안» 유지 — 광고를 봤는데 앱이 죽어 보호막이 사라지는 일이 없게.
 *
 * ═══ 왜 skinTrial.loadAndShow 를 재사용하나 ═══
 *   reviveAd.ts 와 같은 이유(안드로이드 dismissed 선행·늦은 보상 유실 방어 6종 + 2026-09-10 요청 효율 규율 3종).
 *   지면ID 만 주입한다. allowInferred 는 켠다 — 보호막은 판 안에서만 쓰이는 소프트 혜택이라 «실돈 경로 금지» 대상이 아니다.
 *
 * ═══ 전면형과의 관계 ═══
 *   광고가 «실제로 표시»되면 document 에 'nt:reward-shown'{screen:'scrTitle'} 을 쏜다 →
 *   src/toss/interstitialAd.ts 가 타이틀 화면이 보이는 동안 전면형을 «요청조차» 하지 않는다(한 화면 한 번).
 *
 * ═══ UI 규율 ═══
 *   #scrTitle «자식» 표시줄 하나 — 플레이가 시작되면 부모가 .hidden 을 받아 같이 사라진다(shareReward 와 같은 구조).
 *   모달 0 · position:fixed 0 · backdrop-filter 0 · 터치 타깃 32px(Web WCAG 2.2 AA 24px 이상).
 *   색: 골드(--gold) = 「광고」 신호(DESIGN.md 7-1), 준비됨 = 시안(보상/완료), 비활성 = dim.
 *
 * ═══ 웹/스토어 산출물 ═══
 *   `vite build`(모드 없음)에서는 이 모듈이 통째로 `src/toss-web/shieldAd.ts`(no-op)로 치환된다 — 지면ID 리터럴 누출 0.
 *
 * ⛔이 파일은 «절대 throw 하지 않는다». __ntShieldConsume 은 게임 루프 안(loseLife)에서 불린다.
 */
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { loadAndShow, showToast } from './skinTrial';
import { isInToss } from './toss/env';
import { bumpReward, rewardCapReached, isShieldArmed, setShieldArmed } from './rewardLedger';

/** ★이 앱의 시작 보호막 지면 — 이 상수 하나가 정본이다. */
const SHIELD_AD_GROUP_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX';

const LINE_ID = 'shieldLine';
const TITLE_SCREEN_ID = 'scrTitle';
const HIDDEN_CLASS = 'hidden';
const EV_REWARD_SHOWN = 'nt:reward-shown';
/** 실패 사유를 표시줄에 보여주는 시간(ms). 그 뒤 원래 제안으로 되돌아간다(재시도 가능). */
const FAIL_VISIBLE_MS = 2600;
const TAG = '[shield]';

declare global {
  interface Window {
    /** game.js shieldTryAbsorb() 가 «충돌 순간» 묻는다. true = 이번 충돌 무효(보호막 소모). */
    __ntShieldConsume?: () => boolean;
  }
}

/* ─────────────────────────── 상태 ─────────────────────────── */

let usedThisSession = false;
let busy = false;
let failText = '';
let failTimer = 0;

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

const MSG: Record<Lang, Record<string, string>> = {
  ko: {
    offer: '광고 보고 <b>첫 충돌 보호막</b> 받기',
    loading: '광고 불러오는 중',
    armed: '보호막 준비됨 <b>다음 판 첫 충돌 무효</b>',
    /* ★표기 정확성(Partner 결정 ② 조건 2): 상한은 «이어하기·보호막·2배 합산»이고 스킨 해금·출석 2배는 그 밖이다.
       그래서 「광고 보상을 다 받았다」로 뭉뚱그리지 않고 «이 보상»만 말한다 — 다른 광고가 더 나와도 거짓말이 아니게. */
    capped: '오늘 보호막은 다 받았어요',
    failWatch: '광고를 끝까지 봐야 받을 수 있어요',
    failLoad: '광고를 불러오지 못했어요',
    failWait: '잠시 뒤 다시 시도할 수 있어요',
    toastArmed: '보호막 준비됨. 다음 판 첫 충돌은 무효예요',
    toastAbsorbed: '보호막이 충돌을 막았어요',
    ariaOffer: '광고 보고 첫 충돌 보호막 받기',
    ariaArmed: '보호막 준비됨. 다음 판 첫 충돌 무효',
    ariaCapped: '오늘 보호막은 다 받았어요',
  },
  en: {
    offer: 'Watch an ad for a <b>first-hit shield</b>',
    loading: 'Loading ad',
    armed: 'Shield ready <b>first hit of the next run is void</b>',
    capped: 'No more shields today',
    failWatch: 'Watch the ad to the end to get it',
    failLoad: 'Could not load the ad',
    failWait: 'You can try again in a moment',
    toastArmed: 'Shield ready. The first hit of your next run is void',
    toastAbsorbed: 'The shield blocked a hit',
    ariaOffer: 'Watch an ad for a first-hit shield',
    ariaArmed: 'Shield ready. First hit of the next run is void',
    ariaCapped: 'No more shields today',
  },
};

/* ─────────────────────────── 헬퍼 ─────────────────────────── */

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && window.__neonTrack) {
      window.__neonTrack(name, params as Record<string, string | number | boolean | null | undefined>);
    }
  } catch {
    /* 계측 실패가 기능을 막으면 안 된다 */
  }
}

function adsUsable(): boolean {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

function lineEl(): HTMLButtonElement | null {
  return document.getElementById(LINE_ID) as HTMLButtonElement | null;
}

function isPlaying(): boolean {
  try {
    return document.body.classList.contains('playing');
  } catch {
    return false;
  }
}

function onTitle(): boolean {
  try {
    const el = document.getElementById(TITLE_SCREEN_ID);
    return !!el && !el.classList.contains(HIDDEN_CLASS);
  } catch {
    return false;
  }
}

/* ─────────────────────────── 표시줄 ─────────────────────────── */

/**
 * 노출 조건은 «전부 AND» — 토스 안 · 광고 지원 · 타이틀 화면 · 플레이 중 아님 · (준비됨 이거나 아직 이 세션에서 안 받음).
 * 상한은 «숨기지 않는다»(비활성+사유). 「안 뜨는 게 기본 상태」다.
 */
function render(): void {
  try {
    const el = lineEl();
    if (!el) return;
    const m = MSG[uiLang()];
    const armed = isShieldArmed();
    if (!isInToss() || !adsUsable() || isPlaying() || !onTitle() || (!armed && usedThisSession)) {
      el.hidden = true;
      return;
    }
    el.classList.remove('due', 'ready', 'off');
    el.disabled = false;
    const dot = '<i class="dot" aria-hidden="true"></i>';
    if (armed) {
      el.innerHTML = dot + m.armed;
      el.classList.add('ready');
      el.disabled = true; // 준비됨은 «상태 표시»다 — 눌러도 할 일이 없다
      el.setAttribute('aria-label', m.ariaArmed);
    } else if (busy) {
      el.innerHTML = dot + m.loading;
      el.classList.add('due');
      el.disabled = true;
      el.setAttribute('aria-label', m.loading);
    } else if (failText) {
      el.innerHTML = dot + failText;
      el.classList.add('off');
      el.setAttribute('aria-label', failText);
    } else if (rewardCapReached()) {
      el.innerHTML = dot + m.capped;
      el.classList.add('off');
      el.disabled = true;
      el.setAttribute('aria-label', m.ariaCapped);
    } else {
      el.innerHTML = dot + m.offer;
      el.classList.add('due');
      el.setAttribute('aria-label', m.ariaOffer);
    }
    el.hidden = false;
  } catch {
    /* 표시줄 실패가 게임을 막으면 안 된다 */
  }
}

function showFail(reason: string | undefined): void {
  const m = MSG[uiLang()];
  const r = reason || '';
  failText = r === 'backoff' || r === 'busy' || r === 'hidden' || r === 'left_screen' ? m.failWait
    : r === 'load_timeout' || r === 'load_fail' || r === 'onError' || r === 'failedToShow' || r === 'unsupported' ? m.failLoad
    : m.failWatch;
  if (failTimer) clearTimeout(failTimer);
  failTimer = window.setTimeout(() => {
    failTimer = 0;
    failText = '';
    render();
  }, FAIL_VISIBLE_MS);
  render();
}

/* ─────────────────────────── 지급 ─────────────────────────── */

/**
 * 보상 확정 «한 번»: 원장에 +1, 준비 상태 저장, 세션 락.
 *
 * ★`usedThisSession` 을 «여기서도» 본다(2026-09-10, Codex 리뷰 P1-3 수정).
 *   ⛔예전에는 요청별 `guard.done` 만 봤다. 그래서 이런 이중 지급이 났다(Codex 실측):
 *     첫 광고가 보상 없이 실패 → 유저가 재시도 → 두 번째 광고 보상 지급 → 그 «뒤»에 첫 광고의
 *     늦은 보상(15초 창)이 도착 → guard 가 «다른 객체»라 통과 → 보호막 2회 지급, 하루 누적 2→4회.
 *   세션 1회 지급이므로 세션 락이 곧 지급 락이다.
 */
function grant(how: string, guard: { done: boolean }): void {
  if (guard.done || usedThisSession) return;
  guard.done = true;
  setShieldArmed(true);
  bumpReward('shield');
  usedThisSession = true;
  track('shield_grant', { how });
  showToast(MSG[uiLang()].toastArmed, 3000, true);
  render();
}

async function onTap(): Promise<void> {
  try {
    if (busy || isPlaying() || !onTitle()) return;
    if (isShieldArmed() || usedThisSession || rewardCapReached() || !adsUsable() || !isInToss()) return;
    busy = true;
    failText = '';
    render();
    track('shield_accept', {});
    const guard = { done: false };
    const res = await loadAndShow({
      adGroupId: SHIELD_AD_GROUP_ID,
      surface: 'shield',
      allowInferred: true, // 판 안 소프트 혜택 — 실돈 경로 아님(reviveAd 와 같은 판단)
      // ★로딩 중 유저가 게임을 시작했으면 «띄우지 않는다» — 광고가 플레이 화면을 덮는 것을 막는다(P1-1).
      shouldCancel: () => isPlaying() || !onTitle(),
      onLateReward: () => grant('late', guard),
    });
    // 광고가 «실제로 표시»됐으면 같은 화면의 전면형 요청을 막는다(보상 여부와 무관 — 화면당 광고 한 번).
    if (res.ok || /(^|>)(show|impression)(>|$)/.test(res.seq || '')) {
      try {
        document.dispatchEvent(new CustomEvent(EV_REWARD_SHOWN, { detail: { screen: TITLE_SCREEN_ID, surface: 'shield' } }));
      } catch {
        /* noop */
      }
    }
    busy = false;
    if (res.ok) {
      grant(res.inferred ? 'inferred' : 'reward', guard);
      return;
    }
    track('ad_request_fail', { kind: 'rewarded', surface: 'shield', reason: res.reason || 'unknown' });
    if (!guard.done) showFail(res.reason);
    else render();
  } catch (e) {
    console.error(`${TAG} tap failed (게임은 계속):`, e);
    busy = false;
    render();
  }
}

/* ─────────────────────────── 게임 훅 ─────────────────────────── */

/** game.js 가 충돌 «순간» 부른다. true 를 돌려주면 그 충돌은 없던 일이 된다. 절대 throw 하지 않는다. */
function consume(): boolean {
  try {
    if (!isShieldArmed()) return false;
    setShieldArmed(false);
    track('shield_consume', {});
    showToast(MSG[uiLang()].toastAbsorbed, 2200, true);
    render(); // 타이틀은 hidden 상태라 곧장 접힌다 — 다음에 타이틀로 돌아오면 usedThisSession 규칙으로 안 보인다
    return true;
  } catch {
    return false;
  }
}

/* ─────────────────────────── 설치 ─────────────────────────── */

export function installShieldAd(): void {
  try {
    window.__ntShieldConsume = consume;
    const el = lineEl();
    if (!el) return;
    el.addEventListener('click', () => void onTap());
    // 언어 전환(applyLang 이 <html lang> 을 바꾼다) → 문구 다시 그리기.
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    // 화면 전환·플레이 시작 관측 → 표시줄 접기/펴기(#scrTitle 의 class 와 body 의 class 둘 다).
    const title = document.getElementById(TITLE_SCREEN_ID);
    if (title) new MutationObserver(render).observe(title, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(render).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    render();
  } catch (e) {
    console.error(`${TAG} install failed (게임은 계속):`, e);
  }
}

installShieldAd();
