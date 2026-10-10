/**
 * 웹/스토어 전용 「이번 판 프리즘 2배」 리워드 shim (no-op). 2026-09-10.
 *
 * 실 파일(`src/resultBonus.ts`)에는 2배 지면 리터럴(DOUBLE_AD_GROUP_ID)이 박혀 있다 — 모듈 전체 치환.
 * 웹/MS Store 판에는 광고가 없다 ⇒ 'nt:result-shown' 을 듣지 않는다 = 결과 카드(#rBonus)는 hidden 그대로(빈 여백 0).
 */
export {};
