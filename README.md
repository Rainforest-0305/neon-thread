# 네온스레드 (Neon Thread) — 앱인토스 `.ait` 래핑

트랙 K(기존 게임 4종 래핑) 3번째 게임. 스모 바운스(sumo-bounce)에서 확립한
8단계 레시피(`build/sumo-bounce/README.md` §11)를 새로 설계하지 않고 그대로
적용했다. 이 문서는 그 결과와, 레시피 대비 이 게임에서 실측으로 달라진
지점만 기록한다 — 설계 배경(왜 Web 경로인지, 왜 SDK 4종이 이 구조인지 등)은
스모 바운스 README를 참고할 것(중복 서술 안 함).

라벨: **[확인]** = 이 세션에서 직접 실행/렌더/디코드해서 봄. **[추정]** = 코드만
읽고 판단, 미실행.

---

## 0. 최종 상태 요약

- `.ait` 빌드: **성공**. `neon-thread.ait`, **3,784,829 bytes** (약 3.61MB).
  [확인]
- 첫 `npm run build` 시도부터 성공 — 스모 바운스 세션에서 보고된
  `ERR_DLOPEN_FAILED`(Application Control 재시도 필요) 현상은 이번엔
  재현되지 않았다. [확인]
- 4개 RN 호스트 번들(ios/android × RN 0.84.0/0.72.6) + `web/index.html` +
  `web/game/neon-thread-game.js` + `web/assets/index-*.js` 전부 zip 안에
  존재, 전수 검증 완료. [확인]
- 게임 필수 SDK 4종 전부 배선 완료(사용자 식별키·Safe Area·네이티브
  Storage·내비게이션 바). [확인 — 코드 배선 + 로컬 렌더 검증. **실기기(진짜
  토스 앱) 검증은 미수행**, 스모 바운스와 동일하게 세션 범위 밖]
- 종료 확인 모달(G3) 구현 완료, 로컬에서 뒤로가기 시뮬레이션(popstate)으로
  실제 동작 확인 — **이번엔 게임 플레이 화면 도중**(타이틀이 아니라 실제
  주행 중, "한밤의 항구" 구역)에 모달을 띄워 확인해 좀 더 강한 증거를
  남겼다. [확인]
- 원본 게임의 사운드 토글 실클릭 → `persist()` → `localStorage.setItem` →
  `window.__nativeStorageMirror` 훅까지 실제 데이터가 흘러가는 것을 훅을
  래핑해 확인(스모 바운스보다 한 단계 더 엄격하게 "진짜 게임 클릭이
  트리거했는가"까지 검증). [확인]
- 로컬 렌더 검증: Playwright 헤드리스(정확히는 non-headless 실행파일을
  headless 옵션 없이 실행 — 아래 §8 참고) 크롬으로 **프로덕션 빌드 산출물**
  (`dist/web/`)을 그대로 서빙해서 열었고, 타이틀 화면이 뜨고 페이지 에러
  0건. 콘솔 "error" 레벨 로그 1건이 있었으나 서버 액세스 로그로 원인을
  `/favicon.ico` 브라우저 자동 요청(게임/SDK 코드와 무관)임을 실측 확인.
  [확인]

---

## 1. 레시피 대비 이 게임에서 달라진 지점 (실측)

스모 바운스 README §11의 8단계를 그대로 따랐다. 다음은 "다를 수 있다"고
경고된 지점들의 실측 결과다.

### 1-1. `granite.config.ts` — primaryColor / navigationBar.theme 재계산

원본 게임 `:root` CSS 변수(index.html 12행) 실측:
```
--bg:#040718; --ink:#f3f8ff; --sub:#a7b4d6; --dim:#7583a8;
--mint:#7dffd4; --sky:#64a6ff; --coral:#ff6685; --gold:#ffd166; --violet:#b980ff;
```
스모 바운스의 `#0b0e14`와 다른 배경색(`#040718`, 더 짙은 남색)이라 지시대로
WCAG 대비비를 재계산했다:

| 조합 | 대비비 | 판정 |
|---|---|---|
| `#FFFFFF`(흰 아이콘) on `#040718` | **20.02 : 1** | PASS (기준 4.5:1) |
| `#191F28`(검정 아이콘) on `#040718` | **1.21 : 1** | FAIL |

결론은 스모 바운스와 같은 `theme: 'dark''`(흰 아이콘)이지만, **수치는 이
게임 고유로 다시 계산한 값**이다(python colorimetry, 스모 바운스와 동일
방법론).

`primaryColor`는 원본 5색 네온 팔레트 중 `--mint(#7dffd4)`를 선택했다 —
타이틀 로고 그라데이션의 시작 강조색(`h1.logo`:
`#fff → #7dffd4 42% → #64a6ff 68% → #ff6685`)이자, 화면 전반 kicker
라벨·카드 라벨 텍스트 색으로 grep 실측 5색 중 최다(3회) 반복 사용되는
색이다. `--gold(#ffd166)`가 4회로 더 많이 쓰이지만 용도가 포커스
아웃라인·별점(기능색)이라 브랜드 대표색으로는 부적합하다고 판단했다.

### 1-2. localStorage 구조 — lsGet/lsSet 헬퍼 없음, 단일 키 1개

**스모 바운스(6곳/3키)와 완전히 다른 구조**였다(레시피 §11의 경고가 실제로
맞았다):

- 원본 게임은 `lsGet`/`lsSet` 같은 헬퍼 함수가 아예 없다. 대신
  `localStorage.getItem`/`setItem`을 **직접 2곳**에서만 호출한다:
  - `load()`(index.html 317~318행, 부팅 시 1회 IIFE) — `getItem`
  - `persist()`(index.html 334행, 세이브 시마다) — `setItem` **1곳**
- 저장 키는 **1개**(`SKEY = 'neonThread_v3'`)뿐이다. 세이브 데이터
  전체(`lang`/`diff`/`skin`/`skins`/`stars`/`clear`/`bestScore`/`prisms`/
  `runs`/`endlessBest`/`sound`)를 JSON 문자열 하나로 몰아서 이 키 하나에
  저장한다 — 스모 바운스는 개별 키 3개(`sumoSave`/`sumoMuted`/`sumoLang`)
  였던 것과 대조적이다.
- 패치 지점은 `persist()` 함수 본문 1곳(스모 바운스의 `lsSet()` 패치와
  동일한 패턴 — 미러 훅 1줄 추가):
  ```diff
  -function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(_){}}
  +function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(_){}
  +  try{if(typeof window!=='undefined'&&window.__nativeStorageMirror)
  +    window.__nativeStorageMirror(SKEY,JSON.stringify(save))}catch(_){}}
  ```
- `GAME_STORAGE_KEYS = ['neonThread_v3'] as const`(`src/toss/storage.ts`).
- **원본 게임에 대한 유일한 수정은 이 1줄뿐**(스모 바운스와 동일 원칙 —
  게임 로직 자체는 1바이트도 안 건드림).

### 1-3. index.html `<script>` 경계 라인 번호

원본 `Neon Thread/index.html`(111,235 bytes, CRLF 줄바꿈)에서
`<script>` 태그는 **278행**, `</script>` 태그는 **1948행**(스모 바운스의
532/3490행과 당연히 다름 — 게임마다 매번 grep 재확인이 필요하다는 레시피
경고 그대로). 원본 게임 스크립트는 스모 바운스와 달리 `"use strict";`로
바로 시작하지 않고 `(() => { "use strict"; ... })();` 형태의 IIFE로 한 번
더 감싸져 있다 — 추출 절차(라인 슬라이싱)에는 영향 없음, 감싸진 그대로
`public/game/neon-thread-game.js`로 옮겼다.

파이썬 추출 스크립트로 원본 파일 크기(스크립트 상 python이 텍스트 모드로
읽어 CRLF→LF 변환하면서 계산한 값 109,285바이트, 실제 원본 디스크
바이트는 111,235바이트 — 1,950줄 × `\r` 1바이트 차이, 원본 파일 자체는
**전혀 건드리지 않았고** 읽기 전용으로 로드했을 뿐이므로 원본 무결성에는
영향 없음. 재확인: `wc -c` 로 원본 파일이 여전히 111,235바이트임을 빌드
후에도 재검증) 및 `persist` 패치 정확히 1회 매치 + IIFE
시작(`(() => {`)/끝(`})();`) 줄 정확 일치를 assert로 검증했다.

### 1-4. Safe Area — 4곳이 한 줄에 몰려 있음

원본 CSS에 `env(safe-area-inset-*)` 사용처가 **딱 1줄**(index.html 15행,
`--pad` 변수 정의 한 줄에 top/right/bottom/left **4방향이 전부** 들어있는
shorthand)뿐이었다 — 스모 바운스는 12곳에 흩어져 있었던 것과 대조적이다.
정규식으로 4곳 전부 `var(--sa-*, env(...))` 형태로 치환했고, 치환 전후
개수(4→4)를 assert로 확인했다.

### 1-5. history API — 스모 바운스와 동일하게 미사용 확인

grep 재실측: `popstate`/`pushState`/`replaceState` **0건**. 스모 바운스와
같은 결론(화면별 뒤로가기 스택 없음 → 종료 확인 모달이 "항상" 뜨는 설계
그대로 적용 가능)이라 `src/exitConfirmUi.ts`/`src/toss/navigationBar.ts`를
그대로 재사용했다.

### 1-6. `src/toss/` 네임스페이스만 교체(레시피 §11 "그대로 복사" 원칙 유지)

`src/toss/` 폴더는 통째로 그대로 복사했다(로직 변경 없음). 다만 프로젝트별
로컬 저장 접두사(스모 바운스가 `tc:` → `sumo:`로 바꿨던 것과 같은 패턴)만
`sumo:` → `neon:`으로 바꿨다:
- `identity.ts`의 `LOCAL_ID_KEY`: `'sumo:localAnonId'` → `'neon:localAnonId'`
- `storage.ts`의 `NS`: `'sumo:'` → `'neon:'`
- `navigationBar.ts`의 커스텀 이벤트명: `'sumo:nav-home'` → `'neon:nav-home'`

이 변경은 기능에 영향 없는 네임스페이스 정리이고(각 프로젝트가 자기
자신의 접두사를 쓰는 게 맞다), 로직 자체(safeBridge 타임아웃, 폴백 순서,
back handler 스택 등)는 1바이트도 안 건드렸다.

---

## 2. `.ait` 검증 — 스모 바운스와 동일한 4-함정 프로토콜 전수 실행

### 함정 1+3: zip 전수 검사 (11개 엔트리)

```
bundle.ios.0_84_0.js         1,658,643 bytes  (+.map 3,761,827)
bundle.android.0_84_0.js     1,658,390 bytes  (+.map 3,761,255)
bundle.ios.0_72_6.js         1,698,029 bytes  (+.map 3,842,833)
bundle.android.0_72_6.js     1,697,776 bytes  (+.map 3,842,267)
web/index.html                  17,576 bytes
web/game/neon-thread-game.js    91,965 bytes
web/assets/index-mDDq50LT.js    25,847 bytes
```

### 함정 2: 유니코드 언이스케이프 후 게임 특유 문자열 검색

파이썬 스크립트로 각 엔트리를 utf-8 디코드 후 `\uXXXX` 언이스케이프해서
검색(결과는 실제 한글이 깨지지 않게 파일로 저장해 재확인):

| 파일 | '네온스레드'(언이스케이프) | '네온 스레드'(언이스케이프) | 'Neon Thread' | 'neon-thread' |
|---|---|---|---|---|
| bundle.ios.0_84_0.js | **2** | 0 | 0 | **2** |
| bundle.android.0_84_0.js | **2** | 0 | 0 | **2** |
| bundle.ios.0_72_6.js | **2** | 0 | 0 | **2** |
| bundle.android.0_72_6.js | **2** | 0 | 0 | **2** |
| web/index.html | 0 | 0 | **2** | 0 |
| web/game/neon-thread-game.js | 0 | **2** | **2** | 0 |
| web/assets/index-*.js | 0 | 0 | 0 | **2** |

스모 바운스 §6과 동일한 해석이 그대로 적용된다: RN 호스트 4개엔
`granite.config.ts`의 `brand.displayName`("네온스레드", 붙여쓰기)이
빌드타임 주입되고, 게임 자체 콘텐츠(`web/game/*.js`)엔 원본 게임의
자체 I18N 타이틀 문자열("네온 스레드", 띄어쓰기 — 게임 내부 한국어
로컬라이제이션 데이터, `I18N.ko.title`)과 영문 타이틀("Neon Thread")이
그대로 들어있다. **두 "네온스레드" 표기(붙여쓰기 vs 띄어쓰기)가 서로 다른
층에서 공존하는 게 정상**이다 — granite.config.ts 쪽은 미션 배경 지시대로
붙여쓰기로 통일했고, 원본 게임 내부 텍스트는 "1바이트도 재작성 금지"
원칙에 따라 건드리지 않았다(원본이 이미 띄어쓰기를 쓰고 있었음).
`web/index.html`의 `<title>` 태그도 `Neon Thread`(영문)로 직접 확인.

`web/assets/index-*.js`(SDK 부트스트랩 번들)에 `neon-thread`(appName) 2회
매치는 스모 바운스 패턴과 동일 — 게임 콘텐츠가 아니라 config 값 참조.

### 함정 4: `.ait` 컨테이너 protobuf 헤더 직접 디코드 [확인]

스모 바운스와 동일한 raw protobuf 스키마리스 디코더로 `.ait`
preamble(magic `AITBUNDL` 8바이트 + 12바이트 헤더 + protobuf 메시지, zip
시작 오프셋 2072)을 직접 파싱했다:

- **field 1 (varint) = 1** — `isGame: true` 로 강하게 추정(§2 로직과 부합,
  스모 바운스와 동일 위치·동일 값). [추정 — 필드명은 wire format에 안
  남음]
- field 2 = deploymentId `019fc22c-6006-74c2-b82f-dfeee7241c33` — `ait
  build` 콘솔 출력의 `deploymentId: 019fc22c-6006-74c2-b82f-dfeee7241c33`와
  **정확히 일치**. [확인]
- field 3 = `neon-thread`(appName). [확인]
- `brand.displayName` = **"네온스레드"**(디코드 결과 그대로, 언이스케이프
  불필요 — protobuf bytes 필드가 이미 UTF-8). [확인]
- `brand.primaryColor` = `#7dffd4`. [확인 — granite.config.ts와 일치]
- `brand.icon` = `''`(빈 문자열). [확인 — §3 "제출 전 필수 조치" 참고]
- `navigationBar`: withBackButton=true, withHomeButton=false,
  withTitle=false, transparentBackground=false, theme="dark" — 전부
  granite.config.ts와 일치. [확인]
- `webViewProps`: type="game", mediaPlaybackRequiresUserAction=false,
  allowsInlineMediaPlayback=true, bounces=false,
  allowsBackForwardNavigationGestures=false, pullToRefreshEnabled=false,
  overScrollMode="never" — 전부 일치. [확인]
- 11개 파일 전부의 SHA256이 protobuf 메시지 안에 박혀 있고, zip 안 실제
  파일 바이트로 독립 계산한 SHA256과 **전부 일치**(11/11). [확인]
- 마지막 varint 필드(1785669125398)를 밀리초 epoch로 해석하면
  `2026-08-02 20:12:05 KST` — `.ait` 파일의 실제 mtime(`ls -la` 20:12)과
  **정확히 일치**. [확인]

---

## 3. 로컬 실행/검증 — 실제로 한 것과 못 한 것

### 3-1. 한 것 [확인]

1. `npm run typecheck`(`tsc --noEmit`) — 0 에러.
2. `npm run build`(`clean && ait build`) — **첫 시도에 성공**, `.ait`
   3,784,829 bytes. `dist/`가 사전에 존재하지 않는 새 폴더였으므로
   "재빌드 시 web 빌드 스킵" 함정(스모 바운스 §10)은 애초에 해당 없었다 —
   그래도 레시피 지시대로 `npm run clean && npm run build` 순서를 지켰다.
3. Playwright 실행 환경 — 이 프로젝트/스모 바운스 프로젝트 어디에도
   `playwright`가 로컬 devDependency로 없었다. 시스템에 `npx playwright`
   CLI(v1.62.1)와 브라우저 캐시(`chromium-1228` 등)는 있었으나, npx 캐시에
   설치된 playwright 패키지 버전이 캐시된 크로미움 리비전과 어긋나
   (`chromium_headless_shell-1234` 요구 vs 캐시엔 `-1228`만 존재)
   `chromium.launch()` 기본 호출이 실패했다 — `executablePath`로 캐시된
   `chromium-1228/chrome-win64/chrome.exe`를 직접 지정해 우회했다. [확인
   — 이 우회 자체가 실제 배포/제출 파이프라인과는 무관한 이 세션 로컬
   검증 인프라 이슈였을 뿐, `.ait` 산출물 자체에는 영향 없음]
4. `dist/web/`을 `python -m http.server`로 정적 서빙 → Playwright(viewport
   390×740)로 열어 확인:
   - 페이지 에러(uncaught exception) **0건**.
   - 콘솔 "error" 레벨 로그 **1건** — 서버 액세스 로그로 원인 특정:
     `GET /favicon.ico → 404`(브라우저가 자동으로 요청하는 표준 동작,
     게임/SDK 코드와 무관, 원본 index.html에 favicon 링크 자체가 없음).
     [확인] 실제 페이지 동작에 영향 없음.
   - `#scrTitle`(타이틀 화면) visible=true, `<canvas>` 존재=true.
   - `initTossSdk()` self-test 로그: `{userKey: fallback, safeArea:
     fallback, storage: ok, navigationBar: fallback}` — 브릿지 없는 로컬
     환경에서 기대한 그대로 전부 안전 폴백. `storage: ok`는 라운드트립
     성공(`wrote=1785669486251, read=1785669486251` 일치) 확인.
5. **인터랙션 검증(스모 바운스보다 한 단계 강화)**:
   - "시작하기" 클릭으로 실제 플레이 화면 진입 → `popstate` 강제 발화 →
     종료 확인 모달이 **게임 플레이 화면 위에** 뜨는 것을 확인(스크린샷
     `_verify_evidence/exit-confirm-modal.png`, "한밤의 항구" 구역 HUD가
     배경에 그대로 보임) → "계속하기" 클릭 → 모달 닫힘 확인.
   - `#soundBtn`(grep으로 실제 id 확인 후 클릭) 클릭 → 원본 게임의
     `toggleSound()` → `save.sound=!save.sound; persist();` 실행 →
     `localStorage.getItem('neonThread_v3')`에 `"sound":false` 반영 확인 →
     **`window.__nativeStorageMirror`를 몽키패치해서 실제 게임 클릭이
     트리거한 호출 자체를 가로채 기록** → 정확히 1회, 정확히 같은
     키(`neonThread_v3`)/값(JSON 직렬화된 세이브 전체)으로 호출됨을 확인.
     스모 바운스 세션의 "수동으로 훅 호출해서 안 던지는지"보다 한 단계
     더 엄격한 검증(진짜 게임 이벤트가 훅을 실제로 발화시키는지까지).
6. RAM 실측: 작업 전/중 5.46~8.06GB 사이로 변동(동시 실행 중인
   bloom-circuit 에이전트 영향으로 추정), 6GB 미만 구간에서 npm
   install/build 착수하지 않고 대기 후 재확인해 진행. Playwright는 1개
   인스턴스씩 직렬 실행(동시 다중 브라우저 안 띄움).

### 3-2. 못 한 것 — 실기기/실토스 미검증 [정직하게 남김]

스모 바운스 §8-2와 동일한 한계가 그대로 적용된다:
- **실제 토스 앱(iOS/Android)에서 `.ait`를 설치해 여는 것은 하지 않았다.**
  이 세션은 실기기·토스 콘솔 접근 권한이 없다.
- 로컬 검증은 전부 "브릿지가 없는 환경에서의 안전한 폴백 동작"이지,
  네이티브 브릿지가 실제로 응답하는 경로(진짜
  `getAnonymousKey`/`Storage`/`SafeAreaInsets`/`graniteEvent`/`closeView`
  왕복)는 검증하지 못했다.
- `graniteEvent.addEventListener('backEvent', ...)` 구독 시 앱인토스 셸의
  기본 뒤로가기 동작이 실제로 억제되는지는 **[추정]**(스모 바운스와 동일
  한계, 코드 재사용이므로 근거도 동일).
- Android 7+/iOS 16+ 구형 기기에서의 WebAudio/캔버스 동작은 이 세션
  범위 밖.
- 콘솔 미등록 상태라 `brand.icon`이 빈 문자열 — **이 상태로는 실제
  제출용 `.ait`가 아니다**(§4 참고).

---

## 4. 제출 전 남은 필수 조치 (이 세션 범위 밖, Partner/콘솔 담당 몫)

스모 바운스 §9와 동일한 항목이 이 게임에도 그대로 적용된다:

1. **콘솔 앱 등록** — `granite.config.ts`의 `appName: 'neon-thread'`가
   플레이스홀더다. 콘솔 등록 appName과 정확히 일치해야 한다.
2. **아이콘 URL** — `brand.icon: ''`(빈 문자열)이다. 에셋 위치는 이
   세션에서 확인하지 않았다(스모 바운스와 같은 폴더 구조로 추정 —
   `Downloads\앱인토스_게임4종_에셋\Neon Thread\` 등, 실확인 필요). 콘솔
   등록 후 publicUrl로 교체하고 **반드시 재빌드**.
3. **앱 카테고리 = '게임'로 콘솔 등록** — `webViewProps.type:'game'`과는
   별개 설정.
4. **등급분류 증빙** — 미션 배경에 준 메타데이터(miniAppId 58897,
   ratingNumber da78f1e5-163c-84e4-8880-3f6d673c1236)는 참고용, 콘솔에
   직접 넣지 말라는 지시였다. 실제 증빙 제출 절차는 이 세션 범위 밖.
5. **실기기 샌드박스 테스트 1회 이상** — §3-2 참고, 필수.
6. **가로형 스크린샷(1504×741) 1장** — 원본 제출체크리스트 항목, 이
   세션은 코드/빌드만 다뤘으므로 미충족 상태일 가능성.

---

## 5. 콘텐츠 정책 관련 — 래핑 범위 밖, 참고용 기록

- **광과민성 주의 대상 가능성**: 기존 조사 기록에 이 게임이 "빠른 네온
  점멸 연출"을 갖고 있다는 언급이 있었다. 이건 콘텐츠 정책(등급분류·경고
  문구 등) 이슈이지 이 세션의 SDK 래핑 작업 범위가 아니라서 코드를
  건드리지 않았다. 실측으로 직접 프레임 단위 점멸 빈도를 측정하진
  않았다(범위 밖) — Partner/콘텐츠 담당이 별도 검토 필요.
- **알려진 미해결 버그(원본 게임, 래핑과 무관)**: "주행 중 화면 회전 시
  월드 스케일 미재계산"이 기존 조사에서 보고됐다. 원본 게임의
  `worldScale()`(index.html, `resize` 이벤트 기반 재계산 로직)와 관련된
  것으로 보이나, 이 세션은 "게임 코드는 1바이트도 재작성 금지"
  원칙이므로 **고치지 않았다** — 원본 그대로 `public/game/
  neon-thread-game.js`에 옮겨졌을 뿐이다. 별도 트랙에서 원본 게임 수정이
  필요하면 이 래핑 프로젝트가 아니라 원본 소스(`Downloads\창업 서비스\
  Games for Toss\Neon Thread\index.html`)를 고치고 이 프로젝트의 §2
  추출 절차를 재실행해야 한다.

---

## 6. 스모 바운스 대비 요약 (한눈에 보기)

| 항목 | 스모 바운스 | 네온스레드 |
|---|---|---|
| 원본 파일 크기 | 173,881 bytes | 111,235 bytes |
| `<script>` 라인 | 532~3490 | 278~1948 |
| localStorage 구조 | lsGet/lsSet 헬퍼, 6곳/3키 | getItem/setItem 직접호출, 2곳/1키 |
| safe-area env() 사용처 | 12곳 | 4곳(1줄에 4방향 shorthand) |
| history API 사용 | 0건 | 0건 |
| 배경색 / navigationBar.theme | `#0b0e14` / dark | `#040718` / dark(대비비 재계산) |
| primaryColor | `#E8552B`(임시) | `#7dffd4`(원본 팔레트 실측 기반) |
| `.ait` 크기 | 3,801,605 bytes | 3,784,829 bytes |
| 첫 빌드 시도 | 실패(ERR_DLOPEN_FAILED, 재시도로 성공) | **성공**(재시도 불요) |
| Playwright 콘솔 에러 | 0건 | 1건(`/favicon.ico` 404, 게임과 무관 확인) |

---

## 🔴 미니앱 «이름» 사본 위치 — 바꿀 때 «전부» 같이 바꿔라

2026-08-10 검수 반려 사유: **「미니앱 이름이 앱 정보등록에 제출된 이름과 동일해야 해요」**
콘솔 앱정보는 `네온 스레드`(띄어쓰기 **있음**)로 승인돼 있는데 번들이 `네온스레드`(띄어쓰기
**없음**)였다. **이름은 한 곳에 있지 않고 «사본»으로 흩어져 있어서, 한 곳만 고치면 반드시 어긋난다.**
다음에 이름을 바꿀 때 이 목록을 쓰지 않으면 «같은 반려가 반복»된다.

### 고쳐야 하는 곳 (한글 이름 = 4곳)

| # | 파일 | 위치 | 역할 | 빌드 후 어디로 가나 |
|---|---|---|---|---|
| ① | `granite.config.ts` | `brand.displayName` | 미니앱 표시 이름 | RN 번들 4개의 `brandDisplayName` (번들당 2회 = 총 8회) |
| ② | `index.html` | `<h1 id="tTitle">` | 타이틀 화면 «정적» 라벨 | `dist/web/index.html` 그대로 |
| ③ | `public/game/neon-thread-game.js` | `I18N.ko.title` | 부팅 후 `applyLang()` 이 ②를 **덮어씀** + `document.title` | `dist/web/game/...js` 그대로 |
| ④ | `public/game/neon-thread-game.js` | `I18N.ko.ariaGame` | 스크린리더용 캔버스 이름 | 〃 |

**②와 ③은 «둘 다» 고쳐야 한다.** ②만 고치면 부팅 직후 `applyLang()` 이 ③의 옛 값으로
되돌려 놓고, ③만 고치면 JS 실행 전 첫 프레임에 옛 이름이 잠깐 보인다.

### 절대 건드리면 안 되는 것

| 대상 | 값 | 이유 |
|---|---|---|
| `index.html:7` `<title>` | `Neon Thread` | 영문. 콘솔 `titleEn` 과 일치하는 정상값 |
| `package.json` `"name"` | `neon-thread` | npm 패키지 식별자. 표시 이름 아님 |
| `granite.config.ts` `appName` | `neonthread` | **딥링크 식별자. 바꾸면 링크가 죽는다** |
| `granite.config.ts` 주석 안의 옛 이름 | — | 주석은 «이력»이다. 본문만 고친다 |

★ **전역 치환(`sed -i` 전체) 금지.** 위 4곳을 «지정»해서 고쳐라. 일괄 치환하면 주석 이력과
딥링크 식별자까지 같이 바뀐다.

### 검증 — 소스 확인으로 «끝내지 마라» (`.ait` 함정 4종)

1. **`.ait` 는 zip 이다.** 생바이트 `grep` 은 신뢰할 수 없다(실측: 압축 산출물이라 엉뚱한 1건이 잡혔다). **`unzip` 후** 검사.
2. **RN 번들의 한글은 `\uXXXX` 이스케이프다.** 그대로 grep 하면 0건. **언이스케이프 후** 세라.
   ★ 실측: 이 프로젝트의 번들은 **대문자** `\uB124` 형태다. `[0-9a-f]` 만 쓰면 «놓친다». `[0-9a-fA-F]` 를 써라.
3. **번들이 4개다** (ios/android × RN 0.84.0/0.72.6). 전부 확인.
4. **판정은 두 조건으로.** 「`네온 스레드` 가 있다」 **그리고** 「`네온스레드` 가 0건이다」.
   0건이 나오면 «없다»가 아니라 «내 검색어로 안 잡힌다»를 먼저 의심하고,
   **수정 «전» 번들로 검사기를 돌려 «발화하는지»** 확인한 뒤에 판정해라.

검사기: `_perf_evidence_260809/venture-frontend/course_add_260809/name_audit.js`
사용법: `.ait` 를 unzip 한 디렉터리를 인자로 준다. 수정 전 11건 검출 → 수정 후 0건이 정상.

### 화면 확인까지 해야 끝이다

**번들에 문자열이 «들어간 것»과 화면에 «그렇게 보이는 것»은 다른 문제다.** 심사자는 앱을 켜서 본다.
`dist/web` 을 실제로 띄워 부팅 «후» 라이브 DOM 의 `#tTitle` 을 읽고 캡처까지 남겨라.
검사기: 같은 폴더 `name_render.js` (뷰포트 3 × ko/en, `#tTitle`·`aria-label`·`document.title` 동시 확인)
