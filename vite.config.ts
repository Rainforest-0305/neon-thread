import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { stripPublicGameJs, stripHtmlFileComments } from './scripts/stripBuildComments.mjs';

/**
 * 웹/스토어 빌드에서 토스 SDK(광고·계측·부트스트랩)를 통째로 들어낸다.
 *
 * ═══ 왜 필요한가 ([실측] 2026-08-22, venture-mobile) ═══
 *   이 파일이 «존재하지 않았다» — 즉 `vite build`(GH Pages/MS Store 산출물)와
 *   `ait build`(미니앱 산출물)가 «같은 코드»를 냈다. src/toss/interstitialAd.ts
 *   의 실 광고그룹ID(interstitialAd.ts 의 AD_GROUP_ID 상수 참고, 여기 재기재 안 함),
 *   src/skinTrial.ts 의 실 리워드ID(REWARD_AD_GROUP_ID 상수 참고), 원격 광고 SDK 로더가 전부 웹
 *   산출물에도 그대로 박혀 나갔다 — "광고 없음·데이터 수집 없음" 스토어 신고와
 *   실제 패키지 내용이 모순됐다(GH Pages 에 지금 광고가 0건인 건 8/11 이전
 *   낡은 스냅샷이 재배포 안 된 «우연»일 뿐, 이 shim 이 막는 게 아니었다).
 *
 * ═══ 진입점 전수 (착수 «전» 실측 — 땅따먹기 그대로 복붙하면 안 되는 이유) ═══
 *   땅따먹기는 SDK 진입점이 배럴(src/toss/index.ts) «하나»뿐이었다(자기들이
 *   직접 import 0건 확인). ★네온은 «다르다» — grep 전수 확인:
 *     1) src/toss/index.ts              (배럴)                — sdk-boot.ts, exitConfirmUi.ts
 *     2) src/toss/interstitialAd.ts     (배럴 밖 직접 import)  — sdk-boot.ts. ★실ID 리터럴 있음
 *     3) src/toss/analytics.ts          (배럴 밖 직접 import)  — analyticsBoot.ts. 리터럴 없음
 *     4) src/skinTrial.ts               (자체 진입점, 배럴 밖) — index.html 스크립트 태그. ★실ID 리터럴 있음
 *     5) src/titleBanner.ts             (자체 진입점, 배럴 밖) — index.html 스크립트 태그.
 *        ⚠️[실측 2026-08-22 재검토] 리터럴 ID 는 없지만 «label 문자열»
 *        `'TossAds.attachBanner.isSupported'`/`'TossAds.initialize'`(safeSync 의
 *        1번 인자, 순수 로그용)가 있다 — 패키지 alias 는 «참조»만 바꾸지 이
 *        문자열 리터럴은 못 지운다. check-ad-leak.py 가 웹 채널 산출물에서
 *        `TossAds` 매치 2건을 실제로 검출해 드러남 — 4)와 같은 사유로 모듈
 *        전체 리다이렉트로 승격.
 *     6) @apps-in-toss/web-framework    (bare specifier)       — 1)~5) 내부
 *                                                                 + navigationBar/safeArea/storage.ts(배럴 경유라 웹 그래프에 원래 안 걸림, 방어선)
 *     7) @apps-in-toss/bridge-core      (bare specifier)       — bridge.ts(배럴 경유, 방어선)
 *   ★리터럴 ID·label 문자열이 있는 2)·4)·5)는 «패키지 alias 만으론 안 지워진다»
 *     (alias 는 import 참조만 바꾸지 소스 문자열 자체는 그대로 번들에 남는다) —
 *     그래서 «모듈 전체»를 치환한다. 나머지 1)·3)·6)·7)은 통째 치환(1,3) 또는
 *     패키지 alias(6,7)로 처리.
 *
 * ═══ 미니앱은 이 경로를 절대 타면 안 된다 ═══
 *   vite build              → shim  (웹 / GitHub Pages / MS Store)
 *   vite build --mode toss  → 원본  (granite.config.ts 의 web.commands 가 이 모드로 부른다)
 *   ★--mode toss 를 빼먹으면 ait build(미니앱)가 shim 버전이 되어 토스 앱에서
 *     광고·계측·리워드가 «전부» 사라진다(실 서비스 회귀, 심사 반려급). granite.config.ts
 *     쪽에 이 경고를 다시 남겨뒀다 — 두 파일 다 봐야 안전하다.
 */
const HERE = fileURLToPath(new URL('.', import.meta.url));
const WEB_DIR = fileURLToPath(new URL('./src/toss-web/', import.meta.url));

const REDIRECTS: Array<{ match: string; to: string }> = [
  { match: '/src/toss/index.ts', to: WEB_DIR + 'index.ts' },
  { match: '/src/toss/interstitialAd.ts', to: WEB_DIR + 'interstitialAd.ts' },
  { match: '/src/toss/analytics.ts', to: WEB_DIR + 'analytics.ts' },
  { match: '/src/skinTrial.ts', to: WEB_DIR + 'skinTrial.ts' },
  /* ★2026-08-31 신설(부활 리워드). src/reviveAd.ts 에 부활 지면 리터럴이 있다 —
     4)skinTrial 와 «같은 사유»로 모듈 전체 치환(alias 로는 문자열이 안 지워진다).
     ⛔이 줄을 지우면 웹/MS Store 산출물에 실운영 리워드 지면ID 가 «조용히» 실려 나간다. */
  { match: '/src/reviveAd.ts', to: WEB_DIR + 'reviveAd.ts' },
  /* (2026-09-10) titleBanner.ts 줄 «제거» — 시작화면 배너 모듈 자체를 걷어냈다(XXXXXXXX 0원). */
  /* ★2026-09-10 레인 C 신설 4종 — 지면 리터럴(shieldAd·resultBonus)·토스 전용 문자열(pushUi 의 templateCode·
     crossPromo 의 intoss:// 딥링크)이 웹/MS Store 산출물에 새지 않게 모듈째 no-op 치환한다.
     ⛔이 네 줄을 지우면 웹 산출물에 실운영 리워드 지면ID·발송 코드가 «조용히» 실려 나간다. */
  { match: '/src/shieldAd.ts', to: WEB_DIR + 'shieldAd.ts' },
  { match: '/src/resultBonus.ts', to: WEB_DIR + 'resultBonus.ts' },
  { match: '/src/pushUi.ts', to: WEB_DIR + 'pushUi.ts' },
  { match: '/src/crossPromo.ts', to: WEB_DIR + 'crossPromo.ts' },
];
const PACKAGE_ALIASES = new Set(['@apps-in-toss/web-framework', '@apps-in-toss/bridge-core']);
const SDK_STUB = WEB_DIR + 'sdk-stub.ts';

function tossWebShim(): Plugin {
  return {
    name: 'neon-toss-web-shim',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!importer) return null;
      const importerNorm = importer.replace(/\\/g, '/');
      // shim 자기 자신이 type-only 로 '../toss/...' 를 참조한다 - 자기참조 방지.
      if (importerNorm.includes('/src/toss-web/')) return null;

      if (PACKAGE_ALIASES.has(source)) return SDK_STUB;

      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!resolved) return null;
      const resolvedNorm = resolved.id.replace(/\\/g, '/');
      for (const r of REDIRECTS) {
        if (resolvedNorm.endsWith(r.match)) return r.to;
      }
      return null;
    },
  };
}

/**
 * 친구 공유 moduleId 는 JS 소스가 아니라 index.html 의 `data-share-module-id` 속성에 있다 -
 * 모듈 shim 으로는 안 지워진다(HTML 마크업이라 module graph 밖). 웹 빌드일 때만 이 속성을 비운다.
 * ★「실행이 안 된다」와 「문자열이 산출물에 없다」는 다른 보증이라 «둘 다» 한다.
 * (2026-09-10) 시작화면 배너의 `data-ad-group` 치환은 «제거» — #adSlot 자체가 index.html 에서 사라졌다.
 *   대신 아래에서 «없음»을 강제한다: 배너 속성이 다시 들어오면 웹 빌드가 즉시 실패한다(조용한 재유입 방지).
 */
function stripTossOnlyAttrsOnWeb(): Plugin {
  return {
    name: 'neon-strip-toss-only-attrs',
    transformIndexHtml(html, ctx) {
      if (ctx.server) return html; // dev 프리뷰는 그대로(개발 편의, 실배포 경로 아님)
      if (/data-ad-group=/.test(html) || /id="adSlot"/.test(html)) {
        throw new Error('[neon-strip-toss-only-attrs] 시작화면 배너 슬롯(#adSlot/data-ad-group)이 다시 들어왔다 — 2026-09-10 제거 결정 위반');
      }
      return html
        /* ★2026-09-01 친구 공유 리워드. 콘솔 「공유 리워드」 moduleId 도 지면ID 와 «같은 사정»이다 —
           HTML 속성이라 모듈 shim 으로는 안 지워진다. 비우면 src/shareReward.ts 가 설정을 못 읽어
           표시줄 자체가 안 뜬다(웹/MS Store 판에 토스 전용 기능이 새지 않는다). */
        .replace(/data-share-module-id="[^"]*"/, 'data-share-module-id=""');
    },
  };
}

/**
 * 빌드 산출물 주석 제거(스모 바운스 레인 제작 키트 이식, `_COMMENT_STRIP_KIT.md`
 * 절차 그대로). `public/game/*.js` 는 vite 의 publicDir 정적 복사라 esbuild
 * 번들/minify 를 안 타 원본 그대로 dist 에 복사된다 — 조직 내부 주석이 그대로
 * 유저 산출물에 노출된다. index.html 도 <!-- --> 와 <style> 인라인 CSS 의
 * /* *​/ 양쪽으로 샌다. terser(compress:false, mangle:false, format.comments:false)
 * + esbuild CSS 로더(minifyWhitespace 만)로 «진짜 파서» 기반 제거만 한다 —
 * 정규식 통짜 제거는 문자열/URL 의 `//` 를 먹어 조용히 코드를 깨뜨리므로 금지.
 * closeBundle 훅: vite 가 dist/**(에셋 + publicDir 복사본)를 전부 디스크에 쓴
 * 뒤 실행되는 마지막 훅이라 game/*.js 가 이미 dist 에 복사된 시점에 걸린다.
 * ★토스판/웹판 «둘 다» 이 문제를 갖는다(public/ 정적 복사는 mode 무관하게
 * 항상 일어난다) — 두 분기 모두에 넣는다.
 */
function stripBuildCommentsPlugin(): Plugin {
  return {
    name: 'strip-build-comments',
    apply: 'build',
    async closeBundle() {
      const outDir = 'dist'; // build.outDir 와 일치(ait build 가 이후 dist/web 로 옮기기 «전» 시점)
      const jsResults = await stripPublicGameJs(outDir, 'game');
      for (const r of jsResults) {
        if (!r.ok) this.error(`[strip-comments] ${r.file} 실패: ${String(r.error)}`);
      }
      const htmlResult = await stripHtmlFileComments(path.join(outDir, 'index.html'));
      if (!htmlResult.ok) this.warn(`[strip-comments] index.html 스킵: ${String(htmlResult.error)}`);

      // ★2026-08-23 개인정보처리방침 번들 동봉(Chief 지시, 피고지고 선례
      // 그대로 이식). public/privacy.html 은 vite publicDir 정적 복사로
      // dist/privacy.html 에 그대로 실리는데, 원본 초안에 조직 내부 편집
      // 주석(<!-- venture-pm 초안 ... 승인 대기 ... -->)이 3개 있다 —
      // index.html/game.js 와 같은 함정이라 같은 스트리퍼로 지운다.
      // 법적 본문(1~11항)은 <p>/<table> 텍스트라 이 처리로 안 건드린다,
      // HTML 주석만 빠진다. ⛔AIT_PUBLIC_ALLOWLIST 류 가지치기는 이
      // 프로젝트에 없다(위 grep 확인, PRIVACY_LINK_KIT.md (f)절 정정과
      // 일치 — 그건 머니리그 전용 플러그인이었다) — 그래서 별도 허용목록
      // 등록 없이 publicDir 복사만으로 dist/privacy.html 이 생긴다.
      const privacyPath = path.join(outDir, 'privacy.html');
      if (existsSync(privacyPath)) {
        const privacyResult = await stripHtmlFileComments(privacyPath);
        if (!privacyResult.ok) this.error(`[strip-comments] privacy.html 실패: ${String(privacyResult.error)}`);
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins:
    mode === 'toss'
      ? [stripBuildCommentsPlugin()]
      : [tossWebShim(), stripTossOnlyAttrsOnWeb(), stripBuildCommentsPlugin()],

  /**
   * base: './'  ← 반드시 상대경로(다른 게임들과 동일 이유 - .ait 는 web/ 하위에
   * zip 되고 토스 앱이 임의 origin 아래에서 index.html 을 연다. 절대경로면 자산 404).
   */
  base: './',

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2019',
    /* ★2026-08-22 Chief 지시, 2026-08-22 Partner 정정 — 소스맵을 웹 채널에서만 뺀다.
       sourcesContent 가 원본 TS 전문(주석 전부 포함 - 트랙/레인/Partner/Chief
       내부 표지, 실 ID 등)을 통째로 실어 devtools 가 자동 복원해 보여준다.
       ⛔★★Partner 실측 정정(2026-08-22) — .ait 를 사후 편집해 .map 을 빼려던
       시도는 «철회»됐다. .ait 앞 2,263B 프리앰블이 파일명+SHA-256 매니페스트라
       zip 에서 파일을 빼면 매니페스트가 깨진다(번들 서명 위조와 같은 결과 —
       서버 검증 통과 여부를 알 수 없다). RN 프레임워크 소스맵 4개(bundle.*.map,
       전체의 67%)는 `@apps-in-toss/cli` 의 copyRequiredFile() 이 «없으면 빌드를
       죽이는» 필수 산출물이라 원천적으로 뺄 수 없다 - 손대지 않는다.
       ⇒ 이 sourcemap:false 는 «우리 소스» 몫(web/assets/*.js.map, 전체의 2%,
       sourcesContent 151,000자+)만 «생성 자체를 막는» 유일하고 안전한 조치다.
       생성이 없으면 패키징 시점 매니페스트에도 애초에 안 올라 정합성 문제가 없다.
       ⛔이 파일을 빌드 «후에» 편집해 .map 을 지우려는 시도를 다시 하지 마라. */
    sourcemap: false,
    modulePreload: { polyfill: false },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },

  server: {
    port: 5173,
    host: 'localhost',
  },
}));

void HERE; // (경로 계산용 상수 - lint 무음화, 실제 참조는 WEB_DIR 로 충분)
