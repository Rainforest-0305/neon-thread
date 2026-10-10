/**
 * 웹 전용 Toss SDK 배럴 대체 shim (브라우저 / GitHub Pages / MS Store 용).
 *
 * ── 왜 존재하는가 ───────────────────────────────────────────────────────────
 * `src/toss/index.ts`(및 그 아래 서브트리)는 `@apps-in-toss/web-framework` /
 * `@apps-in-toss/bridge-core` 를 import한다. 미니앱 전용 SDK 4종 부트스트랩
 * 코드가 웹/스토어 산출물에 그대로 섞여 들어갈 이유가 없다(광고·계측과 달리
 * 이 파일 자체엔 실 ID 리터럴은 없지만, 코드 존재 자체가 "토스 SDK 참조"로
 * 읽혀 심사 리스크가 된다 — 땅따먹기 선례와 같은 판단).
 *
 * ── 어떻게 갈아끼우는가 ─────────────────────────────────────────────────────
 * vite.config.ts 의 shim 플러그인이 `src/toss/index.ts` 로 해석되는 import 를
 * 이 파일로 되돌린다.
 *   vite build              → 이 shim   (웹 / 스토어)
 *   vite build --mode toss  → 진짜 SDK  (`ait build` 가 이 모드로 부른다 — 반드시 유지)
 *
 * ── 타입 드리프트 방지 ──────────────────────────────────────────────────────
 * 모든 export 는 진짜 모듈의 타입(`typeof RealToss.*`)을 붙인다. 원본 시그니처가
 * 바뀌면 이 파일이 컴파일 에러로 터진다. `import type` 이라 런타임엔 완전히
 * 제거된다(프레임워크가 딸려오지 않는다).
 */
import type * as RealToss from '../toss';

export const isInToss: typeof RealToss.isInToss = () => false;

// ── ③ Storage (localStorage 백엔드, 실storage.ts 와 같은 NS 접두사) ─────────────
const NS = 'neon:'; // src/toss/storage.ts 와 반드시 동일 — 다르면 웹/토스 간 저장 키가 어긋난다.

function localGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function localSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota / private mode — 무시 */
  }
}

export const storage: typeof RealToss.storage = {
  async getItem(key: string): Promise<string | null> {
    return localGet(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    localSet(key, value);
  },
  async removeItem(key: string): Promise<void> {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  },
};

export const KEYS: typeof RealToss.KEYS = {
  sdkSelfTest: `${NS}sdkSelfTest`,
  gameMirrorPrefix: `${NS}game.mirror.`,
} as const;

/** 원본 게임이 실제 쓰는 localStorage 키. storage.ts 와 값이 다르면 컴파일 에러. */
export const GAME_STORAGE_KEYS: typeof RealToss.GAME_STORAGE_KEYS = ['neonThread_v3'] as const;

/** 웹에는 네이티브 미러가 없다 — localStorage 가 유일한 저장소라 프라이밍할 대상이 없다. */
export const primeGameStorage: typeof RealToss.primeGameStorage = async () => {};

/** 게임의 persist() 가 window 훅으로 부른다 — 웹에선 미러링할 네이티브가 없어 무시. */
export const mirrorGameWrite: typeof RealToss.mirrorGameWrite = () => {};

// ── ④ 뒤로가기 스택 (원본과 동일 동작 — 토스 밖 분기 그대로) ────────────────────
type BackHandler = Parameters<typeof RealToss.pushBackHandler>[0];
const backHandlers: BackHandler[] = [];

export const pushBackHandler: typeof RealToss.pushBackHandler = (handler) => {
  backHandlers.push(handler);
  return () => {
    const i = backHandlers.indexOf(handler);
    if (i >= 0) backHandlers.splice(i, 1);
  };
};

function handleBack(): void {
  for (let i = backHandlers.length - 1; i >= 0; i--) {
    try {
      if (backHandlers[i]!() === true) return;
    } catch (err) {
      console.warn('[toss-web][nav] back handler threw:', err);
    }
  }
}

/** 웹에는 닫을 미니앱이 없다 — 원본도 토스 밖에서는 no-op 이다. */
export const exitMiniApp: typeof RealToss.exitMiniApp = async () => {};

/* ── ① 식별키 — ★2026-09-10 «자체 생성 ID 제거»(src/toss/identity.ts 와 같은 판단) ──────
   웹/스토어 빌드에는 토스 브릿지가 없으므로 신원이랄 게 없다. 예전에는 여기서도 `local-<uuid>` 를
   만들어 localStorage 에 영구 저장했는데, 그 값을 읽는 코드가 «없었다»(전수 grep). 그래서 만들지 않는다.
   ⇒ 스토어 신고의 「데이터 수집 없음」과 산출물이 이 지점에서도 일치한다. 옛 값은 부팅 때 한 번 지운다. */
const LEGACY_LOCAL_ID_KEY = `${NS}localAnonId`;
let cached: RealToss.Identity | null = null;

function localIdentity(): RealToss.Identity {
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_ID_KEY);
  } catch {
    /* noop */
  }
  return { userKey: '', source: 'local', invalidCategory: false };
}

export const currentIdentity: typeof RealToss.currentIdentity = () => cached;

// ── 부트스트랩 ──────────────────────────────────────────────────────────────
export const initTossSdk: typeof RealToss.initTossSdk = async () => {
  console.log('[toss-web] boot (web/store build — Toss SDK not bundled)');

  const onPop = () => handleBack();
  window.addEventListener('popstate', onPop);

  cached = localIdentity();

  const stamp = `${Date.now()}`;
  await storage.setItem(KEYS.sdkSelfTest, stamp);
  const storageOk = (await storage.getItem(KEYS.sdkSelfTest)) === stamp;

  return {
    identity: cached,
    inToss: false,
    selfTest: {
      userKey: 'fallback',
      safeArea: 'fallback',
      storage: storageOk ? 'ok' : 'fallback',
      navigationBar: 'fallback',
    },
    dispose: () => {
      window.removeEventListener('popstate', onPop);
    },
  };
};

// ── 프로모션 리워드 (★2026-08-26) ───────────────────────────────────────────
/**
 * 웹/GitHub Pages/MS스토어에는 «프로모션 자체가 없다». 토스 포인트는 토스 앱
 * 안에서만 존재한다. 그래서 항상 'unsupported' 로 닫는다.
 *
 * ★이 shim 이 «반드시» 필요하다(땅따먹기에서 실제로 터뜨려 확인했다):
 *   shim 에 export 가 없으면 웹 빌드가 rollup 단계에서 그대로 실패한다 —
 *     `"claimReward" is not exported by "src/toss-web/index.ts"`
 *   ⚠️`tsc --noEmit` 은 이걸 «통과»시킨다. tsc 는 `src/toss` 원본을 보지만
 *     웹 번들은 vite alias 로 이 shim 을 쓰기 때문이다. 타입체크만 믿으면
 *     웹 채널이 조용히 깨진 채로 나간다.
 * ★installPromoHook 은 no-op 이다 — 전역 훅을 걸어도 부를 SDK 가 없다.
 *   웹 번들에는 grantPromotionReward 가 «0건이어야 정상»이다.
 */
export const claimReward: typeof RealToss.claimReward = async () => 'unsupported';
export const alreadyRewarded: typeof RealToss.alreadyRewarded = async () => false;
export const installPromoHook: typeof RealToss.installPromoHook = () => {};
export const PROMO_COURSE_INDEX: typeof RealToss.PROMO_COURSE_INDEX = 2;

export type { TossRuntime, SdkSelfTest, Identity, PromoOutcome } from '../toss';
