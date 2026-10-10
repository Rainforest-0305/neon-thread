---
name: Neon Thread — Rider-grade 2D neon
surface: game (canvas world + HTML overlay UI), mobile portrait first
reference: Ketchapp "Rider" store screenshot (dark violet gradient sky, black silhouette hills, one glowing magenta track, tiny vehicle, sparks)
mode: Experience (world leads) / Operate (menus)
colors:
  bg-top: "#2a1054"        # sky zenith — deep violet
  bg-mid: "#150a3a"        # sky middle — indigo
  bg-bot: "#07061b"        # horizon/ground — near-black navy
  black: "#04030c"         # silhouettes, vignette, HUD plates
  ink: "#f5f3ff"           # primary text (on black/overlay)
  sub: "#b9b3d9"           # secondary text
  dim: "#8a84b3"           # tertiary text / labels
  neon-magenta: "#ff3ee8"  # PRIMARY neon — track/gates/structures, CTA
  neon-cyan: "#3ff2ff"     # SECONDARY neon — pickups, boost, combo, player defaults
  neon-orange: "#ff9a3c"   # WARNING neon — lasers, drones, guardian, lives
  magenta-tint: "#ff8cf1"  # lighter magenta for edges (same hue family)
  cyan-tint: "#9df8ff"
  orange-tint: "#ffc07a"
  ink-on-neon: "#1a0420"        # 마젠타/시안 위 검정 잉크
  line: "rgba(255,255,255,.10)" # 헤어라인
  card: "rgba(255,255,255,.045)"
  plate-84: "rgba(6,4,22,.84)"  # HUD 판·오버레이 가장자리
  plate-92: "rgba(6,4,22,.92)"  # 오버레이 중심
  plate-hover: "rgba(10,7,32,.92)"
  dense-top: "rgba(42,16,84,.5)"
  shadow: "rgba(4,3,12,.45)"
  legacy-inline-dark: "rgba(0,0,0,.28)"   # buildSkins() 인라인 style(보호 함수, 무접촉) — 예외로 문서화
typography:
  display: '"Chakra Petch", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif'
  body: '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", Inter, "Segoe UI", Roboto, "Noto Sans KR", "Malgun Gothic", sans-serif'
  weights: [600, 700]
  numerals: tabular
rounded: { control: 16px, card: 20px, chip: 12px, pill: 999px }
spacing: 4px base (8 / 12 / 16 / 24 / 32)
glow:
  bloom-threshold: 0.60   # luminance below this never blooms (sky, silhouettes, HUD plates stay clean)
  bloom-knee: 0.22
  bloom-tight: 0.62       # 1/4-res pass — hot edge
  bloom-wide: 0.45        # 1/8-res pass — halo
  canvas-shadowBlur: 0 when bloom on (fallback only: 8–20px when WebGL is unavailable)
  scene-dpr: "pixel budget, not screen DPR — q0: 1.5 when w×h×min(dpr,2)² > 1.0M px (phones) else 2 / q1: 1.25 / q2: 1.0"   # 2차(2026-08-30)
  quality-tiers: "q0 tight+wide (7 passes) / q1 tight only (4) / q2 wide-only 1/8 (5) / off = last-resort fuse"
  tier-hysteresis: "dwell ≥8s, promote after 15s clean (≤2/session), 400ms k1/k2 crossfade, scene DPR frozen for the run"   # 3차(2026-08-30)
  bright-pass: "per-texel soft-knee threshold BEFORE the 4×4 average (coverage-linear; no block-phase flicker), highp + gl_FragCoord, scene NEAREST"   # 3차
  tier-controller: "30-frame window, >19ms ≥5/30 → degrade; 0/30 ×6 windows → recover; 2-window hold after a change"
particles:
  pool: 260 (fixed, zero allocation after boot)
  dots: 60–70 % of a burst, 1–3.4 px, gravity 120 px/s², life .3–.75 s
  sparks: 30–40 % of a burst, streaks along velocity (length = speed × 0.035 s), bright tint, life .2–.45 s
  ripples: pool 26
  ghosts: pool 14 after-images, every 70 ms, world-locked, alpha ≤ .30
---

# Neon Thread — DESIGN.md (그래픽 파일럿, 2026-08-29)

## 1. 세계관 한 줄
「검은 실루엣 언덕 위, 어두운 보랏빛 하늘에 «빛나는» 한 줄.」
Rider 의 힘은 3D 가 아니라 **대비**다 — 어두운 것은 진짜 어둡고(검정·남보라), 빛나는 것은
소수(3색)이며 «번진다»(블룸). 나머지는 전부 그 규율의 결과다.

## 2. 팔레트 규율 — 3색 + 검정
| 역할 | 토큰 | 값 | 쓰는 곳 |
|---|---|---|---|
| 배경(위) | `bg-top` | #2a1054 | 하늘 정점 |
| 배경(중) | `bg-mid` | #150a3a | 하늘 중간(그라데이션 56%) |
| 배경(아래) | `bg-bot` | #07061b | 지평선·바닥 |
| 검정 | `black` | #04030c | 실루엣 산(근경) · 비네트 · HUD 판 |
| 주 네온 | `neon-magenta` | #ff3ee8 | 관문·구조물·트랙·CTA |
| 보조 네온 | `neon-cyan` | #3ff2ff | 프리즘·부스트·콤보·기본 기체 |
| 경고 네온 | `neon-orange` | #ff9a3c | 레이저·드론·가디언·불씨 |

- 존(12개) 은 이 팔레트 «안에서» 변주한다: 하늘 3색은 보라~인디고~남색 범위, 네온은
  주/보조/경고를 존마다 «배역만 바꿔» 쓴다(마젠타 주역 존, 시안 주역 존, 오렌지 주역 존).
  4번째 색상 계열(민트·골드·바이올렛 등)은 «만들지 않는다». 틴트(밝은 변주)는 같은 색상족.
- 스킨 0..14(기존 15종) 은 유저가 산 것이라 색을 «유지»한다(기체는 화면에서 가장 작은 면적).
  2차에 추가한 15..20(6종)은 이 팔레트 «안에서만» 변주했다 — 마젠타·시안·오렌지 3색과 틴트, 어두운 선체
  (`bg-bot`·`ink-on-neon`), 흰 잉크. 4번째 색상족 없음. 실루엣 6종 신설(제비 델타·방패·연·총알·망치머리·프리즘).
  「프리즘」(20)만 트레일 3색(시안→마젠타→오렌지) — 이름이 곧 재화라 세 네온을 한 줄에 «분광»시킨다.
- 위험 = 오렌지, 보상 = 시안, 구조 = 마젠타. 색이 곧 정보다 — 규칙을 어기면 유저가 배운
  신호가 깨진다.

## 3. 글로우(블룸) 규칙
- 블룸은 **후처리 한 장**(WebGL, `public/game/neon-post.js`)이다. 캔버스 `shadowBlur` 는
  블룸이 켜져 있으면 «0»이다(모바일에서 가장 비싼 캔버스 연산). WebGL 이 없을 때만
  기존 shadowBlur 폴백이 살아난다.
- 문턱(luminance .60) 아래는 «절대» 번지지 않는다 → 하늘·실루엣·HUD 판·본문 텍스트는
  또렷하다. 문턱 위(네온 3색·흰 코어)만 번진다.
- 두 겹: 1/4 해상도(타이트, 뜨거운 가장자리) + 1/8 해상도(와이드, 헤일로). 가산 합성.
- 60fps 가 조건이다 (2차, 2026-08-30 — «구간 안에서» 즉시 내리고 회복되면 올린다):
  | 단계 | scene DPR(폰) | 블룸 체인 | 파티클 상한 | 잔상 | 실루엣 | 존 장식 |
  |---|---|---|---|---|---|---|
  | q0 양호 | 1.5 (픽셀 예산 1.0M 초과 시; 아니면 2) | 1/4 타이트 + 1/8 와이드 | 110/220 | 14 | 3겹 | 켬 |
  | q1 주의 | 1.25 | 1/4 타이트만(와이드 .35 만큼 타이트에 합산) | ½ | 끔 | 3겹 | 켬 |
  | q2 위험 | 1.0 | 1/8 와이드만(1/4 블러 생략) | ¼ | 끔 | 2겹(원경 생략) | 끔 |
  | off | — | 없음(단일 캔버스 폴백) | ¼ | 끔 | 2겹 | 끔 |
  판정(3차, 2026-08-30 — 깜빡임 수정): 30프레임(0.5s) 창에서 19ms 초과가 5/30 이상이면 한 단계 강등 — 단, 직전 전환 뒤
  «최소 체류 8초»(세션 첫 전환만 즉시). 0/30 이 30창(15s) 연속이면 한 단계 회복(체류 8초 충족 + 세션당 승격 ≤2회).
  전환은 즉시 점프가 아니라 블룸 가중 k1/k2 의 400ms 크로스페이드. **scene DPR 은 런 중 절대 바뀌지 않는다**(런 시작 시
  결정, 다음 런부터 적용 — 캔버스 재할당은 프레임 홀·깜빡임을 만든다). off 는 q2 에서도 22ms 초과가 90프레임 중 25% 를
  넘을 때만(체류 8초 뒤, 400ms 페이드, 세션 1회·불가역) — 최후 보험. 컨텍스트 손실도 불가역(복구 이벤트 무시).
  scene 캔버스는 화면 DPR 이 아니라 «픽셀 예산»으로 크기를 정한다(iPhone DPR 3 → 1.5: 텍스처 업로드 −44%).
  HUD 캔버스는 view.dpr 그대로(글자 선명). 켜짐/꺼짐/단계 어느 쪽도 게임 로직·판정과 무관.
- **문턱은 텍셀마다(3차).** bright-pass 는 4×4 블록의 텍셀 16개를 «각각» soft-knee 문턱에 통과시킨 뒤 평균한다 — 얇은 선
  (관문 테두리 2.5px×sdpr 1.5 = 3.75텍셀)의 블룸 에너지가 «덮는 면적에 비례»해 블록 경계 위상과 무관하다. -22 까지는
  블록 평균 «뒤에» 문턱을 걸어 관문이 스크롤할 때마다 테두리 블룸이 0↔1 로 튀었다(실측: 8프레임 max/min p95 54× → 수정 후 §_GFX_PILOT 3차).
- 프래그먼트 정밀도 highp(지원 시). iOS 는 mediump=fp16 이라 전해상도 텍셀 좌표가 양자화된다 — 전해상도 샘플 좌표는
  varying 이 아니라 gl_FragCoord 로 만들고 scene 텍스처는 NEAREST(1:1 정확 복사).

## 4. 배경 깊이
1. 하늘: 세로 그라데이션(1×h 스트립 캐시, 기존 최적화 유지) `bg-top → bg-mid(56%) → bg-bot`.
2. 별/먼지: 48개 점, 시차 0.01, «정적 타일 1회 래스터»(트윙클 없음 — 48회 globalAlpha 전환이 CPU 8× 에서 6fps 를 먹었다). 문턱 아래(알파 ≤ .58) — 안 번짐.
3. 실루엣 3겹(원경→근경): 시차 .05 / .11 / .20, 색은 하늘색 → 검정으로 단계적(채널 8단계 양자화 → 존당 재래스터 ≤ 32회, 타일 drawImage 로 그린다).
   근경 능선에만 1.5px 네온 림(주 네온, 알파 .16) — 「지평선이 빛을 받는다」. 지평선 아래 네온 광 띠(1×N 스트립 캐시).
4. 존 고유 장식(기존 12종) 은 유지하되 실루엣 «뒤»에 알파 .5 로(깊이 — 실루엣이 장식을 가린다).

## 5. 주스(Juice)
| 항목 | 규칙 |
|---|---|
| 충돌 | 스파크(스트릭) + 점(dots) 혼합 버스트, 화면 흔들림 14→0 (기존), 붉은 플래시(기존) |
| 수집 | 시안 버스트(작게) + 링 리플 + 점수 «펀치»(HUD 스케일 1.18→1, 180ms) |
| 이동 | 실(트레일) = 스킨 t1→t2 그라데이션 44점 — 넓은 소프트는 폴리라인 1 스트로크(9px, α.16), 코어는 세그먼트별 테이퍼. 잔상(고스트) 14개 풀 |
| 점수 | 표시값은 실제값을 지수 이징으로 따라간다(τ≈90ms). 결과 화면 숫자는 GSAP 카운트업 .8s |
| 스쿼시 | 기체: 수직 속도에 비례해 진행축 늘림(≤ +14%) / 두께 줄임(≤ −12%), 누르는 순간 80ms 스쿼시 |
| 이징 | 화면 전환 `cubic-bezier(.22,1,.36,1)`(기존) · 팝은 back.out(1.6) |
| 풀 | 파티클 260 · 리플 26 · 고스트 14 — 런타임 할당 0 (배열 push/splice 금지) |

## 6. 타이포
- 디스플레이/숫자: **Chakra Petch 600/700** (Google Fonts, OFL, latin 서브셋 self-host
  `public/fonts/*.woff2` 각 ≈10KB — 외부 요청 0). 한글은 시스템 폰트로 폴백(Apple SD
  Gothic Neo / Noto Sans KR / Malgun Gothic) — 숫자·영문만 디스플레이체.
- 캔버스 HUD 도 같은 스택(`HUD_FONT`). `document.fonts.load` 후 첫 프레임부터 적용.
- 점수·거리·콤보는 `tabular-nums`.

## 7. UI 오버레이 규칙(게임 제약)
- `backdrop-filter`·CSS blur ⛔ (기존 .chip/.icon-btn 의 blur 도 제거) — 불투명도로 해결.
- 터치 타깃 ≥ 24 CSS px(Web WCAG 2.2 AA), 주요 버튼 ≥ 44.
- 대비: 오버레이 위 텍스트 4.5:1 이상 — «실렌더 스크린샷의 실제 배경 픽셀»로 측정
  (`_gfx_evidence_260830/harness/harness.mjs contrast` — bbox 픽셀 p95/median 두 값).
- 주 CTA = 마젠타 그라데이션 + 검정 잉크 #1a0420(대비 6.6:1 on #ff3ee8, 9.5:1 on #ff8cf1). 보조 = 유리 없는 반투명 흑판.
- 타이틀은 «단색» 흰 잉크 + 마젠타 오프셋 하드섀도(그라데이션 텍스트·제로오프셋 글로우 = AI 티, 검출기 0건 기준).
- kicker(태그라인) 는 트래킹 대문자 «아이브로우»가 아니라 제목 «아래» 본문형 한 줄.

## 7-1. 광고 해금 진행도 · 출석표 (2차, 2026-08-30)
- 색이 곧 정보(§2)를 UI 에도 그대로: **시안 = 보상/완료**(출석 받은 날·프리즘 지급 박스), **마젠타 = 오늘·주 CTA**
  (오늘 칸·「출석하고 받기」), **오렌지 틴트(`--gold`) = 광고·7일차 하이라이트**(광고 배지·진행 칸·「광고 보고 받기」·D7).
- 광고 해금 진행도(`.adprog`): 카드 안 한 줄 — 채워진 칸(14×6px, `--gold`) n/N + 「광고 n/N」(tabular). 필요 횟수 N 은
  프리즘 가격에 비례(`SKINS[i].ad`, 1~5). 배지(`.skinAdBadge`, 32px 원형, 순수 CSS 삼각형)는 «다음 광고» 버튼 — 유령
  글리프 0. achievement 스킨은 「광고 1회 · 24시간 체험」 한 줄(기존 체험 유지).
- 출석표(`.att-*`): 7칸 그리드(gap 4, 칸 radius 10, 헤어라인) — 받은 날 시안 채움 + CSS 체크(회전 보더, 글리프 0),
  오늘 마젠타 테두리, 남은 날 카드색, D7 은 보상 숫자 15px `--gold`. 숫자는 디스플레이체 tabular. 보상 박스 30px 시안.
  「내일 오면 +N」 한 줄. 버튼: 주 CTA 48px 마젠타 그라데이션 + `ink-on-neon`, 광고 44px 골드 아웃라인, 「나중에」 44px.
- 타이틀 표시줄(`.attend-line`): 32px 필, 「출석 N/7 · 내일 +M」(받았을 때) / 「오늘 출석 +R 받기」(안 받았을 때, 골드,
  탭 → 모달). 오버레이가 닫힌 뒤에도 출석 상태가 «보인다». ko/en 둘 다 한 줄(375 부터 줄바꿈 0 실측).

## 8. 하지 않는 것
- 이미지 에셋 0장 — 배경·트랙·이펙트·기체 전부 코드.
- 3D·원근 카메라 없음. 렌더 «기법»만 올린다.
- 조작·코스 생성·점수·저장·프로모션·광고 코드는 바이트 단위로 무접촉(`scripts/check_logic_bytes.mjs`).
