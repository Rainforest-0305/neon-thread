/**
 * 교차추천 — 결과 화면 「머니 리그」 카드, 하루 1회. 레인 C, 2026-09-10 (공통 지시서 §5, 2주 실험).
 *
 * ═══ 규칙 ═══
 *   · 결과 화면(#scrResult)이 뜰 때 «오늘(KST) 처음»이면 카드를 보인다. 닫기 가능. 그날 이미 보였으면 안 보인다.
 *   · 열기 = openURL('intoss://moneyleague'). web-bridge 에 openURL export 가 «없어» bridge.ts 에 createAsyncBridge 로 선언했다
 *     (SDK 내부 opener 도 비 http URI 는 그대로 넘긴다). 실기기 동작은 [미확인] — Partner 가 테스트 푸시로 본다.
 *   · 토스 밖에서는 카드를 그리지 않는다. 계측은 로컬 기록(노출일·열기·닫기) + eventLog(xpromo_impression / xpromo_click).
 *   · 광고처럼 보이지 않게 — 라벨 「추천」. 제목 「머니 리그」 / 부제 「1만 명 봇 리그에서 가상 투자」 / 버튼 「열기」.
 *
 * ═══ 저장 ═══
 *   새 키 neonthread.xpromo.v1 = { d:'YYYY-MM-DD'(KST), shown, clicked, closed } — 세이브 neonThread_v3 «밖». localStorage.
 *
 * ═══ UI 규율 ═══
 *   #scrResult .panel «안» 카드 하나(#xpromo, .btnRow 아래 — 결과 버튼보다 뒤). 모달 0 · position:fixed 0 · backdrop-filter 0.
 *   버튼 ≥ 36px. hidden 이면 display:none(빈 여백 0).
 */
import { isInToss } from './toss/env';
import { openURL } from './toss/bridge';
import { kstDateKey, nowMs, isDateKey } from './lib/daykey';

const XPROMO_KEY = 'neonthread.xpromo.v1';
const TARGET_URL = 'intoss://moneyleague';
const CARD_ID = 'xpromo';
const EV_RESULT_SHOWN = 'nt:result-shown';
const TAG = '[xpromo]';

interface XpromoRecord {
  d?: string;
  shown?: number;
  clicked?: number;
  closed?: number;
}

type Lang = 'ko' | 'en';
function uiLang(): Lang {
  try {
    if ((document.documentElement.lang || '').toLowerCase().startsWith('en')) return 'en';
  } catch {
    /* noop */
  }
  return 'ko';
}

const STR = {
  ko: { tag: '추천', title: '머니 리그', sub: '1만 명 봇 리그에서 가상 투자', open: '열기', close: '추천 닫기', fail: '머니 리그를 열 수 없어요' },
  en: { tag: 'For you', title: 'Money League', sub: 'Paper trading in a 10,000-bot league', open: 'Open', close: 'Dismiss recommendation', fail: 'Couldn’t open Money League' },
} as const;

let opening = false;
/**
 * ★저장이 실패해도 «그날 1회»를 지키는 메모리 래치(2026-09-10, Codex 리뷰 P2-8 수정).
 *   ⛔localStorage 쓰기가 실패하는 기기(quota·프라이빗)에서는 닫음·노출 기록이 남지 않아
 *     다음 결과 화면마다 추천이 «다시» 떴다(Codex 실측: 카드 재노출·노출 기록 2회).
 *     릴리즈 노트가 「닫으면 그날은 다시 보이지 않아요」라고 약속하므로 그 약속을 메모리로도 지킨다.
 */
let memDay = '';
let memHandled = false;

function markHandledToday(): void {
  memDay = today();
  memHandled = true;
}

function handledToday(): boolean {
  return memHandled && memDay === today();
}

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && window.__neonTrack) {
      window.__neonTrack(name, params as Record<string, string | number | boolean | null | undefined>);
    }
  } catch {
    /* noop */
  }
}

function today(): string {
  return kstDateKey(nowMs());
}

function readRec(): XpromoRecord {
  try {
    const raw = window.localStorage.getItem(XPROMO_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw) as XpromoRecord;
    if (!o || typeof o !== 'object') return {};
    // 깨진 날짜키(수동 편집·다른 버전)는 「오늘 아직 안 보임」으로 떨어뜨린다 — 하루 1회는 «막는» 쪽이 아니라 «보이는» 쪽이 기본이다.
    return { ...o, d: isDateKey(o.d) ? o.d : undefined };
  } catch {
    return {};
  }
}

function writeRec(rec: XpromoRecord): void {
  try {
    window.localStorage.setItem(XPROMO_KEY, JSON.stringify(rec));
  } catch {
    /* 저장 실패 = 오늘 한 번 더 보일 수 있을 뿐, 무해 */
  }
}

function el(id: string): HTMLElement | null {
  return document.getElementById(id);
}

function renderText(): void {
  try {
    const t = STR[uiLang()];
    const tag = el('xpromoTag');
    const title = el('xpromoT');
    const sub = el('xpromoS');
    const go = el('xpromoGo');
    const x = el('xpromoX');
    if (tag) tag.textContent = t.tag;
    if (title) title.textContent = t.title;
    if (sub) sub.textContent = t.sub;
    if (go) go.textContent = t.open;
    if (x) x.setAttribute('aria-label', t.close);
  } catch {
    /* noop */
  }
}

function hide(): void {
  const card = el(CARD_ID);
  if (card) card.hidden = true;
}

/** 결과 화면이 뜰 때마다(showResult 1회 = 이벤트 1회) 다시 판정한다. 오늘 이미 보였으면 «무조건» 숨김(하루 1회). */
function onResultShown(): void {
  try {
    const card = el(CARD_ID);
    if (!card) return;
    if (!isInToss()) {
      card.hidden = true;
      return;
    }
    const day = today();
    const rec = readRec();
    // 저장 기록이 없어도 «이 세션에서 오늘 이미 처리했으면» 다시 보이지 않는다(저장 실패 대비).
    if (rec.d === day || handledToday()) {
      card.hidden = true;
      return;
    }
    markHandledToday();
    writeRec({ d: day, shown: (rec.shown || 0) + 1, clicked: 0, closed: 0 });
    renderText();
    card.hidden = false;
    track('xpromo_impression', { target: 'moneyleague' });
  } catch (e) {
    console.error(`${TAG} onResultShown failed (결과 화면은 계속):`, e);
  }
}

/**
 * 열기 결과 3갈래 — ★「무응답」을 «실패로 단정하지 않는다»(레인 D 정본 패턴, 2026-09-10).
 *   'ok'      네이티브가 resolve 했다
 *   'failed'  reject·동기 throw·토스 밖 — 카드에 실패 문구를 잠깐 보인다
 *   'unknown' 무응답 상한 초과 — 미니앱이 «이미 열려서» 우리 웹뷰가 백그라운드가 됐을 가능성이 크다.
 *             이때 「열 수 없어요」를 띄우면 성공한 동작에 거짓 실패를 붙이는 것이다 ⇒ 아무 문구도 바꾸지 않는다.
 * ⛔bridge-core 에는 타임아웃이 없다(무응답이면 영원히 pending) — 반드시 이 경쟁으로 감싼다.
 */
type OpenOutcome = 'ok' | 'failed' | 'unknown';
const OPEN_TIMEOUT_MS = 4000;

async function openTarget(): Promise<OpenOutcome> {
  if (!isInToss()) return 'failed';
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race<OpenOutcome>([
      openURL(TARGET_URL).then((): OpenOutcome => 'ok'),
      new Promise<OpenOutcome>((resolve) => {
        timer = setTimeout(() => resolve('unknown'), OPEN_TIMEOUT_MS);
      }),
    ]);
  } catch (e) {
    console.warn(`${TAG} openURL failed:`, e);
    return 'failed';
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function onOpen(): Promise<void> {
  if (opening) return;
  opening = true;
  try {
    const rec = readRec();
    writeRec({ ...rec, clicked: (rec.clicked || 0) + 1 });
    track('xpromo_click', { target: 'moneyleague' });
    if (!isInToss()) return;
    const outcome = await openTarget();
    track('xpromo_open', { outcome });
    if (outcome === 'failed') {
      const sub = el('xpromoS');
      if (sub) {
        sub.textContent = STR[uiLang()].fail;
        window.setTimeout(renderText, 2600);
      }
    }
  } catch (e) {
    console.error(`${TAG} open failed:`, e);
  } finally {
    opening = false;
  }
}

function onClose(): void {
  markHandledToday(); // ★저장보다 «먼저» 메모리에 못박는다 — 저장이 실패해도 오늘은 끝이다.
  try {
    const rec = readRec();
    writeRec({ ...rec, d: today(), closed: (rec.closed || 0) + 1 });
    track('xpromo_close', {});
  } catch {
    /* noop */
  }
  hide();
}

export function installCrossPromo(): void {
  try {
    const card = el(CARD_ID);
    if (!card) return;
    el('xpromoGo')?.addEventListener('click', () => void onOpen());
    el('xpromoX')?.addEventListener('click', onClose);
    document.addEventListener(EV_RESULT_SHOWN, onResultShown);
    new MutationObserver(renderText).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    renderText();
  } catch (e) {
    console.error(`${TAG} install failed (게임은 계속):`, e);
  }
}

installCrossPromo();
