# -*- coding: utf-8 -*-
"""
시작화면 배너 «제거» 검증 (2026-09-10 레인 C — 이 파일의 «옛 역할»은 배너 렌더 경로 검증이었다).
  .ait 안 web/ 을 그대로 서빙하고 토스 브릿지를 mock 해서 배너가 «어디에도 없음»을 실행으로 증명한다.

  python scripts/verify_banner_headless.py <file.ait> [--shots <디렉터리>] [--json <파일>]

⛔headless 전용 — 창을 띄우지 않는다(President 화면 점유 금지).

★왜 기대값을 뒤집었나 — Partner 해석 5 「verify_banner_headless 의 기대값을 «제거 후»로 갱신 — 검사기가 옛 값을 고정하지 않게」.
  옛 스크립트는 「SDK init 1 · createSlot 1 · #adSlot 렌더」를 성공으로 봤다. 그 기대값을 그대로 두면 제거가 회귀로 잡히거나,
  더 나쁘게는 배너가 몰래 되살아나도 통과한다. 지금 기대값:
    B0  #adSlot 없음 · data-ad-group 속성 없음 · titleBanner 스크립트 태그 없음
    B1  ★배너 SDK 로드 0 — window.TossAdsSpaceKit 부재 · static.toss.im 요청 0(라우트 감청) · 브릿지 fetchTossAd 계열 호출 0
    B2  [banner] 콘솔 로그 0 · 페이지 예외 0
    B3  ★100회 리렌더(언어 토글 20 · 타이틀↔코스 왕복 60 · 숨김/복귀 20)에도 B1 그대로 0 — «요청 타이머·재시도가 남아 있지 않다»
    B4  방침 링크(#linkPrivacy)가 패널의 마지막 원소 — 아래에 빈 구멍(유령 여백) 0
    P   ★양성대조 — 서빙 사본 index.html 에 옛 #adSlot(data-ad-group 포함)을 «주입»하면 B0 검사가 잡는다(검사기 생존)
"""
import argparse
import json
import os
import shutil
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402  (extract_web / serve / MOCK_JS 재사용)

sys.path.insert(0, r'C:/Users/USER/tools')
from safe_headless_browser import open_browser  # noqa: E402

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

BLOCK = ('**://static.toss.im/**', '**://*.toss.im/ads/**', '**://*.tosspayments.com/**')
REMOVED_ID = 'ait.v2.live.XXXXXXXXXXXXXXXX'

VIS_JS = """
(() => {
  window.__fakeHidden = false;
  try {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => !!window.__fakeHidden });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (window.__fakeHidden ? 'hidden' : 'visible') });
  } catch (e) {}
  window.__setHidden = (v) => { window.__fakeHidden = !!v; document.dispatchEvent(new Event('visibilitychange')); };
})();
"""

STATE_JS = r"""
(() => {
  const panel = document.querySelector('#scrTitle .panel');
  const kids = panel ? [...panel.children].filter(e => !e.hidden && getComputedStyle(e).display !== 'none') : [];
  const last = kids[kids.length - 1];
  const lastRect = last ? last.getBoundingClientRect() : null;
  const cs = panel ? getComputedStyle(panel) : null;
  return {
    adSlot: !!document.getElementById('adSlot'),
    adGroupAttrs: document.querySelectorAll('[data-ad-group]').length,
    bannerScript: !!document.querySelector('script[src*="titleBanner"]'),
    sdk: typeof window.TossAdsSpaceKit !== 'undefined',
    bridgeBannerCalls: (window.__mockCalls || []).filter(m => /fetchTossAd|attachBanner|TossAds/i.test(String(m.functionName || ''))).length,
    lastPanelChild: last ? (last.id || last.className) : null,
    tailGap: panel && last ? Math.round(panel.scrollHeight - (lastRect.bottom - panel.getBoundingClientRect().top + panel.scrollTop) - parseFloat(cs.paddingBottom || '0')) : null,
  };
})()
"""


def save_base(prisms=1000):
    return {
        'lang': 'ko', 'diff': 1, 'skin': 0,
        'skins': [i == 0 for i in range(21)],
        'stars': [0] * 16, 'clear': [i <= 4 for i in range(16)], 'bestScore': [0] * 16,
        'prisms': prisms, 'runs': 12, 'endlessBest': 0, 'sound': False,
        'spent': 0, 'buyC': [False] * 16, 'mig': 1, 'adv': [0] * 21,
    }


def new_page(browser, url, console, net, w=390, h=844):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    page.on('console', lambda m: console.append((m.type, m.text)))
    page.on('pageerror', lambda e: console.append(('pageerror', str(e))))
    page.on('request', lambda r: net.append(r.url) if 'toss.im' in r.url or 'tosspayments' in r.url else None)
    for b in BLOCK:
        page.route(b, lambda route: route.abort())
    for s in V.boot(save=save_base(), kv={}, toss=True):
        page.add_init_script(s)
    page.add_init_script(VIS_JS)
    page.goto(url)
    page.wait_for_function(
        "!document.getElementById('scrTitle').classList.contains('hidden')"
        " && document.querySelectorAll('#langGrid .lang-btn').length>0", timeout=20000)
    try:
        page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
        page.evaluate("(()=>{const b=[...document.querySelectorAll('#sdk-attend-overlay button')];const c=b[b.length-1];if(c)c.click();})()")
        page.wait_for_function("!document.getElementById('sdk-attend-overlay')", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(900)
    return ctx, page


def lang_toggle(page, code):
    page.click('#langBtn')
    page.wait_for_function("!document.getElementById('scrLang').classList.contains('hidden')", timeout=4000)
    page.click('#langGrid .lang-btn[data-lang="%s"]' % code)
    page.wait_for_function("!document.getElementById('scrTitle').classList.contains('hidden')", timeout=4000)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ait')
    ap.add_argument('--shots', default=None)
    ap.add_argument('--json', default=None)
    a = ap.parse_args()
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)

    root = V.extract_web(a.ait)
    srv, url = V.serve(root)
    results = {'ait': a.ait, 'checks': [], 'fail': []}

    def ck(name, ok, detail=''):
        results['checks'].append([name, bool(ok), str(detail)])
        if not ok:
            results['fail'].append([name, str(detail)])
        print('  %s  %s  %s' % ('PASS' if ok else '★FAIL', name, detail))

    with open_browser() as (_pw, browser):
        console, net = [], []
        ctx, page = new_page(browser, url, console, net)
        st = page.evaluate(STATE_JS)
        ck('B0 #adSlot 없음', not st['adSlot'])
        ck('B0 data-ad-group 속성 0', st['adGroupAttrs'] == 0, st['adGroupAttrs'])
        ck('B0 titleBanner 스크립트 태그 0', not st['bannerScript'])
        ck('B1 배너 SDK(TossAdsSpaceKit) 로드 0', not st['sdk'])
        ck('B1 광고 도메인 네트워크 요청 0', len(net) == 0, net[:3])
        ck('B1 브릿지 배너 계열 호출 0', st['bridgeBannerCalls'] == 0, st['bridgeBannerCalls'])
        ck('B2 [banner] 로그 0', not any('[banner]' in t for (_, t) in console))
        ck('B2 페이지 예외 0', not any(ty == 'pageerror' for (ty, _) in console), [t for (ty, t) in console if ty == 'pageerror'][:2])
        ck('B4 패널 마지막 원소 = 방침 링크 행(privacyRow) — 아래 배너 자리 없음', st['lastPanelChild'] == 'privacyRow', st['lastPanelChild'])
        ck('B4 패널 꼬리 유령 여백 0 (실측 %spx)' % st['tailGap'], st['tailGap'] is not None and abs(st['tailGap']) <= 1, st['tailGap'])
        if a.shots:
            page.screenshot(path=os.path.join(a.shots, 'banner_removed_title_390.png'))
            page.evaluate("(()=>{const p=document.querySelector('#scrTitle .panel');if(p)p.scrollTop=p.scrollHeight})()")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(a.shots, 'banner_removed_title_390_scrolled.png'))
        # B3 100회 리렌더
        for i in range(20):
            lang_toggle(page, 'en' if i % 2 == 0 else 'ko')
        for i in range(30):
            page.click('#btnCourses')
            page.wait_for_function("!document.getElementById('scrStages').classList.contains('hidden')", timeout=4000)
            page.click('#btnBack1')
            page.wait_for_function("!document.getElementById('scrTitle').classList.contains('hidden')", timeout=4000)
        for i in range(20):
            page.evaluate('(v) => window.__setHidden(v)', i % 2 == 0)
        page.evaluate('() => window.__setHidden(false)')
        page.wait_for_timeout(1200)
        st2 = page.evaluate(STATE_JS)
        ck('B3 ★100회 리렌더 뒤 SDK 로드 0·브릿지 배너 호출 0·네트워크 0', (not st2['sdk']) and st2['bridgeBannerCalls'] == 0 and len(net) == 0, (st2['sdk'], st2['bridgeBannerCalls'], len(net)))
        ck('B3 리렌더 뒤 [banner] 로그 0', not any('[banner]' in t for (_, t) in console))
        ck('B3 리렌더 뒤 #adSlot 여전히 없음', not st2['adSlot'])
        ctx.close()

        # P 양성대조 — 옛 슬롯을 주입한 사본에서 B0 가 잡히는가
        mroot = tempfile.mkdtemp(prefix='neon_banner_mut_')
        shutil.copytree(root, mroot, dirs_exist_ok=True)
        hp = os.path.join(mroot, 'index.html')
        html = open(hp, 'rb').read().decode('utf-8')
        anchor = '</section>'
        inj = '<div id="adSlot" data-ad-group="%s"></div>' % REMOVED_ID
        i = html.find('<section id="scrTitle"')
        j = html.find(anchor, i)
        mut = html[:j] + inj + html[j:]
        open(hp, 'wb').write(mut.encode('utf-8'))
        msrv, murl = V.serve(mroot)
        console2, net2 = [], []
        ctx, page = new_page(browser, murl, console2, net2)
        stp = page.evaluate(STATE_JS)
        ck('P ★양성대조: 옛 #adSlot 주입 사본 → B0 검사가 «잡는다»', stp['adSlot'] and stp['adGroupAttrs'] == 1, (stp['adSlot'], stp['adGroupAttrs']))
        ctx.close()
        msrv.shutdown()
    srv.shutdown()

    if a.json:
        with open(a.json, 'w', encoding='utf-8') as fp:
            json.dump(results, fp, ensure_ascii=False, indent=1)
    passed = sum(1 for _, ok, _ in results['checks'] if ok)
    print('\n[verify_banner_headless] %s (pass %d / fail %d)' % ('PASS — 배너 제거 검증' if not results['fail'] else 'FAIL', passed, len(results['fail'])))
    sys.exit(1 if results['fail'] else 0)


if __name__ == '__main__':
    main()
