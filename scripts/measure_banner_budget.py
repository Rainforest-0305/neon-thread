# -*- coding: utf-8 -*-
"""
시작화면이 배너에 «내줄 수 있는 세로 예산»을 px 로 잰다. (2026-09-02)

  python scripts/measure_banner_budget.py <file.ait> [--viewports 390x844,393x852,375x667]

배너가 «구조적으로 들어갈 수 있는가»는 상수가 아니라 아래 유도값이다:
    예산 = .screen 높이 − (배너 없는 상태의 .panel 콘텐츠 높이) − #adSlot margin-top
알려진 가장 얇은 소재(리스트형 90.7px)보다 예산이 작으면 «무슨 짓을 해도» 안 뜬다.

⛔headless 전용.
"""
import argparse
import json
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402
import verify_banner_headless as B  # noqa: E402

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

# ★ 2026-09-02 직접 재측정(scripts/measure_list_banner_height.py — SDK 원본 CSS/템플릿 실렌더).
#   리스트형은 «고정 높이가 아니다» — 광고 문안이 1줄이면 90.7px, 2줄이면 131.8px.
#   ⛔ 90.7 하나로만 판정하면 2줄 광고에서 회수된다. 둘 다 본다.
THINNEST_KNOWN = 90.7   # 문안 1줄
TYPICAL_WORST = 131.8   # 문안 2줄 (한국어 광고에서 흔하다)

MEASURE_JS = r"""
(() => {
  const screen = document.getElementById('scrTitle');
  const panel = screen.querySelector('.panel');
  const slot = document.getElementById('adSlot');
  const cs = getComputedStyle(slot);
  const mt = parseFloat(cs.marginTop) || 0;
  /* ⛔★2026-09-02 자체 실사고 — 처음엔 여기서 getBoundingClientRect().height(=border box, 844)를
     썼다. `.screen` 에 padding:16px 이 있어서 «패널이 실제로 쓸 수 있는 높이는 812» 인데
     계측기가 32px 를 부풀려 「예산 88px」이라는 «틀린 수»를 냈다. 그 수로 고쳤으면 또 실패한다.
     핸드북 §3-1 「0순위: 계측기부터 의심하라」가 정확히 이 경우다.
     ⇒ 반드시 «콘텐츠 박스»로 잰다. 검산: panelClientH 가 이 값보다 크면 계측이 틀린 것이다. */
  const scs = getComputedStyle(screen);
  const screenH = screen.clientHeight - parseFloat(scs.paddingTop) - parseFloat(scs.paddingBottom);
  // 배너가 «없는» 상태의 콘텐츠 높이 (slot 은 hidden=display:none 이라 0 기여)
  const contentH = panel.scrollHeight;
  const kids = [...panel.children].map((e) => {
    const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return { tag: e.tagName.toLowerCase(), id: e.id || null,
             cls: (typeof e.className === 'string' ? e.className : '') || null,
             h: +r.height.toFixed(1), top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1),
             mt: s.marginTop, mb: s.marginBottom, disp: s.display, hidden: e.hidden === true };
  });
  return { screenH: +screenH.toFixed(1), contentH, panelClientH: panel.clientHeight,
           panelPadTop: getComputedStyle(panel).paddingTop,
           slotMarginTop: mt, innerH: window.innerHeight, kids };
})()
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ait')
    ap.add_argument('--viewports', default='390x844,393x852,430x932,375x667')
    ap.add_argument('--json', default=None)
    a = ap.parse_args()

    root = V.extract_web(a.ait)
    srv, url = V.serve(root)
    out = []
    with sync_playwright() as p:
        br = p.chromium.launch(headless=True)
        for vp in a.viewports.split(','):
            w, h = (int(x) for x in vp.split('x'))
            console = []
            # 소재 높이 0(no-fill)로 두면 배너가 «아예 안 붙는» 순수 기준선이 나온다
            ctx, page = B.new_page(br, url, B.boot(height=0), console, w, h)
            m = page.evaluate(MEASURE_JS)
            budget = m['screenH'] - m['contentH'] - m['slotMarginTop']
            m['viewport'] = vp
            m['budget'] = round(budget, 1)
            m['fitsThinnest'] = budget >= THINNEST_KNOWN
            m['fitsTypicalWorst'] = budget >= TYPICAL_WORST
            out.append(m)
            assert m['panelClientH'] <= m['screenH'] + 1, (
                f"계측기 자기검산 실패: panelClientH({m['panelClientH']}) > 사용가능높이({m['screenH']})")
            print(f"\n══ {vp} ══")
            print(f"  .screen 사용가능높이    {m['screenH']}  (border box 아님 — padding 뺀 «콘텐츠 박스»)")
            print(f"  배너 없는 콘텐츠 높이   {m['contentH']}")
            print(f"  #adSlot margin-top      {m['slotMarginTop']}")
            v1 = '스크롤 0' if budget >= THINNEST_KNOWN else f'스크롤 {THINNEST_KNOWN-budget:.0f}px 필요'
            v2 = '스크롤 0' if budget >= TYPICAL_WORST else f'스크롤 {TYPICAL_WORST-budget:.0f}px 필요'
            print(f"  ⇒ 최하단 배너 예산      {budget:.1f}px")
            print(f"       1줄 소재 {THINNEST_KNOWN}px → {v1}")
            print(f"       2줄 소재 {TYPICAL_WORST}px → {v2}")
            print("  ── .panel 직계 자식 ──")
            for k in m['kids']:
                if k['disp'] == 'none':
                    continue
                name = k['id'] and '#' + k['id'] or (k['cls'] and '.' + k['cls'].split(' ')[0]) or k['tag']
                print(f"    {name:<22} h={k['h']:>7}  mt={k['mt']:>7} mb={k['mb']:>7}")
            ctx.close()
        br.close()
    srv.shutdown()
    if a.json:
        json.dump(out, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('\nJSON →', a.json)


if __name__ == '__main__':
    main()
