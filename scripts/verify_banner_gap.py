# -*- coding: utf-8 -*-
"""
최하단 배너 «간격 불변식» 증명. (2026-09-02 2차 — 배너가 개인정보처리방침 «아래»로 확정된 뒤)

  python scripts/verify_banner_gap.py <before.ait> <after.ait>

President 제약 2개를 px 로 증명한다:
  ★A 「공유」↔「시작하기」 간격이 «줄었고», 배너 상태와 «무관하게» 항상 같다
      (배너가 더는 그 사이에 없으므로 광고 로드 여부가 이 간격을 흔들면 «안 된다»)
  ★B 광고가 미로드·실패·과대면 «높이 0 으로 접히고», 접힌 상태의 최하단이
      「배너가 아예 없는 설계」와 «완전히 동일»하다 = 방침 링크 밑에 빈 구멍 0

케이스
  G0  before.ait                  : 이전 판(배너가 공유↔시작하기 사이) — 비교용 기준
  G1  after · 미채움(no-fill)      : 접힘. 최하단 여백 == 패널 padding-bottom
  G2  after · 렌더 실패            : 접힘
  G3  after · 소재 과대(패널보다 큼): 회수(스크롤해도 다 못 보므로)
  G4  after · 1줄 소재 90.7px      : 방침↔배너 24px + 배너 90.7 «만큼만» 늘어난다
  G5  after · 2줄 소재 131.8px     : 같은 규칙으로 131.8 만큼
  P   ★양성대조 — G4/G5 에서 배너 DOM 이 실제로 존재(=「간격 동일」이 배관 사망이 아님을 증명)

⛔headless 전용.
"""
import argparse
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

PROBE_JS = r"""
(() => {
  const share = document.getElementById('shareLine');
  const play = document.getElementById('btnPlay');
  const slot = document.getElementById('adSlot');
  const priv = document.querySelector('#scrTitle .privacyRow');
  const panel = document.querySelector('#scrTitle .panel');
  const row = play ? play.closest('.row') : null;
  const cs = getComputedStyle(panel);
  const padBottom = parseFloat(cs.paddingBottom) || 0;
  const pr = panel.getBoundingClientRect();
  const contentTop = pr.top + panel.clientTop;
  const off = (el) => el.getBoundingClientRect().top - contentTop + panel.scrollTop;
  const privBottom = priv ? off(priv) + priv.getBoundingClientRect().height : null;
  return {
    // A: 공유 → 시작하기 간격
    shareToPlay: (share && row)
      ? +(off(row) - (off(share) + share.getBoundingClientRect().height)).toFixed(1) : null,
    // B: 방침 링크 아래로 «콘텐츠가 얼마나 더 있는가»
    tailAfterPrivacy: privBottom != null ? +(panel.scrollHeight - privBottom).toFixed(1) : null,
    padBottom: padBottom,
    contentH: panel.scrollHeight,
    slotDisplay: slot ? getComputedStyle(slot).display : 'NONE',
    slotH: slot ? +slot.getBoundingClientRect().height.toFixed(1) : -1,
    slotIsLast: !!(slot && panel.lastElementChild === slot),
    adDom: !!(slot && slot.querySelector('[data-mock-ad]')),
    panelClientH: panel.clientHeight,
  };
}) ()
"""

errs = []


def run(browser, url, height, w=390, h=844):
    con = []
    ctx, page = B.new_page(browser, url, B.boot(height=height), con, w, h)
    r = page.evaluate(PROBE_JS)
    r['logs'] = [t for (ty, t) in con if t.startswith('[banner]')]
    r['recalled'] = any('숨김' in t for t in r['logs'])
    ctx.close()
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('before')
    ap.add_argument('after')
    a = ap.parse_args()

    with sync_playwright() as pw:
        br = pw.chromium.launch(headless=True)
        r0 = V.extract_web(a.before)
        s0, u0 = V.serve(r0)
        g0 = run(br, u0, 0)
        s0.shutdown()

        r1 = V.extract_web(a.after)
        s1, u1 = V.serve(r1)
        cases = [
            ('G1 미채움(no-fill)', run(br, u1, 0), 'collapse'),
            ('G2 렌더 실패', run(br, u1, -1), 'collapse'),
            ('G3 소재 과대(1200px)', run(br, u1, 1200), 'collapse'),
            ('G4 1줄 소재 90.7px', run(br, u1, 91), 'show'),
            ('G5 2줄 소재 131.8px', run(br, u1, 132), 'show'),
        ]
        s1.shutdown()
        br.close()

    print(f"\n[기준] before({os.path.basename(a.before)}) 공유→시작하기 = {g0['shareToPlay']}px "
          f"(배너가 그 사이에 있던 판)")
    base_collapse = cases[0][1]
    print(f"[기준] after 접힘 상태 콘텐츠 높이 = {base_collapse['contentH']}px · "
          f"패널 padding-bottom = {base_collapse['padBottom']}px\n")

    print('★A  「공유」→「시작하기」 간격 — 배너 상태와 무관하게 같아야 한다')
    a_vals = set()
    for name, r, _ in cases:
        a_vals.add(r['shareToPlay'])
        print(f"   {name:<22} {r['shareToPlay']}px")
    if len(a_vals) != 1:
        errs.append(f'A: 간격이 배너 상태에 따라 흔들린다 {a_vals}')
    else:
        v = a_vals.pop()
        print(f"   ⇒ 전부 {v}px 로 동일 (이전 판 {g0['shareToPlay']}px → {v}px 로 축소)  PASS")

    print('\n★B  접힘 시 방침 링크 아래 «빈 구멍 0» — tail == padding-bottom')
    for name, r, kind in cases:
        tail, pad = r['tailAfterPrivacy'], r['padBottom']
        if kind == 'collapse':
            ok = abs(tail - pad) < 0.5 and r['slotDisplay'] == 'none' and r['slotH'] == 0
            print(f"   {name:<22} tail={tail}px (pad {pad}) display={r['slotDisplay']} "
                  f"slotH={r['slotH']} 회수={r['recalled']}  {'PASS' if ok else 'FAIL'}")
            if not ok:
                errs.append(f'{name}: tail {tail} != pad {pad} 또는 접힘 실패')
        else:
            expect = pad + 24 + r['slotH']
            ok = abs(tail - expect) < 1.0 and r['adDom'] and r['slotIsLast']
            print(f"   {name:<22} tail={tail}px (기대 {expect}=pad{pad}+이격24+소재{r['slotH']}) "
                  f"배너DOM={r['adDom']} 맨끝={r['slotIsLast']}  {'PASS' if ok else 'FAIL'}")
            if not ok:
                errs.append(f'{name}: tail {tail} != 기대 {expect} / adDom {r["adDom"]}')

    print('\n★P 양성대조 — 배너가 실제로 그려졌는가:',
          {n: r['adDom'] for n, r, k in cases if k == 'show'})
    if not all(r['adDom'] for n, r, k in cases if k == 'show'):
        errs.append('양성대조 실패 — 렌더 경로가 죽어 있다(간격 일치는 무의미)')

    print('\n' + ('OK — 전부 PASS' if not errs else 'FAIL:\n  ' + '\n  '.join(errs)))
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
