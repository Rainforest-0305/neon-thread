/**
 * 「출석 알림」 UI — 타이틀 화면의 설정형 행(#pushRow) + 1회 안내 카드(#pushNudge). 레인 C, 2026-09-10.
 * 머니 리그 -32 의 Settings 「알림」 그룹 + Home 안내 카드를 «캔버스 게임 + DOM 오버레이» 형태로 옮긴 것.
 *
 * ═══ 자리 ═══
 *   네온엔 설정 화면이 없다. 타이틀 패널의 «하단»(난이도 설명 ↔ 개인정보처리방침 사이)이 설정 영역이다 → 행(#pushRow).
 *   1회 안내(#pushNudge)는 「코스 / 스킨 / 조작법」 행 «아래» 흐름 속 카드 — 모달이 아니다(끼어들 이유가 없는 요청).
 *   출석 모달(#sdk-attend-overlay, z 99998)과 겹치지 않는 이유: 이 카드는 패널 «안» 요소라 모달이 닫히면 자연히 보인다.
 *   둘 다 #scrTitle 의 자식이라 플레이가 시작되면 부모가 .hidden 을 받아 같이 사라진다.
 *
 * ═══ 상태 → 문구 ═══
 *   행 값: 받기 / 확인 중 / 켜짐 / 다시 켜기. 힌트: 「매일 저녁 7시 30분 … 끄기는 토스 앱의 알림 설정에서」, 오류면 오류 문구.
 *   안내: 토스 안 + 미동의 + 미거부 + 안 닫음 일 때만. 「받기」→ 동의창, 「닫기」→ 다시 안 뜬다(행에서 언제든 켤 수 있다).
 *   토스 밖: 둘 다 hidden(빈 래퍼 0 — display:none).
 *
 * ═══ UI 규율 ═══
 *   backdrop-filter 0 · position:fixed 0 · 이모지 0(아이콘은 index.html 의 인라인 SVG) · 버튼 ≥ 36px · ko/en 길이 가정 0.
 */
import { enablePush, dismissPushNudge, subscribePushState, getPushState, hydratePushState } from './pushAgreement';

const TAG = '[push-ui]';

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
  ko: {
    rowTitle: '출석 알림',
    rowSub: '매일 저녁 7시 30분',
    get: '받기',
    busy: '확인 중',
    on: '켜짐',
    retry: '다시 켜기',
    hint: '매일 저녁 7시 30분에 오늘의 출석 보상을 알려드려요. 끄기는 토스 앱의 알림 설정에서 할 수 있어요',
    error: '알림 설정을 불러오지 못했어요. 토스 앱을 최신 버전으로 업데이트한 뒤 다시 눌러 주세요',
    nudgeTitle: '출석 알림 받기',
    nudgeSub: '매일 저녁 7시 30분에 출석 보상을 알려드려요',
    nudgeClose: '알림 안내 닫기',
    ariaRow: (v: string) => `출석 알림, ${v}`,
  },
  en: {
    rowTitle: 'Check-in alert',
    rowSub: 'Every day at 7:30 PM (KST)',
    get: 'Turn on',
    busy: 'Checking',
    on: 'On',
    retry: 'Turn on again',
    hint: 'Your check-in reward alert arrives every day at 7:30 PM (KST). To turn it off, use notification settings in the Toss app',
    error: 'Couldn’t open notification settings. Update the Toss app to the latest version and tap again',
    nudgeTitle: 'Get check-in alerts',
    nudgeSub: 'A reminder for your check-in reward, every day at 7:30 PM (KST)',
    nudgeClose: 'Dismiss alert prompt',
    ariaRow: (v: string) => `Check-in alert, ${v}`,
  },
} as const;

function el(id: string): HTMLElement | null {
  return document.getElementById(id);
}

function render(): void {
  try {
    const s = getPushState();
    const t = STR[uiLang()];
    const row = el('pushRow');
    const nudge = el('pushNudge');
    if (!row || !nudge) return;
    if (!s.available) {
      row.hidden = true;
      nudge.hidden = true;
      return;
    }
    /*
     * ★같은 요청을 «한 화면에 두 번» 하지 않는다 (2026-09-10 실렌더에서 잡음).
     *   안내 카드(1회 권유)와 설정 행(상시 진입점)은 문구도 동작도 같다 — 둘이 동시에 보이면
     *   화면이 같은 것을 두 번 조르는 꼴이고, 유저는 「닫아도 또 있네」로 읽는다.
     *   ⇒ 안내가 떠 있는 동안 행은 숨긴다. 안내가 사라지는 순간(동의·거부·닫기) 행이 그 자리를 잇는다.
     *   ⛔행을 «없애지» 마라 — 안내를 닫은 뒤 다시 켤 길이 사라진다(그러면 끄기 없는 알림이 되돌릴 수 없어진다).
     */
    // ── 행 ──
    const btn = el('pushRowBtn') as HTMLButtonElement | null;
    const val = el('pushRowV');
    const title = el('pushRowT');
    const sub = el('pushRowS');
    const hint = el('pushRowH');
    const v = s.busy ? t.busy : s.enabled ? t.on : s.availability === 'rejected' ? t.retry : t.get;
    if (title) title.textContent = t.rowTitle;
    if (sub) sub.textContent = t.rowSub;
    if (val) {
      val.textContent = v;
      val.classList.toggle('on', s.enabled);
    }
    if (btn) {
      btn.disabled = s.busy;
      btn.setAttribute('aria-busy', s.busy ? 'true' : 'false');
      btn.setAttribute('aria-label', t.ariaRow(v));
    }
    if (hint) {
      hint.textContent = s.error ? t.error : t.hint;
      hint.classList.toggle('err', !!s.error);
    }
    row.hidden = s.nudge;
    // ── 1회 안내 ── (s.nudge 는 hydrated 를 포함한다 — 기록을 읽기 전에는 «절대» 보이지 않는다)
    if (!s.nudge) {
      nudge.hidden = true;
      return;
    }
    const nt = el('pushNudgeT');
    const ns = el('pushNudgeS');
    const go = el('pushNudgeGo') as HTMLButtonElement | null;
    const x = el('pushNudgeX') as HTMLButtonElement | null;
    if (nt) nt.textContent = t.nudgeTitle;
    /* ★오류는 «지금 보이는 쪽»에 보여준다(2026-09-10, Codex 리뷰 P2-5 수정).
       ⛔안내가 떠 있는 동안 설정 행은 숨겨 두므로, 오류를 행의 힌트에만 쓰면 유저에게 «아무 일도 안 일어난» 것처럼 보인다. */
    if (ns) {
      ns.textContent = s.error ? t.error : t.nudgeSub;
      ns.classList.toggle('err', !!s.error);
    }
    if (go) {
      go.textContent = s.busy ? t.busy : t.get;
      go.disabled = s.busy;
    }
    if (x) x.setAttribute('aria-label', t.nudgeClose);
    nudge.hidden = false;
  } catch (e) {
    console.error(`${TAG} render failed (게임은 계속):`, e);
  }
}

export function installPushUi(): void {
  try {
    const row = el('pushRow');
    const nudge = el('pushNudge');
    if (!row || !nudge) return;
    el('pushRowBtn')?.addEventListener('click', () => void enablePush());
    el('pushNudgeGo')?.addEventListener('click', () => void enablePush());
    el('pushNudgeX')?.addEventListener('click', () => dismissPushNudge());
    subscribePushState(render);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    void hydratePushState();
    render();
  } catch (e) {
    console.error(`${TAG} install failed (게임은 계속):`, e);
  }
}

installPushUi();
