/**
 * 게임 필수 SDK ① — 사용자 식별키
 *
 * 미적용 시 앱인토스 심사 반려 사유다. 절대 다른 식별자(디바이스 ID, 자체
 * 생성 UUID)를 토스 사용자 키 대신 쓰지 않는다.
 * ★2026-09-10 — 토스 밖·실패 시 쓰던 «자체 생성 로컬 익명 ID» 를 제거했다(아래 LEGACY_LOCAL_ID_KEY 주석).
 *   이제 토스 키가 없으면 userKey 는 빈 문자열이고, source='local' 로만 구분한다.
 *
 * ── 두 채널을 모두 시도하는 이유 (bridge.ts 참고) ────────────────────────────
 *   웹 경로에서 getAnonymousKey/getUserKeyForGame 은 서로 다른 네이티브
 *   메서드다. 신규 이름(getAnonymousKey)을 3초 타임아웃으로 먼저 시도하고,
 *   실패하면 레거시 이름(getUserKeyForGame)으로 폴백한다 — 어느 쪽이 살아
 *   있든 뚫린다.
 *
 * 출처/변경: 트랙 K 스모 바운스(sumo-bounce) src/toss/identity.ts 를 그대로
 * 가져와(레시피 §11) 로컬 ID 저장 키 네임스페이스만 이 프로젝트('neon:')로
 * 바꿨다.
 */
import { getUserKeyForGame, getAnonymousKey } from './bridge';
import { safeBridge, isInToss } from './env';
import { storage } from './storage';

/**
 * ★2026-09-10 — «자체 생성 UUID 폴백을 제거했다». 이 키는 이제 «지우기만» 한다.
 *
 * ── 왜 지우나 (코드 실측, 2026-09-10) ────────────────────────────────────────
 *   토스 키를 못 받으면 `local-<uuid>` 를 만들어 네이티브·localStorage 에 «영구 저장»했다.
 *   그런데 그 값을 «읽는» 코드가 없었다:
 *     · `Identity.userKey` 의 «값»을 읽는 곳 = 이 파일의 console.log 3줄뿐
 *     · `toss/index.ts` 는 `identity.source`·`invalidCategory` 만 보고 'ok'|'fallback'|'invalid-category' 를 만든다
 *     · `currentIdentity()` 는 export 돼 있지만 «호출부 0건»(src·game js 전수 grep)
 *   ⇒ 쓰지도 않는 기기 식별자를 만들어 두기만 한 것이다. 고지 항목을 늘리는 대신 «만들지 않는다».
 *   ⇒ 그리고 이 제거로 privacy.html 의 「세션(메모리) 내에서만 보관하고 별도 저장소에 기록하지 않습니다」가
 *     비로소 «사실»이 된다(그 전에는 이 폴백이 저장하고 있었다 — 문서와 코드가 어긋난 상태였다).
 *
 * ⛔토스 식별키 호출(getAnonymousKey → getUserKeyForGame)은 «그대로» 둔다 — 게임 필수 SDK ① 이고 심사 대상이다.
 *   제거한 것은 「토스가 못 줄 때 우리가 대신 만들던 ID」뿐이다.
 */
const LEGACY_LOCAL_ID_KEY = 'neon:localAnonId';

export type IdentitySource = 'toss' | 'local';

export interface Identity {
  /** 토스가 발급한 가명 해시. ★토스 키가 없으면 «빈 문자열»이다(자체 ID 를 만들지 않는다). */
  userKey: string;
  source: IdentitySource;
  /** 토스 브릿지가 카테고리 미설정을 반환했는가 (콘솔 설정 필요 신호) */
  invalidCategory: boolean;
}

let cached: Identity | null = null;
let legacyPurged = false;

/** 옛 버전이 저장해 둔 로컬 ID 를 «파기»한다. 부팅당 1회, 실패해도 무해. */
function purgeLegacyLocalId(): void {
  if (legacyPurged) return;
  legacyPurged = true;
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_ID_KEY);
  } catch {
    /* 사파리 프라이빗 등 — 무시 */
  }
  // 네이티브 저장소 쪽(토스 안에서만 동작). fire-and-forget.
  void storage.removeItem(LEGACY_LOCAL_ID_KEY);
}

/** 토스 키가 없을 때의 신원. ⛔식별자를 «만들지도 저장하지도» 않는다. */
function localIdentity(invalidCategory = false): Identity {
  purgeLegacyLocalId();
  return { userKey: '', source: 'local', invalidCategory };
}

/**
 * 사용자 식별키를 확보한다. 앱 부팅 시 1회 호출하고 결과를 캐시한다.
 * 절대 throw 하지 않는다 — 실패해도 게임은 떠야 한다.
 */
export async function resolveIdentity(): Promise<Identity> {
  if (cached) return cached;

  /* ★옛 자체 식별자 파기는 «분기 전에» 한다(2026-09-10, Codex 리뷰 P2-7 수정).
     ⛔예전에는 폴백(=토스 키 실패) 경로에서만 지웠다. 토스 키를 정상적으로 받는 «대다수 기기»에서는
       옛 값이 그대로 남아, 방침의 「앱 실행 시 삭제합니다」가 거짓이 됐다. 성공·실패 어느 쪽이든 지운다. */
  purgeLegacyLocalId();

  if (!isInToss()) {
    cached = localIdentity();
    console.log('[toss-sdk][identity] not in Toss — 식별자를 만들지 않는다(source=local)');
    return cached;
  }

  const modern = await safeBridge('getAnonymousKey', () => getAnonymousKey(), undefined);
  if (modern && modern !== 'ERROR' && modern.type === 'HASH') {
    cached = { userKey: modern.hash, source: 'toss', invalidCategory: false };
    console.log('[toss-sdk][identity] getAnonymousKey ok, userKey=', cached.userKey);
    return cached;
  }

  const legacy = await safeBridge('getUserKeyForGame', () => getUserKeyForGame(), undefined);
  if (legacy && legacy !== 'ERROR' && legacy !== 'INVALID_CATEGORY' && legacy.type === 'HASH') {
    cached = { userKey: legacy.hash, source: 'toss', invalidCategory: false };
    console.log('[toss-sdk][identity] getUserKeyForGame ok, userKey=', cached.userKey);
    return cached;
  }

  if (legacy === 'INVALID_CATEGORY') {
    console.error(
      '[toss-sdk][identity] INVALID_CATEGORY — 토스 콘솔의 앱 카테고리가 게임이 아닙니다. ' +
        '콘솔 설정을 고쳐야 사용자 식별키를 받을 수 있습니다.'
    );
    cached = localIdentity(true);
    return cached;
  }

  console.warn('[toss-sdk][identity] Toss user key unavailable — 자체 식별자를 만들지 않고 진행한다');
  cached = localIdentity();
  return cached;
}

/** 이미 확보된 식별자(부팅 이후에만 유효). 부팅 전이면 null. */
export function currentIdentity(): Identity | null {
  return cached;
}
