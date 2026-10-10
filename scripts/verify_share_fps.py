# -*- coding: utf-8 -*-
"""
친구 공유 표시줄 «프레임 영향» 실측 (2026-09-01) — 「게임 루프 프레임을 깎지 마라」 검증.

  python scripts/verify_share_fps.py <file.ait>

⛔headless 전용(창 0). Playwright Chromium + --use-angle=d3d11(실 GPU) + CDP CPU 4× 스로틀.
390×844 dpr3(모바일 세로 주 타깃). rAF 간격을 «표시줄 있음/없음» 두 조건에서 각각 잰다.

  A 타이틀 화면 — 표시줄 «없음»(이미 받은 기기)      기준
  B 타이틀 화면 — 표시줄 «있음»(미수령)              A 와 같아야 한다
  C 플레이 중   — 표시줄은 어차피 hidden             ★60fps 절대 조건, 표시줄 도입 전/후 비교용

합격선: p99 <= 17.0ms(1 vsync = 16.7ms, 0.1ms 양자화 여유), >33ms 비율 <= 1%.
"""
import json
import os
import statistics
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402
import verify_share_headless as SH  # noqa: E402

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

PROBE = r"""
window.__fps = { t: [], last: 0, on: false };
(() => {
  const step = (now) => {
    if (window.__fps.on) {
      if (window.__fps.last) window.__fps.t.push(now - window.__fps.last);
      window.__fps.last = now;
    } else { window.__fps.last = 0; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
})();
"""


def stats(samples):
    s = sorted(samples)
    n = len(s)
    if n < 30:
        return None
    return {
        'n': n,
        'fps': round(1000.0 / statistics.mean(s), 2),
        'p50': round(s[int(n * 0.50)], 1),
        'p95': round(s[int(n * 0.95)], 1),
        'p99': round(s[min(n - 1, int(n * 0.99))], 1),
        'max': round(s[-1], 1),
        'over33': round(100.0 * sum(1 for x in s if x > 33.0) / n, 2),
    }


def measure(page, ms=6000):
    page.evaluate("window.__fps.t=[];window.__fps.last=0;window.__fps.on=true")
    page.wait_for_timeout(ms)
    page.evaluate("window.__fps.on=false")
    return stats(page.evaluate("window.__fps.t"))


def new_page(browser, url, scripts, con, cpu=4):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3,
                              is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    page.on('console', lambda m: con.append((m.type, m.text)) if m.type == 'error' else None)
    page.on('pageerror', lambda e: con.append(('pageerror', str(e))))
    for s in scripts:
        page.add_init_script(s)
    page.add_init_script(PROBE)
    cdp = ctx.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
    page.goto(url)
    page.wait_for_function(
        "typeof window.__ntPromoCourseEnter==='function' && !document.getElementById('scrTitle').classList.contains('hidden')",
        timeout=30000)
    page.wait_for_timeout(900)
    try:
        page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
        page.evaluate("(()=>{const b=[...document.querySelectorAll('#sdk-attend-overlay button')];const c=b[b.length-1];if(c)c.click();})()")
        page.wait_for_function("!document.getElementById('sdk-attend-overlay')", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(300)
    return ctx, page


def main():
    ait = sys.argv[1]
    root = V.extract_web(ait)
    srv, url = V.serve(root)
    print(f'[verify_share_fps] {ait}  390x844 dpr3 · CPU 4x · --use-angle=d3d11')
    rows = []
    fail = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])

        # A 표시줄 «없음» (이미 받은 기기)
        granted = {SH.SHARE_KEY: json.dumps({'code': SH.MODULE_ID, 'baselineAt': 1, 'grantedAt': 2, 'amount': 500})}
        con = []
        ctx, page = new_page(browser, url, SH.boot(save=SH.save_base(), kv=granted), con)
        vis = page.evaluate("(()=>{const e=document.getElementById('shareLine');return e?!e.hidden:false})()")
        if vis:
            fail.append('A 조건인데 표시줄이 보인다(대조군 성립 안 함)')
        rows.append(('A 타이틀 · 표시줄 없음', measure(page)))
        ctx.close()

        # B 표시줄 «있음»
        con = []
        ctx, page = new_page(browser, url, SH.boot(save=SH.save_base()), con)
        vis = page.evaluate("(()=>{const e=document.getElementById('shareLine');return e?!e.hidden:false})()")
        if not vis:
            fail.append('B 조건인데 표시줄이 안 보인다(측정 무의미)')
        rows.append(('B 타이틀 · 표시줄 있음', measure(page)))
        ctx.close()

        # C 플레이 중 (표시줄은 hidden — 게임 루프 본체)
        con = []
        ctx, page = new_page(browser, url, SH.boot(save=SH.save_base()), con)
        V.enter_course(page, 0)
        hidden = page.evaluate("(()=>{const e=document.getElementById('shareLine');return e?e.hidden:true})()")
        if not hidden:
            fail.append('★C 플레이 중에 표시줄이 보인다 — 즉시 실패')
        rows.append(('C 플레이 중 · 표시줄 hidden', measure(page, 5000)))
        ctx.close()

        browser.close()
    srv.shutdown()

    print(f"{'조건':<26} {'프레임':>6} {'fps':>6} {'p50':>6} {'p95':>6} {'p99':>6} {'max':>7} {'>33ms':>7}")
    for name, s in rows:
        if not s:
            fail.append(f'{name}: 표본 부족')
            continue
        print(f"{name:<26} {s['n']:>6} {s['fps']:>6} {s['p50']:>6} {s['p95']:>6} {s['p99']:>6} {s['max']:>7} {s['over33']:>6}%")
        if s['p99'] > 17.0:
            fail.append(f"{name}: p99 {s['p99']}ms > 17.0ms")
        if s['over33'] > 1.0:
            fail.append(f"{name}: >33ms {s['over33']}% > 1%")

    a = rows[0][1]
    b = rows[1][1]
    if a and b:
        d = round(b['fps'] - a['fps'], 2)
        print(f'\n표시줄 도입 비용(B - A): fps {d:+.2f} · p99 {b["p99"] - a["p99"]:+.1f}ms')
        if b['p99'] - a['p99'] > 1.0:
            fail.append(f'표시줄이 p99 를 {b["p99"] - a["p99"]:.1f}ms 늘렸다(허용 1.0ms)')

    if fail:
        print('\n[verify_share_fps] FAIL')
        for f in fail:
            print('  - ' + f)
        sys.exit(1)
    print('\n[verify_share_fps] PASS — 세 조건 전부 p99 <= 17.0ms(60fps 유지), 표시줄 도입 비용 무시 가능')


if __name__ == '__main__':
    main()
