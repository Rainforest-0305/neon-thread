# -*- coding: utf-8 -*-
"""
프로모션 「스킨 10종 모으기」(50원) «헤드리스 실행 검증» — .ait 안 web/ 을 그대로 서빙하고
토스 브릿지를 mock 해서 «실제 UI 경로»(타이틀→스킨 화면→카드 2탭 구매)로 지급 호출을 센다. (2026-09-01)

  python scripts/verify_skins10_headless.py <file.ait> [--mode canon|testonly]

⛔ headless 전용 — 창을 띄우지 않는다(President 화면 점유 금지).
★ 게임은 IIFE 라 내부(save)를 못 만진다 — localStorage 시드 + DOM 클릭으로만 간다.

★President 2026-09-01 「프로모션 개설 전에 이미 달성한 사람에게는 지급하지 않도록 해」
  1순위 검사 = «둘 다» 봐야 한다. 한쪽만 보면 「아무에게도 안 나가는」 상태를 정상으로 오판한다.

  K0  ★이미 10종 보유 기기 → 부팅 기준선 prior=true → 스킨 화면·추가 구매(11종)까지 가도 grant 0회
  K1  ★기준선 9종 → 타이탄 구매로 10종 «도달» → grant «1회»(코드·50) → 추가 구매해도 1회(세션 락·기록)
  K2  K1 의 기록을 가진 채 새 실행 → grant 0회(already)
  K3  기준선 5종 → 1개 사서 6종(임계 미달) → grant 0회, 브릿지 «안 탐»
  K4  토스 밖(브릿지 없음) → 콘솔 에러 0, 지급 기록 없음
  T0  (testonly 전용) 임계 1 + 소급 차단 «해제» → 기본 스킨 1종만 가진 기기가 부팅만으로 1회(TEST_ 코드·50)
      ⛔소급 차단을 안 풀면 모든 기기가 이미 1종을 가져 기준선 prior=true 가 되어 테스트 지급이 0건이다(실측).
  P   ★양성대조: 서빙 사본을 「첫 계수 호출이 0종으로 거짓 기준선을 찍는」 결함본으로 변조하면
      K0 과 «똑같은 세이브·똑같은 조작»에서 grant 가 «검출»돼야 한다.
      (= K0 의 0건이 「배관이 죽어서」가 아니라 「prior 게이트가 막아서」임을 증명한다)

  ★실측으로 드러난 순서(중요): 게임 부팅은 initLang() → buildSkins() 를 먼저 타고, 그 안의
    promoNotifySkins() 가 «지급 경로»다. 즉 기준선은 사실상 여기서 먼저 확정된다(promotion.ts 의
    ensureSkinsBaseline 지연 기준선). 부팅 끝의 promoNotifySkins(1) 은 이중 방어선이다 —
    둘 중 어느 쪽이 먼저 와도 「그 시점에 이미 10종이면 prior=true」가 성립한다.
"""
import io
import json
import os
import shutil
import sys
import tempfile

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402  (helpers 재사용 — 규칙을 다시 구현하지 않는다)

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

SK10 = '__PROMOTION_CODE__'
KEYP = V.KEYP
SKEY = V.SKEY
NSKIN = 21          # 라이브 -23/-24 의 SKINS 길이(21종). 아래 assert 가 실제 번들과 대조한다.
TITAN = 10          # 타이탄 550 프리즘
SIREN = 11          # 세이렌 900 프리즘

errs = V.errs       # 같은 리스트를 공유한다(집계 일원화)
eq = V.eq


def save_skins(n_unlocked, prisms=9000):
    """앞에서부터 n_unlocked 개가 «영구 해금»된 세이브. achievement 조건은 전부 미충족으로 둔다
    (clear/stars/bestScore/endlessBest 0) — 그래야 해금 수 = save.skins 의 true 수로 확정된다.
    ⛔mig=1 로 둔다: 프리즘 지갑 마이그레이션이 돌면 1·2·6 이 공짜로 열려 개수가 흔들린다."""
    return {
        'lang': 'ko', 'diff': 1, 'skin': 0,
        'skins': [i < n_unlocked for i in range(NSKIN)],
        'stars': [0] * 16, 'clear': [False] * 16, 'bestScore': [0] * 16,
        'prisms': prisms, 'runs': 0, 'endlessBest': 0, 'sound': False,
        'spent': 0, 'buyC': [False] * 16, 'mig': 1, 'adv': [0] * NSKIN,
    }


def open_skins(page):
    if page.evaluate("document.getElementById('scrSkins').classList.contains('hidden')"):
        page.click('#btnSkins')
    page.wait_for_function("!document.getElementById('scrSkins').classList.contains('hidden')", timeout=5000)
    page.wait_for_timeout(150)


def skin_count(page):
    """지금 화면 기준 «영구 해금» 수 — 게임이 세는 것과 같은 값을 DOM 에서 다시 센다(독립 대조).
    잠긴 카드(.locked)와 판매 카드(.shop)를 뺀 나머지가 해금분이다."""
    return page.evaluate(
        "(()=>{const c=[...document.querySelectorAll('#skinGrid .card')];"
        "return c.filter(b=>!b.classList.contains('locked')&&!b.classList.contains('shop')).length})()")


def buy_skin(page, idx):
    """스킨 카드 2탭 = 구매 확정(첫 탭 pending, 둘째 탭 결제). 반환: 구매 후 해금 수."""
    open_skins(page)
    card = page.locator('#skinGrid .card').nth(idx)
    card.click()
    page.wait_for_timeout(220)
    page.locator('#skinGrid .card').nth(idx).click()
    page.wait_for_timeout(450)
    return skin_count(page)


def rec10(page, code=SK10):
    return V.rec_of(page, KEYP + code)


def run(browser, url, code, amount):
    key = KEYP + code

    # ── 사전: 번들의 스킨 개수가 21인지 실측(가정 금지) ──────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(1)), con)
    open_skins(page)
    n_cards = page.evaluate("document.querySelectorAll('#skinGrid .card').length")
    eq(n_cards, NSKIN, f'사전 스킨 카드 총 {NSKIN}종')
    eq(skin_count(page), 1, '사전 기본 세이브 해금 1종(스파크)')
    ctx.close()

    # ── K0 ★이미 10종 보유 → 영구 미지급 ────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(10)), con)
    eq(len(V.grants(page)), 0, 'K0 부팅 → grant 0회(부팅 경로엔 지급 호출이 없다)')
    r = rec10(page, code)
    eq(r.get('code'), code, 'K0 기준선이 «코드별 키»에 기록됨')
    eq(r.get('prior'), True, '★K0 기준선 prior=true(이미 10종 보유)')
    eq(r.get('grantedAt'), None, 'K0 지급 기록 없음')
    open_skins(page)
    eq(skin_count(page), 10, 'K0 해금 10종 실측')
    eq(len(V.grants(page)), 0, 'K0 스킨 화면 열어도 grant 0회')
    eq(buy_skin(page, TITAN), 11, 'K0 타이탄 구매 → 11종')
    eq(len(V.grants(page)), 0, '★K0 11종이 돼도 grant 0회 — 소급 차단(President 2026-09-01)')
    eq(rec10(page, code).get('grantedAt'), None, 'K0 지급 기록 여전히 없음')
    eq(con, [], 'K0 콘솔 에러 0')
    ctx.close()

    # ── K1 ★9종 → 10종 «도달» → 지급 ────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(9)), con)
    eq(len(V.grants(page)), 0, 'K1 부팅 → grant 0회')
    eq(rec10(page, code).get('prior'), False, '★K1 기준선 prior=false(9종)')
    open_skins(page)
    eq(skin_count(page), 9, 'K1 해금 9종 실측')
    eq(len(V.grants(page)), 0, 'K1 9종 상태에선 grant 0회(임계 미달)')
    eq(buy_skin(page, TITAN), 10, 'K1 타이탄 구매 → 10종 도달')
    g = V.grants(page)
    eq(len(g), 1, '★K1 10종 도달 → grant 1회')
    V.check_grant(g, 0, code, amount, 'K1')
    r = rec10(page, code)
    eq(r.get('code'), code, 'K1 기록 code')
    eq(bool(r.get('grantedAt')), True, 'K1 grantedAt 기록')
    eq(buy_skin(page, SIREN), 11, 'K1 세이렌 추가 구매 → 11종')
    eq(len(V.grants(page)), 1, '★K1 추가 구매해도 여전히 1회(1인 1회)')
    eq(con, [], 'K1 콘솔 에러 0')
    kv1 = page.evaluate('window.__mockKV')
    ctx.close()

    # ── K2 K1 의 기록을 가진 새 실행 → already ──────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(11), kv=kv1), con)
    open_skins(page)
    eq(len(V.grants(page)), 0, 'K2 새 실행 + 지급 기록 → grant 0회(already)')
    eq(con, [], 'K2 콘솔 에러 0')
    ctx.close()

    # ── K3 임계 미달 유지 ───────────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(5)), con)
    eq(rec10(page, code).get('prior'), False, 'K3 기준선 prior=false(5종)')
    eq(buy_skin(page, TITAN), 6, 'K3 구매 → 6종')
    eq(len(V.grants(page)), 0, 'K3 6종(임계 미달) → grant 0회 — 브릿지 안 탐')
    eq(con, [], 'K3 콘솔 에러 0')
    ctx.close()

    # ── K4 토스 밖 ──────────────────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(9), toss=False), con)
    eq(page.evaluate("typeof window.ReactNativeWebView"), 'undefined', 'K4 RN 없음')
    eq(buy_skin(page, TITAN), 10, 'K4 구매 정상(게임 회귀 0)')
    eq(json.loads(page.evaluate(f"localStorage.getItem({json.dumps(key)})||'{{}}'")).get('grantedAt'), None, 'K4 지급 기록 없음')
    eq(con, [], 'K4 콘솔 에러 0')
    ctx.close()


def run_testonly(browser, url, code, amount):
    """TESTONLY(President 기기 테스트용): 임계 1 + 소급 차단 해제 → 부팅만으로 지급돼야 한다."""
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(1)), con)
    g = V.grants(page)
    eq(len(g), 1, '★T0 기본 스킨 1종 기기 → 부팅만으로 grant 1회')
    V.check_grant(g, 0, code, amount, 'T0')
    r = rec10(page, code)
    eq(r.get('prior'), False, '★T0 소급 차단 «해제»(prior=false) — 안 그러면 0건')
    eq(bool(r.get('grantedAt')), True, 'T0 grantedAt 기록')
    eq(buy_skin(page, TITAN), 2, 'T0 추가 구매 → 2종')
    eq(len(V.grants(page)), 1, 'T0 추가 구매해도 1회(1인 1회)')
    eq(con, [], 'T0 콘솔 에러 0')
    kv = page.evaluate('window.__mockKV')
    ctx.close()
    con = []
    ctx, page = V.new_page(browser, url, V.boot(save=save_skins(2), kv=kv), con)
    eq(len(V.grants(page)), 0, 'T1 새 실행 + 기록 → 0회(already)')
    eq(con, [], 'T1 콘솔 에러 0')
    ctx.close()


def positive_control(browser, root, code):
    """첫 계수 호출이 «0종»으로 거짓 기준선을 찍는 결함본 → 이미 10종 기기가 지급받는 게 «검출»돼야 한다."""
    gp = os.path.join(root, 'game', 'neon-thread-game.js')
    src = open(gp, 'rb').read().decode('utf-8')
    anchor = 'function promoNotifySkins(boot){'
    eq(src.count(anchor), 1, 'P 원본 계수 함수 1건')
    eq(src.count('promoNotifySkins(1);'), 1, 'P 원본 부팅 기준선 호출 1건')
    mroot = tempfile.mkdtemp(prefix='neon_sk10_mut_')
    shutil.copytree(root, mroot, dirs_exist_ok=True)
    mut = src.replace(anchor, anchor + 'if(!window.__pcSeen){window.__pcSeen=1;try{window.__ntPromoSkins(0,true)}catch(_){}return}')
    open(os.path.join(mroot, 'game', 'neon-thread-game.js'), 'wb').write(mut.encode('utf-8'))
    msrv, murl = V.serve(mroot)
    con = []
    ctx, page = V.new_page(browser, murl, V.boot(save=save_skins(10)), con)
    eq(rec10(page, code).get('prior'), False, 'P 변조본 기준선 prior=false(거짓 0종)')
    buy_skin(page, TITAN)   # K0 과 «똑같은» 조작
    eq(len(V.grants(page)) >= 1, True, '★P 기준선 변조 사본 → 이미 10종 기기에 grant >=1 «검출»(검사기 살아 있음)')
    ctx.close()
    msrv.shutdown()


def main():
    ait = sys.argv[1]
    mode = sys.argv[sys.argv.index('--mode') + 1] if '--mode' in sys.argv else 'canon'
    code = SK10 if mode == 'canon' else 'TEST_' + SK10
    amount = 50
    root = V.extract_web(ait)
    srv, url = V.serve(root)
    print(f'[verify_skins10_headless] {ait} mode={mode} url={url}')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        if mode == 'canon':
            run(browser, url, code, amount)
            positive_control(browser, root, code)
        else:
            run_testonly(browser, url, code, amount)
        browser.close()
    srv.shutdown()
    if errs:
        print(f'[verify_skins10_headless] FAIL {len(errs)} ({mode})')
        for e in errs:
            print('  - ' + e)
        sys.exit(1)
    if mode == 'canon':
        print('[verify_skins10_headless] PASS (canon) K0 이미10종→0회 / K1 9→10종도달 1회(코드·50) / '
              'K2 already / K3 임계미달 0회 / K4 브릿지없음 무해 / P 양성대조')
    else:
        print('[verify_skins10_headless] PASS (testonly) T0 부팅만으로 1회(TEST_ 코드·50)·추가구매 1회 유지 / T1 already')


if __name__ == '__main__':
    main()
