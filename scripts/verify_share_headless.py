# -*- coding: utf-8 -*-
"""
친구 공유 리워드(프리즘 500, 1회) «헤드리스 실행 검증» — .ait 안 web/ 을 그대로 서빙하고
토스 네이티브를 mock 해서 «실제 UI 경로»(타이틀 표시줄 탭 → contactsViral)로 지급을 센다. (2026-09-01)

  python scripts/verify_share_headless.py <file.ait> [--shots <디렉터리>]

⛔headless 전용 — 창을 띄우지 않는다(President 화면 점유 금지).

★mock 은 «브릿지 프로토콜 층»이다(SDK 를 갈아끼우지 않는다). createEventBridge 실측 규약:
    postMessage {type:'addEventListener', functionName:'contactsViral', eventId, args:{moduleId}}
    → emit `contactsViral/onEvent/<eventId>` / `contactsViral/onError/<eventId>`
    cleanup → postMessage {type:'removeEventListener', ...}
  즉 src/shareReward.ts 의 «진짜 코드»가 그대로 돈다.

  SH0  ★플레이 중 노출 0 — 런을 3회 시작/종료하며 표시줄이 한 번도 안 보인다. 플레이 중 강제 클릭도 무시된다.
  SH1  ★공유 «완료»(sendViral) → 프리즘 «잔액이 실제로» +500, 기록 1건, 표시줄 「받았습니다」 → 4초 뒤 스스로 사라짐
  SH2  ★공유 «취소»(close/clickBackButton) → 지급 0, 잔액 변화 0, 표시줄 그대로(다시 시도 가능)
  SH3  이미 받은 기록으로 새 실행 → 표시줄 «아예 안 뜸», contactsViral 호출 0
  SH4  기준선 게이트 — 기준선이 «미래»로 찍힌 기록(= 이 기능이 켜지기 전 공유 이력) → sendViral 이 와도 지급 0
  SH5  토스 밖(브릿지 없음) → 표시줄 안 뜸, 콘솔 에러 0
  P    ★양성대조 — SH2 와 «똑같은 조작»에 mock 이 close 대신 sendViral 을 쏘면 지급이 «검출»돼야 한다
       (= SH2 의 0건이 「배관이 죽어서」가 아니라 「취소를 구분해서」임을 증명)
"""
import io
import json
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verify_promo_headless as V  # noqa: E402  (서버·mock·페이지 헬퍼 재사용)

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

MODULE_ID = 'd6ade5e3-0930-47ab-9a9c-a0d0d3304298'
SHARE_KEY = 'neon:share.v1:' + MODULE_ID
PRISMS = 500
SKEY = V.SKEY

errs = V.errs
eq = V.eq

# ── contactsViral mock (기본 mock 위에 «덧씌운다») ──────────────────────────
SHARE_MOCK_JS = r"""
(() => {
  const rn = window.ReactNativeWebView;
  if (!rn) return;
  const base = rn.postMessage.bind(rn);
  window.__shareEvents = window.__shareEvents || [];
  window.__shareOpens = 0;
  window.__shareOptions = [];
  window.__shareCleanups = 0;
  const emit = (ev, data) => {
    const em = window.__GRANITE_NATIVE_EMITTER;
    if (em && typeof em.emit === 'function') { try { em.emit(ev, data); } catch (e) {} }
  };
  rn.postMessage = function (raw) {
    let m = null; try { m = JSON.parse(raw); } catch (e) {}
    if (m && m.functionName === 'contactsViral') {
      window.__mockCalls.push(m);
      if (m.type === 'addEventListener') {
        window.__shareOpens += 1;
        window.__shareOptions.push(m.args);
        const id = m.eventId;
        (window.__shareEvents || []).forEach((step) => {
          setTimeout(() => {
            if (step.error) emit('contactsViral/onError/' + id, step.error);
            else emit('contactsViral/onEvent/' + id, step.event);
          }, step.delay || 20);
        });
        return;
      }
      if (m.type === 'removeEventListener') { window.__shareCleanups += 1; return; }
    }
    return base(raw);
  };
})();
"""

SENT = {'delay': 20, 'event': {'type': 'sendViral', 'data': {'rewardAmount': 500, 'rewardUnit': '프리즘'}}}
CLOSE_CANCEL = {'delay': 40, 'event': {'type': 'close', 'data': {'closeReason': 'clickBackButton', 'sentRewardsCount': 0}}}
CLOSE_AFTER_SENT = {'delay': 60, 'event': {'type': 'close', 'data': {'closeReason': 'noReward', 'sentRewardsCount': 1}}}


def save_base(prisms=1000):
    """스킨 10종 프로모션이 «같이» 안 튀게 해금 1종만 둔다(간섭 0). mig=1 로 지갑 마이그레이션도 끈다."""
    return {
        'lang': 'ko', 'diff': 1, 'skin': 0,
        'skins': [i == 0 for i in range(21)],
        'stars': [0] * 16, 'clear': [i <= 4 for i in range(16)], 'bestScore': [0] * 16,
        'prisms': prisms, 'runs': 0, 'endlessBest': 0, 'sound': False,
        'spent': 0, 'buyC': [False] * 16, 'mig': 1, 'adv': [0] * 21,
    }


def boot(save=None, kv=None, events=(), toss=True):
    scripts = V.boot(save=save, kv=kv, toss=toss)
    if toss:
        scripts.append(SHARE_MOCK_JS)
        scripts.append('window.__shareEvents = ' + json.dumps(list(events), ensure_ascii=False) + ';')
    return scripts


def line_state(page):
    return page.evaluate(
        "(()=>{const e=document.getElementById('shareLine');"
        "if(!e)return{exists:false};const r=e.getBoundingClientRect();"
        "return{exists:true,hidden:e.hidden,text:(e.textContent||'').trim(),"
        "cls:e.className,w:Math.round(r.width),h:Math.round(r.height)}})()")


def prisms_of(page):
    """게임 세이브의 «누적» 프리즘. __neonGrantPrisms 가 여기 더하고 persist() 한다."""
    return page.evaluate(
        "(()=>{try{const o=JSON.parse(localStorage.getItem(%s)||'{}');return o.prisms|0}catch(e){return -1}})()"
        % json.dumps(SKEY))


def wallet_of(page):
    """화면에 «보이는» 잔액(스킨 화면 상단 지갑칩). 저장값과 별개로 UI 반영을 확인한다."""
    return page.evaluate("(()=>{const b=document.querySelector('#wSkins b');return b?b.textContent:null})()")


def share_calls(page):
    return page.evaluate("window.__shareOpens|0")


def rec(page):
    return json.loads(page.evaluate('window.__mockKV').get(SHARE_KEY) or '{}')


def tap_share(page):
    page.click('#shareLine')
    page.wait_for_timeout(500)


def run(browser, url, shots=None):
    # ── SH0 ★플레이 중 노출 0 ────────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base()), con)
    st = line_state(page)
    eq(st['exists'], True, 'SH0 표시줄 DOM 존재')
    eq(st['hidden'], False, 'SH0 타이틀에서 표시줄 노출')
    eq(st['h'] >= 24, True, f"SH0 터치 타깃 높이 >= 24 CSS px (WCAG 2.2 AA) — 실측 {st['h']}")
    if shots:
        page.screenshot(path=os.path.join(shots, 'share_title_before.png'))
    seen_playing = []
    for i in range(3):
        ok = V.enter_course(page, 0)
        eq(ok, True, f'SH0 런 {i + 1} 시작')
        seen_playing.append(line_state(page)['hidden'])
        eq(page.evaluate("document.body.classList.contains('playing')"), True, f'SH0 런 {i + 1} playing 상태')
        # ⛔플레이 중 강제 클릭(유저가 못 하는 경로까지) → 공유 모듈이 열리면 안 된다
        page.evaluate("(()=>{const e=document.getElementById('shareLine');if(e)e.click()})()")
        page.wait_for_timeout(250)
        if i == 0 and shots:
            page.screenshot(path=os.path.join(shots, 'share_during_play.png'))
        V.pause_and(page, '#btnQuit')
    eq(seen_playing, [True, True, True], '★SH0 플레이 중 표시줄 «3회 전부» hidden')
    eq(share_calls(page), 0, '★SH0 플레이 중 강제 클릭 3회 → contactsViral 호출 0')
    eq(con, [], 'SH0 콘솔 에러 0')
    ctx.close()

    # ── SH1 ★공유 완료 → 실제 지급 ──────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base(), events=[SENT, CLOSE_AFTER_SENT]), con)
    before = prisms_of(page)
    eq(before, 1000, 'SH1 시작 프리즘 1000')
    eq(line_state(page)['hidden'], False, 'SH1 표시줄 노출')
    tap_share(page)
    eq(share_calls(page), 1, 'SH1 contactsViral 1회 호출')
    eq(page.evaluate("(window.__shareOptions[0]||{}).moduleId"), MODULE_ID, '★SH1 콘솔 moduleId 그대로 전달')
    after = prisms_of(page)
    eq(after - before, PRISMS, f'★SH1 프리즘이 «실제로» +{PRISMS} (before={before} after={after})')
    r = rec(page)
    eq(r.get('code'), MODULE_ID, 'SH1 기록이 moduleId 별 키에 남음')
    eq(bool(r.get('grantedAt')), True, 'SH1 grantedAt 기록')
    eq(r.get('amount'), PRISMS, 'SH1 기록 수량 500')
    st = line_state(page)
    eq('done' in st['cls'], True, 'SH1 표시줄 «받았습니다» 상태')
    eq(st['hidden'], False, 'SH1 받은 직후엔 보인다(피드백)')
    if shots:
        page.screenshot(path=os.path.join(shots, 'share_after_granted.png'))
    page.wait_for_timeout(4200)
    eq(line_state(page)['hidden'], True, '★SH1 4초 뒤 표시줄이 «스스로» 사라짐(조작 계속 안 막음)')
    # 표시줄이 사라진 뒤에도 «타이틀 화면» 그대로다 — 여기서 바로 스킨 화면으로 간다.
    page.click('#btnSkins')
    page.wait_for_function("!document.getElementById('scrSkins').classList.contains('hidden')", timeout=5000)
    page.wait_for_timeout(300)
    ctx_wallet = wallet_of(page)
    eq(ctx_wallet, '1,500', f'★SH1 화면 지갑에도 반영(1,500) — 실측 {ctx_wallet}')
    eq(con, [], 'SH1 콘솔 에러 0')
    kv1 = page.evaluate('window.__mockKV')
    ctx.close()

    # ── SH2 ★공유 취소 → 미지급 ─────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base(), events=[CLOSE_CANCEL]), con)
    before = prisms_of(page)
    tap_share(page)
    page.wait_for_timeout(400)
    eq(share_calls(page), 1, 'SH2 contactsViral 1회 호출(창은 열렸다)')
    eq(prisms_of(page) - before, 0, '★SH2 공유 «취소» → 프리즘 변화 0')
    eq(rec(page).get('grantedAt'), None, '★SH2 지급 기록 없음')
    eq(line_state(page)['hidden'], False, 'SH2 표시줄 그대로(다시 시도 가능)')
    eq(page.evaluate("window.__shareCleanups|0") >= 1, True, 'SH2 cleanup 호출됨(리소스 해제)')
    eq(con, [], 'SH2 콘솔 에러 0')
    ctx.close()

    # ── SH3 이미 받음 → 아예 안 뜬다 ────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base(prisms=1500), kv=kv1, events=[SENT]), con)
    eq(line_state(page)['hidden'], True, '★SH3 이미 받은 기기 → 표시줄 «아예 안 뜸»')
    eq(share_calls(page), 0, 'SH3 contactsViral 호출 0')
    eq(prisms_of(page), 1500, 'SH3 프리즘 변화 0')
    eq(con, [], 'SH3 콘솔 에러 0')
    ctx.close()

    # ── SH4 기준선 게이트 ───────────────────────────────────────────────────
    con = []
    future = {SHARE_KEY: json.dumps({'code': MODULE_ID, 'baselineAt': 4102444800000})}  # 2100년
    ctx, page = V.new_page(browser, url, boot(save=save_base(), kv=future, events=[SENT, CLOSE_AFTER_SENT]), con)
    before = prisms_of(page)
    eq(line_state(page)['hidden'], False, 'SH4 표시줄 노출(기록에 grantedAt 없음)')
    tap_share(page)
    eq(prisms_of(page) - before, 0, '★SH4 기준선 «이전» 공유로는 지급 0')
    eq(rec(page).get('grantedAt'), None, 'SH4 지급 기록 없음')
    ctx.close()

    # ── SH5 토스 밖 ─────────────────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base(), toss=False), con)
    eq(page.evaluate("typeof window.ReactNativeWebView"), 'undefined', 'SH5 RN 없음')
    eq(line_state(page)['hidden'], True, 'SH5 토스 밖 → 표시줄 안 뜸')
    eq(con, [], 'SH5 콘솔 에러 0')
    ctx.close()

    # ── P 양성대조 ──────────────────────────────────────────────────────────
    con = []
    ctx, page = V.new_page(browser, url, boot(save=save_base(), events=[SENT, CLOSE_CANCEL]), con)
    before = prisms_of(page)
    tap_share(page)
    page.wait_for_timeout(400)
    eq(prisms_of(page) - before, PRISMS,
       '★P SH2 와 같은 조작 + mock 이 sendViral 을 쏘면 지급이 «검출»된다(검사기 살아 있음)')
    ctx.close()


def main():
    ait = sys.argv[1]
    shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
    if shots:
        os.makedirs(shots, exist_ok=True)
    root = V.extract_web(ait)
    srv, url = V.serve(root)
    print(f'[verify_share_headless] {ait} url={url}')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        run(browser, url, shots)
        browser.close()
    srv.shutdown()
    if errs:
        print(f'[verify_share_headless] FAIL {len(errs)}')
        for e in errs:
            print('  - ' + e)
        sys.exit(1)
    print('[verify_share_headless] PASS  SH0 플레이중 노출0·강제클릭0 / SH1 완료→실제 +500·지갑반영·4초 자동소멸 / '
          'SH2 취소→0 / SH3 이미받음→안뜸 / SH4 기준선 게이트 / SH5 토스밖 무해 / P 양성대조')


if __name__ == '__main__':
    main()
