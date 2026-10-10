/**
 * 네온스레드 — 부팅 엔트리 (index.html 이 로드하는 유일한 모듈 스크립트)
 *
 * 이 파일이 하는 일:
 *   1. src/toss (게임 필수 SDK 4종 통합 부트스트랩) 가동 — 사용자 식별키·
 *      Safe Area·네이티브 Storage self-test·내비게이션 바 back/home 배선.
 *      전부 절대 throw 하지 않는다(src/toss/index.ts 참고) — 토스 밖(로컬
 *      dev)에서도 폴백으로 동작한다는 걸 스모 바운스 세션에서 Playwright 로
 *      실측했고(레시피 §11 재사용), 이 프로젝트에서도 동일 검증을 반복한다.
 *   2. 종료 확인 모달 배선(G3) — src/toss 의 pushBackHandler 위에 얹는다.
 *   3. 원본 게임의 localStorage(persist/load) 을 네이티브 Storage 로
 *      미러링하는 훅 노출 + 프라이밍(await, 게임 스크립트 주입 전에 완료돼야
 *      한다 — src/toss/storage.ts 의 주석 참고).
 *   4. 원본 게임 스크립트(public/game/neon-thread-game.js, 원본 index.html
 *      의 <script> 내용을 그대로 옮긴 것 + persist() 1줄 패치)를 동적으로
 *      주입해 실행한다.
 *
 * ★ 게임 로직 자체는 이 파일에 없다. 원본 게임이 이미 완성돼 있고, 미션
 *   지시가 "게임 코드는 그대로 두고 래핑만"이기 때문이다.
 */
import { initTossSdk, primeGameStorage, mirrorGameWrite, GAME_STORAGE_KEYS } from './toss';
import { installAdGateOnDocument, hydrateAdCounter } from './toss/interstitialAd';
import { installExitConfirm } from './exitConfirmUi';
import { installPrivacyLink } from './privacyLink';

declare global {
  interface Window {
    /** public/game/neon-thread-game.js 의 패치된 persist() 가 호출하는 훅. */
    __nativeStorageMirror?: (key: string, value: string) => void;
  }
}

function injectGameScript(): void {
  const script = document.createElement('script');
  script.src = '/game/neon-thread-game.js';
  script.onerror = () => {
    console.error('[sdk-boot] failed to load /game/neon-thread-game.js');
  };
  document.body.appendChild(script);
}

async function boot(): Promise<void> {
  // 1+2. SDK 4종 부트스트랩 + 종료확인 모달 배선.
  //    initTossSdk() 는 절대 throw 하지 않지만(내부 전부 safeBridge/safeSync),
  //    혹시 모를 예상 밖 예외까지 여기서 한 번 더 막는다 — 이게 실패해도
  //    게임 자체는 반드시 떠야 한다(injectGameScript 는 아래에서 별도로 돈다).
  try {
    const runtime = await initTossSdk();
    console.log('[sdk-boot] toss sdk ready:', runtime.selfTest);
  } catch (e) {
    console.error('[sdk-boot] initTossSdk() threw unexpectedly:', e);
  }
  installExitConfirm();
  // ★2026-08-23 개인정보처리방침 링크 라벨 배선(Chief 지시) — DOM 관측만
  // 하는 순수 UI 훅이라 게임 스크립트 주입 전/후 어디에 둬도 안전하다.
  // exitConfirmUi 바로 다음(같은 "wrapper 전용 UI" 부류)에 배치했다.
  installPrivacyLink();

  // 3. 네이티브 Storage 미러 훅 노출 + 프라이밍.
  //    게임 스크립트가 실행되기 전에 완료돼야 하므로 여기서 await 한다.
  //    primeGameStorage 는 내부적으로 safeBridge(3초 타임아웃)를 쓰므로
  //    네이티브가 응답을 안 줘도 무한 대기하지 않는다.
  //    ★ 3-a 광고 카운터 하이드레이트를 «같이» await 한다(v2 신규, DF-3).
  //      - 광고 카운터는 게임 세이브와 «다른 키»(neonthread.ads.v1)라 primeGameStorage
  //        가 복원해 주지 않는다. raw localStorage 만 쓰던 v1 은 미니앱 WebView 가
  //        저장소를 비울 때마다 0 으로 리셋됐고, 「첫 판 제외」 규칙 때문에
  //        «매 세션 첫 판이 무조건 무광고»가 됐다.
  //      - ★Promise.all 로 «병렬»이다. 브릿지 왕복이 직렬로 늘어나지 않는다
  //        (둘 다 safeBridge 3초 상한이라 최악의 부팅 지연이 3초 그대로 유지된다).
  //      - hydrateAdCounter() 는 절대 throw 하지 않는다(실패 시 {0,false}로 시작).
  window.__nativeStorageMirror = mirrorGameWrite;
  await Promise.all([primeGameStorage(GAME_STORAGE_KEYS), hydrateAdCounter()]);

  // 3-b. 전면광고 게이트 설치 — ★반드시 injectGameScript() «전»이어야 한다.
  //    결과 화면 버튼(btnRetry·btnNext·btnToCourses)·일시정지 버튼(btnRestart·btnQuit)·
  //    btnPlay·#stageGrid 는 index.html 에 «정적»으로 있고 게임 스크립트는 아래에서
  //    «주입»된다. 여기서 리스너를 먼저 달아야 게임 리스너보다 앞선다
  //    (게임 쪽 addEventListener 는 neon-thread-game.js L1825~1837).
  //    ★★ 그 보증은 «capture 가 아니라 이 순서»다 — 정적 버튼은 리스너가 버튼
  //      자기 자신에 달려 AT_TARGET 이고, AT_TARGET 에서는 등록 순서가 전부다.
  //      아래 injectGameScript() 를 이 위로 옮기면 게이트가 «조용히» 깨진다.
  //    ★ 원본 게임 파일은 «한 글자도» 고치지 않는다. 자세한 설계는 toss/interstitialAd.ts.
  //    ★ v2 변경 — 부팅 경로의 isSupported() 가드를 «없앴다»(설계 정본 §7).
  //      광고를 못 쓰는 환경에서도 «판 계수»는 돌아야 하기 때문이다. 계수가 멈추면
  //      나중에 광고가 켜졌을 때 위상이 통째로 어긋난다. isSupported 는 이제
  //      preload()/show() «안»에서만 본다 — 광고를 안 띄우면 가로채기도 안 하므로
  //      결과 화면 버튼은 100% 원래대로 동작한다(회귀 검증 완료).
  try {
    installAdGateOnDocument();
  } catch (e) {
    // 광고 때문에 게임이 안 뜨면 안 된다. 삼키고 계속한다.
    console.error('[sdk-boot] installAdGate failed (게임은 계속 진행):', e);
  }

  // 4. 원본 게임 스크립트 실행.
  injectGameScript();
}

void boot();
