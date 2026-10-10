# -*- coding: utf-8 -*-
"""
시작화면 배너 도입 비용 «fps 실측» — 배너가 «실제로 그려진 상태»의 프레임 시간을 잰다. (2026-09-02)

  python scripts/verify_banner_fps.py <file.ait>

네온 스레드는 깜빡임 실사고(-22·-24) 이력이 있다. 60fps 는 절대 조건이다.
  A 타이틀 · 배너 없음(no-fill 로 접힘)     ← 기준
  B 타이틀 · 배너 «렌더됨»(90px)            ← A 와 차이가 배너 도입 비용
  C 플레이 중(배너는 화면 이탈로 destroy)   ← 게임 루프에 새는 비용이 없는지

⛔headless 전용(창 0). verify_share_fps.py 와 «같은» 조건
   (390x844 dpr3 · CPU 4x 스로틀 · --use-angle=d3d11 실 GPU).
"""
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402
import verify_banner_headless as B  # noqa: E402
import verify_share_fps as F  # noqa: E402

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass


def run(browser, url, height, play=False):
    con = []
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3,
                              is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    for b in B.BLOCK:
        page.route(b, lambda route: route.abort())
    for s in B.boot(height=height):
        page.add_init_script(s)
    page.add_init_script(F.PROBE)   # ★fps 계측기(window.__fps) — 이걸 빼면 measure() 가 터진다
    page.goto(url)
    page.wait_for_function(
        "!document.getElementById('scrTitle').classList.contains('hidden')"
        " && document.querySelectorAll('#langGrid .lang-btn').length>0", timeout=20000)
    try:
        page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
        page.evaluate("(()=>{const b=[...document.querySelectorAll('#sdk-attend-overlay button')];"
                      "const c=b[b.length-1];if(c)c.click();})()")
        page.wait_for_function("!document.getElementById('sdk-attend-overlay')", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(1200)
    shown = page.evaluate("(()=>{const s=document.getElementById('adSlot');"
                          "return !s.hidden && !!s.querySelector('[data-mock-ad]')})()")
    if play:
        page.click('#btnPlay')
        page.wait_for_timeout(900)
    st = F.measure(page, 6000)   # ★measure 가 이미 stats() 를 돌려준다(이중 적용 금지)
    ctx.close()
    return st, shown


def main():
    ait = sys.argv[1] if len(sys.argv) > 1 else 'neonthread.ait'
    root = V.extract_web(ait)
    srv, url = V.serve(root)
    print(f'[verify_banner_fps] {ait}  390x844 dpr3 · CPU 4x · --use-angle=d3d11')
    rows = []
    with sync_playwright() as p:
        br = p.chromium.launch(headless=True, args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
        for label, h, play in (('A 타이틀 · 배너 접힘(no-fill)', 0, False),
                               ('B 타이틀 · 배너 렌더됨(90px)', 90, False),
                               ('C 플레이 중(배너 destroy)', 90, True)):
            st, shown = run(br, url, h, play)
            rows.append((label, st, shown))
        br.close()
    srv.shutdown()

    print(f"{'조건':<34}{'프레임':>7}{'fps':>7}{'p50':>7}{'p95':>7}{'p99':>7}{'max':>8}{'>33ms':>8}  배너")
    for label, s, shown in rows:
        print(f"{label:<34}{s['n']:>7}{s['fps']:>7.1f}{s['p50']:>7.1f}{s['p95']:>7.1f}"
              f"{s['p99']:>7.1f}{s['max']:>8.1f}{s['over33']:>7.2f}%  {'렌더됨' if shown else '접힘'}")

    a, b = rows[0][1], rows[1][1]
    print(f"\n배너 도입 비용(B - A): fps {b['fps'] - a['fps']:+.2f} · p99 {b['p99'] - a['p99']:+.1f}ms")
    bad = [lbl for lbl, s, _ in rows if s['p99'] > 17.0]
    if rows[1][2] is not True:
        print('FAIL — B 조건에서 배너가 실제로 렌더되지 않았다(측정 무의미, 양성대조 실패)')
        sys.exit(1)
    if bad:
        print('FAIL — p99 17.0ms 초과:', bad)
        sys.exit(1)
    print('[verify_banner_fps] PASS — 세 조건 전부 p99 <= 17.0ms(60fps 유지), 배너 렌더 상태 확인됨')


if __name__ == '__main__':
    main()
