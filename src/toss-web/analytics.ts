/**
 * 웹 전용 계측 shim. 실 파일(`src/toss/analytics.ts`)은 `eventLog`(전송 함수)를
 * `@apps-in-toss/web-framework` 에서 import한다.
 *
 * ★패키지 alias(아래 참고)만으로도 네트워크 호출은 막히지만, 이 파일은 «한 걸음
 * 더» 간다 — 스텁을 통해 «부르는 형태»조차 남기지 않는다(Chief 지시:
 * 「검사를 통과하려고」가 아니라 「실제로 없게」). 그래서 eventLog import 자체가
 * 이 shim 소스에 없다 — console.debug 뿐이다.
 *
 * "데이터 수집 없음" 스토어 신고와 실제 동작을 일치시킨다(웹/스토어 빌드).
 */
import type * as RealAnalytics from '../toss/analytics';

export const track: typeof RealAnalytics.track = (name, params = {}) => {
  try {
    if (typeof console !== 'undefined' && console.debug) console.debug('[toss-web][track, no transmission]', name, params);
  } catch {
    /* 콘솔조차 게임을 막지 않는다 */
  }
};

export const __eventSnapshot: typeof RealAnalytics.__eventSnapshot = () => [];
