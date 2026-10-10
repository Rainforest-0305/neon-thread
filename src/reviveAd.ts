/**
 * 네온 스레드 — 「부활 1회」 리워드 광고. venture-frontend, 2026-08-31.
 *
 * ═══ 무엇을 하는가 (President 지시 원문) ═══
 *   「리워드: 「부활 1회」(… 네온 스레드는 죽은 직전 위치에서 생명 하나로 부활)」
 *   ⇒ 불씨(lives)가 0이 되어 판이 끝나기 «직전»에 개입한다. 유저가 「광고 보고 이어하기」를
 *     «고르면» 광고를 띄우고, 보상이 확인되면 죽은 그 자리(player.y·distance·score·
 *     속도단계 전부 그대로)에서 불씨 1개로 재개한다. 짧은 무적으로 즉사만 막는다.
 *
 * ═══ 지면 (Partner 콘솔 실등록) ═══
 *   「네온 스레드 부활 1회」 · REWARDED · 보상 단위 「부활권」×1
 *   ★지면ID 는 아래 REVIVE_AD_GROUP_ID «상수 하나»가 이 앱의 정본이다.
 *     ⛔다른 파일에 이 문자열을 복사하지 마라(스킨 지면은 skinTrial.ts 가 따로 갖는다).
 *
 * ═══ 왜 skinTrial.loadAndShow 를 «재사용»하는가 (실사고 이식) ═══
 *   안드로이드에서 `dismissed`/`open_timeout` 이 «먼저» 도착하고 `userEarnedReward` 가
 *   늦게 와서, 광고를 다 봤는데 보상이 버려지던 실사고가 있었다(President 실기기 제보,
 *   skinTrial.ts 헤드 주석 「4차 규격(-24)」 참고). 그 방어 6종(유예 3s · 이벤트명 정규화 ·
 *   requested 전용 20s 대기 · 15s 늦은 보상 수용 · 12s+ 시청 추론 지급 · ad_seq 텔레메트리)은
 *   ★부활에서 더 치명적이다 — 「광고만 보고 부활 못 한」 최악의 경험이 되기 때문이다.
 *   그래서 그 로직을 «복사하지 않고» 지면ID만 주입해 그대로 쓴다(복사하면 다음 수정 때
 *   한쪽만 고쳐져 조용히 갈린다). skinTrial.ts 에 넣은 변경은 «선택적 adGroupId» 한 개뿐이고
 *   기존 호출부는 넘기지 않으므로 스킨/출석 동작은 한 톨도 바뀌지 않는다.
 *
 * ═══ allowInferred 를 켠 이유 ═══
 *   skinTrial.ts 의 ⛔규율은 「프로모션 지급 같은 «실돈» 경로엔 금지」다. 부활권은 실돈이
 *   아니라 판 안에서만 쓰이는 소프트 혜택이라 그 금지 대상이 아니다. 반대로 여기서 추론을
 *   끄면 안드로이드 보상 유실이 그대로 「광고 보고 부활 못 함」으로 나타난다 — 켠다.
 *
 * ═══ 보상 판정은 «클라이언트»다 (서버 없음) ═══
 *   ⛔이 게임엔 서버가 없다. 지급 판정·중복 방지·상한이 전부 로컬이다. 즉 기기 시계 조작·
 *     localStorage 편집·WebView 저장소 초기화로 «반복 수령이 원천 차단되지 않는다».
 *     그래서 상한을 이중으로 둔다:
 *       (1) 판당 1회 — 게임 메모리(game.js 의 reviveUsed). 재시작하면 초기화되는 게 «정상»이다
 *           (부활은 그 판에서만 의미가 있고, 새 판은 새 기회다).
 *       (2) 하루 N회 — localStorage(REVIVE_KEY) + KST 날짜키. 저장소가 비면 다시 N회가 된다.
 *     ★이 한계를 감수하는 근거: 보상이 «게임 내 진행»뿐이라 악용 이득이 광고 시청 시간보다
 *       작다(오히려 광고를 더 본다). 실돈·재화 지급이 붙는 순간 이 설계로는 부족하다 — 그때는
 *       서버 검증이 선행돼야 한다.
 *
 * ═══ 웹/스토어 산출물 ═══
 *   `vite build`(모드 없음)에서는 이 모듈이 통째로 `src/toss-web/reviveAd.ts`(no-op)로
 *   치환된다(vite.config.ts REDIRECTS). 위 지면ID 리터럴이 웹 번들에 새지 않게 하려는 것 —
 *   interstitialAd.ts·skinTrial.ts 와 «같은» 이유·같은 방식이다.
 */
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { loadAndShow } from './skinTrial';
import { rewardCapReached, bumpReward, DAILY_REWARD_CAP } from './rewardLedger';

/** ★이 앱의 부활 지면 — 이 상수 하나가 정본이다. */
const REVIVE_AD_GROUP_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX';

/*
 * ★2026-09-10 하루 상한 — 자체 카운터(DAILY_GRANT_CAP 5 · neonthread.revive.v1)를 «공통 원장»(src/rewardLedger.ts,
 *   neonthread.reward.v1, 부활+시작 보호막+결과 2배 합산 하루 3회)으로 바꿨다(Codex 전략 「기존 부활을 포함해 리워드 총량은
 *   하루 3회」). 옛 키는 원장이 같은 날 값을 1회 흡수하므로 갱신 당일 이중 지급이 없다. 세는 시점은 종전과 같이 «지급».
 *   상한이면 «제안 자체를 안 한다» — 사망 직후 모달로 「못 준다」만 띄우는 건 방해다(버튼형 오퍼 2종은 비활성+사유로 남긴다).
 */
/** 한 판에서 광고를 «시도»할 수 있는 횟수(로드 실패 재시도 허용, 스팸 방지). */
const ATTEMPTS_PER_RUN = 2;
/** 제안 자동 소멸(초). 만료되면 «거절»로 처리한다 — 자동 재생은 절대 없다. */
const OFFER_TIMEOUT_MS = 10000;
/** 광고가 닫히고 화면이 돌아온 뒤 «한 박자» — 창이 사라지자마자 조작을 요구하지 않는다. */
const RESUME_BEAT_MS = 450;
/** 문서가 계속 hidden 이면(이벤트 유실·특이 플랫폼) 이만큼 뒤엔 그냥 재개한다 — 영구 프리즈 방지. */
const RESUME_HIDDEN_CAP_MS = 90000;

interface ReviveInfo {
  meters: number;
  score: number;
  course: number;
  endless: boolean;
}

declare global {
  interface Window {
    /** 래퍼가 설치 → game.js 가 죽는 순간 호출. true 를 돌려주면 game.js 는 결과화면을 «보류»한다. */
    __ntReviveOffer?: (info: ReviveInfo) => boolean;
    /** game.js 가 설치 → 래퍼가 판정 뒤 호출. ok=true 면 부활, false 면 원래대로 결과화면. */
    __ntReviveApply?: (ok: boolean) => boolean;
  }
}

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && window.__neonTrack) {
      window.__neonTrack(name, params as Record<string, string | number | boolean | null | undefined>);
    }
  } catch {
    /* 계측 실패가 기능을 막으면 안 된다 */
  }
}

function platformTag(): 'android' | 'ios' | 'other' {
  try {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  } catch {
    /* noop */
  }
  return 'other';
}

function adsUsable(): boolean {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

/* ─────────────────────── 하루 상한 (게임 세이브 «밖») ─────────────────────── */
/* neonThread_v3(게임 진행 저장)는 무접촉이다. 상한은 공통 원장(src/rewardLedger.ts)이 센다. */

/* ─────────────────────── 문구 ─────────────────────── */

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
    kicker: '선이 끊겼다',
    title: '여기서 이어갈까요?',
    body: '죽은 그 자리에서 불씨 하나로 다시 시작합니다.',
    unitM: 'm',
    unitScore: '점',
    cta: '광고 보고 이어하기',
    ctaLoading: '광고 불러오는 중',
    no: '결과 보기',
    note: '한 판에 한 번만 쓸 수 있어요',
    failWatch: '광고를 끝까지 봐야 이어할 수 있어요',
    failLoad: '광고를 불러오지 못했어요',
    retry: '다시 시도',
    aria: '이어하기 제안',
  },
  en: {
    kicker: 'Thread broken',
    title: 'Pick the line back up?',
    body: 'Restart right where you fell, with one spark.',
    unitM: 'm',
    unitScore: 'pts',
    cta: 'Watch an ad to continue',
    ctaLoading: 'Loading ad',
    no: 'See results',
    note: 'One continue per run',
    failWatch: 'Watch the ad to the end to continue',
    failLoad: 'Could not load the ad',
    retry: 'Try again',
    aria: 'Continue offer',
  },
};

/* ─────────────────────── 오버레이 (게임 SCREENS 배열 «밖») ───────────────────────
 * ⛔game.js 의 SCREENS/showScreen 에 끼워 넣지 않는다 — 그 배열은 게임이 소유하고
 *   hideAll() 이 매 전환마다 건드린다. 래퍼 전용 요소를 따로 만들어 충돌면을 0으로 둔다
 *   (skinTrial.ts 의 #neonAdToast 와 같은 방식).
 * ⛔backdrop-filter 금지(게임 UI 상시 규칙 — UI 가 게임 루프와 GPU 를 공유한다).
 *   스크림은 «불투명 알파»만 쓴다. 애니메이션은 opacity/transform 만 — 레이아웃/페인트 유발 0.
 */

const CSS = [
  /* z-index 80 — 게임 UI(.screen 10~20)·HUD·토스트(15/70)·언어·프라이버시 링크(60) «위»,
     앱 레벨 모달(출석 99998 / 종료확인 99999) «아래». 부활 제안은 게임 오버레이지
     앱 모달이 아니다 — 종료확인이 뜨면 그쪽이 이겨야 한다. */
  '#ntRv{position:fixed;z-index:80;inset:0;display:flex;align-items:center;justify-content:center;',
  'padding:calc(16px + var(--sa-top,0px)) 16px calc(16px + var(--sa-bottom,0px));',
  'background:rgba(4,3,12,.82);opacity:0;transition:opacity .18s var(--ease,cubic-bezier(.22,1,.36,1));',
  'font-family:var(--display),-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}',
  '#ntRv[hidden]{display:none}',
  '#ntRv.on{opacity:1}',
  '#ntRv .rvCard{width:min(100%,380px);box-sizing:border-box;padding:26px 22px 18px;border-radius:20px;',
  /* 한국어는 «어절» 단위로 끊어야 한다 — 기본값은 글자 단위라 「되돌/립니다」처럼
     단어 한가운데서 쌀리면서 읽힐성이 떨어진다(스모 실렌더 스크린샷에서 잡혀다).
     overflow-wrap:anywhere 는 남겨둔다 — 단어 하나가 카드보다 긴 로케일(독일어 등)에서
     오버플로를 막는 최후 보루다. */
  'word-break:keep-all;overflow-wrap:anywhere;',
  'background:#0a0722;border:1px solid rgba(255,255,255,.10);',
  'box-shadow:0 18px 46px rgba(4,3,12,.62);text-align:center;',
  'transform:translateY(14px) scale(.985);transition:transform .22s var(--ease,cubic-bezier(.22,1,.36,1))}',
  '#ntRv.on .rvCard{transform:none}',
  '#ntRv .rvKick{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:#ff9a3c;text-transform:uppercase}',
  '#ntRv .rvTitle{margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:700;color:#f5f3ff;letter-spacing:-.01em}',
  '#ntRv .rvStats{display:flex;justify-content:center;gap:26px;margin:18px 0 0}',
  '#ntRv .rvStats div{display:flex;align-items:baseline;gap:4px}',
  '#ntRv .rvStats b{font-size:26px;font-weight:700;color:#3ff2ff;font-variant-numeric:tabular-nums;line-height:1}',
  '#ntRv .rvStats span{font-size:12px;font-weight:700;color:#8a84b3}',
  '#ntRv .rvBody{margin:14px 0 0;font-size:14px;line-height:1.5;color:#b9b3d9}',
  '#ntRv .rvBody.err{color:#ff9a3c}',
  '#ntRv .rvGo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:58px;margin:20px 0 0;',
  'border:0;border-radius:16px;font:inherit;font-size:17px;font-weight:800;letter-spacing:-.01em;cursor:pointer;',
  'background:linear-gradient(135deg,#ff8cf1,#ff3ee8 58%,#ff3ee8);color:#1a0420;',
  'box-shadow:0 10px 24px rgba(4,3,12,.45),0 2px 0 rgba(255,255,255,.35) inset}',
  '#ntRv .rvGo:active{transform:scale(.978)}',
  '#ntRv .rvGo[disabled]{opacity:.55;pointer-events:none}',
  '#ntRv .rvNo{display:block;width:100%;min-height:52px;margin:8px 0 0;border:0;background:transparent;',
  'font:inherit;font-size:15px;font-weight:700;color:#b9b3d9;border-radius:14px;cursor:pointer}',
  '#ntRv .rvNo:active{background:rgba(255,255,255,.06)}',
  '#ntRv .rvNote{margin:10px 0 0;font-size:12px;font-weight:600;color:#8a84b3}',
  '#ntRv .rvBar{height:3px;margin:14px -22px -18px;border-radius:0 0 20px 20px;overflow:hidden;background:rgba(255,255,255,.08)}',
  /* 시간 표시는 «정보»지 주인공이 아니다 — 시안을 그대로 쓰되 알파를 낮춰 CTA 와 경쟁하지 않게. */
  '#ntRv .rvBar i{display:block;height:100%;background:rgba(63,242,255,.5);transform-origin:left center;transform:scaleX(1)}',
  /* ★포커스링을 «지우지 않고» 팀레트로 바꿔 단다. 브라우저 기본링은 시스템 강조색(골드)라
     «3색+검정» 규율 밖의 4번째 색이 화면에 생긴다(실렌더 스크린샷에서 확인됨). */
  '#ntRv .rvGo:focus-visible,#ntRv .rvNo:focus-visible{outline:2px solid #3ff2ff;outline-offset:3px}',
  '#ntRv .rvSpin{width:15px;height:15px;border-radius:50%;border:2px solid rgba(26,4,32,.35);border-top-color:#1a0420;',
  'animation:ntRvSpin .7s linear infinite}',
  '@keyframes ntRvSpin{to{transform:rotate(360deg)}}',
  /* 게임 오버레이라 세로가 짧은 기기(가로모드·작은 폰)에서 카드가 잘리면 안 된다. */
  '@media (max-height:520px){#ntRv .rvCard{padding:18px 18px 14px}#ntRv .rvTitle{font-size:20px}',
  '#ntRv .rvStats{margin-top:12px}#ntRv .rvStats b{font-size:22px}#ntRv .rvBody{margin-top:10px;font-size:13px}',
  '#ntRv .rvGo{margin-top:14px;min-height:52px}#ntRv .rvBar{margin:10px -18px -14px}}',
  '@media (prefers-reduced-motion:reduce){#ntRv,#ntRv .rvCard{transition:none}#ntRv .rvBar i{transition:none!important}',
  '#ntRv .rvSpin{animation:none}}',
].join('');

interface Ui {
  root: HTMLElement;
  kick: HTMLElement;
  title: HTMLElement;
  a: HTMLElement;
  b: HTMLElement;
  aU: HTMLElement;
  bU: HTMLElement;
  body: HTMLElement;
  go: HTMLButtonElement;
  goLabel: HTMLElement;
  spin: HTMLElement;
  no: HTMLButtonElement;
  note: HTMLElement;
  barFill: HTMLElement;
}

let ui: Ui | null = null;

function buildUi(): Ui | null {
  try {
    if (ui && ui.root.isConnected) return ui;
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'ntRv';
    root.hidden = true;
    root.innerHTML =
      '<div class="rvCard" role="dialog" aria-modal="true" aria-labelledby="ntRvTitle">' +
      '<p class="rvKick" id="ntRvKick"></p>' +
      '<h2 class="rvTitle" id="ntRvTitle"></h2>' +
      '<div class="rvStats"><div><b id="ntRvA"></b><span id="ntRvAU"></span></div>' +
      '<div><b id="ntRvB"></b><span id="ntRvBU"></span></div></div>' +
      '<p class="rvBody" id="ntRvBody"></p>' +
      '<button type="button" class="rvGo" id="ntRvGo"><i class="rvSpin" id="ntRvSpin" hidden aria-hidden="true"></i>' +
      '<span id="ntRvGoLabel"></span></button>' +
      '<button type="button" class="rvNo" id="ntRvNo"></button>' +
      '<p class="rvNote" id="ntRvNote"></p>' +
      '<div class="rvBar" aria-hidden="true"><i id="ntRvBarF"></i></div>' +
      '</div>';
    document.body.appendChild(root);

    const pick = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
    ui = {
      root,
      kick: pick('ntRvKick'),
      title: pick('ntRvTitle'),
      a: pick('ntRvA'),
      b: pick('ntRvB'),
      aU: pick('ntRvAU'),
      bU: pick('ntRvBU'),
      body: pick('ntRvBody'),
      go: pick('ntRvGo') as HTMLButtonElement,
      goLabel: pick('ntRvGoLabel'),
      spin: pick('ntRvSpin'),
      no: pick('ntRvNo') as HTMLButtonElement,
      note: pick('ntRvNote'),
      barFill: pick('ntRvBarF'),
    };
    ui.go.addEventListener('click', () => void onAccept());
    ui.no.addEventListener('click', () => finish(false, 'decline'));
    return ui;
  } catch (e) {
    console.error('[reviveAd] UI 생성 실패 (게임은 그대로 결과화면으로 간다):', e);
    return null;
  }
}

/* ─────────────────────── 상태 ─────────────────────── */

let open = false;
let busy = false;
let attempts = 0;
let deadline = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let curInfo: ReviveInfo | null = null;

function clearTimer(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

/** 카운트다운을 CSS 트랜지션 «한 번»으로 돌린다 — 프레임마다 도는 JS 가 0이다(60fps 규율). */
function startCountdown(ms: number): void {
  if (!ui) return;
  const f = ui.barFill;
  f.style.transition = 'none';
  f.style.transform = 'scaleX(1)';
  void f.offsetWidth; // reflow 강제 — 없으면 트랜지션이 안 걸린다
  f.style.transition = 'transform ' + ms + 'ms linear';
  f.style.transform = 'scaleX(0)';
  deadline = Date.now() + ms;
  clearTimer();
  timer = setTimeout(() => finish(false, 'timeout'), ms);
}

function stopCountdown(): void {
  clearTimer();
  if (!ui) return;
  const f = ui.barFill;
  const cur = getComputedStyle(f).transform;
  f.style.transition = 'none';
  f.style.transform = cur === 'none' ? 'scaleX(1)' : cur;
}

/** 광고 때문에/유저가 앱을 벗어나면 카운트다운을 멈춘다 — 「보고 왔더니 제안이 사라짐」 방지. */
function onVisibility(): void {
  if (!open) return;
  if (document.hidden) {
    if (!busy) stopCountdown();
    return;
  }
  if (!busy && deadline) {
    const left = Math.max(2000, deadline - Date.now());
    startCountdown(left);
  }
}

function setBusy(on: boolean): void {
  if (!ui) return;
  busy = on;
  ui.go.disabled = on;
  ui.spin.hidden = !on;
  ui.goLabel.textContent = on ? MSG[uiLang()].ctaLoading : MSG[uiLang()].cta;
  ui.no.disabled = on;
  ui.no.style.opacity = on ? '.4' : '';
}

function hide(): void {
  open = false;
  busy = false;
  deadline = 0;
  clearTimer();
  if (!ui) return;
  ui.root.classList.remove('on');
  const el = ui.root;
  setTimeout(() => {
    if (!open) el.hidden = true;
  }, 200);
}

/**
 * ★게임 재개는 «광고가 화면에서 사라진 뒤»에 한다.
 *   userEarnedReward 는 보통 광고가 «아직 떠 있는 동안» 온다(dismissed 보다 먼저).
 *   그 시점에 곧장 재개하면 유저는 광고를 보고 있는데 게임은 뒤에서 이미 흐른다 —
 *   광고를 닫았을 땐 또 죽어 있다. 실기기에서만 드러나는 종류의 버그라 여기 못박아 둔다.
 *   ⛔지급 판정(멱등·상한)은 이미 끝났다. 여기서 미루는 건 «재개 시점»뿐이다.
 */
function applyToGame(ok: boolean): void {
  const call = (): void => {
    try {
      if (typeof window.__ntReviveApply === 'function') window.__ntReviveApply(ok);
    } catch (e) {
      console.error('[reviveAd] __ntReviveApply threw:', e);
    }
  };
  // 거절은 결과화면으로 가는 것뿐이라 기다릴 이유가 없다.
  if (!ok) {
    call();
    return;
  }
  let hidden = false;
  try {
    hidden = !!document.hidden;
  } catch {
    hidden = false;
  }
  if (!hidden) {
    setTimeout(call, RESUME_BEAT_MS);
    return;
  }
  let done = false;
  const go = (): void => {
    if (done) return;
    done = true;
    try {
      document.removeEventListener('visibilitychange', onVis);
    } catch {
      /* noop */
    }
    clearTimeout(cap);
    setTimeout(call, RESUME_BEAT_MS);
  };
  const onVis = (): void => {
    if (!document.hidden) go();
  };
  const cap = setTimeout(go, RESUME_HIDDEN_CAP_MS);
  try {
    document.addEventListener('visibilitychange', onVis);
  } catch {
    go();
  }
}

/** 단 하나의 출구. game.js 로 판정을 되돌리고 오버레이를 닫는다. */
function finish(ok: boolean, reason: string): void {
  if (!open) return;
  const info = curInfo;
  curInfo = null;
  hide();
  if (ok) bumpReward('revive');
  track(ok ? 'revive_grant' : 'revive_decline', {
    reason,
    platform: platformTag(),
    course: info ? info.course : -1,
    meters: info ? info.meters : 0,
    attempts,
  });
  applyToGame(ok);
}

/** 광고 실패 — 오버레이는 «닫지 않고» 사유를 그 자리에 띄운다(토스트는 프리즈 화면에서 놓친다). */
function showFailure(reason: string | undefined): void {
  if (!ui) return;
  const m = MSG[uiLang()];
  const r = reason || '';
  const loadish =
    r === 'load_timeout' || r === 'load_fail' || r === 'onError' || r === 'failedToShow' || r === 'unsupported' ||
    r === 'backoff' || r === 'hidden' || r === 'busy'; // (2026-09-10) 요청 전 차단 3종도 「불러오지 못했어요」로
  ui.body.textContent = loadish ? m.failLoad : m.failWatch;
  ui.body.classList.add('err');
  if (attempts >= ATTEMPTS_PER_RUN) {
    // 더 시도할 수 없다 — 남은 선택지는 결과화면뿐이라 CTA 를 없애고 거절 버튼만 남긴다.
    ui.go.hidden = true;
    ui.no.textContent = m.no;
    startCountdown(4000);
    return;
  }
  ui.goLabel.textContent = m.retry;
  startCountdown(OFFER_TIMEOUT_MS);
}

async function onAccept(): Promise<void> {
  if (!open || busy || !ui) return;
  attempts++;
  stopCountdown();
  setBusy(true);
  ui.body.classList.remove('err');
  track('revive_accept', { platform: platformTag(), attempt: attempts, course: curInfo ? curInfo.course : -1 });

  // 늦은 보상(안드로이드) 대비 — 판정이 실패로 끝난 «뒤»에 reward 가 와도 그때 지급한다.
  const state = { done: false };
  const grant = (how: string): void => {
    if (state.done) return;
    state.done = true;
    finish(true, how);
  };

  try {
    const res = await loadAndShow({
      adGroupId: REVIVE_AD_GROUP_ID,
      surface: 'revive',
      // 부활권은 실돈이 아니라 판 안에서만 쓰이는 소프트 혜택 — 추론 지급 허용(헤드 주석 참고).
      allowInferred: true,
      onLateReward: () => grant('late'),
    });
    if (res.ok) {
      grant(res.inferred ? 'inferred' : 'reward');
      return;
    }
    track('ad_request_fail', { kind: 'rewarded', surface: 'revive', reason: res.reason || 'unknown', platform: platformTag() });
    if (state.done) return;
    setBusy(false);
    showFailure(res.reason);
  } catch (e) {
    console.error('[reviveAd] loadAndShow threw:', e);
    if (state.done) return;
    setBusy(false);
    showFailure('onError');
  }
}

/* ─────────────────────── game.js 진입점 ─────────────────────── */

function fmtNum(n: number): string {
  try {
    return Math.max(0, Math.round(n)).toLocaleString('en-US');
  } catch {
    return String(Math.max(0, Math.round(n)));
  }
}

/**
 * game.js 가 불씨를 다 잃은 «직후»에 부른다.
 * true 를 돌려주면 game.js 는 결과화면을 보류하고 __ntReviveApply 를 기다린다.
 * ⛔절대 throw 하지 않는다 — 던지면 게임이 게임오버 상태로 얼어붙는다.
 */
function offer(info: ReviveInfo): boolean {
  try {
    if (open) return false;
    if (!adsUsable()) return false; // 토스 밖·미지원이면 제안 자체를 안 한다
    if (rewardCapReached()) {
      // 공통 상한(부활+보호막+2배 합산 하루 3회) — 제안 자체를 안 한다(사망 직후 인터럽트에 「못 준다」만 띄우지 않는다).
      track('revive_capped', { platform: platformTag(), cap: DAILY_REWARD_CAP });
      return false;
    }
    const u = buildUi();
    if (!u) return false;

    const m = MSG[uiLang()];
    curInfo = info;
    attempts = 0;
    open = true;
    u.kick.textContent = m.kicker;
    u.title.textContent = m.title;
    u.body.textContent = m.body;
    u.body.classList.remove('err');
    u.a.textContent = fmtNum(info.meters);
    u.aU.textContent = m.unitM;
    u.b.textContent = fmtNum(info.score);
    u.bU.textContent = m.unitScore;
    u.go.hidden = false;
    u.goLabel.textContent = m.cta;
    u.no.textContent = m.no;
    u.note.textContent = m.note;
    u.root.setAttribute('aria-label', m.aria);
    setBusy(false);

    u.root.hidden = false;
    // 다음 프레임에 .on — hidden 해제와 같은 프레임이면 트랜지션이 안 걸린다.
    requestAnimationFrame(() => {
      if (open) u.root.classList.add('on');
    });
    startCountdown(OFFER_TIMEOUT_MS);
    try {
      u.go.focus({ preventScroll: true });
    } catch {
      /* 포커스 실패는 무해 */
    }
    track('revive_offer', { platform: platformTag(), course: info.course, endless: !!info.endless, meters: info.meters, score: info.score });
    return true;
  } catch (e) {
    console.error('[reviveAd] offer failed (게임은 그대로 결과화면으로 간다):', e);
    open = false;
    curInfo = null;
    return false;
  }
}

export function installReviveAd(): void {
  window.__ntReviveOffer = offer;
  try {
    document.addEventListener('visibilitychange', onVisibility);
  } catch {
    /* noop */
  }
}

installReviveAd();
