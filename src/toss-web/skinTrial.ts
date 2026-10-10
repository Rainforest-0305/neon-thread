/**
 * 웹 전용 스킨 임시해금(리워드 광고) shim. 실 파일(`src/skinTrial.ts`)에는
 * 리워드 지면 리터럴(실 파일의 REWARD_AD_GROUP_ID 상수 참고, 여기 재기재 안 함)이 박혀 있다 — interstitialAd.ts
 * 와 같은 이유로 모듈 전체를 치환한다(alias 로는 리터럴이 안 지워짐).
 *
 * 웹/스토어에는 리워드 광고가 없다 — window.__neonTempUnlocked 훅을 아예 설치
 * 하지 않는다. game.js 의 buildSkins() 는 `typeof window.__neonTempUnlocked
 * === 'function'` 가드로 이미 이 부재를 안전하게 처리한다(tempUn 이 항상
 * false 로 떨어진다 — 광고 배지도 안 그려진다, 스킨은 실제 요건으로만 해금).
 * 이 파일은 그래서 거의 빈 모듈이다 — window 훅 설치는 없다(스킨 배지 기능
 * 자체가 웹에는 없다). ★단 `loadAndShow`(GrantResult 반환 함수) 는 계속
 * export 한다 - attendance.ts(④, 별도 진입점)가 "2배" 버튼에 재사용하기
 * 때문이다. 웹에는 광고가 없으므로 항상 실패로 응답한다 - 호출부(양쪽 다)는
 * 이미 실패 시 "보상 없음, 조용히 넘어간다"로 설계돼 있어 안전하다.
 */
import type * as RealSkinTrial from '../skinTrial';

export const loadAndShow: typeof RealSkinTrial.loadAndShow = async () => ({ ok: false, reason: 'unsupported' });
