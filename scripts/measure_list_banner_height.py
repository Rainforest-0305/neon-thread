# -*- coding: utf-8 -*-
"""
★리스트형(LIST_BANNER) 소재의 «실제» 렌더 높이 재측정. (2026-09-02)

  python scripts/measure_list_banner_height.py [--sdk <경로>] [--widths 330,350,362]

왜 이걸 만들었나:
  이 레인이 계속 근거로 쓰던 「가장 얇은 소재 90.7px」은 «출처가 사라진 상속치»였다
  (2026-08-14 레인 스크래치패드 NEON_BANNER_PATCH.md — 현재 존재하지 않음).
  ⛔검증 불가능한 숫자로 레이아웃 예산을 판정하면 또 틀린다. 그래서 직접 잰다.

무엇을 재는가 (실측 경로):
  토스 광고 SDK 원본(static.toss.im/ads/sdk/toss-ads-space-kit-3.1.0.js)에서
  `listBannerStyles`(CSS)와 `listBannerTemplate`(HTML)을 «그대로» 꺼내
  SDK 와 «같은 방식»(shadow DOM + :host)으로 렌더하고 높이를 잰다.
  ⇒ 광고 «요청»은 일어나지 않는다. 지면ID 도 쓰지 않는다. 소재 «껍데기»의 기하만 잰다.
  ⇒ 실제 광고 문안 길이에 따라 제목/부제가 줄바꿈되므로 «문안 길이별»로 스윕한다.

높이 구성(SDK CSS 실측): --list-banner-default-padding:16px 20px  +  아이콘 36px  +  고지문 줄
  ⇒ 「고정 높이 없음. 문안이 길면 커진다」가 이 소재의 성질이다.

⛔headless 전용.
"""
import argparse
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

DEFAULT_SDK = os.path.join(
    os.environ.get('TEMP', ''), 'claude', 'C--Users-urimk',
    '6c09fee0-e9fe-4985-8b5b-f7ed5a2f171a', 'scratchpad', 'toss-ads-space-kit-3.1.0.js')

# 실제 토스 광고에 흔한 문안 길이대 — 짧은 것부터 긴 것까지
COPY = [
    ('짧음', '토스뱅크', '지금 신청하기'),
    ('보통', '토스증권 해외주식', '수수료 무료 이벤트 진행 중'),
    ('김', '신한카드 Deep Dream 체크카드', '지금 발급받고 캐시백 최대 3만원 받아가세요'),
    ('아주 김', '무료로 시작하는 프리미엄 멤버십 정기구독 서비스',
     '첫 달 100원, 언제든 해지 가능합니다. 지금 가입하면 추가 혜택까지 드려요'),
]


def extract(sdk_path):
    s = open(sdk_path, encoding='utf-8').read()
    m = re.search(r'const listBannerStyles = `([\s\S]*?)`;', s)
    if not m:
        raise SystemExit('listBannerStyles 를 SDK 에서 못 찾았다 — SDK 버전이 바뀌었는지 확인하라')
    css = m.group(1)
    i = s.index('var listBannerTemplate = "')
    start = s.index('"', i)
    end = start + 1
    while end < len(s):
        if s[end] == '\\':
            end += 2
            continue
        if s[end] == '"':
            break
        end += 1
    tmpl = json.loads(s[start:end + 1])
    return css, tmpl


PAGE = """<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;background:#0b0a1e}
 .host{box-sizing:border-box}</style></head><body></body></html>"""

RENDER_JS = r"""
([css, tmpl, width, title, subtitle]) => {
  document.body.innerHTML = '';
  const host = document.createElement('div');
  host.className = 'host';
  host.style.width = width + 'px';
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  const st = document.createElement('style');
  /* SDK 가 런타임에 넣는 스케일 변수 — 없으면 calc() 가 무효가 돼 글자가 안 잡힌다 */
  st.textContent = ':host{--ads-sdk-font-scale-effective:1;--safe-area-inset-top:0px;' +
                   '--safe-area-inset-bottom:0px;display:block}' + css;
  root.appendChild(st);
  const wrap = document.createElement('div');
  wrap.innerHTML = tmpl;
  const t = wrap.querySelector('#title'); if (t) t.textContent = title;
  const sb = wrap.querySelector('#subtitle'); if (sb) sb.textContent = subtitle;
  const ac = wrap.querySelector('#adClearance'); if (ac) ac.textContent = '광고';
  while (wrap.firstChild) root.appendChild(wrap.firstChild);
  const r = host.getBoundingClientRect();
  const c = root.querySelector('.list-banner__container');
  const cr = c ? c.getBoundingClientRect() : null;
  const cs = c ? getComputedStyle(c) : null;
  return {
    hostH: +r.height.toFixed(2),
    containerH: cr ? +cr.height.toFixed(2) : null,
    padding: cs ? cs.padding : null,
    titleLines: (() => { const e = root.querySelector('.list-banner__title');
      if (!e) return null; const lh = parseFloat(getComputedStyle(e).lineHeight);
      return lh ? Math.round(e.getBoundingClientRect().height / lh) : null; })(),
  };
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sdk', default=DEFAULT_SDK)
    ap.add_argument('--widths', default='330,350,362')
    a = ap.parse_args()
    if not os.path.exists(a.sdk):
        raise SystemExit(f'SDK 파일이 없다: {a.sdk}\n  먼저 내려받아라(공개 정적 파일, 광고 요청 아님):\n'
                         f'  curl -o <경로> https://static.toss.im/ads/sdk/toss-ads-space-kit-3.1.0.js')
    css, tmpl = extract(a.sdk)
    print(f'SDK: {os.path.basename(a.sdk)}  · CSS {len(css)}자 · 템플릿 {len(tmpl)}자')
    pad = re.search(r'--list-banner-default-padding:\s*([^;]+);', css)
    print(f'SDK 정의 패딩: {pad.group(1) if pad else "?"}   (web-bridge 의 renderPadding 과 일치해야 한다)')

    rows = []
    with sync_playwright() as p:
        br = p.chromium.launch(headless=True)
        ctx = br.new_context(viewport={'width': 420, 'height': 900}, device_scale_factor=3,
                             is_mobile=True, has_touch=True, locale='ko-KR')
        page = ctx.new_page()
        page.set_content(PAGE)
        print(f"\n{'문안':<8}{'제목자수':>7}", end='')
        widths = [int(x) for x in a.widths.split(',')]
        for w in widths:
            print(f'{str(w) + "px":>10}', end='')
        print()
        for label, title, sub in COPY:
            print(f'{label:<8}{len(title):>7}', end='')
            for w in widths:
                r = page.evaluate(RENDER_JS, [css, tmpl, w, title, sub])
                rows.append({'copy': label, 'w': w, **r})
                print(f"{r['hostH']:>10.1f}", end='')
            print()
        ctx.close()
        br.close()

    hs = [r['hostH'] for r in rows]
    print(f"\n★재측정 결과 — 리스트형 소재 높이 범위: {min(hs):.1f} ~ {max(hs):.1f}px")
    print(f"  가장 얇은 경우(짧은 문안): {min(hs):.1f}px")
    print(f"  ⇒ 예산 판정에 쓸 값은 «가장 얇은 것»이 아니라 «흔한 최악»이어야 안전하다.")
    print(f"  참고 — 이전 레인 상속치 90.7px 와의 차이: {min(hs) - 90.7:+.1f}px")
    return rows


if __name__ == '__main__':
    main()
