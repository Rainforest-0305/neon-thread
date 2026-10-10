/**
 * `@apps-in-toss/web-framework` · `@apps-in-toss/bridge-core` 패키지 자체를
 * 가로채는 «catch-all» 스텁 — 웹/스토어 빌드 전용.
 *
 * ── 왜 필요한가(개별 모듈 shim 과 무엇이 다른가) ────────────────────────────
 * `src/toss/index.ts`(barrel) · `src/toss/interstitialAd.ts` · `src/toss/analytics.ts` ·
 * `src/skinTrial.ts` 는 각각 전용 shim 으로 «통째로» 치환된다(리터럴 ID 가
 * 소스에 있어서 alias 만으로는 안 지워지기 때문). 하지만 `titleBanner.ts` 는
 * `@apps-in-toss/web-framework` 의 `TossAds` 를 «직접» import하면서도 리터럴
 * ID 가 없다(지면ID는 index.html data-ad-group 속성에서 읽는다) — 그래서 이
 * 파일 하나는 굳이 통째로 안 갈아끼워도 된다, 이 패키지 alias 만으로 충분하다.
 * 이 스텁은 «혹시 모를» 다른 직접 import(현재도 navigationBar.ts/safeArea.ts/
 * storage.ts 가 있으나 barrel shim 경유라 web 그래프엔 안 걸린다 — 방어선).
 *
 * 전부 안전한 no-op/미지원 반환이다 — 실제 네트워크 호출 0, 실 ID 참조 0.
 */

function noop(): void {}
function falseFn(): boolean {
  return false;
}

export const TossAds = {
  attachBanner: Object.assign(() => ({ destroy: noop }), { isSupported: falseFn }),
  initialize: async (_opts?: unknown) => {
    void _opts;
  },
};

/**
 * 친구 공유 리워드(contactsViral) — 웹/스토어 빌드에는 «없다».
 * moduleId 는 index.html 속성이라 소스에 리터럴이 없고(titleBanner 의 TossAds 와 같은 사정),
 * vite 가 그 속성을 비우므로 shareReward.ts 는 설정을 못 읽어 조용히 끝난다.
 * 이 스텁은 «혹시라도» 호출됐을 때를 위한 방어선이다 — 이벤트를 아무것도 쏘지 않는다 ⇒ 지급 0.
 */
export function contactsViral(_params: unknown): () => void {
  void _params;
  return () => {};
}

export const SafeAreaInsets = {
  get: async () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  subscribe: (_cb: unknown) => {
    void _cb;
    return () => {};
  },
};

export const Storage = {
  async getItem(_key: string): Promise<string | null> {
    return null;
  },
  async setItem(_key: string, _value: string): Promise<void> {},
  async removeItem(_key: string): Promise<void> {},
};

export const loadFullScreenAd = Object.assign(
  (args: { onError: (e: unknown) => void }) => {
    setTimeout(() => args.onError(new Error('web build: ads disabled')), 0);
    return () => {};
  },
  { isSupported: falseFn }
);

export const showFullScreenAd = Object.assign(
  (args: { onError: (e: unknown) => void }) => {
    setTimeout(() => args.onError(new Error('web build: ads disabled')), 0);
    return () => {};
  },
  { isSupported: falseFn }
);

export async function eventLog(_p: unknown): Promise<void> {
  void _p;
}

/**
 * 토스 푸시 알림 동의(requestNotificationAgreement) — 웹/스토어 빌드에는 «없다».
 * 실 호출부(src/pushAgreement.ts)는 pushUi.ts 와 함께 REDIRECTS 로 통째 치환되므로 웹 그래프에 안 걸린다.
 * 이 스텁은 «혹시라도» 다른 모듈이 직접 import 했을 때의 방어선 — 즉시 onError 로 닫고 해제 함수만 돌려준다(동의 0).
 */
export function requestNotificationAgreement(args: { onError?: (e: unknown) => void | Promise<void> }): () => void {
  setTimeout(() => {
    try {
      args && typeof args.onError === 'function' && void args.onError(new Error('web build: push agreement unavailable'));
    } catch {
      /* noop */
    }
  }, 0);
  return () => {};
}

// attendance.ts 가 직접 import 한다(서버시각 보정, 리터럴 없음) - 웹에서는
// isInToss() 가 shim 버렉(barrel index.ts) 에서 항상 false 라 이 함수 자체가 불리지 않지만,
// import 대상으로는 존재해야 번들러가 가능하다.
export async function getServerTime(): Promise<number | undefined> {
  return undefined;
}

export const graniteEvent = {
  addEventListener: (_type: string, _cb: unknown) => {
    void _type;
    void _cb;
    return () => {};
  },
};
export const tdsEvent = {
  addEventListener: (_type: string, _cb: unknown) => {
    void _type;
    void _cb;
    return () => {};
  },
};
export const partner = {
  addAccessoryButton: async (_opts: unknown) => {
    void _opts;
  },
};

export function createAsyncBridge(_opts?: unknown): unknown {
  void _opts;
  return null;
}
