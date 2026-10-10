/**
 * 웹/스토어 전용 「출석 알림(토스 푸시 동의)」 shim (no-op). 2026-09-10.
 *
 * 실 파일(`src/pushUi.ts` → `src/pushAgreement.ts`)은 `requestNotificationAgreement` 와 콘솔 발송 코드
 * (PUSH_TEMPLATE_CODE) 를 갖는다. 토스 밖(itch·GitHub Pages·MS Store)에는 동의창도 발송 주체도 없다 ⇒
 * 모듈째 치환해 «통째로» 없앤다(문자열·SDK 참조 0). #pushRow·#pushNudge 는 hidden 그대로(빈 래퍼 0).
 */
export {};
