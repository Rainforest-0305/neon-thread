# -*- coding: utf-8 -*-
"""
프로모션 「도전하기」 훅 «헤드리스 실행 검증» — .ait 안 web/ 을 그대로 서빙하고 토스 브릿지를 mock 해서
«실제 UI 경로»(타이틀→코스 목록→카드 탭→startRun / 일시정지→재시작·나가기)로 지급 호출을 센다. (2026-08-29)

  python scripts/verify_promo_headless.py <file.ait> --mode canon|testonly

⛔ headless 전용 — 창을 띄우지 않는다(President 화면 점유 금지).
★ 게임 스크립트는 IIFE 라 내부(startRun/save)에 손을 못 댄다 — 전부 DOM 클릭 + localStorage 시드로 간다.
  「세션 사이에 코스를 클리어/구매했다」는 다음 세션의 시드로 표현한다(기록은 mock 네이티브 KV 에 남는다).

canon (코스 12=화음 종극 · 15=최후의 실 · 소급 차단 켜짐)
  S0  ★전 코스 클리어·15 구매+플레이 세이브로 부팅 → grant 0회, 기준선 prior=true 기록 → 12 진입 0회 → 15 진입 0회 (소급 없음)
  S1a 12 미해금(11 해금)·15 미구매 세이브로 부팅 → 기준선 prior=false, grant 0, 12 카드 잠김
  S1b (같은 KV) 11 클리어·15 구매 세이브로 부팅 → 12 카드 탭 → «1회»(코드·300) → 일시정지→재시작 → 1회
      → 나가기 → 15 카드 탭 → 2회(코드·500) → 나가기 → 코스 0 탭 → 2회. 코드별 키 기록·기존 키 무접촉·콘솔 에러 0
  S2  새 실행 + 기록 → 12·15 재진입 → 0회(already)
  S3  4113 → 1회 + viaAlreadyGranted   S4 현행 undefined → 레거시 폴백 2회   S5 브릿지 없음 → 0·에러 0·기록 없음
  P   변조 사본(prior 무시 + 부팅 직후 진입 삽입)으로 S0 세이브 부팅 → grant >=1 «검출»
testonly (순서 모드 · TEST_ 코드 · 소급 차단 해제 — President 기기 테스트용)
  T0  ★전 코스 클리어 세이브로 부팅 → grant 0회(부팅 경로 없음) → «아무 코스» 탭(첫 플레이) → 1회(TEST_ harmonic 300)
      → 일시정지→재시작(둘째 플레이) → 2회(TEST_ lastThread 500) → 나가기 → 다른 코스 탭 → 2회(코드당 1회)
  T1  새 실행 + 기록 → 진입 2회 → 0회(already)      T2 빈 세이브(아무것도 클리어 안 함) → 코스 0 탭 → 1회(저장 무관)
  S3/S4/S5/P 동일
"""
import io
import json
import os
import shutil
import sys
import tempfile
import threading
import zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

LASER = '__PROMOTION_CODE__'
HARM = '__PROMOTION_CODE__'
LAST = '__PROMOTION_CODE__'
KEYP = 'neon:promo.v1:'
LEGACY_KEY = 'neonthread.promo.v1'
SKEY = 'neonThread_v3'
NAMES = {12: '화음 종극', 15: '최후의 실', 0: '새벽 회로', 1: '크롬 시장', 3: '텅 빈 암초'}

MOCK_JS = r"""
(() => {
  const listeners = new Map();
  window.__mockCalls = [];
  if (!window.__mockKV) window.__mockKV = {};
  if (!window.__mockGrant) window.__mockGrant = { key: 'MOCKKEY1' };
  window.__GRANITE_NATIVE_EMITTER = { on(ev, cb) {
    if (!listeners.has(ev)) listeners.set(ev, []);
    listeners.get(ev).push(cb);
    return () => { const a = listeners.get(ev) || []; const i = a.indexOf(cb); if (i >= 0) a.splice(i, 1); };
  } };
  window.__CONSTANT_HANDLER_MAP = {};
  // ★SDK 번들이 모듈 초기화 때 window.__GRANITE_NATIVE_EMITTER 를 «자기 것으로 갈아끼운다»(실측: emit/events/on).
  //   네이티브가 하듯 «응답 시점의» 전역 emitter.emit 으로 보낸다. 갈아끼우기 전이면 우리 리스너로.
  const emit = (ev, data) => {
    const em = window.__GRANITE_NATIVE_EMITTER;
    if (em && typeof em.emit === 'function') { try { em.emit(ev, data); } catch (e) {} return; }
    (listeners.get(ev) || []).slice().forEach((cb) => { try { cb(data); } catch (e) {} });
  };
  window.ReactNativeWebView = { postMessage(raw) {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    window.__mockCalls.push(m);
    if (m.type !== 'method') return;
    const fn = m.functionName, id = m.eventId, args = m.args || [];
    let res = null;
    if (fn === 'getStorageItem') res = (args[0] in window.__mockKV) ? window.__mockKV[args[0]] : null;
    else if (fn === 'setStorageItem') { window.__mockKV[args[0]] = args[1]; res = null; }
    else if (fn === 'removeStorageItem') { delete window.__mockKV[args[0]]; res = null; }
    else if (fn === 'getAnonymousKey' || fn === 'getUserKeyForGame') res = { type: 'HASH', hash: 'mockhash' };
    else if (fn === 'grantPromotionReward' || fn === 'grantPromotionRewardForGame') {
      const g = window.__mockGrant;
      res = (g && g.__fn) ? (fn === 'grantPromotionReward' ? g.primary : g.legacy) : g;
      if (res === '__undefined__') res = undefined;
    }
    setTimeout(() => emit(`${fn}/resolve/${id}`, res), 5);
  } };
})();
"""


def extract_web(ait):
    d = tempfile.mkdtemp(prefix='neon_promo_web_')
    raw = open(ait, 'rb').read()
    i = raw.find(b'PK\x03\x04')
    z = zipfile.ZipFile(io.BytesIO(raw[i:]))
    for n in z.namelist():
        if n.startswith('web/') and not n.endswith('/'):
            p = os.path.join(d, n[4:])
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, 'wb') as f:
                f.write(z.read(n))
    return d


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root):
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


errs = []


def eq(a, b, m):
    if a != b:
        errs.append(f'{m}: expected {b!r}, got {a!r}')


def grants(page):
    return page.evaluate("(window.__mockCalls||[]).filter(m=>m.type==='method'&&/^grantPromotionReward/.test(m.functionName))")


def save_for(clear_upto=-1, buy15=False, played=(), prisms=9000):
    n = 16
    clear = [i <= clear_upto for i in range(n)]
    stars = [0] * n
    best = [0] * n
    for i in played:
        stars[i] = 2
        best[i] = 1000
    buyC = [False] * n
    spent = 0
    if buy15:
        buyC[15] = True
        spent = 3200
    return {'lang': 'ko', 'diff': 1, 'clear': clear, 'stars': stars, 'bestScore': best, 'buyC': buyC, 'prisms': prisms, 'spent': spent, 'sound': False}


ALL_DONE = save_for(clear_upto=12, buy15=True, played=tuple(range(16)))   # 전 코스 클리어·플레이·15 구매


def boot(save=None, kv=None, grant=None, toss=True):
    scripts = []
    if toss:
        scripts.append(MOCK_JS)
    if kv is not None:
        scripts.append('window.__mockKV = ' + json.dumps(kv) + ';')
    if grant is not None:
        scripts.append('window.__mockGrant = ' + json.dumps(grant) + ';')
    ls = 'try{localStorage.clear();' + (f"localStorage.setItem({json.dumps(SKEY)}, {json.dumps(json.dumps(save))});" if save else '') + '}catch(e){}'
    scripts.append(ls)
    return scripts


def new_page(browser, url, scripts, console):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    page.on('console', lambda m: console.append((m.type, m.text)) if m.type == 'error' else None)
    page.on('pageerror', lambda e: console.append(('pageerror', str(e))))
    for s in scripts:
        page.add_init_script(s)
    page.goto(url)
    # 게임 스크립트가 주입·실행돼 코스 버튼이 살아 있을 때까지: 훅 설치(래퍼) + 타이틀 표시 + 게임이 만든 langGrid 버튼
    page.wait_for_function(
        "typeof window.__ntPromoCourseEnter==='function' && !document.getElementById('scrTitle').classList.contains('hidden') && document.querySelectorAll('#langGrid .lang-btn').length>0",
        timeout=20000)
    page.wait_for_timeout(700)  # 기준선 기록(비동기 브릿지 왕복) 여유
    # 출석 모달(src/attendance.ts, #sdk-attend-overlay)이 initClock 뒤 900ms 지연으로 타이틀을 덮는다(1회) —
    # 뜰 때까지 기다렸다가 「나중에」(마지막 버튼)로 닫는다(프로모션과 무관).
    try:
        page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
        page.evaluate("(()=>{const b=[...document.querySelectorAll('#sdk-attend-overlay button')];const c=b[b.length-1];if(c)c.click();})()")
        page.wait_for_function("!document.getElementById('sdk-attend-overlay')", timeout=5000)
        page.wait_for_timeout(150)
    except Exception:
        pass  # 안 뜨면(이미 출석 등) 그대로 진행
    return ctx, page


def open_stages(page):
    # 일시정지→나가기(btnQuit) 는 toMenu("scrStages") 라 이미 코스 목록이다 — 타이틀일 때만 「코스」 버튼을 누른다.
    if page.evaluate("document.getElementById('scrStages').classList.contains('hidden')"):
        page.click('#btnCourses')
    page.wait_for_function("!document.getElementById('scrStages').classList.contains('hidden')", timeout=5000)
    page.wait_for_timeout(120)


def card_index(page, name):
    return page.evaluate("(name)=>{const c=[...document.querySelectorAll('#stageGrid .card')];return c.findIndex(b=>(b.querySelector('.ttl')||{}).textContent===name)}", name)


def enter_course(page, ci):
    """코스 목록 → 카드 탭 → playing. 반환: playing 이 됐는가."""
    open_stages(page)
    idx = card_index(page, NAMES[ci])
    eq(idx >= 0, True, f'코스 카드 {NAMES[ci]} 존재')
    if idx < 0:
        return False
    page.locator('#stageGrid .card').nth(idx).click()
    try:
        page.wait_for_function("document.body.classList.contains('playing')", timeout=4000)
    except Exception:
        return False
    page.wait_for_timeout(450)
    return True


def pause_and(page, btn):
    page.click('#pauseBtn')
    page.wait_for_function("!document.getElementById('scrPause').classList.contains('hidden')", timeout=4000)
    page.click(btn)
    page.wait_for_timeout(450)


def rec_of(page, key):
    return json.loads(page.evaluate('window.__mockKV').get(key) or '{}')


def check_grant(g, i, code, amount, tag):
    if len(g) > i:
        eq(g[i]['functionName'], 'grantPromotionReward', f'{tag} 현행 API')
        eq(g[i]['args'][0]['params']['promotionCode'], code, f'{tag} 코드 정확')
        eq(g[i]['args'][0]['params']['amount'], amount, f'{tag} 금액 {amount}')


def run_canon(browser, url):
    key_h, key_l = KEYP + HARM, KEYP + LAST
    s_base = save_for(clear_upto=10)                  # 11 해금·12 잠김·15 미구매
    s_ready = save_for(clear_upto=11, buy15=True)     # 11 클리어(12 해금)·15 구매

    # S0 ★전 코스 클리어 세이브 → 소급 없음
    con = []
    ctx, page = new_page(browser, url, boot(save=ALL_DONE), con)
    eq(len(grants(page)), 0, 'S0 전 코스 클리어 세이브 부팅 → grant 0회(부팅 경로 지급 없음)')
    eq(page.evaluate("typeof window.__ntPromoCourseClear"), 'function', 'S0 기존 laser 훅 설치')
    rh, rl = rec_of(page, key_h), rec_of(page, key_l)
    eq(rh.get('prior'), True, 'S0 harmonic 기준선 prior=true')
    eq(rl.get('prior'), True, 'S0 lastThread 기준선 prior=true')
    eq(rh.get('code'), HARM, 'S0 기준선 code')
    eq(rh.get('grantedAt'), None, 'S0 기준선은 grantedAt 없음')
    eq(enter_course(page, 12), True, 'S0 코스 12 진입(플레이 화면)')
    eq(len(grants(page)), 0, '★S0 이미 클리어한 유저 12 진입 → grant 0회(소급 금지)')
    pause_and(page, '#btnQuit')
    eq(enter_course(page, 15), True, 'S0 코스 15 진입')
    eq(len(grants(page)), 0, '★S0 이미 플레이한 유저 15 진입 → grant 0회')
    eq(con, [], 'S0 콘솔 에러 0')
    ctx.close()

    # S1a 기준선(새 유저)
    con = []
    ctx, page = new_page(browser, url, boot(save=s_base), con)
    eq(len(grants(page)), 0, 'S1a 부팅 → grant 0회')
    kv = page.evaluate('window.__mockKV')
    kv_base = json.loads(json.dumps(kv))  # S3/S4 용: 기준선(prior=false)만 있는 KV
    eq(json.loads(kv.get(key_h) or '{}').get('prior'), False, 'S1a harmonic 기준선 prior=false')
    eq(json.loads(kv.get(key_l) or '{}').get('prior'), False, 'S1a lastThread 기준선 prior=false')
    open_stages(page)
    idx = card_index(page, NAMES[12])
    eq(page.evaluate("(i)=>document.querySelectorAll('#stageGrid .card')[i].classList.contains('locked')", idx), True, 'S1a 코스 12 카드 잠김(11 미클리어)')
    eq(con, [], 'S1a 콘솔 에러 0')
    ctx.close()

    # S1b 진입(기준선 이후 해금·구매 → 첫 진입)
    con = []
    ctx, page = new_page(browser, url, boot(save=s_ready, kv=kv), con)
    eq(len(grants(page)), 0, 'S1b 부팅 → grant 0회')
    eq(rec_of(page, key_h).get('prior'), False, 'S1b 기준선 유지(재기록 안 함)')
    eq(enter_course(page, 12), True, 'S1b 코스 12 진입(플레이 화면, 훅이 화면을 막지 않음)')
    g = grants(page)
    eq(len(g), 1, '★S1b 첫 진입 → grant «1회»')
    check_grant(g, 0, HARM, 300, 'S1b harmonic')
    pause_and(page, '#btnRestart')
    eq(page.evaluate("document.body.classList.contains('playing')"), True, 'S1b 재시작 → 플레이')
    eq(len(grants(page)), 1, 'S1b 재도전(btnRestart→startRun) → 여전히 1회')
    pause_and(page, '#btnQuit')
    eq(enter_course(page, 15), True, 'S1b 코스 15 진입')
    g = grants(page)
    eq(len(g), 2, '★S1b lastThread 진입 → 2회')
    check_grant(g, 1, LAST, 500, 'S1b lastThread')
    pause_and(page, '#btnQuit')
    eq(enter_course(page, 0), True, 'S1b 다른 코스 0 진입')
    eq(len(grants(page)), 2, 'S1b 다른 코스 → 미호출(여전히 2회)')
    kv = page.evaluate('window.__mockKV')
    rh, rl = json.loads(kv.get(key_h) or '{}'), json.loads(kv.get(key_l) or '{}')
    eq(bool(rh.get('grantedAt')), True, 'S1b harmonic 코드별 키 기록')
    eq(rh.get('code'), HARM, 'S1b harmonic 기록 code')
    eq(rh.get('key'), 'MOCKKEY1', 'S1b 기록 리워드 key')
    eq(bool(rl.get('grantedAt')), True, 'S1b lastThread 코드별 키 기록')
    eq(rl.get('code'), LAST, 'S1b lastThread 기록 code')
    eq(LEGACY_KEY in kv, False, 'S1b 기존 단일 키 무접촉(네이티브)')
    eq(page.evaluate(f"localStorage.getItem({json.dumps(LEGACY_KEY)})"), None, 'S1b 기존 단일 키 무접촉(localStorage)')
    eq(json.loads(page.evaluate(f"localStorage.getItem({json.dumps(key_h)})||'{{}}'")).get('code'), HARM, 'S1b localStorage 에도 기록')
    eq(page.evaluate(f"localStorage.getItem({json.dumps(SKEY)})!==null"), True, 'S1b 게임 세이브 존재')
    eq(con, [], 'S1b 콘솔 에러 0')
    ctx.close()

    # S2 새 실행 + 기록 → 0회
    con = []
    ctx, page = new_page(browser, url, boot(save=s_ready, kv=kv), con)
    eq(enter_course(page, 12), True, 'S2 진입')
    pause_and(page, '#btnQuit')
    eq(enter_course(page, 15), True, 'S2 진입(lastThread)')
    eq(len(grants(page)), 0, 'S2 새 실행 + 기록 있음 → grant 0회(already)')
    eq(con, [], 'S2 콘솔 에러 0')
    ctx.close()
    return s_ready, 12, 0, kv_base


def run_testonly(browser, url):
    code_h, code_l = 'TEST_' + HARM, 'TEST_' + LAST
    key_h, key_l = KEYP + code_h, KEYP + code_l

    # T0 ★전 코스 클리어 세이브 → 그래도 발동(순서 모드)
    con = []
    ctx, page = new_page(browser, url, boot(save=ALL_DONE), con)
    eq(len(grants(page)), 0, 'T0 전 코스 클리어 세이브 부팅 → grant 0회(부팅 경로 지급 없음)')
    eq(enter_course(page, 12), True, 'T0 코스 12(아무 코스) 진입')
    g = grants(page)
    eq(len(g), 1, '★T0 전 코스 클리어 세이브여도 첫 플레이 시작 → grant 1회')
    check_grant(g, 0, code_h, 300, 'T0 첫 플레이=harmonic')
    pause_and(page, '#btnRestart')
    eq(page.evaluate("document.body.classList.contains('playing')"), True, 'T0 재시작 → 플레이')
    g = grants(page)
    eq(len(g), 2, '★T0 둘째 플레이 시작(재시작) → 2회')
    check_grant(g, 1, code_l, 500, 'T0 둘째 플레이=lastThread')
    pause_and(page, '#btnQuit')
    eq(enter_course(page, 0), True, 'T0 다른 코스 0 진입')
    eq(len(grants(page)), 2, 'T0 셋째 플레이 → 여전히 2회(코드당 1회)')
    kv = page.evaluate('window.__mockKV')
    eq(json.loads(kv.get(key_h) or '{}').get('code'), code_h, 'T0 harmonic 코드별 키 기록(TEST_)')
    eq(json.loads(kv.get(key_l) or '{}').get('code'), code_l, 'T0 lastThread 코드별 키 기록(TEST_)')
    eq(LEGACY_KEY in kv, False, 'T0 기존 단일 키 무접촉')
    eq(con, [], 'T0 콘솔 에러 0')
    ctx.close()

    # T1 새 실행 + 기록 → 0회
    con = []
    ctx, page = new_page(browser, url, boot(save=ALL_DONE, kv=kv), con)
    eq(enter_course(page, 12), True, 'T1 진입')
    pause_and(page, '#btnRestart')
    eq(len(grants(page)), 0, 'T1 새 실행 + 기록 있음 → 두 번 플레이해도 grant 0회(already)')
    eq(con, [], 'T1 콘솔 에러 0')
    ctx.close()

    # T2 빈 세이브(아무것도 클리어 안 함) → 코스 0 → 1회
    con = []
    ctx, page = new_page(browser, url, boot(save=save_for(clear_upto=-1)), con)
    eq(enter_course(page, 0), True, 'T2 빈 세이브 코스 0 진입')
    g = grants(page)
    eq(len(g), 1, '★T2 빈 세이브 첫 플레이 → 1회(저장 상태 무관)')
    check_grant(g, 0, code_h, 300, 'T2 harmonic')
    eq(con, [], 'T2 콘솔 에러 0')
    ctx.close()
    return ALL_DONE, 12, 0, None


def main():
    ait = sys.argv[1]
    mode = sys.argv[sys.argv.index('--mode') + 1] if '--mode' in sys.argv else 'canon'
    canon = mode == 'canon'
    code_h = HARM if canon else 'TEST_' + HARM
    key_h = KEYP + code_h
    root = extract_web(ait)
    srv, url = serve(root)
    print(f'[verify_promo_headless] {ait} mode={mode} url={url}')

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # canon 의 S3/S4 는 «기준선(prior=false) 이후 해금» 상황이어야 브릿지를 탄다 → S1a 의 KV 를 이어받는다
        s_ready, ch, boot_course, kv_base = run_canon(browser, url) if canon else run_testonly(browser, url)

        # S3 4113
        con = []
        ctx, page = new_page(browser, url, boot(save=s_ready, kv=kv_base, grant={'errorCode': '4113', 'message': 'dup'}), con)
        eq(enter_course(page, ch), True, 'S3 진입')
        eq(len(grants(page)), 1, 'S3 4113 → 1회')
        rec = rec_of(page, key_h)
        eq(rec.get('viaAlreadyGranted'), True, 'S3 4113 → viaAlreadyGranted 기록')
        eq(rec.get('code'), code_h, 'S3 4113 기록 code')
        ctx.close()

        # S4 폴백
        con = []
        ctx, page = new_page(browser, url, boot(save=s_ready, kv=kv_base, grant={'__fn': True, 'primary': '__undefined__', 'legacy': {'key': 'LEG'}}), con)
        eq(enter_course(page, ch), True, 'S4 진입')
        g = grants(page)
        eq([x['functionName'] for x in g], ['grantPromotionReward', 'grantPromotionRewardForGame'], 'S4 폴백 순서')
        eq(rec_of(page, key_h).get('key'), 'LEG', 'S4 레거시 key 기록')
        ctx.close()

        # S5 토스 밖(브릿지 없음)
        con = []
        ctx, page = new_page(browser, url, boot(save=s_ready, toss=False), con)
        eq(page.evaluate("typeof window.ReactNativeWebView"), 'undefined', 'S5 RN 없음')
        eq(enter_course(page, ch), True, 'S5 진입(플레이 화면 정상)')
        eq(json.loads(page.evaluate(f"localStorage.getItem({json.dumps(key_h)})||'{{}}'")).get('grantedAt'), None, 'S5 지급 기록 없음(기준선만)')
        eq(page.evaluate(f"localStorage.getItem({json.dumps(LEGACY_KEY)})"), None, 'S5 기존 키 없음')
        eq(con, [], 'S5 콘솔 에러 0')
        ctx.close()

        # P 양성대조 — 변조 사본(prior 무시 + 부팅 직후 진입 삽입)으로 전 코스 클리어 세이브 부팅 → grant 가 «잡혀야» 한다
        gp = os.path.join(root, 'game', 'neon-thread-game.js')
        src = open(gp, 'rb').read().decode('utf-8')
        prior_expect = 'false' if canon else 'true'
        eq(src.count(f'const PROMO_IGNORE_PRIOR={prior_expect};'), 1, 'P 원본 prior 상수 1건')
        eq(src.count('promoNotifyBaseline();'), 1, 'P 원본 기준선 호출 1건')
        mroot = tempfile.mkdtemp(prefix='neon_promo_mut_')
        shutil.copytree(root, mroot, dirs_exist_ok=True)
        mut = src.replace(f'const PROMO_IGNORE_PRIOR={prior_expect};', 'const PROMO_IGNORE_PRIOR=true;')
        # 부팅 직후 «매핑된 코스»(canon 12 / testonly 는 순서 모드라 아무 코스) 진입을 삽입한 소급 경로 사본
        mut = mut.replace('promoNotifyBaseline();', f'promoNotifyBaseline();promoNotifyEnter({ch});')
        void = boot_course  # (반환값 자리 유지)
        open(os.path.join(mroot, 'game', 'neon-thread-game.js'), 'wb').write(mut.encode('utf-8'))
        msrv, murl = serve(mroot)
        con = []
        ctx, page = new_page(browser, murl, boot(save=ALL_DONE), con)
        try:
            page.wait_for_function("(window.__mockCalls||[]).some(m=>m.type==='method'&&/^grantPromotionReward/.test(m.functionName))", timeout=8000)
        except Exception:
            pass
        eq(len(grants(page)) >= 1, True, 'P 소급 경로 삽입 사본 → 부팅 grant >=1 «검출»(검사기 살아 있음)')
        ctx.close()
        msrv.shutdown()

        browser.close()
    srv.shutdown()
    if errs:
        print(f'[verify_promo_headless] FAIL {len(errs)} ({mode})')
        for e in errs:
            print('  - ' + e)
        sys.exit(1)
    if canon:
        print('[verify_promo_headless] PASS (canon) S0 전코스클리어→부팅0·12진입0·15진입0 / S1a 기준선 / S1b 첫진입1회·코드·300/500·재도전0·타코스0·코드별키·기존키무접촉 / S2 already / S3 4113 / S4 폴백 / S5 브릿지없음 무해 / P 양성대조')
    else:
        print('[verify_promo_headless] PASS (testonly) T0 전코스클리어→부팅0·첫플레이1회(TEST_ harmonic 300)·재시작2회(TEST_ lastThread 500)·셋째0 / T1 already / T2 빈세이브1회 / S3 4113 / S4 폴백 / S5 브릿지없음 무해 / P 양성대조')


if __name__ == '__main__':
    main()
