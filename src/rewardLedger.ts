/**
 * 리워드 광고 «공통 일일 원장» — 부활 · 시작 보호막 · 결과 보상 2배 합산 «하루 3회». (2026-09-10)
 *
 * ═══ 왜 하나로 세는가 (Codex 전략 원문) ═══
 *   「시작 전 “첫 충돌 1회 보호막”, 결과 화면 “이번 판 … 2배”를 각각 세션 1회 제공하고,
 *    기존 부활을 포함해 리워드 총량은 하루 3회로 제한한다.」
 *   세 오퍼가 각자 카운터를 가지면 합산 상한을 «아무도» 못 지킨다. 그래서 파일 하나·키 하나다.
 *
 * ═══ 세는 시점 = «지급»(ok) ═══
 *   reviveAd.ts 의 종전 규율 「실패한 시청은 세지 않는다」를 그대로 따른다. 광고를 끝까지 못 봐
 *   보상이 안 나온 시청은 유저 몫이 아니라 상한에서 빼지 않는다.
 *
 * ═══ 범위 ═══
 *   revive(부활 1회) · shield(시작 보호막) · double(결과 프리즘 2배) — 이 셋만.
 *   스킨 해금 광고(skinTrial 배지)·출석 2배(attendance)는 «넣지 않는다»: 스킨 10종 프로모션이 광고 해금
 *   최소 13회를 요구하고, 출석 2배는 구조적으로 하루 1회다. 넣으면 프로모션 달성을 이 상한이 막는다.
 *   [Partner 판단 — 보고에 명시]
 *
 * ═══ 저장 — 게임 세이브(neonThread_v3) «밖», 새 키 하나 ═══
 *   neonthread.reward.v1 = { d:'YYYY-MM-DD'(KST), n:{revive,shield,double}, s:1|0(보호막 준비), l:number(옛 부활 카운터 흡수) }
 *   ★옛 부활 키 neonthread.revive.v1 = {d,n} 은 이 버전부터 «쓰지 않는다». 갱신 당일에 이미 부활을 n 회 받은
 *     기기가 있을 수 있어 «그날 첫 읽기 1회»에 그 값을 l 로 흡수한다(이중 계수 없음 — 옛 키는 더 안 늘어난다).
 *   ★localStorage 만 쓴다(reviveAd 종전과 동일). 저장소가 비면 상한이 느슨해질 뿐 기능은 산다 —
 *     보상이 «게임 내 진행»뿐이라 악용 이득이 광고 시청 시간보다 작다(reviveAd.ts 헤드 주석의 판단 그대로).
 *
 * ⛔import 는 daykey 하나. 절대 throw 하지 않는다 — 게임 루프 안(loseLife → __ntShieldConsume)에서도 불린다.
 */
import { kstDateKey, nowMs } from './lib/daykey';

export const REWARD_LEDGER_KEY = 'neonthread.reward.v1';
/** -26 까지 부활 리워드가 쓰던 자체 카운터. «읽기만» 한다(같은 날 값을 1회 흡수). */
const LEGACY_REVIVE_KEY = 'neonthread.revive.v1';
/** 부활 + 보호막 + 2배 합산 하루 상한. */
export const DAILY_REWARD_CAP = 3;

export type RewardKind = 'revive' | 'shield' | 'double';

interface Ledger {
  d: string;
  n: Record<RewardKind, number>;
  /** 보호막 준비 상태(1). 광고를 본 뒤 앱이 죽어도 «그날 안»에는 살아 있게 한다. */
  s?: 1 | 0;
  /** 옛 부활 카운터에서 흡수한 같은 날 지급 수. */
  l?: number;
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

function today(): string {
  return kstDateKey(nowMs());
}

function legacyReviveToday(day: string): number {
  try {
    const raw = window.localStorage.getItem(LEGACY_REVIVE_KEY);
    if (!raw) return 0;
    const o = JSON.parse(raw) as { d?: unknown; n?: unknown };
    return o && o.d === day ? num(o.n) : 0;
  } catch {
    return 0;
  }
}

function write(led: Ledger): void {
  try {
    window.localStorage.setItem(REWARD_LEDGER_KEY, JSON.stringify(led));
  } catch {
    /* quota/private mode — 상한이 느슨해질 뿐 기능은 산다 */
  }
}

/** 오늘 원장. 날짜가 바뀌었거나 없으면 새로 만든다(그때 옛 부활 카운터를 1회 흡수). */
function read(): Ledger {
  const day = today();
  try {
    const raw = window.localStorage.getItem(REWARD_LEDGER_KEY);
    if (raw) {
      const o = JSON.parse(raw) as Partial<Ledger> | null;
      if (o && o.d === day) {
        const n = (o.n || {}) as Partial<Record<RewardKind, unknown>>;
        return {
          d: day,
          n: { revive: num(n.revive), shield: num(n.shield), double: num(n.double) },
          s: o.s === 1 ? 1 : 0,
          l: num(o.l),
        };
      }
    }
  } catch {
    /* 깨진 값은 오늘 새 원장으로 */
  }
  const led: Ledger = { d: day, n: { revive: 0, shield: 0, double: 0 }, s: 0, l: legacyReviveToday(day) };
  write(led);
  return led;
}

/** 오늘 지급된 리워드 총수(부활+보호막+2배, 옛 부활 카운터 흡수분 포함). */
export function rewardsToday(): number {
  try {
    const led = read();
    return led.n.revive + led.n.shield + led.n.double + (led.l || 0);
  } catch {
    return 0;
  }
}

export function rewardCapReached(): boolean {
  return rewardsToday() >= DAILY_REWARD_CAP;
}

/** 지급 «성공» 시점에만 부른다. */
export function bumpReward(kind: RewardKind): void {
  try {
    const led = read();
    led.n[kind] = num(led.n[kind]) + 1;
    write(led);
  } catch {
    /* noop */
  }
}

/* ═══ 보호막 준비 상태 — «메모리가 먼저, 저장은 따라온다» ════════════════════════════════
 *   ⛔저장(localStorage)만 믿으면 «쓰기가 실패하는 기기»(quota 초과·사파리 프라이빗)에서
 *     setShieldArmed(false) 가 조용히 무시되고 isShieldArmed() 가 계속 true 를 돌려준다
 *     ⇒ 「첫 충돌 1회 보호」가 «매 충돌 무적»이 된다(광고 1편으로 무한 보호막 = 게임이 깨진다).
 *     [Codex GPT-6 Astra 적대적 리뷰 2026-09-10 실측: 「저장 실패 뒤 보호막 소모가 4회 연속 true 를 반환」]
 *   ⇒ 세션 메모리 래치를 «판정의 1순위»로 둔다. 저장은 앱을 껐다 켜도 남기기 위한 보조다.
 *     날짜키를 같이 들고 있어 자정을 넘겨도 어긋나지 않는다. */
let shieldMem: boolean | null = null;
let shieldMemDay = '';

/** 시작 보호막이 준비돼 있는가(오늘 안). */
export function isShieldArmed(): boolean {
  try {
    const day = today();
    if (shieldMem !== null && shieldMemDay === day) return shieldMem;
    return read().s === 1;
  } catch {
    return shieldMem === true;
  }
}

export function setShieldArmed(on: boolean): void {
  try {
    shieldMem = on;
    shieldMemDay = today();
  } catch {
    shieldMem = on;
  }
  try {
    const led = read();
    led.s = on ? 1 : 0;
    write(led);
  } catch {
    /* 저장 실패해도 위 메모리 래치가 이 세션의 판정을 지킨다 */
  }
}

/** 진단·하네스용 스냅샷(개인정보 없음). */
export function rewardLedgerSnapshot(): { day: string; total: number; cap: number; n: Record<RewardKind, number>; shieldArmed: boolean; shieldMem: boolean | null } {
  const led = read();
  return { day: led.d, total: rewardsToday(), cap: DAILY_REWARD_CAP, n: { ...led.n }, shieldArmed: isShieldArmed(), shieldMem };
}
