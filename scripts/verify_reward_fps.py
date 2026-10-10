# -*- coding: utf-8 -*-
"""
레인 C 신규 UI·보호막의 «프레임 영향» 실측 (2026-09-10) — 「게임 루프에 프레임 비용을 더하지 마라」 검증.

  python scripts/verify_reward_fps.py <file.ait>

⛔headless 전용(창 0). Playwright Chromium + --use-angle=d3d11(실 GPU) + CDP CPU 4× 스로틀.
390×844 dpr3(모바일 세로 주 타깃). `verify_share_fps.py` 와 «같은 조건»이라 수치를 나란히 읽을 수 있다.

  A 타이틀 · 신규 UI 없음(토스 밖)                     기준(이 레인의 요소가 하나도 안 그려진다)
  B 타이틀 · 신규 UI 있음(보호막 pill + 출석 알림 안내)  A 와 같아야 한다
  C1 플레이 중 · 보호막 «없음»                          ★게임 루프 본체 — 기준
  C2 플레이 중 · 보호막 «준비됨» → 첫 충돌에서 소모      C1 과 같아야 한다(토스트 생성 1회 포함)

★C2 가 이 검사의 핵심이다. 이 레인이 게임 루프에 «닿는» 유일한 지점은 loseLife() 안의 shieldTryAbsorb()
  하나뿐이고, 그 경로가 토스트 DOM 을 «충돌 순간»에 처음 만든다. 그 한 번이 프레임을 떨어뜨리는지 잰다.
  (update()·draw() 자체는 check_logic_bytes.mjs 가 바이트 동일을 증명한다 — 매 프레임 비용은 구조적으로 0.)

합격선: 네 조건 전부 p99 <= 17.0ms(1 vsync 16.7ms + 양자화 여유), >33ms 비율 <= 1%,
        그리고 B-A · C2-C1 의 p99 증가 <= 1.0ms.
"""
import json
import os
import statistics
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402
import verify_reward_headless as RW  # noqa: E402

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


def new_page(browser, url, toss=True, ls=None, cpu=4):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3,
                              is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    con = []
    page.on('console', lambda m: con.append((m.type, m.text)) if m.type == 'error' else None)
    page.on('pageerror', lambda e: con.append(('pageerror', str(e))))
    if toss:
        page.add_init_script(RW.MOCK_JS)
    seed = 'try{localStorage.clear();localStorage.setItem(%s,%s);' % (json.dumps(RW.SKEY), json.dumps(json.dumps(RW.save_base())))
    for k, v in (ls or {}).items():
        seed += 'localStorage.setItem(%s,%s);' % (json.dumps(k), json.dumps(json.dumps(v)))
    seed += '}catch(e){}'
    page.add_init_script(seed)
    page.add_init_script(PROBE)
    cdp = ctx.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
    page.goto(url)
    page.wait_for_function(
        "!document.getElementById('scrTitle').classList.contains('hidden') && document.querySelectorAll('#langGrid .lang-btn').length>0",
        timeout=30000)
    page.wait_for_timeout(900)
    try:
        page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
        page.evaluate("(()=>{const b=[...document.querySelectorAll('#sdk-attend-overlay button')];const c=b[b.length-1];if(c)c.click();})()")
        page.wait_for_function("!document.getElementById('sdk-attend-overlay')", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(300)
    return ctx, page, con


def main():
    ait = sys.argv[1]
    root = V.extract_web(ait)
    srv, url = V.serve(root)
    print(f'[verify_reward_fps] {ait}  390x844 dpr3 · CPU 4x · --use-angle=d3d11')
    rows = []
    fail = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])  # ⛔headless 리터럴 고정

        # A 토스 밖 — 이 레인의 신규 UI 가 하나도 안 그려진다
        ctx, page, con = new_page(browser, url, toss=False)
        if page.evaluate("(()=>{const e=document.getElementById('shieldLine');return e?!e.hidden:false})()"):
            fail.append('A 조건인데 보호막 pill 이 보인다(대조군 성립 안 함)')
        rows.append(('A 타이틀 · 신규 UI 없음', measure(page)))
        ctx.close()

        # B 토스 안 — pill + 안내 카드가 보인다
        ctx, page, con = new_page(browser, url)
        vis = page.evaluate("(()=>{const s=document.getElementById('shieldLine'),n=document.getElementById('pushNudge');"
                            "return (s&&!s.hidden)&&(n&&!n.hidden)})()")
        if not vis:
            fail.append('B 조건인데 pill·안내가 안 보인다(측정 무의미)')
        rows.append(('B 타이틀 · 신규 UI 있음', measure(page)))
        ctx.close()

        # C1 플레이 중 · 보호막 없음
        ctx, page, con = new_page(browser, url)
        page.evaluate("() => document.getElementById('btnPlay').click()")
        page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
        rows.append(('C1 플레이 · 보호막 없음', measure(page, 5000)))
        ctx.close()

        # C2 플레이 중 · 보호막 준비됨 → 첫 충돌에서 소모(토스트 생성 포함)
        ctx, page, con = new_page(browser, url, ls={RW.LEDGER_KEY: RW.ledger(shield=1, armed=True)})
        if not page.evaluate("(()=>{const e=document.getElementById('shieldLine');return !!e && !e.hidden && e.className.indexOf('ready')>=0})()"):
            fail.append('C2 조건인데 보호막이 «준비됨»이 아니다(측정 무의미)')
        page.evaluate("() => document.getElementById('btnPlay').click()")
        page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
        s = measure(page, 5000)
        rows.append(('C2 플레이 · 보호막 소모', s))
        consumed = page.evaluate("() => (window.__adCalls||[]).filter(m=>m.type==='method'&&m.functionName==='eventLog')"
                                 ".some(m=>((m.args||[])[0]||{}).log_name==='shield_consume')")
        if not consumed:
            fail.append('★C2 측정 구간에서 보호막이 소모되지 않았다 — 이 측정은 아무것도 증명하지 않는다')
        toast = page.evaluate("() => !!document.getElementById('neonAdToast')")
        if not toast:
            fail.append('★C2 토스트 DOM 이 생성되지 않았다(소모 경로를 안 밟았다)')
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

    for lo, hi, label in ((0, 1, '타이틀 신규 UI 도입 비용(B - A)'), (2, 3, '보호막 소모 비용(C2 - C1)')):
        a, b = rows[lo][1], rows[hi][1]
        if a and b:
            print(f'{label}: fps {b["fps"] - a["fps"]:+.2f} · p99 {b["p99"] - a["p99"]:+.1f}ms · max {b["max"] - a["max"]:+.1f}ms')
            if b['p99'] - a['p99'] > 1.0:
                fail.append(f'{label}: p99 를 {b["p99"] - a["p99"]:.1f}ms 늘렸다(허용 1.0ms)')

    if fail:
        print('\n[verify_reward_fps] FAIL')
        for f in fail:
            print('  - ' + f)
        sys.exit(1)
    print('\n[verify_reward_fps] PASS — 네 조건 전부 p99 <= 17.0ms(60fps 유지) · 신규 UI·보호막 소모 비용 무시 가능')


if __name__ == '__main__':
    main()
