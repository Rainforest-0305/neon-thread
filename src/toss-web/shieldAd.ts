/**
 * 웹/스토어 전용 「시작 보호막」 리워드 shim (no-op). 2026-09-10.
 *
 * 실 파일(`src/shieldAd.ts`)에는 보호막 지면 리터럴(SHIELD_AD_GROUP_ID)이 박혀 있다 —
 * reviveAd.ts·skinTrial.ts 와 «같은 이유»로 모듈 전체를 치환한다(패키지 alias 로는 소스 «문자열»이 안 지워진다).
 *
 * 웹/MS Store 판에는 광고 자체가 없다 ⇒ `window.__ntShieldConsume` 훅을 «설치하지 않는다».
 * game.js 의 shieldTryAbsorb() 는 `typeof window.__ntShieldConsume === 'function'` 가드를 먼저 보므로
 * 훅이 없으면 종전과 100% 동일하게 loseLife 가 그대로 진행된다(타이틀 pill #shieldLine 도 hidden 그대로).
 */
export {};
