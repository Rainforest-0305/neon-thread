/**
 * 네온 스레드 — 계측 부팅 진입점. venture-mobile, 2026-08-22(⑤).
 *
 * titleBanner.ts 와 같은 이유로 «별도 엔트리»다 — sdk-boot.ts(①광고게이트
 * 레인이 소유)를 수정하지 않는다. 로드 순서 무관: 원본 게임 스크립트
 * (public/game/neon-thread-game.js)가 window.__neonTrack 을 호출할 때 아직
 * 이 스크립트가 안 붙어 있으면 game.js 쪽 로컬 track() 래퍼가 조용히
 * 무시한다(game.js 의 `if(window.__neonTrack)` 가드 참고) — 어느 순서로
 * 로드돼도 게임은 죽지 않는다.
 *
 * src/toss/interstitialAd.ts 도 같은 방식(window.__neonTrack 존재 여부만
 * 확인)으로 ad_request_fail 을 쏜다 — «import 없이» 훅만 쓴다. import 를
 * 추가하면 _adverify/v2/build.mjs 의 상대경로 재작성 로직을 같이 고쳐야 해서
 * (storage.ts 재작성 사례와 동일한 문제) 결합이 생긴다. 훅 방식은 그 결합이 없다.
 */
import { track } from './toss/analytics';

declare global {
  interface Window {
    /** public/game/neon-thread-game.js 의 로컬 track() 래퍼 + src/toss/interstitialAd.ts 가 부르는 훅. */
    __neonTrack?: (name: string, params?: Record<string, string | number | boolean | null | undefined>) => void;
  }
}

window.__neonTrack = function (name, params) {
  track(name, params);
};

/**
 * ★계측(⑤) 3차검토(Chief, 2026-08-22) 반영 — 「훅 부재 = 조용한 전멸」 감지 설계.
 *
 * game.js 의 로컬 track() 은 window.__neonTrack 이 없으면 «조용히» no-op 한다
 * (오직주님 전면광고 30일 0회 사고와 같은 유형 — 예외도 로그도 없이 계측만 사라짐).
 * ★이 설계는 그 실패 모드를 «막지» 않는다 — 대신 «감지 가능하게» 만든다:
 *   이 스크립트가 로드되지 «않으면»(스크립트 태그 삭제·로드 실패·번들 누락 등)
 *   훅 자체가 없으므로 app_enter 를 포함해 이 세션의 이벤트가 «단 하나도» 오지 않는다.
 *   ⇒ 원격 지표에서 「어떤 세션이든 이벤트 0건」은 «정상적인 무동작»이 아니라
 *     계측 배선 자체가 죽었다는 신호로 읽어야 한다(check_* 계열 규율과 동일:
 *     검사기가 "0건"을 낼 때 그게 부재의 증거인지 죽은 검사기의 증거인지 구분).
 *   ★app_enter 는 이 파일의 최상위 코드로, 스크립트가 로드되면 «항상» 즉시
 *     발화한다(사용자 행동 대기 없음) — 그래서 이 이벤트가 「훅 생존」의 카나리아다.
 * ⛔이 설계를 「이벤트 0건이면 죽은 것」 판정 로직 없이 그냥 두지 마라 — 지표
 *   대시보드/알림 쪽에서 "세션당 app_enter 최소 1건" 류의 하한 체크가 따로 필요하다
 *   (이 파일은 클라이언트 훅일 뿐이고, 그 감지 자체는 계측 수신 쪽의 책임이다).
 */
track('app_enter', {});
