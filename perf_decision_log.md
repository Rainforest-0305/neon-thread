# 네온스레드(neon-thread) 터널 진동/프레임저하 판단로그

작성: venture-lead(총괄) 대필 — 실무자(agentId `a2e833aad40afa9d7`, 지원 `a6ea938b567bfa6b6`)가
SendMessage로 보낸 내용을 총괄이 옮겨 적었다. 원본 측정 파일은 §5 경로 참조
(일부는 스크래치패드에서 `_perf_evidence_260809\`로 이미 이관됨, Chief 15:46:20 집행).

작성시각: 2026-08-09 15:5x

---

## 0. 정본 확정 (경로 함정 주의)

```
✅ 편집대상(소스): 11_기존게임4종_래핑\build\neon-thread\public\game\neon-thread-game.js (95,459B)
⛔ 빌드산출물:      11_기존게임4종_래핑\build\neon-thread\dist\web\game\neon-thread-game.js
                    (같은 md5·같은mtime이라 열어봐도 구분 안 됨 — 경로로만 구분)
❌ 사용안함:        창업 서비스\Neon Thread\index.html(147KB) / Toss빌드(111KB)
                    → 둘 다 래핑이전 원본, 라이브 .ait에 안 들어감
```
mtime 3줄은 반드시 ①public(소스) ②dist\web(산출물) ③②>①로 잡을 것.

## 1. 증상 성격 규명 — Lens B: 좌표진동(B) 완전 기각, 렌더/타이밍(A)로 확정

방법론: 카메라를 터널 오브젝트 내부좌표에 명시적으로 고정(빈장면 함정 차단),
`STEP=1/60` 고정(dt 미개입, 스로틀/rAF 오염 원리적 불가), 3회 md5 완전동일(분산0).
코스 0~4 전량 스캔, 터널 8개 전수×위아래벽×랜드마크3 = 48패스×229프레임.

**결과**: 방향부호반전 최대 3회/229프레임(진동이면 100+회 나와야 함), 터널중앙부
2차차분 0.00095px, PURE MID 오차 0.046px(사실상 0). → **좌표는 안 흔들린다. B 기각.**

별건 이상치 1건(President 증상 아님, 지금 안 고침): 터널 폭이 구간선형으로 꺾이는
지점에서 폴리라인 현이 최대 4.44px 깎이는 "모서리 꺾임" — 부호반전 없는 단봉 패턴이라
진동과 무관.

## 2. 원인 확정 — shadowBlur 래스터/컴포지트 비용 (실측, 대조군 포함)

`a6ea938b567bfa6b6`(읽기전용 지원)가 단일변수 A/B로 확정:

- `ctx.shadowBlur=10`(터널 draw)이 canvas2d 래스터/컴포지트 비용을 유발
  (JS비용 아님 — drawMs는 오히려 터널쪽이 더 쌈: 239ms vs 개활 287ms, JS프로파일러로는
  안 잡힘)
- 터널구간 드롭프레임 **12.8%(105/818)** → shadowBlur만 끄면 **0%(0/922, 3런 전부)**
- 드롭프레임마다 물리 2스텝 누적기가 한번에 보정 → **6.65px 점프**(정상 1스텝 3.5px의
  거의 2배) = **President가 본 "진동"의 정체**
- **대조군 검증(인과 확정의 핵심)**: 같은 런의 개활구간 드롭은 noblur쪽이 오히려 많음
  (34·27·25 vs blur쪽 2) → "머신이 한가해져서 좋아진 것"이 아니라 터널 드롭만
  선택적으로 소멸 = 인과 확정
- 좌표 자체(위치잔차 max 0.084px)는 안 흔들림 — 1번의 B기각과 정합

**기각한 가설**: "보간(interpolation) 부재가 원인" — 위치잔차가 이미 0에 가까워
보간이 해법이 아님을 확인, 워커 스스로 자기 이전 소견을 기각함.

## 3. 수정 범위 — line 992 「하나」만 (Chief가 코드 직접 확인, 승인)

```
public\game\neon-thread-game.js
  shadowBlur 사용처 26곳(값 8~20), shadowColor 16곳 존재 — 대부분 무관
  터널 = case 5, line 992:
    ctx.fillStyle=rgba(th.bot,.97); ctx.strokeStyle=th.g; ctx.lineWidth=3;
    ctx.shadowColor=th.g; ctx.shadowBlur=10;
    → for(side of[-1,1]) 2회, x를 14px씩 순회, 화면폭 전체 폴리곤 fill+stroke
    → line 1001: ctx.shadowBlur=0 복원
```
⛔ 나머지 25곳 절대 무접촉(아트 변경, 지시범위 밖)
✅ 992만 축소/제거, 1001 복원라인은 유지
수정 후 `grep -c shadowBlur`가 **26 유지**되는지 확인(줄면 다른 곳 건드린 것)

## 4. 검증 요건 (수정 후, 아직 미완료)

① 터널드롭률 전/후(12.8%→?) + 개활드롭률도 같이(대조군 유지)
② 세로이동 p95 "정확히 절반" 재현 여부
③ 6.65px 점프 → 3.5px 수렴 여부(이게 진동의 정체)
④ 시각 A/B — 터널 외곽 발광 손실 정도를 같은 프레임으로 캡처, 손실 크면 대안
   (정적 그림자·lineWidth 보강·shadowBlur 값만 하향) 제시 — 아트 판정은 워커/President
⑤ mtime 3줄(①public ②dist\web ③②>①) — dist 직접 수정 금지, public 고치고 빌드
⑥ 콘솔 에러 0

## 5. 증거파일

```
11_기존게임4종_래핑\build\neon-thread\_perf_evidence_260809\  (Chief 15:46:20 이관 완료)
  MEASUREMENT_LOG.md · frames_390x844_cpu0.json · frames_390x844_cpu0_noblur.json ·
  run.mjs · serve\...
  ※ serve\game\neon-thread-game.js(95,181B)는 noblur 실험 변형본 — 정본(95,459B)과
    다르다, 착각 금지
```

## 6. 별건 채택 (지금 안 고침, 등재만)

- `rnd()`가 렌더패스에서 호출되어 레벨 생성이 프레임레이트 의존이 되는 문제
  (`a6ea938b567bfa6b6` 소견5, 유효 채택됨) — 락보유자 후속 목록에 반영

---

수정 착수 여부·진행상황은 락보유자(`a2e833aad40afa9d7`)에게 확인 요망(작성시점 기준
아직 미착수 또는 착수직전 단계로 파악됨).

---

## 7. ★★ 최종 완료 (2026-08-09 15:57 총괄 대필 갱신) — 배포준비 완료, 집행은 Partner

### 수정 내용 확정
`public\game\neon-thread-game.js` L989~1001(case5) 한정 교체. 대형폴리곤 fill의 그림자 제거,
제거된 그림자가 남기던 균일 워시는 **평면fill 1회로 재현**(블러fill 1회보다 쌈). 네온
가장자리발광은 shadowBlur=10 유지하되 bbox를 화면전체→열린벽폴리라인으로 축소. 렌더
지오메트리 무변경(14px샘플링·정점 동일). `shadowColor` 16→16(불변), `shadowBlur` 32→35
(주석2+`=0`복원 1줄 추가로 설명됨), diff는 992~1001 한 블록에만 국한(자동abort로 확인).

### 전후대조 실측 (같은조건 3회, 분산 포함)
| 지표 | BEFORE | AFTER |
|---|---|---|
| draw() p50(터널안) | 18.947ms(예산114%) | 9.125ms(예산55%) ▼52% |
| 그림자블러면적/프레임 | 529,229px²(화면1.61배) | 129,655px²(0.39배) ▼75% |
| 터널드롭프레임 | 70/769=9.1% | 0/837=0.0%(3/3런) |
| 프레임당스크롤최대점프 | 4.97px | 2.495px(정상=2.45px) |
| 스크롤표준편차 | 0.795/0.762/0.555 | 0.014×3 ▼55배 |
| 대조군(개활드롭) | 2/241=0.8% | 0/245 |
분산검증: 조건차0.74px >> 런간분산0.24px = SEPARABLE. 양성대조(CPU스로틀4.34배실측)로
탐지기 생존 확인(2·3·4스텝프레임 전부검출, maxジャンプ9.89px) — 0.0%가 죽은탐지기 가짜PASS 아님.

### 아트손실 정량 (같은프레임 픽셀대조 780×1688)
채택안(평면fill재현): 차이>8/765 = **1.87%**, 평균편차0.33% — 육안식별불가 수준.
기각안(V1, 단순그림자제거): 70.64% — 벽내부워시소실로 아트손실 큼 → 기각, 평면fill안 채택
(아트깎기 최후수단 원칙 준수).

### mtime/md5 (정정: ②==①이 정상 — vite가 public을 mtime보존복사)
```
public/game/neon-thread-game.js   97,037B  2026-08-09 15:48:19  md5 13bc4b34...
dist/web/game/neon-thread-game.js 97,037B  2026-08-09 15:48:19  md5 13bc4b34... (동일 확인)
.ait 내부 web/game/...js도 재unzip 확인, md5 13bc4b34 일치. web/index.html 0cc520f2 불변(래퍼셸무접촉)
tsc EXIT=0 / node --check EXIT=0 / build(clean+ait) EXIT=0, deploymentId 019fe548-...
```
스모크(dist/web 실제출고물로 타이틀→코스선택→플레이→사망→결과 실주행): console error 0/
requestfailed 0/캔버스페인트9,812샘플. warning1건(ReactNativeWebView없음=브라우저폴백,
Toss WebView밖이라 정상).

### 별건 2건 (여전히 미수정, 등재만)
① 모서리꺾임4.44px(단봉패턴, President증상아님) ② `rnd()`프레임의존(a6ea938b소견5, 유효)

### 실기기 한계 (정직표기)
헤드리스Chromium+노트북 기준, 절대ms는 실기기(Toss WebView)와 다를 수 있음. 방향성(블러면적
4.1배감소·드롭9.1%→0.0% 3/3런)은 단일변수대조라 이관 가능하다고 판단. 최종판정은 배포 후
President 실기기 재현.

### 산출물 (34파일, 전량 프로젝트폴더 이관 완료)
`_perf_evidence_260809\venture-frontend\` — lensB(좌표기각)·lensC(면적,시계무관)·
lensA1(래스터ms)·lensA2(드롭프레임+양성대조)·전후캡처(tunnel_BEFORE/AFTER/V1.png)·
수정전원본(`neon-thread-game.PRE-FIX-949bb129.js`, 롤백용)·스모크캡처.

**상신: 배포준비 완료. 집행(실제배포)은 Partner 게이트.**
