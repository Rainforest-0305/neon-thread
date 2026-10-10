/**
 * 네온 스레드 — 출석 이벤트. venture-mobile, 2026-08-22(④, Partner 지시).
 *
 * ═══ 왜 (실측 인용) ═══
 *   D1 4.65%(업계 평균 25~35%의 1/5) · 세션 95초 · 10대 64% · 유입 최대 44%가 푸시.
 *   「못 쓸 수준」이 아니라 「돌아올 이유가 없다」가 문제 — 그래서 매일 돌아올
 *   이유(재화+커지는 보상)를 만든다. 네온은 재화가 명확하다: 스킨 해금권
 *   (src/skinTrial.ts 의 24h 임시해금)과 프리즘(save.prisms, 기존 스킨
 *   해금 임계값 60/150/320 에 이미 쓰이는 재화 — 새 재화를 만들지 않는다).
 *
 * ═══ 스트릭 로직 — 땅따먹기 dailyClash.ts 그대로 이식(Chief 승인 규칙 재사용) ═══
 *   완전 리셋은 «어떤 경우에도» 없다: gap 1일(연속) → +1 / gap 2일(하루 결석,
 *   그레이스) → 유지 / gap 3일+ → 절반(내림, 최소 1). 표시는 7일 순환.
 *   ⛔새로 설계하지 않았다 - 이미 승인된 조직 정본 규칙을 그대로 가져왔다.
 *
 * ═══ 저장 위치 — 게임 세이브(neonThread_v3) «밖», 별도 키 ═══
 *   ⛔②단계확장(코스 8→12)의 배열 정확일치 검사 함정과 «원천적으로» 무관하다
 *   - 이 파일은 courses/stars/clear 배열을 전혀 건드리지 않는다(별도
 *     네임스페이스). 그래도 기존 저장본 복원은 별도로 재실측한다(보고 참고).
 *
 * ═══ KST 통일 ═══
 *   src/lib/daykey.ts = `_shared\daykey.ts` 배포 원본을 «그대로» 복사(이식
 *   조건: import 0개, 손대지 않음). 머니 리그 gameWorld.kstDateKey 와 같은
 *   정본에서 나온 같은 규칙 - 이 프로젝트가 두 번째 날짜 규칙을 만들지 않는다.
 *
 * ═══ 「2배」와 스킨 해금 리워드가 겹치지 않게 ═══
 *   skinTrial.ts 의 `loadAndShow()` (같은 리워드 지면, ait.v2.live.XXXXXXXXXXXXXXXX)
 *   를 «재사용»한다 - 새 광고 배선을 만들지 않는다. 결과 콜백만 다르다:
 *     스킨 화면 배지  → 시청 성공 시 스킨 24h 임시해금
 *     출석 모달 2배   → 시청 성공 시 «이번 출석 보상 프리즘만» 2배
 *   같은 시청 1회가 두 가지를 «동시에» 주지 않는다(모달은 스킨을 안 주고,
 *   배지는 프리즘을 안 준다) - 그래서 "중복"이 아니라 "같은 배선의 다른 문".
 *
 * ═══ 광고 없이도 받을 수 있다 ═══
 *   ⛔"광고를 봐야만 보상" 금지(원 지시) - 기본 보상은 광고 없이 그냥 지급된다.
 *   2배는 «선택»이다.
 */
import { isInToss } from './toss';
// fetchServerTime 은 네온 barrel(src/toss/index.ts) 이 재수출 안 함 - titleBanner.ts 가
// TossAds 를 직접 가져오는 것과 같은 관례로 패키지에서 직접 가져온다
// (웹 빌드에서는 vite.config.ts 의 패키지 alias 가 자동 가로채은다).
import { getServerTime } from '@apps-in-toss/web-framework';
import { kstDateKey, dayDiff, nowMs, setTimeSource } from './lib/daykey';
import { loadAndShow } from './skinTrial';

const STORE_KEY = 'neonthread.attend.v1';
/** 7일 순환 프리즘 보너스. day1(15, 스킨 임계값 60의 1/4 수준 소액) → day7(120,
 * 가장 싼 스킨 임계값 60을 2판 만에 채울 수 있는 급) - 1일차보다 7일차가
 * 확실히 커야 «돌아올 이유»가 생긴다(dailyClash.ts REWARD_TABLE 곡선과 같은 설계 의도). */
const REWARD_TABLE = [15, 20, 30, 40, 55, 75, 120] as const;

interface AttendRecord {
  lastDate: string;
  streak: number;
}
const DEFAULT_RECORD: AttendRecord = { lastDate: '', streak: 0 };

function sanitize(v: unknown): AttendRecord {
  const o = (v ?? {}) as Partial<AttendRecord>;
  const lastDate = typeof o.lastDate === 'string' ? o.lastDate : '';
  const streak = typeof o.streak === 'number' && Number.isFinite(o.streak) && o.streak >= 0 ? Math.floor(o.streak) : 0;
  return { lastDate, streak };
}

function loadRecord(): AttendRecord {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw == null) return { ...DEFAULT_RECORD };
    return sanitize(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_RECORD };
  }
}

function persistRecord(rec: AttendRecord): void {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(rec));
  } catch {
    /* 임시성 재화 안내라 유실 허용 - 게임을 막지 않는다 */
  }
}

/** cycleDay(1~7) -> 보상 인덱스. 스트릭 자체는 계속 누적되고 표시만 7일 순환한다. */
function cycleDayOf(streak: number): number {
  const s = Math.max(1, streak);
  return ((s - 1) % 7) + 1;
}
function rewardOf(streak: number): number {
  return REWARD_TABLE[cycleDayOf(streak) - 1]!;
}

/** gap 에 따른 다음 스트릭. dailyClash.ts nextStreak() 과 동일 규칙. */
function nextStreak(rec: AttendRecord, todayKey: string): number | null {
  if (rec.lastDate === todayKey) return null; // 오늘 이미 완료
  if (!rec.lastDate) return 1; // 첫 완료
  const diff = dayDiff(rec.lastDate, todayKey);
  if (!Number.isFinite(diff) || diff < 0) return null; // 깨진 값·시계 역행 - 무시
  if (diff === 1) return rec.streak + 1;
  if (diff === 2) return rec.streak; // 그레이스 하루
  return Math.max(1, Math.floor(rec.streak / 2));
}

function track(name: string, params: Record<string, unknown> = {}): void {
  try {
    const w = window as unknown as { __neonTrack?: (n: string, p?: Record<string, unknown>) => void };
    if (w.__neonTrack) w.__neonTrack(name, params);
  } catch {
    /* noop */
  }
}

function grantPrisms(n: number): void {
  try {
    const w = window as unknown as { __neonGrantPrisms?: (n: number) => void };
    if (w.__neonGrantPrisms) w.__neonGrantPrisms(n);
  } catch {
    /* noop */
  }
}

/* ─────────────────────────── 서버 시각 보정 ───────────────────────────
 * 땅따먹기 initDailyClashClock() 과 동일 판단: 토스 안에서만, 부팅 1회만.
 * 기기 시계를 「조금」 앞당기는 것까지는 못 막지만(비례성 판단), 서버 시각을
 * 아는 한 그걸 우선한다. */
async function initClock(): Promise<void> {
  if (!isInToss()) return;
  try {
    const serverMs = await getServerTime();
    if (typeof serverMs !== 'number') return;
    const skew = serverMs - Date.now();
    setTimeSource(() => Date.now() + skew);
  } catch {
    /* 실패해도 기기 시계로 계속 동작(daykey.ts 폴백) */
  }
}

/* ─────────────────────────── 모달 UI ───────────────────────────
 * 2차(2026-08-30, President 지시 「출석 보상 있는 모든 앱들 출석표」): 7칸 출석표 스트립 + 「내일 오면 +N」
 * + 타이틀 화면 미니 표시줄(#attendLine). ⛔출석 규칙·금액·지급 로직(위 함수들)은 무접촉 — 이 아래는 «표시»만.
 * 스타일은 index.html 의 .att-* 클래스(DESIGN.md 토큰: 시안=보상/완료, 마젠타=오늘·CTA, 오렌지 틴트=광고·7일차).
 * 스트릭이 깎였을 땐(gap 3일+ → 절반) 깎인 뒤의 cycleDay 를 «그대로» 보여준다 — 거짓 표시 없음. */

const OVERLAY_ID = 'sdk-attend-overlay';
const LINE_ID = 'attendLine';
const CYCLE = REWARD_TABLE.length;

function isEn(): boolean {
  try {
    return /^en/i.test(document.documentElement.lang || '');
  } catch {
    return false;
  }
}
const STR = {
  ko: {
    kicker: '오늘의 출석', title: (n: number) => `${n}일째 연속 출석`, prisms: '프리즘', day: (d: number) => `${d}일`,
    next: (n: number) => `내일 오면 <b>+${n}</b>`, claim: (n: number) => `출석하고 ${n} 받기`, dbl: (n: number) => `광고 보고 ${n} 받기`, later: '나중에',
    lineDone: (c: number, n: number) => `출석 <b>${c}/${CYCLE}</b> · 내일 <b>+${n}</b>`, lineDue: (n: number) => `오늘 출석 <b>+${n}</b> 받기`,
    ariaLine: '출석 현황',
  },
  en: {
    kicker: 'Daily check-in', title: (n: number) => `${n}-day check-in streak`, prisms: 'prisms', day: (d: number) => `D${d}`,
    next: (n: number) => `Tomorrow <b>+${n}</b>`, claim: (n: number) => `Check in · +${n}`, dbl: (n: number) => `Watch an ad · +${n}`, later: 'Later',
    lineDone: (c: number, n: number) => `Streak <b>${c}/${CYCLE}</b> · Tomorrow <b>+${n}</b>`, lineDue: (n: number) => `Check in today <b>+${n}</b>`,
    ariaLine: 'Check-in status',
  },
} as const;
function S(): (typeof STR)['ko'] | (typeof STR)['en'] {
  return isEn() ? STR.en : STR.ko;
}

/** 7칸 출석표. cycleDay = 오늘(또는 방금 받은 날)의 칸. i<cycleDay 받음 · i===cycleDay 오늘 · 나머지 남은 날. 마지막 칸은 보상을 크게. */
function dayStrip(cycleDay: number, claimedToday: boolean): string {
  const s = S();
  let html = '';
  for (let i = 1; i <= CYCLE; i++) {
    const state = i < cycleDay || (claimedToday && i === cycleDay) ? 'done' : i === cycleDay ? 'today' : 'future';
    const cls = `att-day ${state}${i === CYCLE ? ' last' : ''}`;
    html += `<div class="${cls}" role="listitem" aria-label="${s.day(i)} +${REWARD_TABLE[i - 1]}"><span class="d">${s.day(i)}</span><b>+${REWARD_TABLE[i - 1]}</b><i class="chk" aria-hidden="true"></i></div>`;
  }
  return html;
}

function buildOverlay(reward: number, cycleDay: number, streak: number, onClaim: () => void, onClaimDouble: () => void, onClose: () => void): HTMLDivElement {
  const s = S();
  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;
  overlay.className = 'att-ov';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', s.kicker);
  overlay.setAttribute('aria-describedby', 'sdk-attend-title');

  const card = document.createElement('div');
  card.className = 'att-card';

  // (craft-floor) 제목 위 라벨(아이브로우) 없음 — s.kicker 는 dialog aria-label 로만 쓴다.
  const title = document.createElement('p');
  title.className = 'att-title';
  title.id = 'sdk-attend-title';
  title.textContent = s.title(streak);

  const strip = document.createElement('div');
  strip.className = 'att-strip';
  strip.setAttribute('role', 'list');
  strip.innerHTML = dayStrip(cycleDay, false);

  const rewardBox = document.createElement('div');
  rewardBox.className = 'att-reward';
  rewardBox.innerHTML = `<b>+${reward}</b><span>${s.prisms}</span>`;

  const next = document.createElement('p');
  next.className = 'att-next';
  next.innerHTML = s.next(rewardOf(streak + 1));

  const claimBtn = document.createElement('button');
  claimBtn.type = 'button';
  claimBtn.className = 'att-btn primary';
  claimBtn.textContent = s.claim(reward);
  claimBtn.addEventListener('click', onClaim);

  const doubleBtn = document.createElement('button');
  doubleBtn.type = 'button';
  doubleBtn.className = 'att-btn ad';
  doubleBtn.textContent = s.dbl(reward * 2);
  doubleBtn.addEventListener('click', onClaimDouble);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'att-btn ghost';
  closeBtn.dataset.act = 'later';
  closeBtn.textContent = s.later;
  closeBtn.addEventListener('click', onClose);

  card.append(title, strip, rewardBox, next, claimBtn, doubleBtn, closeBtn);
  overlay.append(card);
  return overlay;
}

/* ─────────────────────────── 타이틀 화면 미니 표시줄 ───────────────────────────
 * 오버레이가 닫힌 뒤에도 「출석 N/7 · 내일 +M」이 보인다. 오늘 아직 안 받았으면 「오늘 출석 +R 받기」(탭 → 모달). */
function renderLine(): void {
  try {
    const el = document.getElementById(LINE_ID) as HTMLButtonElement | null;
    if (!el) return;
    const s = S();
    const todayKey = kstDateKey(nowMs());
    const rec = loadRecord();
    el.setAttribute('aria-label', s.ariaLine);
    if (rec.lastDate === todayKey) {
      const c = cycleDayOf(rec.streak);
      el.innerHTML = `<i class="dot" aria-hidden="true"></i>${s.lineDone(c, rewardOf(rec.streak + 1))}`;
      el.classList.remove('due');
      el.hidden = false;
      return;
    }
    const next = nextStreak(rec, todayKey);
    if (next == null) {
      el.hidden = true;
      return;
    }
    el.innerHTML = `<i class="dot" aria-hidden="true"></i>${s.lineDue(rewardOf(next))}`;
    el.classList.add('due');
    el.hidden = false;
  } catch {
    /* 표시줄 실패가 게임을 막으면 안 된다 */
  }
}

let doubleInFlight = false;

function showAttendModal(): void {
  if (document.getElementById(OVERLAY_ID) !== null) return;

  const todayKey = kstDateKey(nowMs());
  const rec = loadRecord();
  if (rec.lastDate === todayKey) return; // 오늘 이미 출석 - 뜨지 않는다

  const next = nextStreak(rec, todayKey);
  if (next == null) return; // 시계 역행 등 - 조용히 무시(게임을 막지 않는다)
  const reward = rewardOf(next);
  const cycleDay = cycleDayOf(next);

  const close = (): void => {
    const el = document.getElementById(OVERLAY_ID);
    if (el) el.remove();
    renderLine();
  };

  const claim = (doubled: boolean): void => {
    // 멱등: nextStreak() 을 다시 계산하지 않고 위에서 이미 계산한 next/todayKey 를 그대로 기록한다.
    persistRecord({ lastDate: todayKey, streak: next });
    const amount = doubled ? reward * 2 : reward;
    grantPrisms(amount);
    track('attendance_claim', { streak: next, cycle_day: cycleDay, reward: amount, doubled });
    close();
  };

  const onClaim = (): void => claim(false);
  const onClaimDouble = (): void => {
    if (doubleInFlight) return;
    doubleInFlight = true;
    const btn = document.querySelector<HTMLButtonElement>(`#${OVERLAY_ID} .att-btn.ad`);
    if (btn) btn.classList.add('loading');
    void loadAndShow()
      .then((res) => {
        if (res.ok) {
          claim(true);
        } else {
          track('ad_request_fail', { kind: 'rewarded', reason: res.reason || 'unknown', surface: 'attendance' });
          // 실패/미시청/중도이탈 - 보상 없음, 모달은 유지(기본 보상 버튼은 여전히 쓸 수 있다)
        }
      })
      .finally(() => {
        doubleInFlight = false;
        if (btn) btn.classList.remove('loading');
      });
  };

  const overlay = buildOverlay(reward, cycleDay, next, onClaim, onClaimDouble, close);
  document.body.appendChild(overlay);
}

function installLine(): void {
  try {
    const el = document.getElementById(LINE_ID);
    if (!el) return;
    el.addEventListener('click', () => {
      try {
        showAttendModal();
      } catch {
        /* noop */
      }
    });
    // 언어 전환(applyLang 이 <html lang> 을 바꾼다)에 따라 표시줄 문구를 다시 그린다.
    new MutationObserver(renderLine).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    renderLine();
  } catch {
    /* noop */
  }
}

export async function installAttendance(): Promise<void> {
  try {
    await initClock();
  } catch {
    /* 시계 보정 실패해도 계속 진행 */
  }
  try {
    installLine();
  } catch {
    /* noop */
  }
  try {
    // 약간의 지연 - 타이틀 화면이 먼저 자리잡은 뒤에 모달을 얹는다(부팅 직후 여러
    // 오버레이가 동시에 뜨는 걸 피한다. exitConfirmUi 는 뒤로가기로만 뜨므로 충돌 없음).
    setTimeout(() => {
      try {
        showAttendModal();
      } catch (e) {
        console.error('[attendance] show failed (게임은 계속 정상):', e);
      }
    }, 900);
  } catch (e) {
    console.error('[attendance] install failed:', e);
  }
}

void installAttendance();
