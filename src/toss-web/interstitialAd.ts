/**
 * 웹 전용 전면광고 게이트 shim. 실 파일(`src/toss/interstitialAd.ts`)에는
 * 운영 광고그룹ID(실 파일의 AD_GROUP_ID 상수 참고, 여기 재기재 안 함)가 «소스 리터럴»로 박혀 있다.
 *
 * ★패키지 alias 만으로는 이 리터럴이 안 지워진다(alias 는 import 참조만 바꾼다,
 * 소스 문자열은 그대로 번들에 들어간다) — 그래서 모듈 «전체»를 이 shim 으로
 * 치환한다(vite.config.ts 가 `src/toss/interstitialAd.ts` 경로 자체를 리다이렉트).
 *
 * 웹/스토어에는 광고가 «전혀» 없어야 한다("no ads" 스토어 신고와 일치시킨다).
 * sdk-boot.ts 가 부르는 두 함수만 원본과 같은 타입으로 no-op 제공한다 — 판
 * 계수도 하지 않는다(계수해도 쓸 데가 없다, 광고를 절대 안 띄우므로).
 */
import type * as RealAdGate from '../toss/interstitialAd';

export const hydrateAdCounter: typeof RealAdGate.hydrateAdCounter = async () => {};

export const installAdGateOnDocument: typeof RealAdGate.installAdGateOnDocument = () => {
  console.log('[toss-web] ad gate shim - no ads on web/store build (버튼 원래 동작 그대로 통과)');
};
