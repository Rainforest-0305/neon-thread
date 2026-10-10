/**
 * 네온 스레드 — 계측(⑤) 배선. venture-mobile, 2026-08-22, Chief 지시(작업순서 ⑤).
 *
 * ═══ 전송 방식 — «확정» (Chief 2026-08-22 실측 회신) ═══
 *   @apps-in-toss/web-framework 가 재수출하는 `eventLog()` 를 쓴다
 *   (실체: node_modules/@apps-in-toss/web-bridge/dist/eventLog.d.ts,
 *   이 프로젝트 node_modules 에서 «직접» 재확인했다 — 재수출 배럴에 속지 않기
 *   위해 dist-web/index.d.ts 의 `export *` 뒤까지 실물을 열어봤다).
 *   샌드박스(토스 밖)에서는 콘솔에만 찍히고 죽지 않는다 — isInToss() 가드 불요
 *   (Chief 실측). 그래도 이 프로젝트 관례대로 try/catch 는 감싼다.
 *
 * ═══ 이벤트 표준 — 게임 5종 공통(Chief 확정, 이름 바꾸지 말 것) ═══
 *   app_enter / run_start / run_end / stage_enter / stage_exit / screen_view /
 *   ad_request_fail / attendance_claim
 *   각 이름의 log_type 은 TYPE_OF 테이블 «하나»로 고정한다 — 호출부(game.js·
 *   interstitialAd.ts·analyticsBoot.ts)가 매번 type 을 골라 넣게 하면 오타로
 *   화면 이벤트가 error 로 찍히는 사고가 난다. 이름만 넘기면 여기서 정해진다.
 *
 * ═══ 개인정보 ═══
 *   ⛔params 는 열거형 문자열/숫자/불리언뿐이어야 한다. 기기ID·닉네임·좌표·
 *   IP 등 식별 가능한 값은 어떤 이벤트에도 넣지 않는다(호출부 관례이지 이
 *   파일이 강제하진 않는다 — 넓은 타입을 열어두면 나중에 실수로 넓혀 쓰기
 *   쉬워서 Primitive 로 좁혀뒀다. 그래도 호출부 리뷰가 여전히 필요하다).
 *
 * ═══ 성능 ═══
 *   ⛔매 프레임 호출 금지 — 전부 이산 상태전이 지점에서만 불린다(game.js 쪽
 *   호출부 참고: startRun/endRun/showScreen 등 1회성 함수뿐, 루프 무접촉).
 *   eventLog() 는 Promise 라 fire-and-forget 으로 던진다 — await 하지 않는다
 *   (렌더 프레임을 블로킹하지 않기 위함, Chief 실측: 세션당 수십 회 이산
 *   호출이라 성능 영향 무시 가능).
 *
 * ═══ 이 파일이 실패해도 게임은 절대 죽지 않는다 ═══
 *   track() 자체·send() 내부 전부 try/catch. eventLog 가 reject 해도 .catch 로 삼킨다.
 */
import { eventLog } from '@apps-in-toss/web-framework';

export type NeonLogType = 'debug' | 'info' | 'warn' | 'error' | 'event' | 'screen' | 'impression' | 'click' | 'popup';
export type NeonEventParams = Record<string, string | number | boolean | null | undefined>;

const GAME_TAG = 'neon';
const MAX_BUFFER = 200;

/** 이름 → log_type 고정표. 호출부는 이름만 넘긴다(오타로 타입이 어긋나는 사고 방지). */
const TYPE_OF: Record<string, NeonLogType> = {
  app_enter: 'event',
  run_start: 'event',
  run_end: 'event',
  stage_enter: 'event',
  stage_exit: 'event',
  screen_view: 'screen',
  ad_request_fail: 'error',
  attendance_claim: 'event',
  /* ★2026-09-10 광고 요청 효율 계측(12번 개선안 §6 최소 계측) + 교차추천 노출/클릭. 이름만 넘기면 타입은 여기서 고정. */
  ad_request: 'event',
  ad_guard_blocked: 'event',
  interstitial_held: 'event',
  xpromo_impression: 'impression',
  xpromo_click: 'click',
  xpromo_open: 'event',
};
function typeFor(name: string): NeonLogType {
  return TYPE_OF[name] || 'event';
}

interface BufferedEvent {
  name: string;
  type: NeonLogType;
  params: NeonEventParams;
  t: number;
}
/** 진단/QA 전용 버퍼(최근 200개, 세션 메모리뿐 — 영속화 안 함). */
const buffer: BufferedEvent[] = [];

function send(name: string, type: NeonLogType, params: NeonEventParams): void {
  try {
    void eventLog({ log_name: name, log_type: type, params: { ...params, game: GAME_TAG } }).catch(() => {
      /* 전송 실패는 삼킨다 — 계측이 게임을 막으면 안 된다 */
    });
  } catch {
    /* eventLog 호출 자체가 던져도 삼킨다(샌드박스/미지원 등) */
  }
  try {
    if (typeof console !== 'undefined' && console.debug) console.debug('[neon-analytics]', name, type, params);
  } catch {
    /* 콘솔조차 계측을 막지 않는다 */
  }
}

/** 실제 진입점. game.js 의 window.__neonTrack 훅과 interstitialAd.ts 가 이걸 통해 부른다. */
export function track(name: string, params: NeonEventParams = {}): void {
  try {
    const type = typeFor(name);
    const evt: BufferedEvent = { name, type, params, t: Date.now() };
    buffer.push(evt);
    if (buffer.length > MAX_BUFFER) buffer.shift();
    send(name, type, params);
  } catch {
    /* 계측 실패가 게임을 막으면 안 된다 */
  }
}

/** 디버깅/QA 전용 — 최근 이벤트 스냅샷(개인정보 없음, 세션 메모리뿐). */
export function __eventSnapshot(): ReadonlyArray<BufferedEvent> {
  return buffer.slice();
}
