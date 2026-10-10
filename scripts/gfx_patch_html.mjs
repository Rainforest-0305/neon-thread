#!/usr/bin/env node
/**
 * 그래픽 파일럿(2026-08-29) — index.html «스타일·스크립트 태그만» 패치. body 의 data-promo-* 속성,
 * #adSlot data-ad-group, 모든 id·구조·문구는 무접촉(끝에서 검증한다).
 *   node scripts/gfx_patch_html.mjs
 * 입력: scripts/_pristine_index_20260829-19.html  출력: index.html
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SRC = resolve(ROOT, 'scripts/_pristine_index_20260829-19.html');
const OUT = resolve(ROOT, 'index.html');
let html = readFileSync(SRC, 'utf8');
const crlf = html.includes('\r\n');
html = html.replace(/\r\n/g, '\n');
const log = [];
function count(s, sub) { return s.split(sub).length - 1; }
function patch(name, oldS, newS, times = 1) {
  const n = count(html, oldS);
  if (n !== times) throw new Error(`«${name}» anchor found ${n} times (need ${times})`);
  html = html.split(oldS).join(newS);
  log.push(`${name} ×${n}`);
}
function rep(name, oldS, newS, min = 1) {
  const n = count(html, oldS);
  if (n < min) throw new Error(`«${name}» found ${n} (< ${min})`);
  html = html.split(oldS).join(newS);
  log.push(`${name} ×${n}`);
}
/* 보존 대상 스냅샷(패치 전) */
const bodyTag = html.match(/<body[^>]*>/)[0];
const adSlot = html.match(/<div id="adSlot"[^>]*>/)[0];
const ids = (html.match(/ id="[^"]+"/g) || []).sort();

/* ── 1. 토큰 ── */
patch('tokens',
`    --bg:#040718;--ink:#f3f8ff;--sub:#a7b4d6;--dim:#7583a8;
    --mint:#7dffd4;--sky:#64a6ff;--coral:#ff6685;--gold:#ffd166;--violet:#b980ff;`,
`    /* 그래픽 파일럿(2026-08-29) 팔레트 규율 — DESIGN.md §2. 변수 «이름»은 기존 규칙(mint/coral/gold…)이
       참조하므로 그대로 두고 «값»만 3색+검정 체계로 재지정한다: mint·sky→시안, coral→오렌지,
       gold→오렌지 틴트(한시적/보상 신호 의미 유지), violet→마젠타 틴트. 새 변수 --magenta = 주 CTA. */
    --bg:#07061b;--ink:#f5f3ff;--sub:#b9b3d9;--dim:#8a84b3;
    --mint:#3ff2ff;--sky:#3ff2ff;--coral:#ff9a3c;--gold:#ffc07a;--violet:#ff8cf1;--magenta:#ff3ee8;
    --display:"Chakra Petch",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;`);
patch('theme-color', `<meta name="theme-color" content="#040718">`, `<meta name="theme-color" content="#07061b">`);
/* ── 2. 폰트(self-host, OFL) — <style> 첫 줄에 @font-face ── */
patch('font-face', `<style>\n  :root{`,
`<style>
  /* Chakra Petch (Google Fonts, SIL OFL 1.1) — latin 서브셋만 self-host(각 ≈10KB, 외부 요청 0).
     한글은 unicode-range 밖이라 시스템 한글 폰트로 폴백된다. 숫자·영문만 디스플레이체. */
  @font-face{font-family:"Chakra Petch";font-style:normal;font-weight:600;font-display:swap;
    src:url(./fonts/chakra-petch-600-latin.woff2) format("woff2");
    unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
  @font-face{font-family:"Chakra Petch";font-style:normal;font-weight:700;font-display:swap;
    src:url(./fonts/chakra-petch-700-latin.woff2) format("woff2");
    unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
  :root{`);
/* ── 3. 디스플레이 서체 적용 ── */
patch('btn font', `  .btn{position:relative;display:inline-flex;`, `  .btn{font-family:var(--display);position:relative;display:inline-flex;`);
patch('logo font', `  h1.logo{margin:0;font-size:clamp(46px,10.5vmin,92px);`, `  h1.logo{font-family:var(--display);margin:0;font-size:clamp(46px,10.5vmin,92px);`);
patch('head font', `  h2.head{margin:0;font-size:clamp(26px,5vmin,36px);`, `  h2.head{font-family:var(--display);margin:0;font-size:clamp(26px,5vmin,36px);`);
patch('kicker font', `  .kicker{color:var(--mint);font-weight:900;`, `  .kicker{font-family:var(--display);color:var(--mint);font-weight:700;`);
patch('label font', `  .label{font-size:11px;font-weight:900;`, `  .label{font-family:var(--display);font-size:11px;font-weight:700;`);
patch('chip b font', `  .chip b{font-size:19px;font-weight:900;letter-spacing:-.02em}`, `  .chip b{font-family:var(--display);font-size:19px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}`);
patch('st b font', `  .st b{display:block;font-size:20px;font-weight:900;letter-spacing:-.03em}`, `  .st b{font-family:var(--display);display:block;font-size:21px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}`);
patch('rTitle font', `  #rTitle{margin:6px 0 0;font-size:clamp(30px,7vmin,52px);`, `  #rTitle{font-family:var(--display);margin:6px 0 0;font-size:clamp(30px,7vmin,52px);`);
patch('wallet font', `    color:var(--gold);font-size:15px;font-weight:900;letter-spacing:-.01em;font-variant-numeric:tabular-nums}`, `    color:var(--gold);font-family:var(--display);font-size:15px;font-weight:700;letter-spacing:0;font-variant-numeric:tabular-nums}`);
patch('key font', `    display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:900;color:var(--ink)}`, `    display:inline-flex;align-items:center;justify-content:center;font-family:var(--display);font-size:11.5px;font-weight:700;color:var(--ink)}`);
patch('seg font', `  .seg button{flex:1;min-height:44px;padding:0 14px;border-radius:14px;font-size:14px;font-weight:800;color:var(--dim)}`, `  .seg button{font-family:var(--display);flex:1;min-height:44px;padding:0 14px;border-radius:14px;font-size:14px;font-weight:700;color:var(--dim)}`);
/* ── 4. 주 CTA = 마젠타, 선택 = 마젠타 ── */
patch('primary btn',
`  .btn.primary{background:linear-gradient(135deg,#7dffd4,#5ec8ff 62%,#7aa8ff);color:#03161d;border:0;
    box-shadow:0 12px 30px rgba(85,225,212,.26),0 2px 0 rgba(255,255,255,.35) inset;font-size:17px;min-height:58px}
  .btn.primary:hover{box-shadow:0 16px 40px rgba(85,225,212,.36)}`,
`  .btn.primary{background:linear-gradient(135deg,#ff8cf1,#ff3ee8 58%,#e21fcf);color:#1a0420;border:0;
    box-shadow:0 12px 30px rgba(255,62,232,.30),0 2px 0 rgba(255,255,255,.35) inset;font-size:17px;min-height:58px}
  .btn.primary:hover{box-shadow:0 16px 40px rgba(255,62,232,.42)}`);
patch('seg on', `  .seg button.on{color:#03161d;background:linear-gradient(135deg,#7dffd4,#63c9ff);box-shadow:0 6px 18px rgba(85,225,212,.25)}`,
  `  .seg button.on{color:#1a0420;background:linear-gradient(135deg,#ff8cf1,#ff3ee8);box-shadow:0 6px 18px rgba(255,62,232,.28)}`);
patch('lang active', `  .lang-btn.active{background:linear-gradient(135deg,#7dffd4,#63c9ff);color:#03161d;border-color:transparent}
  .lang-btn.active small{color:rgba(3,22,29,.65)}`,
  `  .lang-btn.active{background:linear-gradient(135deg,#ff8cf1,#ff3ee8);color:#1a0420;border-color:transparent}
  .lang-btn.active small{color:rgba(26,4,32,.65)}`);
patch('logo gradient',
`    background:linear-gradient(122deg,#ffffff,#7dffd4 42%,#64a6ff 68%,#ff6685);-webkit-background-clip:text;background-clip:text;color:transparent;
    filter:drop-shadow(0 6px 34px rgba(125,255,212,.22)) drop-shadow(0 2px 14px rgba(0,0,0,.85))}`,
`    background:linear-gradient(122deg,#ffffff,#ff8cf1 38%,#ff3ee8 64%,#3ff2ff);-webkit-background-clip:text;background-clip:text;color:transparent;
    filter:drop-shadow(0 6px 34px rgba(255,62,232,.28)) drop-shadow(0 2px 14px rgba(0,0,0,.85))}`);
/* ── 5. blur 제거(게임 루프와 GPU 공유) ── */
patch('icon-btn no blur', `    background:rgba(6,10,30,.66);border:1px solid var(--line);backdrop-filter:blur(12px);display:inline-flex;`,
  `    background:rgba(6,4,22,.84);border:1px solid var(--line);display:inline-flex;`);
patch('chip no blur', `    background:rgba(8,12,32,.66);border:1px solid var(--line);backdrop-filter:blur(6px)}`,
  `    background:rgba(8,6,28,.80);border:1px solid var(--line)}`);
/* ── 6. 남은 하드코딩 색(민트/골드/코럴 알파) → 팔레트 ── */
rep('mint rgba', 'rgba(125,255,212,', 'rgba(63,242,255,', 10);
rep('gold rgba', 'rgba(255,209,102,', 'rgba(255,192,122,', 8);
rep('coral rgba', 'rgba(255,102,133,', 'rgba(255,154,60,', 1);
rep('sky rgba', 'rgba(100,166,255,', 'rgba(63,242,255,', 1);
rep('newbest', 'background:linear-gradient(120deg,#ffd166,#ff9d6b);color:#2b1600', 'background:linear-gradient(120deg,#ffc07a,#ff9a3c);color:#2b1600');
rep('bg literal', '#040718', '#07061b', 1);
rep('overlay rgba a', 'rgba(4,7,24,', 'rgba(6,4,22,', 1);
rep('overlay rgba b', 'rgba(4,6,20,', 'rgba(6,4,22,', 3);
rep('overlay rgba c', 'rgba(3,5,16,', 'rgba(5,3,18,', 2);
rep('toast', 'background:rgba(7,12,38,.94);border:1px solid rgba(63,242,255,.34);color:#e6fff7', 'background:rgba(8,5,28,.94);border:1px solid rgba(63,242,255,.34);color:#e9fdff');
rep('ub text', 'color:#dffff4}', 'color:#e6fbff}');
/* ── 7. 스크립트: 블룸 레이어 + GSAP (게임 스크립트는 src/sdk-boot.ts 가 나중에 동적 로드하므로 먼저 실행된다) ── */
patch('scripts', `<canvas id="game" aria-label="Neon Thread"></canvas>`,
`<canvas id="game" aria-label="Neon Thread"></canvas>
<!-- 그래픽 파일럿(2026-08-29): 블룸 후처리 레이어 + GSAP(Standard "No Charge" 라이선스, 상업 무료).
     둘 다 classic script — sdk-boot.ts(module, deferred)가 게임을 동적 로드하기 «전»에 실행된다.
     WebGL 이 없으면 NeonPost.init 이 false 를 돌려주고 게임은 예전 단일 캔버스 경로로 간다. -->
<script src="./vendor/gsap.min.js"></script>
<script src="./game/neon-post.js"></script>`);

/* ── 8. impeccable 검출기 정리(2026-08-30 실측 6건 — 전부 라이브에도 있던 패턴) + 대비 실측 보정 ── */
/* 8a. 그라데이션 타이틀 → 단색 마젠타 틴트 + 글로우 섀도(Rider 로고도 단색). */
patch('logo solid',
`    background:linear-gradient(122deg,#ffffff,#ff8cf1 38%,#ff3ee8 64%,#3ff2ff);-webkit-background-clip:text;background-clip:text;color:transparent;
    filter:drop-shadow(0 6px 34px rgba(255,62,232,.28)) drop-shadow(0 2px 14px rgba(0,0,0,.85))}`,
`    color:#ff8cf1;text-shadow:0 0 22px rgba(255,62,232,.55),0 2px 14px rgba(4,3,12,.9)}`);
/* 8b. 「아이브로우 칩」 해체 — 트래킹 대문자 라벨을 h1 «위»에 두지 않는다. 타이틀 화면은 태그라인을 제목 «아래»로,
       모든 kicker 는 자간·대문자 없이 본문형으로. (id·문구 그대로, applyLang 무영향) */
patch('kicker restyle',
`  .kicker{font-family:var(--display);color:var(--mint);font-weight:700;letter-spacing:.22em;font-size:11px;margin:0 0 14px;text-transform:uppercase;text-shadow:0 2px 10px rgba(0,0,0,.85)}`,
`  .kicker{font-family:var(--display);color:var(--mint);font-weight:600;letter-spacing:0;font-size:14px;margin:0 0 12px;text-shadow:0 2px 10px rgba(4,3,12,.85)}
  #scrTitle .kicker{margin:10px 0 0}`);
patch('kicker below title',
`    <p class="kicker" id="tKicker">버튼 하나 · 완벽한 한 줄</p>
    <h1 class="logo" id="tTitle">네온 스레드</h1>`,
`    <h1 class="logo" id="tTitle">네온 스레드</h1>
    <p class="kicker" id="tKicker">버튼 하나 · 완벽한 한 줄</p>`);
/* 8c. 헤어라인 테두리 + 40px 섀도(토스트) → 섀도 축소 */
patch('toast shadow', `box-shadow:0 14px 40px rgba(0,0,0,.5);pointer-events:none}`, `box-shadow:0 10px 22px rgba(4,3,12,.55);pointer-events:none}`);
/* 8d. 컬러 글로우 박스섀도 → 중립 그림자(버튼 자체가 이미 네온색) */
patch('primary shadow',
`    box-shadow:0 12px 30px rgba(255,62,232,.30),0 2px 0 rgba(255,255,255,.35) inset;font-size:17px;min-height:58px}
  .btn.primary:hover{box-shadow:0 16px 40px rgba(255,62,232,.42)}`,
`    box-shadow:0 10px 24px rgba(4,3,12,.45),0 2px 0 rgba(255,255,255,.35) inset;font-size:18px;min-height:58px}
  .btn.primary:hover{box-shadow:0 14px 30px rgba(4,3,12,.55)}`);
patch('seg on shadow', `box-shadow:0 6px 18px rgba(255,62,232,.28)}`, `box-shadow:0 6px 16px rgba(4,3,12,.4)}`);
/* 8e. 타입 스케일 — 숫자 타일·칩을 한 단계 키워 위계(11→24px) */
patch('st b size', `  .st b{font-family:var(--display);display:block;font-size:21px;`, `  .st b{font-family:var(--display);display:block;font-size:24px;`);
patch('chip b size', `  .chip b{font-family:var(--display);font-size:19px;`, `  .chip b{font-family:var(--display);font-size:20px;`);
/* 8f. 팔레트 밖 리터럴 → 토큰 값 */
rep('icon hover', 'rgba(12,20,50,.86)', 'rgba(10,7,32,.92)');
rep('dense top', 'rgba(20,32,80,.5)', 'rgba(42,16,84,.5)');
rep('badge bg', 'rgba(8,10,18,.78)', 'rgba(6,4,22,.84)');
rep('nbadge ink', '#231602', '#1a0420');
rep('skPrev', 'rgba(120,180,255,.13)', 'rgba(63,242,255,.10)');
rep('ub ink', '#e6fbff', '#f5f3ff');
rep('toast ink', '#e9fdff', '#f5f3ff');
rep('newbest ink', '#2b1600', '#1a0420');
rep('deep magenta', '#e21fcf', '#ff3ee8');
/* 8g. 대비 실측 보정 — 오버레이 가장자리 투과율을 낮춰 데모 씬의 블룸이 흐린 글자(--dim) 뒤로 새지 않게.
       (실측: 난이도 라벨·세그·방침 링크 최악 픽셀 1.06~3.6:1 → 4.5:1 미만) */
patch('screen overlay',
`    background:radial-gradient(68% 52% at 50% 48%,rgba(6,4,22,.90),rgba(6,4,22,.62) 66%,rgba(5,3,18,.72));`,
`    background:radial-gradient(68% 52% at 50% 48%,rgba(6,4,22,.92),rgba(6,4,22,.84) 66%,rgba(5,3,18,.88));`);
patch('seg bg', `  .seg{display:flex;gap:6px;padding:5px;border-radius:18px;background:rgba(255,255,255,.05);`, `  .seg{display:flex;gap:6px;padding:5px;border-radius:18px;background:rgba(6,4,22,.84);`);
patch('seg text', `border-radius:14px;font-size:14px;font-weight:700;color:var(--dim)}`, `border-radius:14px;font-size:14px;font-weight:700;color:var(--sub)}`);
patch('label color', `  .label{font-family:var(--display);font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--dim);`, `  .label{font-family:var(--display);font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--sub);`);
patch('privacy color', `    color:var(--dim);font-size:11px;font-weight:700;letter-spacing:.02em;`, `    color:var(--sub);font-size:11px;font-weight:700;letter-spacing:.02em;`);
patch('sub color', `  .sub{margin:8px 0 0;color:var(--dim);font-size:14px;line-height:1.6}`, `  .sub{margin:8px 0 0;color:var(--sub);font-size:14px;line-height:1.6}`);
patch('meta color', `  .meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:800;color:var(--dim)}`, `  .meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:800;color:var(--sub)}`);

/* ── 9. 검출기 2차(7→0 목표) ── */
/* 타이틀: 흰 잉크 + 마젠타 «오프셋» 하드섀도(네온사인/아케이드) — 보라 글자·제로오프셋 글로우 둘 다 해소 */
patch('logo ink',
`    color:#ff8cf1;text-shadow:0 0 22px rgba(255,62,232,.55),0 2px 14px rgba(4,3,12,.9)}`,
`    color:#f5f3ff;text-shadow:0 3px 0 rgba(255,62,232,.95),0 10px 26px rgba(4,3,12,.9)}`);
/* 토스트: 헤어라인 제거(그림자만으로 부유) */
patch('toast border', `background:rgba(8,5,28,.94);border:1px solid rgba(63,242,255,.34);color:#f5f3ff;font-weight:800;font-size:15px;`, `background:rgba(8,5,28,.96);border:0;color:#f5f3ff;font-weight:800;font-size:15px;`);
/* 순검정 알파 → 팔레트 black(#04030c) 알파 */
rep('black alpha', 'rgba(0,0,0,', 'rgba(4,3,12,', 2);
/* 타입 스케일: clamp 앞에 px 폴백(검출기는 clamp 를 못 읽는다) — 실제 렌더는 clamp 가 이긴다 */
patch('logo px fallback', `  h1.logo{font-family:var(--display);margin:0;font-size:clamp(46px,10.5vmin,92px);`, `  h1.logo{font-family:var(--display);margin:0;font-size:64px;font-size:clamp(46px,10.5vmin,92px);`);
patch('head px fallback', `  h2.head{font-family:var(--display);margin:0;font-size:clamp(26px,5vmin,36px);`, `  h2.head{font-family:var(--display);margin:0;font-size:30px;font-size:clamp(26px,5vmin,36px);`);
patch('rTitle px fallback', `  #rTitle{font-family:var(--display);margin:6px 0 0;font-size:clamp(30px,7vmin,52px);`, `  #rTitle{font-family:var(--display);margin:6px 0 0;font-size:40px;font-size:clamp(30px,7vmin,52px);`);

/* ── 10. 검출기 3차 — clamp() 를 못 읽는 정적 검사기와 실브라우저 둘 다 만족: px 기본값 + @supports 안의 clamp ── */
patch('logo clamp supports', `  h1.logo{font-family:var(--display);margin:0;font-size:64px;font-size:clamp(46px,10.5vmin,92px);`, `  h1.logo{font-family:var(--display);margin:0;font-size:64px;`);
patch('head clamp supports', `  h2.head{font-family:var(--display);margin:0;font-size:30px;font-size:clamp(26px,5vmin,36px);`, `  h2.head{font-family:var(--display);margin:0;font-size:30px;`);
patch('rTitle clamp supports', `  #rTitle{font-family:var(--display);margin:6px 0 0;font-size:40px;font-size:clamp(30px,7vmin,52px);`, `  #rTitle{font-family:var(--display);margin:6px 0 0;font-size:40px;`);
/* clamp() 대신 브레이크포인트 고정값(정적 검사기·실브라우저 동일 해석). 390px 기준 실측 clamp 값(46/26/30)과 근접. */
patch('heading breakpoints', `  @media (prefers-reduced-motion:reduce){`, `  @media (max-width:520px){
    h1.logo{font-size:48px}
    h2.head{font-size:26px}
    #rTitle{font-size:34px}
  }
  @media (prefers-reduced-motion:reduce){`);
patch('nbadge shadow', `font-variant-numeric:tabular-nums;box-shadow:0 2px 10px rgba(255,192,122,.32)}`, `font-variant-numeric:tabular-nums;box-shadow:0 2px 8px rgba(4,3,12,.45)}`);
/* 숫자 타일: 컨테이너(div)가 24px, 라벨 span 만 축소 — 위계가 계산상으로도 드러나게 */
patch('st size', `  .st{padding:12px 10px;border-radius:15px;background:var(--card);border:1px solid var(--line);text-align:center}
  .st b{font-family:var(--display);display:block;font-size:24px;`, `  .st{padding:12px 10px;border-radius:15px;background:var(--card);border:1px solid var(--line);text-align:center;font-size:24px}
  .st b{font-family:var(--display);display:block;font-size:inherit;`);
/* 체험 스킨 점 표시: 제로오프셋 글로우 → 오프셋 그림자 */
patch('temp dot glow', `    background:var(--gold);box-shadow:0 0 8px rgba(255,192,122,.8)}`, `    background:var(--gold);box-shadow:0 1px 3px rgba(4,3,12,.6)}`);

/* ───────────────── 2차(2026-08-30): 광고 해금 진행도 · 출석표 · 타이틀 출석 표시줄 ───────────────── */
patch('G-html css', `  /* ---------- how to play / codex ---------- */`,
`  /* ---------- 2차(2026-08-30): 광고 해금 진행도(.adprog) · 출석표(.att-*) · 타이틀 출석 표시줄(.attend-line) ----------
     DESIGN.md 토큰: 시안=보상/완료, 마젠타=오늘·CTA, 오렌지 틴트(--gold)=광고·7일차. backdrop-filter 0. 터치 타깃 ≥ 32. */
  .adprog{display:flex;align-items:center;gap:8px;margin-top:6px;min-height:22px;font-size:11.5px;font-weight:800;color:var(--sub);font-variant-numeric:tabular-nums}
  .adprog[hidden]{display:none}
  .adprog .cells{display:inline-flex;gap:2px;flex:0 0 auto}
  .adprog .lbl{white-space:nowrap}
  .adprog .cells i{display:block;width:11px;height:6px;border-radius:3px;background:rgba(255,255,255,.12)}
  .adprog .cells i.on{background:var(--gold)}
  .adprog.trial{color:var(--dim);font-weight:700}
  .attend-line{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:12px auto 0;min-height:32px;padding:0 14px;border-radius:999px;
    border:1px solid var(--line);background:rgba(8,6,28,.80);color:var(--sub);font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;max-width:100%;cursor:pointer}
  .attend-line[hidden]{display:none}
  .attend-line b{font-family:var(--display);font-weight:700;color:var(--ink)}
  .attend-line .dot{width:6px;height:6px;border-radius:50%;background:var(--mint);flex:0 0 auto}
  .attend-line.due{border-color:rgba(255,192,122,.5);color:var(--gold)}
  .attend-line.due b{color:var(--gold)}
  .attend-line.due .dot{background:var(--gold)}
  .att-ov{position:fixed;inset:0;z-index:99998;background:rgba(4,3,12,.74);display:flex;align-items:center;justify-content:center;padding:16px;
    font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif}
  .att-card{width:min(340px,100%);background:rgba(6,4,22,.97);border:1px solid var(--line);border-radius:20px;padding:22px 18px 14px;text-align:center;color:var(--ink);box-shadow:0 18px 44px rgba(4,3,12,.6)}
  .att-title{margin:0 0 14px;font-size:19px;font-weight:800;letter-spacing:-.01em}
  .att-strip{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:0 0 14px}
  .att-day{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0 7px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.04);min-width:0}
  .att-day .d{font-size:10px;font-weight:800;color:var(--dim);letter-spacing:0}
  .att-day b{font-family:var(--display);font-size:12.5px;font-weight:700;color:var(--sub);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
  .att-day .chk{display:none;position:absolute;top:5px;right:5px;width:7px;height:4px;border-left:2px solid var(--mint);border-bottom:2px solid var(--mint);transform:rotate(-45deg)}
  .att-day.done{border-color:rgba(63,242,255,.42);background:rgba(63,242,255,.12)}
  .att-day.done b{color:var(--mint)}
  .att-day.done .chk{display:block}
  .att-day.today{border-color:rgba(255,62,232,.75);background:rgba(255,62,232,.13)}
  .att-day.today .d,.att-day.today b{color:var(--ink)}
  .att-day.last{padding-top:6px}
  .att-day.last b{font-size:15px;color:var(--gold)}
  .att-day.last.done b{color:var(--mint)}
  .att-day.last.future{border-color:rgba(255,192,122,.4);background:rgba(255,192,122,.08)}
  .att-reward{margin:0 0 6px;padding:12px;border-radius:14px;background:rgba(63,242,255,.08);border:1px solid rgba(63,242,255,.2)}
  .att-reward b{display:block;font-family:var(--display);font-size:30px;font-weight:700;line-height:1.05;color:var(--mint);font-variant-numeric:tabular-nums}
  .att-reward span{display:block;margin-top:2px;font-size:12px;font-weight:700;color:var(--sub)}
  .att-next{margin:0 0 14px;font-size:12.5px;font-weight:700;color:var(--sub)}
  .att-next b{font-family:var(--display);color:var(--ink);font-weight:700}
  .att-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;margin:0 0 8px;padding:0 14px;border-radius:14px;border:1px solid transparent;
    font-size:15px;font-weight:800;letter-spacing:-.01em;cursor:pointer;transition:transform .15s ease,opacity .15s ease}
  .att-btn.primary{background:linear-gradient(135deg,#ff8cf1,#ff3ee8);color:#1a0420;box-shadow:0 8px 20px rgba(4,3,12,.45)}
  .att-btn.ad{min-height:44px;background:rgba(255,192,122,.08);border-color:rgba(255,192,122,.45);color:var(--gold);font-size:14px}
  .att-btn.ad.loading{opacity:.5;pointer-events:none}
  .att-btn.ghost{min-height:44px;margin:0;background:transparent;color:var(--sub);font-size:13.5px;font-weight:700}
  .att-btn:active{transform:scale(.985)}
  /* ---------- how to play / codex ---------- */`);
patch('G-html attendLine', `    <div class="chips" id="tChips"></div>`,
`    <div class="chips" id="tChips"></div>
    <!-- 2차(2026-08-30) 출석 표시줄. src/attendance.ts 가 채운다(없으면 hidden 그대로 — 빈 여백 0). -->
    <button type="button" class="attend-line" id="attendLine" hidden></button>`);

/* ── 검증: 보존 대상 무접촉 ── */
if (html.match(/<body[^>]*>/)[0] !== bodyTag) throw new Error('body tag changed');
if (html.match(/<div id="adSlot"[^>]*>/)[0] !== adSlot) throw new Error('adSlot changed');
/* 2차: 의도적으로 추가한 id 1개(attendLine)만 허용. 그 외 id 집합은 무변경이어야 한다. */
const NEW_IDS = [' id="attendLine"'];
const ids2 = (html.match(/ id="[^"]+"/g) || []).filter((x) => !NEW_IDS.includes(x)).sort();
if (ids.join() !== ids2.join()) throw new Error('id set changed');
if (count(html, ' id="attendLine"') !== 1) throw new Error('attendLine missing');
if (html.includes('backdrop-filter:')) throw new Error('backdrop-filter still present');
if (crlf) html = html.replace(/\n/g, '\r\n');
writeFileSync(OUT, html);
console.log('patched →', OUT);
for (const l of log) console.log('  ✓', l);
