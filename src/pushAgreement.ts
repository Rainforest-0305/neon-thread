/**
 * 토스 푸시 알림 동의 «배선» — 네온 스레드 「출석 알림」. 레인 C, 2026-09-10.
 * 머니 리그 -32 `src/toss/pushAgreement.ts` 를 «그대로 이식»(React useSyncExternalStore → 리스너 스토어로만 바꿈).
 *
 * ── 구조 (SDK 실측 · 이 프로젝트의 node_modules 기준) ──────────────────────────
 *   @apps-in-toss/web-bridge@2.10.8 dist/index.d.ts:1109-1135
 *     requestNotificationAgreement({ options:{ templateCode }, onEvent, onError }): () => void
 *     onEvent.type = 'newAgreement' | 'alreadyAgreed' | 'agreementRejected'
 *     반환값 = 앱브릿지 콜백 «해제» 함수. 결과가 오면 반드시 호출한다(SDK 예제와 동일).
 *   ⛔이 함수 «하나»뿐이다. 동의 상태만 조회하는 API · 철회 API · 토큰 API 는 없다.
 *     ⇒ 「동의했는지」는 이 기기 Storage 에 적어 두고, 잃으면 다시 눌러 'alreadyAgreed' 로 복구한다.
 *
 * ── templateCode 가 무엇인가 [확인 · 개발자센터 스마트 발송 가이드] ─────────────────
 *   「미니앱에서 알림 동의문을 호출할 때 쓰는 templateCode 는, 그 알림 동의문이 연결된 «기능성 메시지의 발송 코드»예요.」
 *   ⇒ 콘솔에 승인된 기능성 정기 발송(매일 19:30 「출석 보상 — 오늘의 출석 보상이 준비됐어요.」)의 코드가 아래 상수다.
 *   ⛔콘솔 코드와 «글자 하나» 다르면 동의창이 안 뜨거나 엉뚱한 동의문이 뜬다 — 바꿀 땐 둘을 같이.
 *
 * ── 발송 주체 ──────────────────────────────────────────────────────────────────
 *   우리 서버는 없다. 콘솔의 «정기 발송»이 동의한 사용자에게 매일 보낸다. 이 파일은 «동의창을 띄우는 것»까지만 한다.
 *
 * ── 저장 규율 ──────────────────────────────────────────────────────────────────
 *   새 키 `neonThread.push.v1` 하나만 «추가»(storage.ts 경유 = 네이티브 Storage + localStorage). 세이브 neonThread_v3 무접촉.
 *   privacy.html §1 표에 같은 키를 적는다.
 *
 * ── 토스 밖 ────────────────────────────────────────────────────────────────────
 *   itch·GitHub Pages·MS Store 에서는 브릿지가 없다 ⇒ availability='unavailable' 이고 행·안내 카드가 «통째로» hidden.
 *   (웹 빌드는 vite REDIRECTS 로 pushUi.ts 자체가 no-op 스텁이라 이 모듈은 번들에 «없다».)
 *
 * ── 끄기 버튼은 «없다» ─────────────────────────────────────────────────────────
 *   토스 SDK 에 동의 철회 API 가 없다. 앱 안에 「끄기」를 두면 로컬 표시만 바뀌고 알림은 계속 온다 = 약속을 안 지키는 스위치.
 *   ⇒ 끄는 길은 토스 앱 알림 설정이고, 그 사실을 힌트 문구로 그대로 말한다.
 */
import { requestNotificationAgreement } from '@apps-in-toss/web-framework';
import { storage } from './toss/storage';
import { isInToss } from './toss/env';

/** 콘솔 기능성 정기 발송의 «발송 코드». 콘솔 값과 반드시 같아야 한다(위 주석). */
export const PUSH_TEMPLATE_CODE = '__PUSH_TEMPLATE_CODE__';

/** 이 기기의 동의 기록 + 안내 닫음 기록. 세이브 «밖». */
export const PUSH_KEY = 'neonThread.push.v1';

interface PushRecord {
  /** 동의 완료('newAgreement' | 'alreadyAgreed')를 이 기기에서 확인한 시각(ms) */
  agreedAt?: number;
  /** 안내 카드를 닫은 시각(ms). 닫으면 다시 띄우지 않는다(하단 행에서 언제든 켤 수 있다) */
  dismissedAt?: number;
  /** 사용자가 동의창에서 거부한 시각(ms). 안내는 접고, 행은 「다시 켜기」 */
  rejectedAt?: number;
}

export type PushAvailability = 'unavailable' | 'ready' | 'agreed' | 'rejected';

export interface PushState {
  availability: PushAvailability;
  /** 행·안내를 그릴지. 토스 안에서만 true */
  available: boolean;
  enabled: boolean;
  /** 동의창 호출 진행 중(중복 호출 방지) */
  busy: boolean;
  /**
   * 안내 카드를 보일지: 토스 안 + 저장 기록을 «읽은 뒤» + 미동의 + 미거부 + 안 닫음.
   * ★hydrated 를 조건에 넣는 이유(레인 D 정본 패턴): 기록을 읽기 «전»에는 record 가 비어 있어
   *   「아직 아무것도 안 함」으로 보인다 ⇒ 이미 닫았거나 동의한 유저에게도 카드가 한 프레임 «번쩍»인다.
   *   Storage 왕복이 브릿지라 수십~수백 ms 다. 그 사이를 빈 화면으로 두는 편이 «거짓 제안»보다 낫다.
   */
  nudge: boolean;
  /** 저장 기록을 읽었는가(브릿지 왕복 완료). */
  hydrated: boolean;
  /** 마지막 오류(있으면). 조용히 삼키지 않는다 */
  error: string;
}

let record: PushRecord = {};
let hydrated = false;
let hydrating: Promise<void> | null = null;

function derive(patch: { busy?: boolean; error?: string } = {}): PushState {
  const available = isInToss();
  const availability: PushAvailability = !available
    ? 'unavailable'
    : record.agreedAt
      ? 'agreed'
      : record.rejectedAt
        ? 'rejected'
        : 'ready';
  return {
    availability,
    available,
    enabled: availability === 'agreed',
    busy: patch.busy ?? state.busy,
    nudge: hydrated && available && availability === 'ready' && !record.dismissedAt,
    hydrated,
    error: patch.error ?? state.error,
  };
}

let state: PushState = {
  availability: 'unavailable',
  available: false,
  enabled: false,
  busy: false,
  nudge: false,
  hydrated: false,
  error: '',
};
state = derive();

const listeners = new Set<() => void>();
function emit(): void {
  listeners.forEach((l) => {
    try {
      l();
    } catch {
      /* 한 리스너의 실패가 다른 리스너를 막지 않는다 */
    }
  });
}
function persistRecord(): void {
  void storage.setItem(PUSH_KEY, JSON.stringify(record)).catch(() => undefined);
}
function setRecord(patch: PushRecord): void {
  record = { ...record, ...patch };
  persistRecord();
  state = derive();
  emit();
}
function setFlags(patch: { busy?: boolean; error?: string }): void {
  state = derive(patch);
  emit();
}

/** 부팅 후 1회. 저장된 기록을 읽는다(실패해도 무해 — 다시 누르면 'alreadyAgreed' 로 복구). */
export function hydratePushState(): Promise<void> {
  if (hydrated) return Promise.resolve();
  if (hydrating) return hydrating;
  hydrating = (async () => {
    try {
      const raw = await storage.getItem(PUSH_KEY);
      if (raw) {
        const o = JSON.parse(raw) as PushRecord;
        /* ★«덮어쓰지 않고 병합»한다(2026-09-10, Codex 리뷰 P2-4 수정).
           ⛔초기 조회는 브릿지 왕복이라 수백 ms 걸린다. 그 사이에 유저가 「받기」를 눌러 동의를 마치면
             record 에 agreedAt 이 들어가는데, 뒤늦게 도착한 «옛» 조회 결과로 통째로 덮으면
             「켜짐」이 「받기」로 되돌아가고 안내 카드가 다시 뜬다(Codex 실측). 나중에 생긴 값이 이긴다. */
        if (o && typeof o === 'object') record = { ...o, ...record };
      }
    } catch {
      /* 읽기 실패 = 미동의로 보인다. 켜면 복구된다 */
    } finally {
      hydrated = true;
      state = derive();
      emit();
    }
  })();
  return hydrating;
}

export function subscribePushState(listener: () => void): () => void {
  listeners.add(listener);
  void hydratePushState();
  return () => {
    listeners.delete(listener);
  };
}
export function getPushState(): PushState {
  return state;
}

function describeError(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`.slice(0, 120);
  if (typeof error === 'string') return error.slice(0, 120);
  try {
    return JSON.stringify(error).slice(0, 120);
  } catch {
    return String(error).slice(0, 120);
  }
}

/**
 * 알림 켜기 = 토스 알림 동의창 호출.
 * 절대 throw 하지 않는다. 결과가 어느 쪽이든 브릿지 콜백을 해제한다.
 * ⛔타임아웃을 두지 않는다 — 동의창은 «사용자가 읽고 누르는» UI 라 몇 분이 걸려도 정상이다. 대신 busy 로 중복 호출만 막는다.
 */
export function enablePush(): Promise<PushState> {
  if (!isInToss()) {
    setFlags({ error: 'not in toss' });
    return Promise.resolve(state);
  }
  if (state.busy) return Promise.resolve(state);
  setFlags({ busy: true, error: '' });

  return new Promise<PushState>((resolve) => {
    let settled = false;
    let cleanup: (() => void) | undefined;
    const finish = (rec: PushRecord | null, error = ''): void => {
      if (settled) return;
      settled = true;
      try {
        cleanup?.();
      } catch {
        /* 해제 실패는 결과와 무관 */
      }
      if (rec) {
        record = { ...record, ...rec };
        persistRecord();
      }
      state = derive({ busy: false, error });
      emit();
      resolve(state);
    };
    try {
      cleanup = requestNotificationAgreement({
        options: { templateCode: PUSH_TEMPLATE_CODE },
        onEvent: (result) => {
          if (result.type === 'agreementRejected') {
            finish({ rejectedAt: Date.now(), agreedAt: undefined });
            return;
          }
          /* 'newAgreement' | 'alreadyAgreed' — 둘 다 켜짐 */
          finish({ agreedAt: Date.now(), rejectedAt: undefined });
        },
        onError: (error) => {
          console.warn('[push] requestNotificationAgreement failed:', error);
          finish(null, describeError(error));
        },
      });
    } catch (error) {
      console.warn('[push] requestNotificationAgreement threw:', error);
      finish(null, describeError(error));
    }
  });
}

/** 안내 카드 닫기. 하단 행은 그대로 남는다. */
export function dismissPushNudge(): void {
  setRecord({ dismissedAt: Date.now() });
}
