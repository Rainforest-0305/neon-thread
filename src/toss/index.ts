/**
 * 앱인토스 SDK 통합 부트스트랩 — 게임 필수 SDK 4종.
 *   ① 사용자 식별키 : identity.ts       (getAnonymousKey → getUserKeyForGame 폴백)
 *   ② Safe Area     : safeArea.ts       (SafeAreaInsets.get / .subscribe)
 *   ③ 네이티브 Storage: storage.ts       (Storage.getItem/setItem/removeItem)
 *   ④ 내비게이션 바 : navigationBar.ts  (graniteEvent back/home + config 선언)
 *
 * ★ 이 함수는 절대 throw 하지 않는다. SDK 하나가 실패해도 게임은 떠야 한다
 *   (토스 밖 = 로컬 dev 에서는 전부 폴백으로 동작 — 이 세션에서 Playwright
 *   헤드리스 크롬으로 실제 확인함, README "로컬 실행/검증" 참고).
 *
 * 원본 게임 전용 로직(원본 localStorage 미러 프라이밍, 게임 스크립트 동적
 * 주입, 종료확인 모달)은 여기 안 넣는다 — 이 index.ts 는 트랙 K 스모 바운스
 * (sumo-bounce)의 범용 패턴 그대로이고(레시피 §11), 네온스레드 고유 로직은
 * src/sdk-boot.ts 에 둔다.
 */
import { resolveIdentity, type Identity } from './identity';
import { initSafeArea } from './safeArea';
import { initNavigationBar } from './navigationBar';
import { storage, KEYS } from './storage';
import { installPromoHook } from './promotion';
import { isInToss } from './env';

export interface TossRuntime {
  identity: Identity;
  inToss: boolean;
  selfTest: SdkSelfTest;
  dispose: () => void;
}

export interface SdkSelfTest {
  userKey: 'ok' | 'fallback' | 'invalid-category';
  safeArea: 'ok' | 'fallback';
  storage: 'ok' | 'fallback';
  navigationBar: 'ok' | 'fallback';
}

export async function initTossSdk(): Promise<TossRuntime> {
  const inToss = isInToss();
  console.log(`[toss-sdk] boot (inToss=${inToss})`);

  // ② Safe Area — 가장 먼저. 레이아웃이 이 값에 의존하므로 첫 페인트 전에 꽂는다.
  const disposeSafeArea = initSafeArea();

  // ④ 내비게이션 바 — 뒤로가기 기본 동작을 즉시 살린다. 종료확인 모달은
  //    sdk-boot.ts 가 pushBackHandler 로 별도 등록한다.
  const disposeNav = initNavigationBar();

  // ① 사용자 식별키
  const identity = await resolveIdentity();

  // ③ 네이티브 Storage 실동작 확인 (write → read → 비교)
  const stamp = `${Date.now()}`;
  await storage.setItem(KEYS.sdkSelfTest, stamp);
  const readBack = await storage.getItem(KEYS.sdkSelfTest);
  const storageOk = readBack === stamp;
  console.log(`[toss-sdk][storage] round-trip ${storageOk ? 'OK' : 'FAILED'} (wrote=${stamp}, read=${readBack})`);

  const selfTest: SdkSelfTest = {
    userKey: identity.invalidCategory ? 'invalid-category' : identity.source === 'toss' ? 'ok' : 'fallback',
    safeArea: inToss ? 'ok' : 'fallback',
    storage: storageOk ? 'ok' : 'fallback',
    navigationBar: inToss ? 'ok' : 'fallback',
  };
  console.log('[toss-sdk] self-test =', selfTest);

  /**
   * 프로모션 리워드 훅 설치(★2026-08-26 laser, ★2026-08-29 harmonic·lastThread 도전 + 소급 기준선).
   * ★원본 게임(public/game/neon-thread-game.js)은 번들 «밖»의 정적 파일이라
   *   import 로 이을 수 없다. 전역 함수로 잇는다 — storage.ts 의
   *   `window.__nativeStorageMirror` 와 «같은» 방식이다(선례를 따른다).
   * ★게임보다 «먼저» 걸려야 한다. 여기는 게임 스크립트 동적 로드(sdk-boot.ts)
   *   보다 앞이므로 안전하다.
   */
  installPromoHook();

  return {
    identity,
    inToss,
    selfTest,
    dispose: () => {
      disposeSafeArea();
      disposeNav();
    },
  };
}

export { storage, KEYS } from './storage';
export { primeGameStorage, mirrorGameWrite, GAME_STORAGE_KEYS } from './storage';
export { pushBackHandler, exitMiniApp } from './navigationBar';
export { currentIdentity } from './identity';
export { isInToss } from './env';
export type { Identity } from './identity';

/**
 * 프로모션 리워드 4종(★2026-08-26 laser / ★2026-08-29 harmonic·lastThread «도전하기» / ★2026-09-01 skins10).
 *   laser      「레이저 주조소」 클리어 → 200원   (__ntPromoCourseClear)
 *   harmonic   「화음 종극」 플레이 시작 → 300원  (__ntPromoCourseEnter)
 *   lastThread 「최후의 실」 플레이 시작 → 500원  (__ntPromoCourseEnter)
 *   skins10    「스킨 10종 모으기」 → 50원        (__ntPromoSkins, 해금 개수 >= data-promo-skins10-need)
 * ⛔소급 금지(부팅 기준선 __ntPromoBaseline 은 «기록만») · 코드별 저장키 · 한계는 promotion.ts 주석에 있다.
 */
export {
  claimReward,
  claimEnterReward,
  claimSkinsReward,
  alreadyRewarded,
  installPromoHook,
  recordKeyFor,
  PROMO_COURSE_INDEX,
  LEGACY_LASER_KEY,
  LEGACY_LASER_CODE,
} from './promotion';
export type { PromoOutcome, PromoSlot } from './promotion';
