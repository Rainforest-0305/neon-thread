/**
 * 전면광고(인터스티셜) 게이트 v2 — 「네온 스레드」(neon-thread).
 *
 * ═══ v1 → v2 에서 «무엇이» 바뀌었나 ═══
 *   v1 은 「결과 화면 버튼 click」 안에서만 판을 셌다.
 *   → 그 버튼을 «안 누르는» 경로(일시정지→다시하기 / 일시정지→코스목록 / 키보드)가
 *     전부 «0판»으로 취급됐고, 반대로 「결과→코스목록(btnToCourses)」은
 *     «판이 아닌데» 세고 있었다(과다 계수).
 *
 *   v2 는 「계수」와 「노출」을 «분리»한다.
 *     계수(count) = 판이 «끝났다»는 신호 3종
 *        ① #scrResult 의 hidden «해제»  (결과 화면 등장 = endRun 완료)
 *        ② btnRestart 클릭 (일시정지 → 다시하기)   ← 판을 «버린다»
 *        ③ btnQuit    클릭 (일시정지 → 코스목록)   ← 판을 «버린다»
 *     노출(show)  = «플레이 중이 아닌» 시점 7곳(아래 GATE_NODES 참조)
 *
 * ═══ ★ 왜 ①이 「한 판당 정확히 1회」인가 (전부 실측) ═══
 *   · showScreen("scrResult") 는 neon-thread-game.js:1692 «전 파일 유일».
 *     호출자는 showResult() 하나, 그 호출자는 endRun():518 하나.
 *   · endRun() 은 :500 `if(state==="result")return;` 로 재진입이 «봉쇄»돼 있다.
 *   · applyLang 경로의 showResultTextsOnly(:1737)는 showScreen 을 «안 부른다»
 *     → 언어를 바꿔도 오카운트가 없다.
 *   · pauseGame(:1762)은 `if(state!=="playing")return;` 이고 endRun 후엔 state="result" 다
 *     → 한 판이 「결과 화면」과 「pause 포기」 «양쪽에 걸릴 수 없다» = 중복 계수 구조적 0.
 *   · 여기에 더해 finalizeRun() 자체가 «멱등»이다(아래 참조). 이중 방어.
 *
 * ═══ ★ btnToCourses 는 «세지 않는다» (v1 결함 정정) ═══
 *   결과 화면 → 코스 목록은 «판이 아니다». 그 판은 ①에서 이미 세어졌다.
 *   과다 계수는 누락보다 나쁘다(광고가 규정보다 자주 뜬다). 그래서 «노출 전용»이다.
 *   btnRetry·btnNext 도 같은 이유로 «노출 전용 + 판 시작 표시»로 바뀌었다.
 *
 * ═══ ★ «기각한 후보»와 기각 사유 (지우지 마라 — 되돌릴 자리다) ═══
 *   ① B안 「document.body 의 playing 클래스 add 를 MutationObserver 로 관측」 — 기각
 *      · 기존 기각 사유는 「classList.add 가 «이미 있는 토큰»일 때 발화하는지 미확인」이었다.
 *        ★[실측 2026-08-14, Chromium] «미확인»이 아니라 «발화한다» — 이미 있는 토큰을 add ×5 →
 *          attributes 레코드 «5건». 없는 토큰을 remove ×5 → «5건».
 *          즉 「레코드가 왔다」 ≠ 「상태가 변했다」. B안은 «판 시작이 아닌데» 발화한다.
 *      · ★그리고 이쪽이 «결정적» 사유다: body.playing 은 startRun() «안»에서 붙는다(game.js:480).
 *        관측 시점엔 게임이 «이미 돌고 있다». 거기서 광고를 띄우면 「플레이 중 광고 금지」 위반이고,
 *        순서를 바꿀 방법이 없다(게임 js 를 고치지 않는 한).
 *      → 「더 간단해 보인다」고 되돌리지 마라. 간단한 쪽이 «금지사항»을 밟는다.
 *      ※ 같은 실측이 A안에도 적용된다 — 그래서 이 파일의 옵저버는 «레코드를 세지 않고»
 *        콜백에서 «정착된 DOM 을 다시 읽어» 가시성 «전이»만 센다(아래 (c) 참조).
 *   ② btnToCourses 계수 — «제거». 결과 화면 → 코스 목록은 «판이 아니다».
 *      그 판은 결과 화면이 «뜬 순간» 이미 세어졌다. v1 은 여기서 한 번 더 세어
 *      「판이 아닌데 광고 위상이 앞당겨지는」 과다 계수를 만들었다.
 *      → 「이탈 버튼인데 왜 안 세지?」 하고 다시 넣지 마라. 노출 지점으로는 «살아 있다».
 *   ③ MIN_PROGRESS(「1수」 같은 진행량 조건) — 도입 «안 함».
 *      distance·score·collected 가 전부 게임 js IIFE «지역변수»라 게임 js 를 고쳐야 한다.
 *      「게임 js 0줄」이 더 비싸다(스모에서 같은 이유로 철회된 선례).
 *   ④ 「판 시작」을 화면 가시성 전이(전 화면 hidden ⇒ 플레이 중)로 잡는 안 — 도입 «안 함».
 *      resumeGame() 도 같은 전이를 만들어(hideAll, game.js:1773) 「재개」와 「새 판」이
 *      구분되지 않는다. 시작 버튼 5곳으로 잡는 편이 모호성이 «0»이다.
 *
 * ═══ ★ 원본 게임 파일은 «한 글자도» 고치지 않는다 ═══
 *   훅은 (a) 정적 DOM 버튼의 click 리스너, (b) #stageGrid 위임 리스너,
 *   (c) #scrResult 의 class 변화를 보는 MutationObserver — 전부 «DOM 관측»이다.
 *
 * ═══ ★★ 「게임보다 먼저 잡는」 보증의 «진짜» 근거 (v1 주석 정정) ═══
 *   v1 주석은 그 이유를 「capture」라고 적었다. 그건 «틀렸다».
 *   정적 버튼 6종은 리스너가 «버튼 자기 자신»에 달리므로 이벤트 단계가 AT_TARGET 이고,
 *   AT_TARGET 에서는 capture/bubble 구분 없이 «등록 순서»대로 실행된다(DOM 표준).
 *   → 실제 보증은 「sdk-boot.ts 가 injectGameScript() «전»에 이 파일을 설치한다」는 것뿐이다.
 *   ⛔ injectGameScript() 를 installAdGateOnDocument() «위»로 옮기면 capture 를 남겨둬도
 *      게이트가 «조용히» 깨진다(광고가 영영 안 뜨고 에러도 안 난다). 순서를 지켜라.
 *   ※ 예외: #stageGrid 위임 리스너는 «조상»에 달리므로 capture 가 실제로 보증을 만든다
 *     (조상 capture 는 항상 target 리스너보다 먼저 실행된다).
 *
 * ═══ 세이브 안전 ═══
 *   게임 세이브 키는 `neonThread_v3`(storage.ts GAME_STORAGE_KEYS). «무접촉».
 *   광고 카운터는 v1 과 «같은 키»(`neonthread.ads.v1`)를 그대로 쓰고, 그 JSON «안에»
 *   debt 필드만 더한다 → 기존 사용자 누적 판수가 «키 이동 없이» 그대로 보존된다.
 *
 * ═══ ★ 「게이트가 아직 살아 있는가」 판정 체크리스트 ═══
 *   이 게임엔 광고 게이트 «뒤에» 다른 트랙(시작화면 배너 · 터널 진동 수정)이 얹힌다.
 *   특히 진동 수정은 neon-thread-game.js 를 «직접» 고치는 유일한 건이다.
 *   그걸 얹은 «뒤» 다음 6가지를 확인하면 게이트 생존을 판정할 수 있다.
 *   ⛔「빌드가 됐다」·「게임이 뜬다」는 판정 근거가 «아니다» — 게이트는 조용히 죽는다.
 *
 *   C1. game.js 에서 아래 5개 «식별자»가 그대로인가 (하나라도 바뀌면 훅이 죽는다)
 *       showScreen("scrResult")  /  hideAll() 의 classList.add("hidden")
 *       showScreen() 의 classList.remove("hidden")  /  #stageGrid 카드의 class="card"·"locked"
 *       버튼 id 7종: btnPlay btnRetry btnNext btnToCourses btnRestart btnQuit + #stageGrid
 *   C2. `grep -n "classList" public/game/neon-thread-game.js` 결과에
 *       «hidden 을 건드리는 줄이 hideAll/showScreen 2줄뿐»인가 (새 줄이 생기면 헛계수 위험)
 *   C3. sdk-boot.ts 에서 installAdGateOnDocument() 가 injectGameScript() «위»에 있는가
 *   C4. index.html 의 결과/일시정지 섹션이 여전히 `class="screen ... hidden"` 으로 «시작»하는가
 *   C5. `node _adverify/v2/build.mjs` 가 «패치 9종 전부 1건 일치»로 통과하는가
 *       (소스가 바뀌어 패치가 안 먹으면 여기서 죽는다 = 양성대조가 죽은 채 초록불 나는 사고 방지)
 *   C6. `python _adverify/v2/verify.py` 가 EXIT=0 인가
 *       ★특히 SUMMARY 의 `positive_control(9종)` 이 OK 인지 «먼저» 봐라.
 *         그게 FAIL 이면 나머지 초록은 «전부 무의미»하다.
 *
 * ☠ 못 막는 것 [미확인]
 *   · isSupported() 의 «실기기» 반환값. 이건 실기기에서만 확정된다.
 *   · 키보드로만 시작한 판(Space/KeyR)을 일시정지에서 버리는 경로 → «안 센다».
 *     시작 시각을 못 재서 최소 자격을 판정할 수 없기 때문이다. 모바일 미니앱엔
 *     키보드가 없으므로 실사용 영향은 없다고 본다 [추정].
 */
// ★ 이 프로젝트는 «웹 래핑»이라 RN 패키지(@apps-in-toss/framework)를 쓰면
//   vite 가 react-native 를 끌어와 빌드가 죽는다(피고지고 실측 EXIT=1).
//   웹 배럴(@apps-in-toss/web-framework)이 web-bridge 를 재수출하며, 거기에
//   loadFullScreenAd/showFullScreenAd 가 «공식 export» 로 실재한다
//   (실측: node_modules/@apps-in-toss/web-bridge/dist/index.d.ts L849·L856).
//   ★ 두 함수의 «반환값은 구독 해지 함수»다(같은 d.ts: `) => () => void`).
//     v1 은 이걸 버렸다 — v2 는 재시도 전에 «반드시» 호출한다.
import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { storage } from './storage';
/* ★날짜 규칙은 «하나»다(lib/daykey 배포 원본). 여기서 두 번째 규칙을 만들면 리워드 원장과 하루가 어긋난다. */
import { kstDateKey, nowMs } from '../lib/daykey';

/* ─────────────────────── 상수 — «한 곳»에 모은다 ─────────────────────── */

/**
 * ═══ ★ 2026-08-11 «운영 ID» 상태다 (Partner 지시) ═══
 *   지면: 「네온 스레드」 전면형 · adFormat INTERSTITIAL · state ENABLED
 *
 * ★★★ 절대 금지 — 이 값이 박힌 번들을 «로컬에서 렌더하지 마라».
 *   `granite dev`·브라우저·헤드리스(Playwright 포함) «전부» 금지.
 *   실 광고단위를 등록되지 않은 매체에서 호출하는 것은 «계정 중단 사유»다.
 *   → 이 상태의 검증은 «번들 정적 검사»만 한다.
 *   → 동작 회귀는 «SDK 스텁 + 테스트 ID 본»으로 본다(_adverify/v2/).
 */
const AD_GROUP_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX';

/** 몇 판마다 띄울지. 「2판마다」 = President 지시. */
const AD_EVERY = 2;

/**
 * 광고 카운터 저장 키 — 게임 세이브 키(neonThread_v3)와 «명확히 다르게» 짓는다.
 * ★ v1 과 «같은 키»다. 새 키를 파면 기존 누적 판수가 통째로 0 이 된다.
 *   v2 는 이 키의 JSON «안에» debt 필드를 더할 뿐이다(스키마 상위호환).
 * ⛔ GAME_STORAGE_KEYS 에 «넣지 마라» — 거긴 게임 세이브 미러링 전용이다.
 */
const AD_STORAGE_KEY = 'neonthread.ads.v1';

/** load 콜백이 «아예 안 올» 때의 상한. 넘으면 실패로 친다(v3: 이 시간이 곧 유저가 스크림을 보는 최대 시간). */
const LOAD_TIMEOUT_MS = 5000;

/**
 * ★DF-4: show() 타임아웃 «분리». v1 은 5초짜리 하나가 show 에 걸려 있었다
 *   → 5초 뒤 finish() → 버튼 재발화 → startRun() → «광고가 떠 있는 뒤에서 게임이 진행».
 *     v1 스스로 파일 상단에 「플레이 중 금지 위반」이라 적어놓은 상태였다.
 *   SHOW_OPEN_TIMEOUT_MS 는 광고가 «열리지 않을» 때만 발동한다(show/impression 오면 해제).
 *   SHOW_HARD_CAP_MS 는 열린 뒤의 안전망 — 사실상 발동하지 않는다.
 * ★ 원복은 이 «두 상수»만 고치면 된다.
 */
const SHOW_OPEN_TIMEOUT_MS = 7000;
const SHOW_HARD_CAP_MS = 180000;

/* ─────────────── 모듈 간 «계약» — 이벤트 이름 (2026-08-14 신설) ───────────────
 * ★배너 모듈이 이 이름을 듣는다 — 바꾸면 «조용히» 깨진다.
 *
 * 왜 이벤트인가 (규율 8 — 「왜」를 정확히)
 *   [실측] btnPlay 는 v2 의 노출 지점이다(설계 정본 §5 의 「다음 판 시작 직전」).
 *   [실측] 광고를 띄울 때 이 파일은 stopImmediatePropagation() 으로 게임 핸들러를 «막는다».
 *          → 게임의 showScreen() 이 «안 돌고», 그래서 #scrTitle 에 hidden 이 «안 붙는다».
 *   [실측] 시작화면 배너는 「#scrTitle 에 hidden 이 붙을 때」 destroy 되는 설계다.
 *   ⇒ 「시작하기」 탭 시 배너가 살아 있는 채로 전면광고가 뜬다 = «2중 노출».
 *   [추정] 2중 광고 노출은 정책 위반 소지가 있다.
 *
 *   ⛔배너 모듈을 import 하지 «않는다» — import 하면 모듈 결합이 생기고 «머지 순서»에
 *     종속된다. 이벤트는 import 0 · 머지 순서 무관 · 서로의 코드를 몰라도 된다.
 *
 *   계약
 *     nt:ad-will-show  광고를 «실제로 호출하기 직전»에만 1회.
 *                      ⛔빚이 없거나 미준비라 «스킵»할 때는 «쏘지 않는다».
 *     nt:ad-dismissed  광고가 끝난 직후 «정확히 1회». 성공·실패·타임아웃 «어느 경로»로
 *                      끝나든 온다(show() 의 finished 가드가 그걸 보장한다).
 */
const EV_AD_WILL_SHOW = 'nt:ad-will-show';
const EV_AD_DISMISSED = 'nt:ad-dismissed';
/**
 * ★2026-09-10 리워드 모듈(src/shieldAd.ts · src/resultBonus.ts)이 «리워드 광고를 실제로 표시한 뒤» 쏜다.
 *   detail.screen = 그때 보이던 화면 id('scrTitle' | 'scrResult'). 그 화면이 «아직 보이는 동안» 전면형은 요청조차 하지 않는다
 *   (Codex 전략 「리워드 완료 뒤 같은 결과 화면에서 전면형을 연속 노출하지 않는다」 + Partner 「요청 자체를 하지 않는다」).
 *   빚(adPending)은 소비하지 않는다 — 화면이 바뀌면 다음 합법 지점에서 정상 처리(DF-2 유지).
 */
const EV_REWARD_SHOWN = 'nt:reward-shown';

/** 이벤트 발신은 «절대 throw 하지 않는다». 광고 때문에 게임이 죽으면 안 된다. */
function emitAdEvent(name: string): void {
  try {
    document.dispatchEvent(new CustomEvent(name));
  } catch {
    /* CustomEvent 미지원·document 부재 — 삼킨다 */
  }
}

/**
 * 계측(⑤, 2026-08-22) — 광고 실패 경로. ★import 를 «쓰지 않는다» — window
 * 훅(analyticsBoot.ts 가 배선)만 부른다. storage 모듈 import 처럼 새 import 를
 * 추가하면 _adverify/v2/build.mjs 의 상대경로 재작성 로직(sub() 호출)을 같이
 * 늘려야 해서(esbuild --bundle 이 새 모듈을 해석해야 함) 검증 스크립트에
 * 결합이 생긴다. window 훅은 그 결합이 «없다»(analyticsBoot.ts 가 없어도
 * typeof 가드로 조용히 무시된다 — 이 파일의 다른 모든 실패 처리와 같은 관례).
 * ⛔개인정보 없음 — kind/reason 은 전부 고정 열거값 문자열이다.
 */
function trackAdFail(reason: string): void {
  try {
    const w = window as unknown as { __neonTrack?: (name: string, params?: Record<string, unknown>) => void };
    if (w.__neonTrack) w.__neonTrack('ad_request_fail', { kind: 'interstitial', reason });
  } catch {
    /* 계측 실패가 광고 흐름을 막으면 안 된다 */
  }
}

/**
 * ★v3(2026-09-10) 실패 백오프 — Partner 「광고 시청률 개선안」(12번) 지시값 30→60→120초.
 *   로드 실패(타임아웃·onError·no-fill) 뒤 그 시간 동안은 합법 지점이 와도 «요청하지 않는다»(빚은 유지).
 *   ⛔영속화 금지(세션 메모리). 표시까지 간 요청은 카운터를 0 으로 되돌린다.
 *   (v2 의 PRELOAD_BACKOFF_MS [5s,15s,45s,…] 와 MAX_PRELOAD_FAILS 는 프리로드와 함께 폐지 — 아래 v3 주석 참고)
 */
const RETRY_BACKOFF_MS = [30000, 60000, 120000];

/**
 * ★최소 자격 — 「네온 실측」으로 정한 값. 스모/피고지고 값을 복사한 게 «아니다».
 *
 * [실측] 「한 판」이 «물리적으로» 끝날 수 있는 최소 시간:
 *   · 죽어서 끝나는 최단 경로 = startRun 의 invuln 1.1s(:475)
 *       + 피격마다 invuln 1.5s(:487) × (lives-1)
 *       + 사망연출 dying 1.05s(:489, :673 에서 «원본 dt»로 감소)
 *     lives = DIFFS[diff].lives = 4/3/3 (:233)
 *     → 보통·어려움 = 1.1 + 1.5×2 + 1.05 = «5.15초» / 쉬움 = 6.65초
 *   · 완주로 끝나는 최단 경로 = ∫ dx / (baseSpeed·(1+0.3·x/L))  (:677, :680)
 *     = L/(0.3·spd0)·ln(1.3) → 1코스(len 15000, spd 196) ≈ 67초,
 *       부스트 1.42배(:678)를 «내내» 받아도 ≈ 47초
 *   ⇒ 결과 화면에 도달한 판은 «항상» 5초를 넘는다 → 결과 화면 경로엔 최소 조건이 «불필요».
 *
 * [실측] 반면 「일시정지 → 다시하기/코스목록」은 «즉시» 가능하다.
 *   startRun → pauseGame(state==="playing"이면 바로) → btnRestart 는 1~2초면 한 바퀴다.
 *   → 이 경로만 놔두면 «연타로 광고를 뽑는» 것이 구조적으로 가능하다(스모와 «다르다»).
 *   ⇒ 그래서 최소 조건을 «pause 포기 경로에만» 건다.
 *
 * [실측] 「1수」에 해당하는 진행 값(distance·score·collected)은 게임 js IIFE 안의
 *   «지역변수»다. 밖에서 읽으려면 게임 js 를 고쳐야 한다 → «도입하지 않는다»
 *   (스모에서 같은 이유로 조건이 철회된 선례. 「게임 js 0줄」이 더 비싸다).
 *   유일하게 밖에서 보이는 진행 값은 세이브(neonThread_v3)의 runs/prisms 인데,
 *   그건 endRun 에서만 갱신되므로 «버려진 판»에는 값이 없다 — 쓸모없다.
 *
 * ═══ ★ 3000 «이라는 값»의 근거 — [실측]과 [추정]을 갈라서 적는다 ═══
 *   이 값은 「측정해서 나온 상수」가 «아니다». 측정된 것은 값이 아니라 «안전 밴드»다.
 *
 *   [실측] 하한 = 1332 ms
 *          진짜 game.js 에서 「btnPlay → Escape → btnRestart」를 실제 입력 3회로
 *          «최대한 빨리» 돌렸을 때의 한 사이클(브라우저 왕복 포함).
 *
 *   ★★★ 이 조건의 «한계» — Partner 지시로 원문 그대로 박아 둔다. 지우지 마라 ★★★
 *     「스크립트 한계 47.7ms — 어떤 시간 임계값도 «자동화 방어가 아니다». 사람 연타만 막는다」
 *     [실측] 한 태스크 안에서 btnPlay→Escape→btnRestart 를 연속 실행하면 47.7 ms 였다.
 *            MIN_PLAY_MS 를 얼마로 올리든 «스크립트»는 그 사이에 대기만 넣으면 통과한다.
 *     ⛔그러니 이 상수를 「어뷰징 방어」로 «부르지 마라». 이건 「사람의 연타」만 막는다.
 *       자동화까지 막으려면 시간이 아니라 «다른 축»(서버 검증 등)이 필요하다 — 여기엔 없다.
 *       나중에 「자동화도 막히는 줄」 알 사람이 나온다. 그 오해를 막으려고 이 문단이 있다.
 *   [실측] 상한 = 5150 ms — 「정당한 판」이 끝날 수 있는 물리적 최소(위 계산).
 *          임계값이 이걸 넘으면, 훗날 MIN_PLAY_APPLIES_TO_RESULT 를 켰을 때
 *          «진짜로 끝난 판»이 안 세어진다. 그래서 이 위로는 «절대» 올리지 마라.
 *   [추정] ⇒ 안전 밴드 (1332, 5150) 안에서 «중앙에 가깝게» 3000 을 골랐다.
 *          2000 도 밴드 안이라 «틀린 값이 아니다». 3000 을 고른 것은 양쪽 여유를
 *          최대화하려는 «판단»이지 측정 결과가 아니다 — 그래서 [추정]으로 남긴다.
 *
 * ═══ ★ 「President 가 바꾸라 하면 어디를 고치나」 — 상수 «각각 1개»로 끝난다 ═══
 *   차등을 «끄고 싶다»(모든 경로에서 조건 없이 세기) → MIN_PLAY_MS = 0
 *      [실측] t1 변종으로 확인: 즉시 pause→다시하기가 0판 → «1판»으로 바뀐다.
 *   차등을 «없애고 결과화면에도 걸고 싶다»      → MIN_PLAY_APPLIES_TO_RESULT = true
 *      [실측] t2 변종으로 확인: 즉시 사망이 1판 → «0판»으로 바뀐다.
 *   임계값만 조정                                → MIN_PLAY_MS 숫자만 (밴드 1332~5150 안에서)
 *   ⛔두 상수를 «합치지 마라». 합치면 「임계값 조정」과 「적용 범위 변경」이 한 노브가 돼
 *     하나를 바꿀 때 다른 하나가 딸려 바뀐다.
 *
 * ═══ ★ 왜 「경로별 차등」인가 — 이 형태는 설계 정본에 «없던» 것이다 (규율 8) ═══
 *   정본은 「최소 자격」을 하나의 조건으로 뒀다. 네온에서 그걸 «전 경로»에 걸면
 *   결과 화면 경로까지 시간 검사를 타는데, 그 경로는 «이미 물리적으로» 5.15초를
 *   넘으므로 검사가 «아무것도 막지 못하면서» 실패 지점만 하나 늘린다
 *   (시각 오차·백그라운드 스로틀링으로 «정당한 판»을 떨어뜨릴 위험만 생긴다).
 *   반대로 pause 이탈은 1.3초면 한 바퀴라 «막을 것이 실재»한다.
 *   ⇒ 「막을 것이 있는 경로에만 건다」가 차등의 이유다. 일관성보다 실측이 우선(Partner).
 *   ★한 판이 「결과 화면」과 「pause 포기」에 «동시에» 걸릴 수 없음이 구조적으로 보장되므로
 *     (endRun → state="result", pauseGame 은 state==="playing" 에서만) 차등이 «겹침»을 만들지 않는다.
 *
 * ★ 상수 «2개». 하나만 고쳐도 의미가 바뀌게 분리했다.
 */
const MIN_PLAY_MS = 3000;
/** 결과 화면 경로에 최소 조건을 «적용할지». 위 실측대로 기본은 false(=면제). */
const MIN_PLAY_APPLIES_TO_RESULT = false;

/* ══════════════════════════════════════════════════════════════════════════
 * ★★ 전면형 «정책 가드» 3종 (2026-09-10 신설 — Partner 결정 ①, 레인 A(뱀 키우기)와 «같은 판정 기준»)
 *
 * ── 왜 이제 넣나 ─────────────────────────────────────────────────────────
 *   공통 지시서 §3 은 이 셋을 「기존 코드에 이미 있는 것을 «유지»한다」로 적었다. 그런데 ★코드에 «없었다».
 *   있는 것은 AD_EVERY(2)·첫 판 제외·MIN_PLAY_MS 뿐이다. 네온은 한 판이 짧아(최단 5.15초, 코스 완주 47초+)
 *   빠르게 연속 플레이하면 세션 60초·10분 간격·일 3회를 «전부» 넘긴다.
 *   ⇒ 이번 레인의 목표(전면형 시청률 38.2%→60%)의 «전제»다. 정책 위반으로 지면이 제한되면 노출이 0 이 된다.
 *
 * ── 왜 보수적인 쪽인가 ────────────────────────────────────────────────────
 *   이 값을 넣으면 전면형 노출이 준다([추정] 30~50%). 반대로 안 넣으면 위반 상태가 계속된다.
 *   계정·지면 제한은 «비가역»이고 노출 감소는 «되돌릴 수 있다» ⇒ 되돌릴 수 있는 쪽을 고른다(Partner 확정).
 *   ★완화는 아래 상수 세 개로 끝난다: MIN_SESSION_AGE_MS 0 · MIN_GAP_MS 0 · DAILY_SHOW_CAP 0(=무제한).
 *
 * ── 「요청 전 가드」 ────────────────────────────────────────────────────────
 *   v3 는 요청이 wantsAd() 통과 «뒤»에만 나가므로, 이 가드를 wantsAd() 에 넣는 것만으로 «요청도 0»이 된다
 *   (Partner 지시: 가드 통과가 확정된 뒤에만 요청. 요청 뒤 차단 구조 금지).
 *
 * ── 「상한 밖」 광고도 이 가드를 받는다 ─────────────────────────────────────
 *   리워드 일일 상한 3회의 «밖»에 둔 스킨 해금·출석 2배(Partner 결정 ② 승인)는 «일 3회 카운트 제외»라는 뜻이지
 *   정책 예외가 아니다. 다만 그 둘은 «리워드»라 전면형 정책(간격·세션)의 대상이 아니고, 대신 선택형·연타 잠금·
 *   백오프·리워드 홀드를 받는다. 전면형과 리워드가 같은 순간 겹치지 않게 하는 것은 rewardAdBusy() 가드다.
 * ══════════════════════════════════════════════════════════════════════════ */

/** 세션 시작 후 이 시간 안에는 «0회». 0 이면 규칙 없음. */
const MIN_SESSION_AGE_MS = 60_000;
/** 전면형 사이 최소 간격. 0 이면 규칙 없음. */
const MIN_GAP_MS = 600_000;
/** 하루 최대 «표시» 수. 0 이면 무제한. */
const DAILY_SHOW_CAP = 3;

/** 이 세션(앱 실행)이 시작된 시각. ⛔모듈 로드 시각이다 — 새로고침·재실행이 세션의 경계다. */
const sessionStartedAt = Date.now();
/** 검사기 전용 — 세션 나이·마지막 표시 시각을 앞으로 미는 오프셋(?debug=1). 운영에서는 0 이다. */
let guardClockOffset = 0;
/** 마지막으로 전면형을 «띄운» 시각(ms). 저장본에서 복원한다. */
let lastShownAt = 0;
/** 노출을 센 KST 날짜와 그날 표시 수. */
let shownDay = '';
let shownToday = 0;

/** 자정(KST)을 넘겼으면 오늘 몫을 0 으로. */
function rollDay(): void {
  const t = kstDateKey(nowMs());
  if (shownDay !== t) {
    shownDay = t;
    shownToday = 0;
  }
}

export interface AdGuardResult {
  ok: boolean;
  why: string;
  sessionAgeMs: number;
  sinceLastMs: number;
  shownToday: number;
}

/**
 * 정책 가드 판정. ok=false 면 «요청도 표시도» 하지 않는다.
 * ⛔`?ads=1`(always)은 노출 경로 점검용이라 가드를 건너뛴다(운영 경로가 아니다).
 */
export function adGuards(now: number = Date.now()): AdGuardResult {
  rollDay();
  const sessionAgeMs = now - sessionStartedAt + guardClockOffset;
  const sinceLastMs = lastShownAt ? now - lastShownAt + guardClockOffset : Number.POSITIVE_INFINITY;
  const base = { sessionAgeMs, sinceLastMs: lastShownAt ? sinceLastMs : -1, shownToday };
  if (MIN_SESSION_AGE_MS > 0 && sessionAgeMs < MIN_SESSION_AGE_MS) return { ok: false, why: 'session_start', ...base };
  if (MIN_GAP_MS > 0 && sinceLastMs < MIN_GAP_MS) return { ok: false, why: 'interval', ...base };
  if (DAILY_SHOW_CAP > 0 && shownToday >= DAILY_SHOW_CAP) return { ok: false, why: 'daily_cap', ...base };
  return { ok: true, why: '', ...base };
}

/** 전면형을 «띄웠다»고 기록한다(간격·일 상한의 근거). 표시 호출 시점에 부른다 — 보수적인 쪽. */
function noteShown(): void {
  rollDay();
  lastShownAt = Date.now();
  shownToday += 1;
  persist();
}

/* ───────────────────── 게이트 노드 정의 (경로 표와 1:1) ───────────────────── */

/**
 * count : 이 클릭이 「판 종료」인가 (plays += 1 후보)
 * start : 이 클릭이 「판 시작」인가 (시작 시각 기록 — 최소 자격 판정용)
 * show  : 이 클릭이 «합법 노출 지점»인가
 *
 * ★ 실측 출처
 *   index.html L274~276  : btnRetry · btnNext · btnToCourses (결과 화면, 정적)
 *   index.html L295~297  : btnResume · btnRestart · btnQuit  (일시정지, 정적)
 *   index.html L206      : btnPlay                            (타이틀, 정적)
 *   index.html L232      : #stageGrid                         (코스 카드 «컨테이너»만 정적)
 *   game.js  L1825~1837  : 게임 쪽 리스너가 붙는 자리
 */
interface NodeSpec {
  readonly id: string;
  readonly count: boolean;
  readonly start: boolean;
  readonly show: boolean;
}
const GATE_NODES: readonly NodeSpec[] = [
  // 결과 화면 이탈 — 주 노출 경로. 계수는 이미 #scrResult 등장에서 끝났다.
  { id: 'btnRetry', count: false, start: true, show: true },
  { id: 'btnNext', count: false, start: true, show: true },
  { id: 'btnToCourses', count: false, start: false, show: true }, // ★계수 «제거»됨(v1 과다)
  // 일시정지 이탈 — 판을 «버린다». 여기서 «세고», 여기서 띄운다(플레이 중 아님).
  { id: 'btnRestart', count: true, start: true, show: true },
  { id: 'btnQuit', count: true, start: false, show: true },
  // 판 «시작 직전» — 설계 정본 §5 의 합법 노출 지점 ②.
  { id: 'btnPlay', count: false, start: true, show: true },
];
/** #stageGrid 의 코스 카드는 «동적 생성»이라 getElementById 가 불가 → 위임으로 잡는다. */
const STAGE_GRID_ID = 'stageGrid';
const STAGE_CARD_SPEC: NodeSpec = { id: STAGE_GRID_ID, count: false, start: true, show: true };
/** 결과 화면 컨테이너 — 이 섹션의 hidden 해제가 「판 종료」 주 신호다. */
const RESULT_SCREEN_ID = 'scrResult';

/* ─────────────────────────── 카운터 상태 ─────────────────────────── */

/** 단조 증가하는 «판 수». ★이 값을 올리는 코드는 finalizeRun() «단 한 곳»뿐이다. */
let plays = 0;
/**
 * ★★★ DF-2 — «boolean» 이다.
 *   「정수 카운터로 만들면 빚이 쌓여 매판 광고가 터진다」
 *   (Partner 원문. 이 줄을 지우지 마라.)
 *   못 띄운 광고는 «1개까지만» 밀린다. 다음 합법 지점에서 소비된다.
 */
let adPending = false;
/** 하이드레이트 완료 여부 — 완료 전 persist() 가 0 을 덮어쓰는 것을 막는다. */
let hydrated = false;

/** 진행 중인 판. null = 진행 중인 판이 «없거나 시작 시각을 모른다». */
let runActive: { startedAt: number } | null = null;

interface Counter {
  plays: number;
  debt: boolean;
  /** ★2026-09-10 추가 — 정책 가드(간격·일 상한)의 근거. 옛 값에는 «없다» → 0/'' 로 읽힌다 = 무손실 이관. */
  lastShownAt: number;
  shownDay: string;
  shownToday: number;
}

function parseCounter(raw: string | null): Counter | null {
  if (raw == null) return null;
  try {
    const o = JSON.parse(raw) as { plays?: unknown; debt?: unknown; lastShownAt?: unknown; shownDay?: unknown; shownToday?: unknown };
    const n = typeof o?.plays === 'number' && Number.isFinite(o.plays) && o.plays >= 0 ? Math.floor(o.plays) : 0;
    const at = typeof o?.lastShownAt === 'number' && Number.isFinite(o.lastShownAt) && o.lastShownAt > 0 ? Math.floor(o.lastShownAt) : 0;
    const day = typeof o?.shownDay === 'string' && o.shownDay.length <= 10 ? o.shownDay : '';
    const cnt = typeof o?.shownToday === 'number' && Number.isFinite(o.shownToday) && o.shownToday >= 0 ? Math.min(999, Math.floor(o.shownToday)) : 0;
    // v1 값(`{"plays":n}`)에는 debt 가 «없다» → 0 으로 읽힌다 = 무손실 이관.
    return { plays: n, debt: o?.debt === 1 || o?.debt === true, lastShownAt: at, shownDay: day, shownToday: cnt };
  } catch {
    return null;
  }
}

function localRead(): string | null {
  try {
    return window.localStorage.getItem(AD_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * ★DF-3 — 부팅 시 1회. «네이티브 Storage» 에서 카운터를 복원한다.
 *   storage.ts 원문: 「미니앱 WebView 의 localStorage 는 영속을 보장하지 않는다」.
 *   세이브는 그 보호를 받는데 광고 카운터만 raw localStorage 였다
 *   → 세션마다 0 으로 리셋되면 「첫 판 제외」 규칙 때문에 «매 세션 첫 판은 무조건 무광고»가 된다.
 *
 * ★ 키는 v1 과 «같다». 그래서 이관에 «복사 단계가 없다» — 손실 가능성이 구조적으로 0.
 * ★ 절대 throw 하지 않는다. 실패하면 {0, false} 로 시작한다.
 */
export async function hydrateAdCounter(): Promise<void> {
  try {
    const [nativeRaw, localRaw] = await Promise.all([
      storage.getItem(AD_STORAGE_KEY).catch(() => null),
      Promise.resolve(localRead()),
    ]);
    const a = parseCounter(nativeRaw);
    const b = parseCounter(localRaw);
    // plays 는 «단조 증가»다 → 둘 중 큰 쪽이 최신이다. 동률이면 네이티브(영속본)를 믿는다.
    const pick = a == null ? b : b == null ? a : a.plays >= b.plays ? a : b;
    if (pick) {
      // ★경합 방어 — 하이드레이트는 «단조»다.
      //   정상 부팅에서는 게이트가 hydrate «후»에 설치되므로 이 경합은 안 난다
      //   (sdk-boot.ts 순서). 그래도 순서가 뒤집히거나 미래에 누가 순서를 바꿔도
      //   「기존 유저의 누적 판수가 0 으로 리셋되는」 최악은 구조적으로 못 일어나게 한다.
      plays = Math.max(plays, pick.plays);
      adPending = adPending || pick.debt;
    }
    /* ★정책 가드 값은 «pick 과 무관하게 두 저장소를 모두» 본다 (2026-09-10 Codex 리뷰 P1-2 수정).
       ⛔예전에는 plays 로 고른 «한쪽»의 가드 값만 썼다 — 네이티브 plays 가 크고 로컬에 더 최근/더 많은
         표시 기록이 있으면 그 기록이 통째로 버려져 «하루 상한과 10분 간격이 되감겼다»
         (Codex 실측: 네이티브 2회·1시간 전 / 로컬 3회·1초 전 → shownToday=2·guard.ok=true 로 복원).
         가드를 넣은 의미가 사라지는 경로라 여기서 «최댓값 병합»으로 못박는다.
       ★날짜가 오늘이 아닌 값은 무시한다 — 어제 수치를 오늘로 끌어오지 않는다. */
    const today = kstDateKey(nowMs());
    for (const c of [a, b]) {
      if (!c) continue;
      lastShownAt = Math.max(lastShownAt, c.lastShownAt);
      if (c.shownDay === today) {
        shownDay = today;
        shownToday = Math.max(shownToday, c.shownToday);
      }
    }
  } catch {
    /* 광고 카운터가 부팅을 막으면 안 된다 */
  } finally {
    hydrated = true;
  }
}

/** 카운터를 «양쪽»(localStorage + 네이티브)에 쓴다. fire-and-forget. */
function persist(): void {
  if (!hydrated) return;
  try {
    void storage.setItem(AD_STORAGE_KEY, JSON.stringify({ plays, debt: adPending ? 1 : 0, lastShownAt, shownDay, shownToday }));
  } catch {
    /* 저장 실패는 삼킨다 — 광고가 덜 뜰 뿐, 게임은 계속돼야 한다 */
  }
}

/* ─────────────── 리워드 홀드 (★2026-09-10) ─────────────── */

/** 리워드 광고가 표시된 화면 id. «그 화면이 떠나기 전»까지만 전면형 요청 0. */
let rewardScreenId: string | null = null;
let heldTracked = false;
let rewardHoldObs: MutationObserver | null = null;

function releaseHold(): void {
  rewardScreenId = null;
  heldTracked = false;
  try {
    rewardHoldObs?.disconnect();
  } catch {
    /* noop */
  }
  rewardHoldObs = null;
}

/**
 * ★홀드는 «이번 화면 1회»다 — 화면이 떠나는 «순간» 푼다(에지 트리거).
 *
 * ⛔게으른 판정(클릭할 때만 「지금 그 화면이 보이나」를 확인)으로는 «영구 홀드»가 된다:
 *   결과 화면에서 2배를 보고 → 「다시 하기」(홀드로 전면형 스킵) → 새 판 → «같은 id 의» 결과 화면이 다시 뜬다
 *   → 클릭 시점에 #scrResult 가 또 보이므로 홀드가 계속 참 ⇒ 그 세션의 전면형이 «영영» 안 뜬다.
 *   에러도 로그도 없이 수익만 0 이 되는 종류의 결함이다.
 *   [2026-09-10 실측 — verify_reward_headless.py RC4 가 이 상태를 잡아 수정했다.
 *    검사 공백 자체는 Codex GPT-6 Astra 적대적 리뷰가 지적: 「2배 완료 뒤 재시작한 다음 결과에서
 *    전면형이 다시 가능한지는 검사하지 않습니다」]
 */
function onRewardShown(e: Event): void {
  try {
    const d = (e as CustomEvent<{ screen?: unknown }>).detail;
    const id = d && typeof d.screen === 'string' && d.screen ? d.screen : null;
    releaseHold();
    if (!id) return;
    const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
    if (!el) return;
    rewardScreenId = id;
    if (typeof MutationObserver === 'function') {
      rewardHoldObs = new MutationObserver(() => {
        if (el.classList.contains('hidden')) releaseHold();
      });
      rewardHoldObs.observe(el, { attributes: true, attributeFilter: ['class'] });
    }
  } catch {
    releaseHold();
  }
}

/**
 * 리워드를 본 화면이 «아직 보이는가». 위 옵저버가 1순위 해제 경로이고, 이건 2중 방어다
 * (MutationObserver 미지원·옵저버가 붙기 전 화면 전환 등). 어긋나면 홀드를 스스로 푼다.
 */
function rewardHoldsScreen(): boolean {
  if (!rewardScreenId) return false;
  try {
    const el = typeof document !== 'undefined' ? document.getElementById(rewardScreenId) : null;
    if (el && !el.classList.contains('hidden')) return true;
  } catch {
    /* DOM 접근 실패 = 홀드 해제 */
  }
  releaseHold();
  return false;
}

/* ─────────────────────────── 강제 옵션 ─────────────────────────── */

type ForceMode = 'off' | 'always' | 'normal';

function forceMode(): ForceMode {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('ads') === 'off') return 'off';
    if (q.get('ads') === '1') return 'always';
  } catch {
    /* URL 파싱 실패는 무시하고 기본 동작 */
  }
  return 'normal';
}

/**
 * 이번 판 종료에 광고를 띄울 차례인가(=빚을 질 차례인가).
 * ★ 첫 판은 제외한다 — plays 1 에서는 안 띄우고 2, 4, 6 … 에서 띄운다.
 */
export function shouldShow(count: number, mode: ForceMode = 'normal'): boolean {
  if (mode === 'off') return false;
  if (mode === 'always') return true;
  if (count < AD_EVERY) return false; // 첫 판 제외
  return count % AD_EVERY === 0;
}

/* ─────────────────────── 판 계수 — ★멱등성이 생명 ─────────────────────── */

/** 판이 «시작»했다고 표시한다(최소 자격 판정을 위한 시각 기록). */
function armRun(): void {
  runActive = { startedAt: Date.now() };
}

/**
 * ★한 판을 «정확히 한 번» 확정한다. 어디서 몇 번 불려도 안전.
 *
 * source
 *   'result'  = #scrResult 등장. 물리적으로 5.15초 이상 걸린 판이므로 «무조건 자격».
 *               시작 시각을 몰라도(키보드 시작 등) 센다 — 결과 화면 자체가 증거다.
 *   'abandon' = 일시정지에서 판을 버렸다. «시작 시각을 아는 경우에만» 센다.
 *               모르면 «세지 않는다» — 과다 계수가 누락보다 나쁘다(Partner).
 */
function finalizeRun(source: 'result' | 'abandon'): void {
  const r = runActive;
  runActive = null; // ★먼저 비운다. 아래에서 재진입해도 두 번 세지 않는다.
  if (source === 'abandon') {
    if (!r) return; // 시작 신호를 못 본 판 → 자격 판정 불가 → 계수 안 함
    if (Date.now() - r.startedAt < MIN_PLAY_MS) return; // 최소 자격 미달
  } else if (MIN_PLAY_APPLIES_TO_RESULT) {
    if (r && Date.now() - r.startedAt < MIN_PLAY_MS) return;
  }
  plays += 1; // ★★ plays 를 증가시키는 코드는 이 줄 «하나»뿐이다(grep 로 증명 가능)
  if (shouldShow(plays, 'normal')) adPending = true;
  persist();
}

/* ─────────────────────────── 광고 요청·표시 (★v3 2026-09-10 「요청 = 노출 시도」) ───────────────────────────
 *
 * ═══ v2 → v3 — 프리로드를 «폐지»한다 (Partner 「광고 시청률 개선안」 12번) ═══
 *   콘솔 실측(09-02~08) 네온 전면형 803 요청 → 307 노출(38.2%). 요청의 62% 가 노출이 안 됐다.
 *   v2 는 「미리 로드해 두고(preload) 합법 지점에 준비돼 있으면 띄운다」였다 — 부팅·판 시작·게이트 터치마다
 *   loadFullScreenAd 를 불렀고, 그 판이 「2판마다」에 안 걸리거나 유저가 떠나면 그 요청은 노출 없이 버려졌다
 *   (12번 문서 원인 분기 (a) 재요청 / (d) 요청 뒤 가드 차단 [추정]).
 *   v3 은 순서를 뒤집는다: 합법 클릭 → 가드 «전부» 통과 확정 → 그때 loadFullScreenAd → loaded → 즉시 showFullScreenAd.
 *   요청 1건 = 표시 시도 1건. 대가는 「다시 하기」 뒤 최대 LOAD_TIMEOUT_MS 의 대기 — 스크림(#ntAdWait)으로 알린다.
 *   ⛔「요청 뒤 차단」 구조를 다시 만들지 마라(Partner 지시). 가드는 요청 «앞»에만 있다. 프리로드를 되살리면
 *     시청률이 다시 40% 대로 떨어진다 — 되돌릴 땐 콘솔 「광고 시청」 수치를 먼저 보라.
 *
 *   가드(순서대로 — 하나라도 걸리면 요청 0, 버튼은 원래대로 통과):
 *     빚(adPending) 없음 → 리워드 홀드(같은 화면에서 리워드 광고를 봤다) → 미지원
 *     → 실패 백오프(30→60→120s) → 리워드 광고 진행 중(html[data-nt-reward-busy]) → 이 게이트 자체가 진행 중(연타 잠금)
 *   「숨김 중 요청 0」은 가드가 아니라 «구조»다: 요청은 합법 «클릭»에서만 나가고 타이머·폴링·프리로드가 없다.
 *   ⛔document.hidden 을 가드로 걸지 않는다 — 광고가 덮인 동안 문서가 hidden 이 되는 실기기 계약(verify_revive K)에서
 *     그 값이 클릭 시점에 남아 있으면 전면형이 «조용히» 영영 안 뜬다(요청 0 = 노출 0 = 수익 0, 에러 없음).
 */

/** 로드 또는 표시가 진행 중(연타 잠금). 이 동안 게이트 노드의 클릭은 «삼킨다»(첫 클릭이 끝나면 재발화된다). */
let inFlight = false;
let requestFails = 0;
/** 계측(⑤) — 「미지원」을 «한 번만» 찍는다(⛔매 호출 로그 금지 규율). */
let unsupportedTracked = false;
/** 실패 백오프 — 이 시각 전엔 요청하지 않는다. */
let nextRetryAt = 0;
let loadTimer: ReturnType<typeof setTimeout> | null = null;
/** ★loadFullScreenAd 의 «반환값 = 구독 해지 함수». v1 은 이걸 버렸다. */
let cancelLoad: (() => void) | null = null;
/** 늦게 온 콜백이 «다음» 시도를 오염시키지 않게 하는 토큰. */
let loadToken = 0;

/** 리워드 광고(skinTrial.loadAndShow)가 진행 중인가 — 같은 순간 전면형을 겹쳐 요청하지 않는다. */
function rewardAdBusy(): boolean {
  try {
    return typeof document !== 'undefined' && document.documentElement.getAttribute('data-nt-reward-busy') === '1';
  } catch {
    return false;
  }
}

/** 계측 — 요청 «전» 차단(헛요청 0 의 증거). reason 은 고정 열거값. */
function trackGuard(reason: string): void {
  try {
    const w = window as unknown as { __neonTrack?: (name: string, params?: Record<string, unknown>) => void };
    if (w.__neonTrack) w.__neonTrack('ad_guard_blocked', { kind: 'interstitial', reason });
  } catch {
    /* noop */
  }
}

function trackRequest(): void {
  try {
    const w = window as unknown as { __neonTrack?: (name: string, params?: Record<string, unknown>) => void };
    if (w.__neonTrack) w.__neonTrack('ad_request', { kind: 'interstitial' });
  } catch {
    /* noop */
  }
}

/* ── 대기 스크림 — 「로드→표시」 사이(≤ LOAD_TIMEOUT_MS) 유저에게 무슨 일이 있는지 알린다 ──
 * ⛔backdrop-filter 금지(게임 UI 규율). 불투명 알파 스크림 + 글자 + 스피너만. 애니메이션은 transform 만.
 * z-index 80 = 부활 제안(#ntRv)과 같은 층. 앱 모달(출석 99998 / 종료확인 99999) «아래». */
let waitEl: HTMLElement | null = null;
function waitText(): string {
  try {
    if ((document.documentElement.lang || '').toLowerCase().startsWith('en')) return 'Getting the ad ready';
  } catch {
    /* noop */
  }
  return '광고를 준비하고 있어요';
}
function showWait(on: boolean): void {
  try {
    if (typeof document === 'undefined') return;
    if (!on) {
      if (waitEl) waitEl.hidden = true;
      return;
    }
    if (!waitEl || !waitEl.isConnected) {
      const style = document.createElement('style');
      style.textContent =
        '#ntAdWait{position:fixed;z-index:80;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;' +
        'background:rgba(4,3,12,.78);color:#f5f3ff;font:700 15px/1.4 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}' +
        '#ntAdWait[hidden]{display:none}' +
        '#ntAdWait i{width:22px;height:22px;border-radius:50%;border:2px solid rgba(245,243,255,.25);border-top-color:#3ff2ff;animation:ntAdWaitSpin .7s linear infinite}' +
        '@keyframes ntAdWaitSpin{to{transform:rotate(360deg)}}' +
        '@media (prefers-reduced-motion:reduce){#ntAdWait i{animation:none}}';
      document.head.appendChild(style);
      waitEl = document.createElement('div');
      waitEl.id = 'ntAdWait';
      waitEl.setAttribute('role', 'status');
      waitEl.setAttribute('aria-live', 'polite');
      waitEl.innerHTML = '<i aria-hidden="true"></i><span id="ntAdWaitTxt"></span>';
      document.body.appendChild(waitEl);
    }
    const t = waitEl.querySelector('#ntAdWaitTxt');
    if (t) t.textContent = waitText();
    waitEl.hidden = false;
  } catch {
    /* 스크림 실패는 무해 */
  }
}

function clearLoadTimer(): void {
  if (loadTimer !== null) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
}

function disposeLoad(): void {
  const c = cancelLoad;
  cancelLoad = null;
  if (typeof c === 'function') {
    try {
      c();
    } catch {
      /* 해지 실패는 무시 */
    }
  }
}

function adsUsable(): boolean {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false; // 판정 자체가 실패하면 «광고를 포기»한다. 게임이 우선이다.
  }
}

/**
 * ★v3 핵심 — 가드를 «전부 통과한 뒤» 부른다. 로드 → (loaded) → 빚 소비 → 표시 → 끝나면 done().
 *   로드 실패·타임아웃이면 백오프를 걸고 done() — 버튼은 원래 동작으로 통과한다(빚은 유지, 다음 합법 지점).
 *   done 은 «정확히 한 번» 불린다.
 */
function requestAndShow(done: (refire?: boolean) => void): void {
  inFlight = true;
  showWait(true);
  disposeLoad(); // ★이전 구독 해지 — 누수/중복 이벤트 방지
  const token = ++loadToken;
  /* settled 가 중복 loaded·onError·타임아웃을 «한 번»으로 접는다(전면형은 리뷰 실측에서 이미 1회를 지켰다 —
     리워드 쪽 같은 결함(skinTrial 의 loadedOnce)과 대칭이므로 여기 근거를 남긴다). */
  let settled = false;
  const fail = (reason: 'timeout' | 'onError'): void => {
    if (settled || token !== loadToken) return;
    settled = true;
    clearLoadTimer();
    disposeLoad();
    requestFails += 1;
    nextRetryAt = Date.now() + RETRY_BACKOFF_MS[Math.min(requestFails, RETRY_BACKOFF_MS.length) - 1];
    trackAdFail(reason);
    showWait(false);
    inFlight = false;
    done();
  };
  loadTimer = setTimeout(() => fail('timeout'), LOAD_TIMEOUT_MS);
  trackRequest();
  try {
    const cancel = loadFullScreenAd({
      options: { adGroupId: AD_GROUP_ID },
      onEvent: (e) => {
        if (settled || token !== loadToken) return;
        if (e?.type === 'loaded') {
          settled = true;
          clearLoadTimer();
          disposeLoad();
          /* ★표시 «직전» 마지막 관문(2026-09-10, Codex 리뷰 P1-1 수정) — 로드가 도는 동안(최대 5초)
             유저가 키보드(Space·R)로 판을 시작했을 수 있다. 게임 js 의 keydown 은 게이트와 무관하게 살아 있다.
             그 상태에서 띄우면 «플레이 중 광고»가 된다 ⇒ 띄우지 않고, 빚도 그대로 두고,
             ⛔재발화도 하지 않는다(이미 판이 시작됐으므로 다시 시작시키면 한 판이 두 번 세어진다). */
          let playing = false;
          try {
            playing = typeof document !== 'undefined' && document.body.classList.contains('playing');
          } catch {
            playing = false;
          }
          if (playing) {
            trackGuard('left_screen');
            showWait(false);
            inFlight = false;
            done(false);
            return;
          }
          // ★빚 소비는 «표시 호출» 이 순간에만(DF-2). 표시까지 온 요청은 백오프를 푼다.
          adPending = false;
          requestFails = 0;
          nextRetryAt = 0;
          // ★정책 가드의 기준(마지막 표시 시각·오늘 표시 수). persist 는 이 안에서 한다.
          noteShown();
          emitAdEvent(EV_AD_WILL_SHOW);
          show(() => {
            inFlight = false;
            done();
          });
        }
      },
      onError: () => fail('onError'),
    });
    cancelLoad = typeof cancel === 'function' ? cancel : null;
  } catch {
    fail('onError');
  }
}

/* ─────────────────────────── 광고 표시 (★DF-4) ─────────────────────────── */

/**
 * 광고를 보여주고, «끝나면» done() 을 부른다.
 * 성공/실패/타임아웃 «어느 경우에도» done() 은 «정확히 한 번» 불린다 —
 * 그래야 유저가 광고에 갇히지 않는다.
 *
 * ★DF-4 — 타임아웃 «분리»
 *   openTimer : 광고가 «열리지 않을» 때만 발동(show·impression 이 오면 즉시 해제).
 *   capTimer  : 열린 뒤의 안전망. 여기서 풀려야 「광고 뒤에서 게임이 도는」 사고가 안 난다.
 */
function show(done: () => void): void {
  let finished = false;
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let capTimer: ReturnType<typeof setTimeout> | null = null;
  let cancelShow: (() => void) | null = null;

  const clearAll = (): void => {
    if (openTimer !== null) {
      clearTimeout(openTimer);
      openTimer = null;
    }
    if (capTimer !== null) {
      clearTimeout(capTimer);
      capTimer = null;
    }
  };

  // 계측(⑤) — reason이 있고 「정상 종료(dismissed)」가 «아니면» 실패로 찍는다.
  //   reason 생략(undefined) = 레거시 호출 안전망일 뿐 실사용 경로는 아래에서 전부 명시한다.
  const finish = (reason?: 'dismissed' | 'failedToShow' | 'onError' | 'open_timeout' | 'hard_cap'): void => {
    if (finished) return;
    finished = true;
    clearAll();
    if (typeof cancelShow === 'function') {
      try {
        cancelShow();
      } catch {
        /* 해지 실패는 무시 */
      }
      cancelShow = null;
    }
    showWait(false);
    if (reason && reason !== 'dismissed') trackAdFail(reason);
    // (v3) 「닫힌 뒤 다시 load」 프리로드는 하지 않는다 — 다음 합법 지점에서 가드 통과 뒤에만 요청한다.
    // ★«게임을 재개시키기 전»에 알린다(nt:ad-dismissed 계약 유지 — 듣는 모듈이 없어도 무해).
    //   finished 가드 덕에 성공·실패·타임아웃 어느 경로로 와도 «정확히 한 번»이다.
    emitAdEvent(EV_AD_DISMISSED);
    done();
  };

  openTimer = setTimeout(() => finish('open_timeout'), SHOW_OPEN_TIMEOUT_MS);
  capTimer = setTimeout(() => finish('hard_cap'), SHOW_HARD_CAP_MS);

  try {
    const cancel = showFullScreenAd({
      options: { adGroupId: AD_GROUP_ID },
      onEvent: (e) => {
        const type = e?.type;
        // 광고가 «열렸다» → openTimer 해제. 이제부터는 hard cap 만 남는다. 스크림은 광고가 덮으므로 내린다.
        if (type === 'show' || type === 'impression') {
          showWait(false);
          if (openTimer !== null) {
            clearTimeout(openTimer);
            openTimer = null;
          }
          return;
        }
        // dismissed / failedToShow 는 «끝»이다. clicked·requested 는 진행 중.
        if (type === 'dismissed') finish('dismissed');
        else if (type === 'failedToShow') finish('failedToShow');
      },
      onError: () => finish('onError'),
    });
    cancelShow = typeof cancel === 'function' ? cancel : null;
  } catch {
    finish('failedToShow');
  }
}

/* ─────────────────────────── 게이트 설치 ─────────────────────────── */

/**
 * 재발화 통과 플래그 — ★DF-5: «버튼별»이다.
 *   v1 은 전역 boolean 1개였다. 가로채는 버튼이 3개일 땐 «동기 재발화» 전제 하에
 *   안전했지만, v2 는 대상이 7곳(정적 6 + 동적 카드)으로 늘어난다.
 *   전역 1개면 A 버튼의 재발화 플래그가 B 버튼의 클릭에서 소비되는 «누출»이 가능하다.
 *   → WeakSet 으로 버튼 «자기 자신»에 붙인다. 동적 카드가 사라지면 GC 된다.
 */
const bypass = new WeakSet<object>();

/** 최소 클릭 타깃 인터페이스(테스트에서 목업 주입 가능하게). */
interface ClickNode {
  addEventListener: Function;
  click: Function;
}
interface GateEvent {
  target?: unknown;
  stopImmediatePropagation?: () => void;
  preventDefault?: () => void;
}

/** 테스트에서 주입할 수 있게 분리했다(브라우저에선 기본값이 그대로 쓰인다). */
export interface AdGateDeps {
  /** 「가드 통과 뒤 로드→표시」 대체(테스트용). done 은 정확히 한 번. done(false) = 원래 동작을 재발화하지 «말라». */
  requestAndShow?: (done: (refire?: boolean) => void) => void;
  mode?: ForceMode;
  /** #scrResult 대체(테스트용). */
  getResultScreen?: () => Element | null;
}

interface Runtime {
  requestAndShow: (done: (refire?: boolean) => void) => void;
  mode: ForceMode;
}

/**
 * 「지금 광고를 «요청»해도 되는가」 — v3 에서는 이 함수가 통과해야만 SDK 를 부른다(요청 = 노출 시도).
 * 순서가 곧 우선순위다. 어느 가드에 걸려도 빚(adPending)은 그대로 남는다(DF-2).
 */
function wantsAd(rt: Runtime): boolean {
  if (rt.mode === 'off') return false;
  if (rt.mode !== 'always' && !adPending) return false;
  /* ★정책 가드 3종(세션 60초·10분 간격·일 3회) — 요청 «전»에 본다. ?ads=1 은 점검용이라 건너뛴다. */
  if (rt.mode !== 'always') {
    const g = adGuards();
    if (!g.ok) {
      trackGuard(g.why);
      return false;
    }
  }
  if (rewardHoldsScreen()) {
    // 같은 화면에서 리워드 광고를 «이미» 봤다 — 전면형은 요청조차 하지 않는다(한 화면 «한 번만» 찍는다).
    if (!heldTracked) {
      heldTracked = true;
      try {
        const w = window as unknown as { __neonTrack?: (name: string, params?: Record<string, unknown>) => void };
        if (w.__neonTrack) w.__neonTrack('interstitial_held', { reason: 'after_reward', screen: rewardScreenId || '' });
      } catch {
        /* noop */
      }
    }
    return false;
  }
  if (!adsUsable()) {
    // 계측(⑤) — «조용히 스킵되던» 미지원 경로. 세션당 1회만. ★isSupported 는 «요청/표시»에만 건다(계수엔 안 건다).
    if (!unsupportedTracked) {
      unsupportedTracked = true;
      trackAdFail('unsupported');
    }
    return false;
  }
  if (Date.now() < nextRetryAt) {
    trackGuard('backoff');
    return false;
  }
  if (rewardAdBusy()) {
    trackGuard('reward_busy');
    return false;
  }
  return true;
}

/**
 * 한 번의 클릭을 처리한다. 모든 노드가 이 함수 하나를 공유한다
 * (경로별로 코드를 복제하면 「한 곳만 고쳐서 조용히 어긋나는」 사고가 난다).
 */
function handleClick(node: ClickNode, spec: NodeSpec, event: GateEvent, rt: Runtime): void {
  // ① 재발화로 들어온 클릭이면 «그대로 통과»시킨다(루프 방지).
  if (bypass.has(node)) {
    bypass.delete(node);
    if (spec.start) armRun(); // 광고가 끝난 «뒤»가 진짜 판 시작 시각이다
    return;
  }

  // ①-b (v3) 로드·표시가 진행 중이면 노출 지점 클릭은 «삼킨다»(연타 잠금). 첫 클릭이 끝나면 그 버튼이 재발화된다.
  //    ⛔여기서 원래 동작을 태우면 광고 뒤에서 게임이 흐른다(v1 의 「플레이 중 광고」 결함과 같은 형태).
  if (inFlight && spec.show) {
    event.stopImmediatePropagation?.();
    event.preventDefault?.();
    trackGuard('inflight_tap');
    return;
  }

  // ② 판 종료 신호면 «여기서» 센다(멱등).
  if (spec.count) finalizeRun('abandon');

  // ③ 노출 지점이 아니거나, 가드(빚·리워드 홀드·미지원·숨김·백오프·리워드 진행 중)에 걸리면 «가로채지 않는다».
  //    ★DF-2 — 여기서 빠져나가도 adPending 은 «그대로 남는다»(빚 미소비). ★요청도 0 이다(v3).
  if (!spec.show || !wantsAd(rt)) {
    if (spec.start) armRun();
    return;
  }

  // ④ 여기서부터 «가로챈다» — 가드 통과가 «확정»됐으므로 이제 요청한다(요청 = 노출 시도).
  event.stopImmediatePropagation?.();
  event.preventDefault?.();

  rt.requestAndShow((refire?: boolean) => {
    if (refire === false) return; // 로딩 중 판이 이미 시작됐다 — 재발화하면 한 판이 두 번 시작된다(P1-1)
    // ⑥ 광고가 끝나면 «같은 버튼»을 재발화 → 원래 동작이 실행된다.
    //    ★게임 로직을 복제하지 «않는다». 위임이다.
    //
    // ═══ ★★ 「동기 재발화가 삼켜진다」 건 — 네온은 «해당 없음»이다 (2026-08-14 실측) ═══
    //   스모 레인 보고: SDK 가 «동기»로 실패하면 finish() 가 «같은 태스크»에서 돌아
    //   node.click() 이 DOM 의 「click in progress」 플래그에 막혀 «통째로 삼켜진다».
    //   → 그쪽은 setTimeout(..., 0) 으로 고쳤다. 네온도 고쳐야 하는지 «측정»했다.
    //
    //   [실측] 갈린다 — «바깥 클릭이 무엇이었는지»에 따라 답이 다르다.
    //     · 바깥이 «사용자 탭»(실제 입력 이벤트)  → 재발화 «정상 실행».
    //       동기 실패 4종(throw · 동기 onError · 동기 failedToShow · 동기 dismissed)
    //       전부에서 원래 동작이 실행됐다(클릭 2회 = 가로채기 1 + 재발화 1).
    //     · 바깥이 «코드의 element.click()»      → 재발화 «삼켜짐»(원래 동작 0회).
    //   [근거] HTML 표준상 「click in progress」 플래그는 «HTMLElement.click() 이 설정»한다.
    //     사용자 입력에서 생긴 click 이벤트는 그 플래그를 «건드리지 않는다».
    //     그래서 바깥이 진짜 탭이면 안쪽 click() 이 막히지 않는다.
    //
    //   ⇒ 네온의 실사용 경로는 «전부 사용자 탭»이므로 이 결함이 «발현하지 않는다».
    //     [실측] game.js 전체에서 `.click()` 프로그램 호출 «0건».
    //            래퍼(src/) 에서도 `.click()` 은 «이 줄 하나»뿐.
    //     → 그래서 setTimeout 을 «넣지 않았다». 넣으면 재발화가 다음 태스크로 밀려
    //       그 사이에 같은 버튼이 또 눌릴 때 원래 동작이 «2회» 실행될 여지가 생긴다.
    //
    //   ⛔★단, 이건 「.click() 프로그램 호출이 0건」이라는 «전제 위»에 서 있다.
    //     누군가 game.js 나 래퍼에 `someButton.click()` 을 넣으면 그 경로에서만
    //     버튼이 «죽은 것처럼» 보인다(에러도 안 난다 = 조용한 실패).
    //     → 그 전제를 «매번 기계적으로» 검사하는 장치가 둘 있다. 지우지 마라:
    //         gate_alive.sh 의 C9                        (이 프로젝트용)
    //         _adverify/v2/portable/check_refire_safety.cjs (★게임 무관 «이식용» — 타 레인 배포본)
    bypass.add(node);
    node.click();
  });
}

/**
 * 게이트를 설치한다.
 * ⛔ isSupported() 로 «게이트 전체»를 죽이지 않는다 — 판 계수는 «항상» 돌아야 한다.
 *   광고 지원 여부는 preload()/show() 안에서만 본다.
 */
export function installAdGate(
  getButton: (id: string) => ClickNode | null,
  deps: AdGateDeps = {}
): void {
  const rt: Runtime = {
    requestAndShow: deps.requestAndShow ?? requestAndShow,
    mode: deps.mode ?? forceMode(),
  };
  // (v3) 설치 시 프리로드 «없음» — 요청은 합법 클릭에서 가드 통과 뒤에만.

  /* ── (a) 정적 버튼 6종 ────────────────────────────────────────────────
     ★리스너가 «버튼 자기 자신»에 달리므로 실제 단계는 AT_TARGET 이다.
       AT_TARGET 에서는 capture 플래그가 «순서를 바꾸지 않는다» — 보증은
       「injectGameScript() 전에 등록한다」는 것뿐이다(파일 상단 경고 참조).
       capture:true 는 그래도 남긴다: 위임/조상 경로가 생겼을 때의 안전판이고,
       제거하면 #stageGrid 위임과 규칙이 갈려 읽는 사람이 틀린다. */
  for (const spec of GATE_NODES) {
    const btn = getButton(spec.id);
    if (!btn) continue;
    btn.addEventListener('click', (event: GateEvent) => handleClick(btn, spec, event, rt), true);
  }

  /* ── (b) #stageGrid 코스 카드 — «동적 생성»이라 위임으로 잡는다 ──────────
     game.js:1586 이 매번 createElement("button") 으로 카드를 만들고
     game.js:1600~1602 에서 click 리스너를 단다. 컨테이너(#stageGrid)만 정적이다.
     ★여기서는 capture 가 «실제 보증»이다 — 조상 capture 는 target 리스너보다 항상 먼저다.
     ★잠긴 카드(.locked)는 startRun 을 «안 부른다»(game.js:1600 toast 후 return)
       → 판이 아니므로 게이트를 태우지 않는다. */
  const grid = getButton(STAGE_GRID_ID);
  if (grid) {
    grid.addEventListener(
      'click',
      (event: GateEvent) => {
        const t = event?.target as Element | null;
        const card = t && typeof t.closest === 'function' ? t.closest('.card') : null;
        if (!card) return;
        if (card.classList.contains('locked')) return; // 잠긴 코스 = 판 시작 아님
        handleClick(card as unknown as ClickNode, STAGE_CARD_SPEC, event, rt);
      },
      true
    );
  }

  /* ── (c) #scrResult 의 hidden 해제 = 「판 종료」 주 신호 ──────────────────
     ★버튼을 «안 눌러도» 판이 끝나는 모든 경로(사망·완주·키보드)를 여기서 잡는다.
       v1 이 통째로 놓치던 부분이다. MutationObserver 는 «에지 트리거»로 쓴다. */
  const screen = deps.getResultScreen
    ? deps.getResultScreen()
    : typeof document !== 'undefined'
      ? document.getElementById(RESULT_SCREEN_ID)
      : null;
  if (screen && typeof MutationObserver === 'function') {
    let visible = !screen.classList.contains('hidden');
    const obs = new MutationObserver(() => {
      // ★기록(records)이 아니라 «정착된 DOM»을 읽는다.
      //   showScreen() 은 hideAll() 직후 remove 를 «같은 태스크»에서 한다 —
      //   기록을 하나씩 해석하면 중간 상태를 판으로 오인한다.
      const now = !screen.classList.contains('hidden');
      if (now === visible) return;
      visible = now;
      if (now) finalizeRun('result'); // (v3) 계수만. 여기서 프리로드하지 않는다 — 요청은 합법 클릭에서.
    });
    obs.observe(screen, { attributes: true, attributeFilter: ['class'] });
  }
}

/**
 * 브라우저에서 실제로 부르는 진입점.
 *
 * ★v1 에 있던 「isSupported() 가 false 면 게이트를 «아예 안 건다»」 부팅 가드를 «제거»했다.
 *   지우는 이유를 «정확히» 적는다(틀린 근거를 적으면 다음 사람이 정당하게 되돌린다):
 *   · 그 가드는 「광고를 못 띄우니 가로채기도 걸지 말자」는 뜻이었다 — «가로채기»에 대해선 옳다.
 *   · 그러나 v2 는 같은 설치 경로에 «판 계수»가 얹혀 있다. 계수는 광고 지원 여부와 «무관»하다.
 *     가드를 두면 미지원 환경에서 판이 «0»으로 세어지고, 나중에 그 환경이 광고를 지원하게 됐을 때
 *     「2판마다」의 위상이 통째로 어긋난 채 시작된다.
 *   · 가드를 빼도 «가로채기는 안 걸린다» — wantsAd() 가 isReady()==false 로 막기 때문이다.
 *     즉 유저가 보는 동작(버튼이 원래대로 동작)은 «가드가 있을 때와 동일»하다(실측: failpaths/unsupported).
 *   ⛔ 「미지원이면 다 끄는 게 안전하지」라고 되돌리지 마라. 끄는 대상이 «광고»가 아니라 «계수»가 된다.
 */
export function installAdGateOnDocument(): void {
  // ★2026-09-10 리워드 홀드 — 리워드 모듈이 쏘는 이벤트를 듣는다(import 0, 머지 순서 무관).
  try {
    document.addEventListener(EV_REWARD_SHOWN, onRewardShown);
  } catch {
    /* noop */
  }
  /* ★검사기 전용 시계 — `?debug=1` 일 때만 노출한다. 정책 가드(세션 60초·10분 간격)를 «기다리지 않고» 재는 유일한 길이다.
     ⛔운영 URL 에는 이 파라미터가 없다. 이 훅은 가드를 «앞으로만» 민다(광고가 더 빨리 뜨는 방향) —
       일 상한(shownToday)은 못 건드리므로 하루 3회를 우회할 수 없다. */
  try {
    if (new URLSearchParams(window.location.search).get('debug') === '1') {
      (window as unknown as { __ntAdGuardAdvance?: (ms: number) => number }).__ntAdGuardAdvance = (ms: number) => {
        const v = typeof ms === 'number' && Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
        guardClockOffset += v;
        console.log('[adgate] guard clock advanced by', v, 'ms (debug only)');
        return guardClockOffset;
      };
    }
  } catch {
    /* noop */
  }
  installAdGate((id) => document.getElementById(id) as unknown as ClickNode | null);
}

/* ─────────────────────────── 테스트 전용 ─────────────────────────── */

export function __resetForTest(): void {
  plays = 0;
  adPending = false;
  hydrated = false;
  runActive = null;
  inFlight = false;
  requestFails = 0;
  nextRetryAt = 0;
  loadToken = 0;
  releaseHold();
  lastShownAt = 0;
  shownDay = '';
  shownToday = 0;
  guardClockOffset = 0;
  clearLoadTimer();
  disposeLoad();
}

export function __stateForTest(): {
  plays: number;
  adPending: boolean;
  inFlight: boolean;
  requestFails: number;
  nextRetryAt: number;
  hydrated: boolean;
  runActive: boolean;
  rewardScreenId: string | null;
  guard: AdGuardResult;
  guardConst: { sessionMs: number; gapMs: number; dailyCap: number };
} {
  return {
    plays, adPending, inFlight, requestFails, nextRetryAt, hydrated,
    runActive: runActive !== null, rewardScreenId,
    guard: adGuards(),
    guardConst: { sessionMs: MIN_SESSION_AGE_MS, gapMs: MIN_GAP_MS, dailyCap: DAILY_SHOW_CAP },
  };
}
