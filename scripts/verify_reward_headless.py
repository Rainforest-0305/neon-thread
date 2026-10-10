# -*- coding: utf-8 -*-
"""
네온 스레드 레인 C(2026-09-10) — 리워드 2종 · 공통 상한 · 전면형 v3(요청=노출 시도) · 배너 제거 · 푸시 동의 · 교차추천
«헤드리스 실행 검증». ⛔headless 전용 — 창을 띄우지 않는다(President 화면 점유 금지).

  npx vite build --mode toss                     # 먼저 dist/ 를 만든다(이 스크립트는 dist/ 를 서빙한다)
  python scripts/verify_reward_headless.py [--ait <file.ait>] [--shots <dir>] [--quick] [--only R1,R3]
    --ait   : dist/ 대신 .ait 안 web/ 을 서빙(최종 산출물 기준)
    --quick : 60초 체류 2회(R8)를 6초로 줄인다(개발 반복용 — 최종 보고는 --quick 없이)
    --only  : 시나리오 일부만(쉼표 구분)

★무엇을 증명하나 — «실제 배포 번들»을 그대로 띄우고 토스 네이티브 브릿지만 mock 한다(verify_revive_headless 와 같은 방법).
  게임 js 는 서빙 «사본»에만 __diag 프로브(봇·무적·강제 종료·collected 읽기)를 붙인다(_gfx_evidence 하네스 선례) — 원본 무접촉.

  R0  대조(양성): pageerror 감시·브릿지 감청·요청 카운터·Storage 흉내가 «살아 있다» · 부팅 직후 광고 요청 0(프리로드 없음)
  R1  보호막: 타이틀 pill → 탭 → load/show 지면 = ca1a… → 보상 → 「준비됨」 → 시작 → 첫 충돌 shield_consume 1회·불씨 3 유지(일시정지 표)
      → 이후 사망엔 부활 제안 «그대로»(기존 규칙) → 프리즘 0 판이라 결과 2배 카드 «없음» → 타이틀 복귀 시 pill 숨김(세션 1회)
  R2  공통 상한: 원장 {revive:2} → 보호막 지급(3회째) → 결과 2배 카드 «비활성+사유» · 사망 시 부활 제안 «없음»(revive_capped)
      대조: 원장 3 시드 → pill 비활성+사유 / 원장 2 → 활성
  R3  2배: 봇+무적으로 프리즘 수집 → 강제 종료 → 카드 「+N」 → 탭 → 지면 64c5… → 보상 → save.prisms 정확히 +N · 카드 완료 문구
      → 빚(2판째)이 있어도 「다시 하기」에서 전면형 «요청 0»(interstitial_held) · 게임 재시작 · 같은 세션 2번째 결과엔 카드 없음
  R4  전면형 v3: (b) 2배 안 본 대조 → 「다시 하기」 → 로드 1·표시 1(요청=표시 시도)·스크림 등장·게임 재시작·빚 소비
      (c) 빚 있는 결과 화면에서 숨김 토글 20회·8s → 요청 0 (d) 로드 실패 → 요청 1·표시 0·통과·빚 유지 → 30초 안 재클릭 → 요청 0(backoff)
  R5  배너 부재: #adSlot 없음·TossAdsSpaceKit 없음·[banner] 로그 0 · 100회 리렌더(언어 10·화면 왕복 60·숨김 20·결과 언어 20) 요청 0
  R6  푸시: 토스 밖 행/카드 «통째로» hidden · 토스 안 「받기」·힌트(7시 30분·토스 앱) · 탭 → 구독 1·templateCode 일치 · 연타 1
      → newAgreement → 「켜짐」·카드 숨김·cleanup 1·Storage 기록 → 재시작 유지 · rejected → 「다시 켜기」 · onError → 오류 힌트 · 닫기 → 유지
  R7  교차추천: 첫 결과 카드 1(라벨 추천·머니 리그·열기) → 열기 → openURL('intoss://moneyleague') 1 → 같은 날 2번째 결과 0 · 닫기 기록 · 토스 밖 0
  R8  체류: 타이틀 60s + 결과 60s — 광고 요청 «0»(리워드는 탭 전 요청 0, 전면형은 클릭 전 요청 0)
  R9  ko·en × 375/390/430: 타이틀·결과 스크린샷 · 넘침 0 · raw 키 0 · {{ 0 · 이모지 0 · pageerror 0 · 「시작하기」 첫 화면 안
"""
import argparse
import datetime as _dt
import io
import json
import os
import re
import shutil
import sys
import tempfile
import threading
import time
import traceback
import zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

sys.path.insert(0, r'C:/Users/USER/tools')
from safe_headless_browser import open_browser  # noqa: E402  (조직 표준 headless 런처 — headless 하드코딩)

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIST = os.path.join(ROOT, 'dist')

AD_INTER = 'ait.v2.live.XXXXXXXXXXXXXXXX'
AD_REVIVE = 'ait.v2.live.XXXXXXXXXXXXXXXX'
AD_SKIN = 'ait.v2.live.XXXXXXXXXXXXXXXX'
AD_SHIELD = 'ait.v2.live.XXXXXXXXXXXXXXXX'
AD_DOUBLE = 'ait.v2.live.XXXXXXXXXXXXXXXX'
PUSH_TPL = '__PUSH_TEMPLATE_CODE__'
XPROMO_URL = 'intoss://moneyleague'
SKEY = 'neonThread_v3'
LEDGER_KEY = 'neonthread.reward.v1'
ADS_KEY = 'neonthread.ads.v1'
PUSH_KEY = 'neonThread.push.v1'
XPROMO_KEY = 'neonthread.xpromo.v1'

KST = _dt.timezone(_dt.timedelta(hours=9))
TODAY = _dt.datetime.now(KST).strftime('%Y-%m-%d')

# ── 브릿지 mock (verify_revive_headless 의 규약 + requestNotificationAgreement · openURL) ──────────
MOCK_JS = r"""
(() => {
  const listeners = new Map();
  window.__adCalls = [];
  window.__adPlan = {};
  if (!window.__mockKV) window.__mockKV = {};
  window.__adGroups = [];
  window.__removed = [];
  window.__GRANITE_NATIVE_EMITTER = { on(ev, cb) {
    if (!listeners.has(ev)) listeners.set(ev, []);
    listeners.get(ev).push(cb);
    return () => { const a = listeners.get(ev) || []; const i = a.indexOf(cb); if (i >= 0) a.splice(i, 1); };
  } };
  window.__CONSTANT_HANDLER_MAP = {
    loadFullScreenAd_isSupported: true,
    showFullScreenAd_isSupported: true,
    getOperationalEnvironment: 'sandbox'
  };
  const emit = (ev, data) => {
    const em = window.__GRANITE_NATIVE_EMITTER;
    if (em && typeof em.emit === 'function') { try { em.emit(ev, data); } catch (e) {} return; }
    (listeners.get(ev) || []).slice().forEach((cb) => { try { cb(data); } catch (e) {} });
  };
  window.__emitNative = emit;
  window.ReactNativeWebView = { postMessage(raw) {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    window.__adCalls.push(m);
    if (m.type === 'method') {
      const fn = m.functionName, id = m.eventId, args = m.args || [];
      // ★openURL 무응답 재현 — 실기기에서 미니앱이 «열려서» 우리 웹뷰가 백그라운드가 되면 resolve 가 영영 안 온다.
      if (fn === 'openURL' && (window.__adPlan || {}).openSilent) return;
      let res = null;
      if (fn === 'getStorageItem') res = (args[0] in window.__mockKV) ? window.__mockKV[args[0]] : null;
      else if (fn === 'setStorageItem') { window.__mockKV[args[0]] = args[1]; res = null; }
      else if (fn === 'removeStorageItem') { delete window.__mockKV[args[0]]; res = null; }
      // ★window.__noIdentity 면 토스가 «키를 못 주는» 상황을 재현한다(옛 코드가 자체 UUID 를 만들던 경로).
      else if (fn === 'getAnonymousKey' || fn === 'getUserKeyForGame') res = window.__noIdentity ? 'ERROR' : { type: 'HASH', hash: 'mockhash' };
      // ★window.__slowGet[키] = ms — 그 키의 «초기 조회»만 느리게 만든다(브릿지 왕복 수백 ms 재현).
      //   조회가 도는 동안 유저가 조작을 끝내는 «경합»을 검사기가 결정적으로 만들 수 있어야 한다(Codex 리뷰 P2-4).
      const dly = (fn === 'getStorageItem' && (window.__slowGet || {})[args[0]]) || 5;
      setTimeout(() => emit(fn + '/resolve/' + id, res), dly);
      return;
    }
    if (m.type === 'removeEventListener') { window.__removed.push(m.functionName); return; }
    if (m.type !== 'addEventListener') return;
    const fn = m.functionName, id = m.eventId, plan = window.__adPlan || {};
    if (fn === 'loadFullScreenAd' || fn === 'showFullScreenAd') {
      window.__adGroups.push(fn + ':' + ((m.args && m.args.adGroupId) || ''));
    }
    if (fn === 'loadFullScreenAd') {
      if (plan.loadError) { setTimeout(() => emit('loadFullScreenAd/onError/' + id, { message: 'mock load error' }), 30); return; }
      if (plan.loadSilent) return;
      // ★loadDelay — loaded 가 «늦게» 온다. 그 사이에 화면을 떠나는 이탈 경합을 만든다(Codex 리뷰 P1-1).
      setTimeout(() => emit('loadFullScreenAd/onEvent/' + id, { type: 'loaded' }), plan.loadDelay || 30);
      // ★SDK 가 loaded 를 두 번 보내는 경우(중복 콜백) — 표시 호출이 2회로 늘어나면 헛요청이다.
      if (plan.loadTwice) setTimeout(() => emit('loadFullScreenAd/onEvent/' + id, { type: 'loaded' }), 90);
      return;
    }
    if (fn === 'showFullScreenAd') {
      (plan.show || []).forEach((s) => setTimeout(() => emit('showFullScreenAd/onEvent/' + id, s.e), s.t));
      if (plan.showError) setTimeout(() => emit('showFullScreenAd/onError/' + id, { message: 'mock show error' }), plan.showErrorAt || 30);
    }
  } };
  window.__pushSubs = () => window.__adCalls.filter((m) => m.type === 'addEventListener' && m.functionName === 'requestNotificationAgreement');
  window.__pushFire = (type) => { const s = window.__pushSubs(); if (!s.length) return { ok: false }; const last = s[s.length - 1];
    emit('requestNotificationAgreement/onEvent/' + last.eventId, { type }); return { ok: true, args: last.args }; };
  window.__pushError = (msg) => { const s = window.__pushSubs(); if (!s.length) return { ok: false }; const last = s[s.length - 1];
    emit('requestNotificationAgreement/onError/' + last.eventId, { __isError: true, message: msg || 'UNSUPPORTED_APP_VERSION' }); return { ok: true }; };
})();
"""

# ★안내 카드 «번쩍임» 감시 — 저장 기록을 읽기 «전»에 한 프레임이라도 보였는지 16ms 마다 표본한다.
#   (레인 D 정본의 hydrated 게이트가 실제로 사는지 보는 검사. 300ms 뒤 상태만 보면 이 결함은 «안 잡힌다».)
NUDGE_WATCH_JS = """
(() => {
  window.__nudgeEverVisible = false;
  const tick = () => {
    const e = document.getElementById('pushNudge');
    if (e && e.hidden === false) window.__nudgeEverVisible = true;
  };
  setInterval(tick, 16);
})();
"""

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

EVT_JS = """() => (window.__adCalls || [])
  .filter(m => m.type === 'method' && m.functionName === 'eventLog')
  .map(m => (m.args && m.args[0]) || {})"""

PLAN_OK = {'show': [{'t': 40, 'e': {'type': 'requested'}}, {'t': 120, 'e': {'type': 'show'}},
                    {'t': 260, 'e': {'type': 'userEarnedReward', 'data': {'unitType': 'reward', 'unitAmount': 1}}},
                    {'t': 320, 'e': {'type': 'dismissed'}}]}
PLAN_LOADFAIL = {'loadError': True}

RAW_KEY_RE = re.compile(r'(?:^|[\s>\[(])([a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9_]+){1,4})(?:$|[\s<\])])')
RAW_KEY_ALLOW = re.compile(r'\d|\.(com|io|co|kr|js|css|png|json|html)$')
INTERP_JS = r"""() => { const out=[]; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t=n.textContent||''; if (t.includes('{{')||t.includes('}}')) out.push(t.trim().slice(0,60)); } return out; }"""
EMOJI_JS = r"""() => { const RE=/(\p{Extended_Pictographic}|\u2705|\u2713|\u2717|\u2014)/gu; const out=[]; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const p=n.parentElement; if(!p) continue; if(['SCRIPT','STYLE','NOSCRIPT','TEMPLATE'].includes(p.tagName)) continue;
    const cs=getComputedStyle(p); if(cs.display==='none'||cs.visibility==='hidden') continue; const m=(n.textContent||'').match(RE); if(m) out.push((n.textContent||'').trim().slice(0,30)); } return out; }"""
# ★가로 넘침 검사 — 2026-09-10 «거짓 통과 경로»를 고쳤다(Codex 리뷰 P2-9).
#   ⛔옛 판정식은 (a) 자식이 있는 요소를 통째로 건너뛰고 (b) `white-space:nowrap` 인 것만 봤다.
#     그래서 «콘텐츠 500px 를 100px 상자에» 넣어도 검출 0건이었다 — 아무것도 안 보는 검사였다.
#   지금은 컨테이너를 포함한 모든 보이는 요소에서 scrollWidth > clientWidth 를 본다.
#   ★스크롤을 «의도한» 상자(overflow-x auto/scroll/hidden)와 말줄임(ellipsis)은 제외한다 — 그건 넘침이 아니다.
#   ★이 검사기가 «살아 있는지»는 R0 에서 실제 넘침을 주입해 확인한다(양성대조).
OVERFLOW_JS = r"""(sel) => { const out=[]; const seen=new Set();
  for (const root of document.querySelectorAll(sel)) { if (root.hidden) continue;
    for (const e of [root, ...root.querySelectorAll('*')]) {
      if (seen.has(e)) continue; seen.add(e);
      const cs=getComputedStyle(e);
      if (cs.display==='none'||cs.visibility==='hidden') continue;
      if (cs.overflowX==='auto'||cs.overflowX==='scroll'||cs.overflowX==='hidden') continue;
      if (cs.textOverflow==='ellipsis') continue;
      if (e.clientWidth === 0) continue;
      if (e.scrollWidth > e.clientWidth + 1)
        out.push({t:(e.id||e.className||e.tagName)+'|'+((e.textContent||'').trim().slice(0,24)), sw:e.scrollWidth, cw:e.clientWidth});
    } }
  return out; }"""
NEW_TEXT_JS = r"""() => [...document.querModuleerySelectorAll ? [] : []]"""
NEW_TEXT_JS = r"""() => [...document.querySelectorAll('#shieldLine,#pushNudge,#pushRow,#rBonus,#xpromo,#ntAdWait')]
  .filter(e => !e.hidden).map(e => (e.textContent||'').replace(/\s+/g,' ').trim())"""
DIAG_JS = r"""() => { const d = window.__diag; const rv = document.getElementById('ntRv');
  return { state: d ? d.state() : null, lives: d ? d.lives() : null, collected: d ? d.collected() : null,
    playing: document.body.classList.contains('playing'), rv: rv ? !rv.hidden : null,
    result: !document.getElementById('scrResult').classList.contains('hidden'), pause: !document.getElementById('scrPause').classList.contains('hidden'),
    title: !document.getElementById('scrTitle').classList.contains('hidden'), groups: window.__adGroups }; }"""

errs = []
notes = []


def ck(cond, msg):
    line = ('  PASS  ' if cond else '  FAIL  ') + msg
    (notes if cond else errs).append(line)
    print(line, flush=True)
    return bool(cond)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root):
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/index.html' % srv.server_address[1]


def extract_web(ait):
    d = tempfile.mkdtemp(prefix='neon_reward_web_')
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


DIAG = ('window.__diag={bot(v){botOn=v},god(){invuln=999},start(ci){startRun(ci)},win(){endRun(true)},'
        'lose(){lives=0;dying=1.05;endRun(false)},state(){return state},score(){return score},dist(){return distance},'
        'collected(){return collected},lives(){return lives}};')


def prepare_serving_copy(src_root):
    """서빙 «사본»을 만들고 게임 js 끝에 __diag 프로브만 붙인다(원본 무접촉 — _gfx_evidence 하네스 선례)."""
    d = tempfile.mkdtemp(prefix='neon_reward_serve_')
    shutil.copytree(src_root, d, dirs_exist_ok=True)
    gp = os.path.join(d, 'game', 'neon-thread-game.js')
    js = open(gp, 'rb').read().decode('utf-8')
    m = re.search(r'requestAnimationFrame\(loop\);?\s*\}\)\(\);?\s*$', js)
    if not m:
        raise SystemExit('game js tail anchor not found — __diag 프로브를 못 붙인다')
    js = js[:m.start()] + DIAG + 'requestAnimationFrame(loop)})();'
    open(gp, 'wb').write(js.encode('utf-8'))
    return d


def save_base(prisms=1000, lang='ko'):
    return {
        'lang': lang, 'diff': 1, 'skin': 0,
        'skins': [i == 0 for i in range(21)],
        'stars': [0] * 16, 'clear': [i <= 4 for i in range(16)], 'bestScore': [0] * 16,
        'prisms': prisms, 'runs': 12, 'endlessBest': 0, 'sound': False,
        'spent': 0, 'buyC': [False] * 16, 'mig': 1, 'adv': [0] * 21,
    }


def ledger(revive=0, shield=0, double=0, armed=False, day=TODAY):
    return {'d': day, 'n': {'revive': revive, 'shield': shield, 'double': double}, 's': 1 if armed else 0, 'l': 0}


ADS_SEED = {ADS_KEY: {'plays': 1, 'debt': 0}}
ADS_KV = {ADS_KEY: json.dumps({'plays': 1, 'debt': 0})}

# ★전면형 정책 가드(2026-09-10): 세션 60초 · 10분 간격 · 일 3회.
#   검사기는 «기다리지 않고» ?debug=1 의 __ntAdGuardAdvance(ms) 로 가드 시계만 앞으로 민다.
#   ⛔이 훅은 일 상한(shownToday)은 못 민다 — 그건 저장 시드로만 바꾼다.
GUARD_SESSION_MS = 60_000
GUARD_GAP_MS = 600_000
SKIP_SESSION = GUARD_SESSION_MS + 1_000
SKIP_GAP = GUARD_GAP_MS + 1_000


def ads_seed(plays=1, debt=0, shown_today=0, last_shown_at=0, day=TODAY):
    """전면형 카운터 시드. 정책 가드 필드까지 «양쪽»(localStorage·네이티브 흉내)에 같은 값으로 넣는다."""
    o = {'plays': plays, 'debt': debt, 'lastShownAt': last_shown_at, 'shownDay': day, 'shownToday': shown_today}
    return {ADS_KEY: o}, {ADS_KEY: json.dumps(o)}


# ★저장 실패 재현 — 특정 키에 대한 localStorage 쓰기를 «던지게» 만든다(quota 초과·사파리 프라이빗 재현).
BLOCK_LS_JS = """
(() => {
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (String(k).indexOf(%s) === 0) throw new Error('mock quota exceeded');
    return set.call(this, k, v);
  };
})();
"""


class Page:
    def __init__(self, browser, url, toss=True, save=None, ls=None, kv=None, width=390, height=844, block_ls=None,
                 no_identity=False, raw_ls=None, init_js=None):
        self.console = []
        self.ctx = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True, locale='ko-KR')
        self.page = self.ctx.new_page()
        self.page.on('console', lambda m: self.console.append((m.type, m.text)))
        self.page.on('pageerror', lambda e: self.console.append(('pageerror', str(e))))
        if no_identity:
            self.page.add_init_script('window.__noIdentity = true;')
        if toss:
            self.page.add_init_script(MOCK_JS)
            if kv is not None:
                self.page.add_init_script('window.__mockKV = ' + json.dumps(kv) + ';')
        seed = 'try{localStorage.clear();'
        seed += 'localStorage.setItem(%s,%s);' % (json.dumps(SKEY), json.dumps(json.dumps(save or save_base())))
        for k, v in (ls or {}).items():
            seed += 'localStorage.setItem(%s,%s);' % (json.dumps(k), json.dumps(json.dumps(v)))
        # raw_ls — JSON 으로 감싸지 않는 «날 문자열» 값(옛 localAnonId 처럼 문자열 그대로 저장되던 키)
        for k, v in (raw_ls or {}).items():
            seed += 'localStorage.setItem(%s,%s);' % (json.dumps(k), json.dumps(v))
        seed += '}catch(e){}'
        self.page.add_init_script(seed)
        if block_ls:
            self.page.add_init_script(BLOCK_LS_JS % json.dumps(block_ls))
        self.page.add_init_script(VIS_JS)
        self.page.add_init_script(NUDGE_WATCH_JS)
        # 부팅 «전»에 넣어야 하는 훅(느린 조회 재현 등). set_plan 은 부팅 «후»라 초기 조회 경합을 못 만든다.
        if init_js:
            self.page.add_init_script(init_js)
        # ?debug=1 — 정책 가드 시계를 미는 검사기 전용 훅을 켠다(운영 URL 에는 없다).
        self.page.goto(url + ('&' if '?' in url else '?') + 'debug=1')
        self.page.wait_for_function(
            "() => typeof window.__diag === 'object' && typeof window.__ntReviveApply === 'function'"
            " && !document.getElementById('scrTitle').classList.contains('hidden') && document.querySelectorAll('#langGrid .lang-btn').length>0",
            timeout=20000)
        try:
            self.page.wait_for_selector('#sdk-attend-overlay', timeout=4000, state='attached')
            self.page.evaluate("() => { const b=[...document.querySelectorAll('#sdk-attend-overlay button')]; const c=b[b.length-1]; if (c) c.click(); }")
            self.page.wait_for_function("() => !document.getElementById('sdk-attend-overlay')", timeout=5000)
        except Exception:
            pass
        self.page.wait_for_timeout(300)

    def evs(self):
        return [e.get('log_name') for e in self.page.evaluate(EVT_JS)]

    def ev_params(self, name, idx=0):
        hits = [e.get('params') or {} for e in self.page.evaluate(EVT_JS) if e.get('log_name') == name]
        return hits[idx] if len(hits) > idx else {}

    def groups(self):
        return self.page.evaluate('() => window.__adGroups || []')

    def req_count(self, fn=None, group=None):
        return sum(1 for g in self.groups() if (fn is None or g.startswith(fn + ':')) and (group is None or g.endswith(':' + group)))

    def ls(self, key):
        raw = self.page.evaluate('(k) => localStorage.getItem(k)', key)
        return json.loads(raw) if raw else None

    def kv(self):
        return self.page.evaluate('() => window.__mockKV || {}')

    def el(self, sel):
        return self.page.evaluate(
            "(s) => { const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect();"
            " return {hidden:e.hidden===true, disabled:!!e.disabled, text:(e.textContent||'').replace(/\\s+/g,' ').trim(), cls:e.className,"
            " w:Math.round(r.width), h:Math.round(r.height), top:Math.round(r.top), bottom:Math.round(r.bottom), disp:getComputedStyle(e).display}; }", sel)

    def visible(self, sel):
        s = self.el(sel)
        return bool(s) and not s['hidden'] and s['disp'] != 'none' and s['h'] > 0

    def diag(self):
        try:
            return self.page.evaluate(DIAG_JS)
        except Exception as e:
            return {'diag_error': str(e)}

    def wait_ev(self, name, timeout=8.0):
        end = time.time() + timeout
        while time.time() < end:
            if name in self.evs():
                return True
            time.sleep(0.1)
        return False

    def set_plan(self, plan):
        self.page.evaluate('(p) => { window.__adPlan = p; }', plan)

    def advance_guard(self, ms):
        """정책 가드 시계를 ms 만큼 앞으로 민다. 훅이 없으면 -1(그 자체가 실패 신호다)."""
        return self.page.evaluate('(ms) => (typeof window.__ntAdGuardAdvance === "function" ? window.__ntAdGuardAdvance(ms) : -1)', ms)

    def screen(self, screen_id):
        """그 화면이 «보이는가»(.hidden 클래스가 없는가). 게임의 showScreen/hideAll 계약과 같은 판정."""
        return self.page.evaluate("(i) => { const e = document.getElementById(i); return !!e && !e.classList.contains('hidden'); }", screen_id)

    def guard_reasons(self):
        """지금까지 기록된 전면형 차단 사유 전량(ad_guard_blocked). 「무엇이 막았는가」를 이걸로 구분한다."""
        return [(e.get('params') or {}).get('reason') for e in self.page.evaluate(EVT_JS)
                if e.get('log_name') == 'ad_guard_blocked' and (e.get('params') or {}).get('kind') == 'interstitial']

    def shot(self, shots, name, full=False):
        if shots:
            self.page.screenshot(path=os.path.join(shots, name), full_page=full)

    def close(self):
        try:
            self.ctx.close()
        except Exception:
            pass

    def wait_offer_or_result(self, timeout=25000):
        self.page.wait_for_function("() => (document.getElementById('ntRv') && !document.getElementById('ntRv').hidden) || !document.getElementById('scrResult').classList.contains('hidden')", timeout=timeout)

    def offer_open(self):
        return self.page.evaluate("() => { const e=document.getElementById('ntRv'); return !!e && !e.hidden; }")

    def result_with_prisms(self, min_collected=1, timeout=20.0):
        """봇+무적으로 프리즘을 모은 뒤 강제 종료 → 결과 화면. 반환 collected."""
        self.page.evaluate("() => { window.__diag.bot(true); window.__diag.start(0); window.__diag.god(); }")
        end = time.time() + timeout
        while time.time() < end:
            c = self.page.evaluate('() => window.__diag.collected()')
            if c >= min_collected:
                break
            self.page.evaluate('() => window.__diag.god()')
            time.sleep(0.25)
        c = self.page.evaluate('() => window.__diag.collected()')
        self.page.evaluate('() => window.__diag.lose()')
        self.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
        self.page.wait_for_timeout(250)
        return c

    def lang(self, code):
        self.page.click('#langBtn')
        self.page.wait_for_function("() => !document.getElementById('scrLang').classList.contains('hidden')", timeout=4000)
        self.page.click('#langGrid .lang-btn[data-lang="%s"]' % code)
        self.page.wait_for_function("() => !document.getElementById('scrTitle').classList.contains('hidden')", timeout=4000)


def health(p, tag):
    errs_page = [c for c in p.console if c[0] == 'pageerror']
    ck(not errs_page, '%s pageerror 0 (%s)' % (tag, errs_page[:2]))
    texts = p.page.evaluate(NEW_TEXT_JS)
    raw = []
    for tx in texts:
        for m in RAW_KEY_RE.finditer(' ' + tx + ' '):
            if not RAW_KEY_ALLOW.search(m.group(1)):
                raw.append(m.group(1))
    ck(not raw, '%s 신규 UI raw 키 0 (%s)' % (tag, raw[:3]))
    ck(not p.page.evaluate(INTERP_JS), '%s 보간 누락({{) 0' % tag)
    em = p.page.evaluate(EMOJI_JS)
    ck(not em, '%s 이모지·em-dash 0 (%s)' % (tag, em[:3]))
    ov = p.page.evaluate(OVERFLOW_JS, '#scrTitle .panel, #scrResult .panel')
    ck(not ov, '%s 가로 넘침 0 (%s)' % (tag, ov[:3]))


# ═══════════════════════════ 시나리오 ═══════════════════════════

def r0(browser, url, shots, quick):
    p = Page(browser, url)
    p.page.evaluate("() => setTimeout(() => { throw new Error('NEEDLE_PAGE'); }, 0)")
    p.page.wait_for_timeout(150)
    ck(any('NEEDLE_PAGE' in c[1] for c in p.console if c[0] == 'pageerror'), 'R0 pageerror 감시기 살아 있음')
    p.page.evaluate("() => window.ReactNativeWebView.postMessage(JSON.stringify({type:'addEventListener',functionName:'loadFullScreenAd',eventId:'needle',args:{adGroupId:'needle'}}))")
    ck(p.req_count('loadFullScreenAd', 'needle') == 1, 'R0 광고 요청 카운터 살아 있음(needle 1)')
    ck(any(k.startswith('neon:') for k in p.kv().keys()), 'R0 네이티브 Storage 흉내가 실제로 쓰인다(부팅 self-test 키)')
    ck(p.page.evaluate("() => typeof window.__diag.collected()") == 'number', 'R0 __diag 프로브 부착')
    ck(len(p.groups()) == 1, 'R0 ★부팅 직후 광고 요청 0(프리로드 없음; needle 제외) — %s' % p.groups())
    # ★넘침 검사기 «양성대조» — 실제 넘침을 주입해 잡히는지 본다(2026-09-10, 옛 판정식은 이걸 못 잡았다).
    base = len(p.page.evaluate(OVERFLOW_JS, '#scrTitle .panel, #scrResult .panel'))
    p.page.evaluate("""() => { const w=document.createElement('div'); w.id='ovNeedle';
      w.style.cssText='width:100px;overflow:visible';
      const c=document.createElement('div'); c.style.cssText='width:500px;height:8px;background:#333'; c.textContent='needle';
      w.appendChild(c); document.querySelector('#scrTitle .panel').appendChild(w); }""")
    p.page.wait_for_timeout(80)
    hit = p.page.evaluate(OVERFLOW_JS, '#scrTitle .panel, #scrResult .panel')
    ck(len(hit) > base, 'R0 ★대조: 콘텐츠 500px / 상자 100px 을 주입하면 넘침 검사가 «잡는다» (기준 %d → %d)' % (base, len(hit)))
    p.page.evaluate("() => document.getElementById('ovNeedle')?.remove()")
    p.page.wait_for_timeout(50)
    ck(len(p.page.evaluate(OVERFLOW_JS, '#scrTitle .panel, #scrResult .panel')) == base, 'R0 주입 제거 뒤 원상복구')
    p.close()


def r1(browser, url, shots, quick):
    p = Page(browser, url)
    s = p.el('#shieldLine')
    ck(bool(s) and not s['hidden'] and not s['disabled'] and '보호막' in s['text'] and 'due' in s['cls'], 'R1 타이틀 pill 노출·활성·골드(광고) — %s' % (s and s['text']))
    ck(bool(s) and s['h'] >= 24, 'R1 pill 터치 타깃 ≥ 24px (실측 %s)' % (s and s['h']))
    ck(p.visible('#pushNudge') and not p.visible('#pushRow'),
       'R1 ★출석 알림은 «안내 카드 하나»만 — 같은 요청을 한 화면에 두 번 하지 않는다(설정 행은 안내가 사라진 뒤)')
    bp = p.el('#btnPlay')
    ck(bp['bottom'] <= 844 and bp['top'] >= 0, 'R1 「시작하기」 첫 화면 안 (bottom=%s)' % bp['bottom'])
    p.shot(shots, 'R1_title_offer_390.png')
    p.set_plan(PLAN_OK)
    p.page.click('#shieldLine')
    p.page.wait_for_function("() => document.getElementById('shieldLine').classList.contains('ready')", timeout=10000)
    g = p.groups()
    ck(g == ['loadFullScreenAd:' + AD_SHIELD, 'showFullScreenAd:' + AD_SHIELD], 'R1 ★load/show 지면 = 보호막 지면 «정확히 1회씩» — %s' % g)
    ck(all(AD_SKIN not in x and AD_REVIVE not in x for x in g), 'R1 기존 지면(스킨·부활) 무접촉')
    led = p.ls(LEDGER_KEY)
    ck(bool(led) and led['n']['shield'] == 1 and led['s'] == 1 and led['d'] == TODAY, 'R1 원장 shield=1·준비 s=1·오늘 — %s' % led)
    ev = p.evs()
    ck('shield_accept' in ev and 'shield_grant' in ev and 'ad_request' in ev, 'R1 계측 accept>ad_request>grant (%s)' % [e for e in ev if e and ('shield' in e or e.startswith('ad_'))])
    ck('보호막 준비됨' in p.el('#shieldLine')['text'], 'R1 pill 「준비됨」 문구 — %s' % p.el('#shieldLine')['text'])
    p.shot(shots, 'R1_title_armed_390.png')
    # 시작 → 첫 충돌 무효
    p.page.evaluate("() => document.getElementById('btnPlay').click()")
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'R1 「시작하기」에서 전면형 요청 0(빚 없음·리워드 홀드)')
    ck(p.wait_ev('shield_consume', 20), 'R1 ★첫 충돌에서 shield_consume 1회 발화')
    lives_after = p.page.evaluate('() => window.__diag.lives()')
    ck(lives_after == 3, 'R1 ★보호막 소모 직후 불씨 = 3(첫 충돌 무효) — 실측 %r' % lives_after)
    ck(p.evs().count('shield_consume') == 1, 'R1 shield_consume 정확히 1회')
    led = p.ls(LEDGER_KEY)
    ck(bool(led) and led['s'] == 0 and led['n']['shield'] == 1, 'R1 소모 뒤 원장 s=0·shield 카운트 유지 — %s' % led)
    toast = p.el('#neonAdToast')
    ck(bool(toast) and '보호막' in toast['text'], 'R1 토스트 「보호막이 충돌을 막았어요」 (%s)' % (toast and toast['text']))
    # 일시정지 표(«유저가 보는» 불씨 수)로 한 번 더 확인 — pauseBtn 은 fixed 라 evaluate 클릭
    p.page.evaluate("() => document.getElementById('pauseBtn').click()")
    p.page.wait_for_function("() => !document.getElementById('scrPause').classList.contains('hidden')", timeout=4000)
    lives_tile = p.page.evaluate("() => { const b=document.querySelectorAll('#pStats .st b'); return b.length ? b[b.length-1].textContent : null; }")
    ck(lives_tile == '3', 'R1 일시정지 표의 불씨 = 3 — 실측 %r' % lives_tile)
    p.shot(shots, 'R1_pause_after_absorb.png')
    p.page.evaluate("() => document.getElementById('btnResume').click()")
    p.page.wait_for_function("() => document.getElementById('scrPause').classList.contains('hidden')", timeout=4000)
    p.wait_offer_or_result(30000)
    ck(p.offer_open(), 'R1 ★보호막 소모 판에서도 부활 제안은 «기존 규칙대로» 뜬다 — %s' % p.diag())
    if p.offer_open():
        p.page.click('#ntRvNo')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(300)
    rb = p.el('#rBonus')
    ck(bool(rb) and rb['hidden'], 'R1 프리즘 0 판 → 결과 2배 카드 «없음»(가짜 보상 금지) — collected=%s' % p.page.evaluate('() => window.__diag.collected()'))
    ck(p.visible('#xpromo'), 'R1 첫 결과 화면에 교차추천 카드 노출')
    p.page.click('#btnToCourses')
    p.page.wait_for_function("() => !document.getElementById('scrStages').classList.contains('hidden')", timeout=4000)
    p.page.click('#btnBack1')
    p.page.wait_for_function("() => !document.getElementById('scrTitle').classList.contains('hidden')", timeout=4000)
    p.page.wait_for_timeout(200)
    ck(p.el('#shieldLine')['hidden'], 'R1 ★세션 1회 — 소모 뒤 타이틀 복귀 시 pill 숨김')
    health(p, 'R1')
    p.close()


def r2(browser, url, shots, quick):
    p = Page(browser, url, ls={LEDGER_KEY: ledger(revive=3)})
    s = p.el('#shieldLine')
    ck(bool(s) and not s['hidden'] and s['disabled'] and '다 받았어요' in s['text'], 'R2 대조: 원장 3 → pill 비활성+사유 — %s' % (s and s['text']))
    p.shot(shots, 'R2_title_capped.png')
    p.close()
    p = Page(browser, url, ls={LEDGER_KEY: ledger(revive=2)})
    s = p.el('#shieldLine')
    ck(bool(s) and not s['disabled'] and '보호막' in s['text'], 'R2 원장 2 → pill 활성')
    p.set_plan(PLAN_OK)
    p.page.click('#shieldLine')
    p.page.wait_for_function("() => document.getElementById('shieldLine').classList.contains('ready')", timeout=10000)
    led = p.ls(LEDGER_KEY)
    ck(led['n']['revive'] == 2 and led['n']['shield'] == 1, 'R2 3회째 지급 → 원장 revive2+shield1 = 3')
    c = p.result_with_prisms()
    rb = p.el('#rBonus')
    go = p.el('#rBonusGo')
    ck(c > 0 and bool(rb) and not rb['hidden'] and go['disabled'] and '다 받았어요' in rb['text'], 'R2 ★상한 → 2배 카드 «비활성+사유»(숨기지 않음) — collected=%s text=%s' % (c, rb and rb['text']))
    p.shot(shots, 'R2_result_capped.png')
    p.page.evaluate('() => window.__diag.bot(false)')  # 봇을 끈다 — 다음 판은 «입력 없이» 죽어야 한다(4번째 리워드 = 부활 제안 판정)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    p.wait_offer_or_result(30000)
    ck(not p.offer_open(), 'R2 ★4번째(부활) 제안 «없음» — 상한 (%s)' % p.diag())
    ck('revive_capped' in p.evs(), 'R2 revive_capped 계측')
    ck(p.req_count('loadFullScreenAd', AD_REVIVE) == 0 and p.req_count('loadFullScreenAd', AD_DOUBLE) == 0, 'R2 상한 뒤 부활·2배 요청 0')
    p.close()


def r3(browser, url, shots, quick):
    p = Page(browser, url, ls=ADS_SEED, kv=ADS_KV)
    before = p.ls(SKEY)['prisms']
    c = p.result_with_prisms()
    ck(c > 0, 'R3 봇 런에서 프리즘 %d 개 수집' % c)
    rb = p.el('#rBonus')
    ck(bool(rb) and not rb['hidden'] and ('+%s' % c) in rb['text'], 'R3 ★2배 카드 「+%d」 노출 — %s' % (c, rb and rb['text']))
    ck(p.el('#rBonusGo')['h'] >= 44, 'R3 카드 버튼 ≥ 44px (실측 %s)' % p.el('#rBonusGo')['h'])
    ads = p.ls(ADS_KEY)
    ck(bool(ads) and ads['plays'] == 2 and ads['debt'] == 1, 'R3 결과 등장 = 2판째 → 전면형 빚 1 (%s)' % ads)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'R3 결과 화면 등장 시 전면형 «프리로드 0»(v3)')
    p.shot(shots, 'R3_result_offer_390.png')
    p.set_plan(PLAN_OK)
    p.page.click('#rBonusGo')
    p.page.wait_for_function("() => document.getElementById('rBonus').classList.contains('done')", timeout=10000)
    after = p.ls(SKEY)['prisms']
    ck(after - before == c * 2, 'R3 ★save.prisms = 판 지급(+%d) + 2배(+%d) (before=%s after=%s)' % (c, c, before, after))
    ck(p.req_count('loadFullScreenAd', AD_DOUBLE) == 1 and p.req_count('showFullScreenAd', AD_DOUBLE) == 1, 'R3 2배 지면 load 1·show 1')
    ck(p.ls(LEDGER_KEY)['n']['double'] == 1, 'R3 원장 double=1')
    ck('double_grant' in p.evs(), 'R3 double_grant 계측')
    ck('더 받았어요' in p.el('#rBonus')['text'], 'R3 카드 완료 문구 — %s' % p.el('#rBonus')['text'])
    p.shot(shots, 'R3_result_done_390.png')
    # ★정책 가드(세션 60초)를 «먼저» 통과시킨다 — 안 그러면 아래 「요청 0」이 홀드가 아니라 세션 가드 때문이 되어
    #   이 검사가 아무것도 증명하지 못한다(interstitial_held 계측이 그 구분을 강제한다).
    ck(p.advance_guard(SKIP_SESSION) > 0, 'R3 가드 시계 훅 동작(?debug=1)')
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'R3 ★2배 완료 뒤 「다시 하기」 → 전면형 «요청 0»(같은 화면 홀드)')
    ck('interstitial_held' in p.evs(), 'R3 interstitial_held 계측 — 세션 가드가 아니라 «홀드»가 막았다는 증거')
    ck(p.ls(ADS_KEY)['debt'] == 1, 'R3 빚은 «유지»(다음 결과 화면으로) — %s' % p.ls(ADS_KEY))
    ck(p.page.evaluate("() => document.getElementById('ntAdWait') === null || document.getElementById('ntAdWait').hidden"), 'R3 대기 스크림 없음(요청 안 했으니)')
    c2 = p.result_with_prisms()
    rb = p.el('#rBonus')
    ck(c2 > 0 and bool(rb) and rb['hidden'], 'R3 ★같은 세션 2번째 결과(프리즘 %d) → 2배 카드 «없음»(세션 1회)' % c2)
    ck(not p.visible('#xpromo'), 'R3 같은 날 2번째 결과 → 교차추천 카드 «없음»(하루 1회)')
    health(p, 'R3')
    p.close()


def r4(browser, url, shots, quick):
    # (b) 대조
    p = Page(browser, url, ls=ADS_SEED, kv=ADS_KV)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)   # 세션 60초 가드 통과 — 이 시나리오는 «요청=표시»를 재는 것이다
    p.page.click('#btnRetry')
    p.page.wait_for_timeout(50)
    wait_seen = p.page.evaluate("() => { const e=document.getElementById('ntAdWait'); return !!e && !e.hidden; }")
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1, 'R4b ★대조: 전면형 load 1 = show 1(요청 = 노출 시도) — %s' % p.groups())
    ck(wait_seen, 'R4b 로드 중 대기 스크림(#ntAdWait) 노출')
    ck(p.page.evaluate("() => document.getElementById('ntAdWait').hidden"), 'R4b 광고 뒤 스크림 숨김')
    ck(p.ls(ADS_KEY)['debt'] == 0, 'R4b 표시 뒤 빚 소비 — %s' % p.ls(ADS_KEY))
    ck('ad_request' in p.evs() and p.ev_params('ad_request').get('kind') == 'interstitial', 'R4b ad_request(interstitial) 계측')
    p.shot(shots, 'R4b_after_interstitial.png')
    p.close()
    # (c) 숨김 중 요청 0 — 타이머·폴링·프리로드가 없다(hidden 을 «가드»로 걸지는 않는다 — verify_revive K 계약)
    p = Page(browser, url, ls=ADS_SEED, kv=ADS_KV)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)   # ★가드를 통과시켜 놓아야 「요청 0」이 «타이머 부재» 때문임을 증명한다
    n0 = len(p.groups())
    for i in range(20):
        p.page.evaluate('(v) => window.__setHidden(v)', i % 2 == 0)
        p.page.wait_for_timeout(100)
    p.page.evaluate('() => window.__setHidden(true)')
    p.page.wait_for_timeout(8000)
    p.page.evaluate('() => window.__setHidden(false)')
    ck(len(p.groups()) - n0 == 0, 'R4c ★빚 있는 결과 화면에서 숨김 20회 토글·8s 체류 → 전면형 요청 0(타이머 없음)')
    ck(p.ls(ADS_KEY)['debt'] == 1, 'R4c 빚 유지(클릭 전)')
    p.close()
    # (d) 로드 실패 → 백오프
    p = Page(browser, url, ls=ADS_SEED, kv=ADS_KV)
    p.result_with_prisms()
    p.set_plan(PLAN_LOADFAIL)
    p.advance_guard(SKIP_SESSION)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 0, 'R4d 로드 실패: 요청 1·표시 0·게임은 통과')
    ck(p.ls(ADS_KEY)['debt'] == 1, 'R4d 빚 유지(다음 합법 지점)')
    ck(p.page.evaluate("() => document.getElementById('ntAdWait').hidden"), 'R4d 실패 뒤 스크림 숨김')
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1, 'R4d ★30초 백오프 안 재클릭 → 추가 요청 0(요청 총 1)')
    ck(any((e.get('params') or {}).get('reason') == 'backoff' for e in p.page.evaluate(EVT_JS) if e.get('log_name') == 'ad_guard_blocked'), 'R4d ad_guard_blocked(backoff) 계측')
    health(p, 'R4')
    p.close()


def r5(browser, url, shots, quick):
    p = Page(browser, url)
    ck(p.page.evaluate("() => document.getElementById('adSlot') === null"), 'R5 #adSlot 없음')
    ck(p.page.evaluate("() => typeof window.TossAdsSpaceKit === 'undefined'"), 'R5 배너 SDK(TossAdsSpaceKit) 로드 0')
    ck(not any('[banner]' in c[1] for c in p.console), 'R5 [banner] 로그 0')
    ck(p.page.evaluate("() => !document.querySelector('script[src*=\"titleBanner\"]')"), 'R5 배너 모듈 스크립트 0')
    n0 = len(p.groups())
    for i in range(10):
        p.lang('en' if i % 2 == 0 else 'ko')
    for i in range(30):
        p.page.click('#btnCourses')
        p.page.wait_for_function("() => !document.getElementById('scrStages').classList.contains('hidden')", timeout=4000)
        p.page.click('#btnBack1')
        p.page.wait_for_function("() => !document.getElementById('scrTitle').classList.contains('hidden')", timeout=4000)
    for i in range(20):
        p.page.evaluate('(v) => window.__setHidden(v)', i % 2 == 0)
    p.page.evaluate('() => window.__setHidden(false)')
    p.page.wait_for_timeout(300)
    ck(len(p.groups()) - n0 == 0, 'R5 ★타이틀 100회 리렌더(언어 10·화면 왕복 60·숨김 20) → 광고 요청 0')
    # 리렌더 100회 뒤에도 UI 가 «규칙대로» 남아 있는가: 보호막 pill 은 보이고, 출석 알림은 안내·행 중 «정확히 하나»만 보인다.
    shield_ok = bool(p.el('#shieldLine')) and not p.el('#shieldLine')['hidden']
    nudge_v, row_v = p.visible('#pushNudge'), p.visible('#pushRow')
    ck(shield_ok and (nudge_v != row_v), 'R5 리렌더 뒤 pill 정상 · 출석 알림은 안내/행 «하나만» (안내=%s 행=%s)' % (nudge_v, row_v))
    p.result_with_prisms()
    n1 = len(p.groups())
    # 결과 화면에서는 게임이 언어 버튼을 숨긴다(showScreen: langBtn 은 타이틀에서만). 카드 재렌더는 <html lang> 관측으로 일어나므로
    # 그 속성을 직접 20회 토글해 재렌더를 일으키고, 숨김/복귀 20회도 섞는다 — 요청 0 이어야 한다.
    for i in range(20):
        p.page.evaluate("(l) => { document.documentElement.lang = l; }", 'en' if i % 2 == 0 else 'ko')
        p.page.evaluate('(v) => window.__setHidden(v)', i % 2 == 0)
        p.page.wait_for_timeout(40)
    p.page.evaluate("() => { document.documentElement.lang = 'ko'; window.__setHidden(false); }")
    p.page.wait_for_timeout(300)
    ck(len(p.groups()) - n1 == 0, 'R5 ★결과 화면 <html lang> 20회 토글 + 숨김 20회 → 광고 요청 0')
    ck('머니 리그' in p.el('#xpromo')['text'] and '2배' in p.el('#rBonus')['text'], 'R5 재렌더 뒤 결과 카드 문구 ko 복귀 — %s' % p.el('#rBonus')['text'])
    rm = [c for c in p.console if c[0] in ('error', 'pageerror')]
    ck(not rm, 'R5 콘솔 에러 0 (%s)' % rm[:2])
    p.close()


def r6(browser, url, shots, quick):
    p = Page(browser, url, toss=False)
    ck(p.el('#pushRow')['hidden'] and p.el('#pushNudge')['hidden'], 'R6 토스 밖: 알림 행·안내 «통째로» hidden')
    ck(p.el('#shieldLine')['hidden'], 'R6 토스 밖: 보호막 pill hidden')
    p.result_with_prisms()
    ck(p.el('#rBonus')['hidden'] and p.el('#xpromo')['hidden'], 'R6 토스 밖: 결과 2배·교차추천 카드 hidden')
    ck(not [c for c in p.console if c[0] == 'pageerror'], 'R6 토스 밖 pageerror 0')
    p.close()
    p = Page(browser, url)
    hint = p.el('#pushRowH')['text']
    ck('7시 30분' in hint and '토스 앱' in hint, 'R6 힌트에 「7시 30분」·「토스 앱」 — %s' % hint)
    nd = p.el('#pushNudge')
    ck(bool(nd) and not nd['hidden'] and '출석 알림' in nd['text'], 'R6 안내 카드 노출 — %s' % (nd and nd['text']))
    ck(p.el('#pushRow')['hidden'], 'R6 ★안내가 떠 있는 동안 설정 행은 숨김(중복 CTA 0)')
    ck(p.page.evaluate('() => window.__nudgeEverVisible') is True, 'R6 대조: 기록 없는 기기에서는 안내가 «실제로» 보였다(번쩍임 감시기 생존)')
    ck(p.el('#pushNudgeGo')['h'] >= 36 and p.el('#pushNudgeX')['w'] >= 24, 'R6 안내 버튼 터치 타깃(받기 ≥36·닫기 ≥24) — %s/%s' % (p.el('#pushNudgeGo')['h'], p.el('#pushNudgeX')['w']))
    p.shot(shots, 'R6_title_push_390.png')
    p.page.click('#pushNudgeGo')
    p.page.wait_for_timeout(300)
    subs = p.page.evaluate('() => window.__pushSubs()')
    ck(len(subs) == 1, 'R6 ★받기 → requestNotificationAgreement 구독 1건')
    ck(bool(subs) and (subs[-1].get('args') or {}).get('templateCode') == PUSH_TPL, 'R6 ★templateCode == %s — %s' % (PUSH_TPL, subs and subs[-1].get('args')))
    ck('확인 중' in p.el('#pushNudgeGo')['text'] and p.el('#pushNudgeGo')['disabled'], 'R6 대기 중 안내 버튼 「확인 중」·비활성 — %s' % p.el('#pushNudgeGo')['text'])
    p.page.evaluate("() => { document.getElementById('pushNudgeGo').click(); document.getElementById('pushNudgeGo').click(); }")
    p.page.wait_for_timeout(200)
    ck(len(p.page.evaluate('() => window.__pushSubs()')) == 1, 'R6 ★연타 → 구독 «1건» 그대로(busy)')
    p.page.evaluate("() => window.__pushFire('newAgreement')")
    p.page.wait_for_timeout(500)
    ck(p.el('#pushNudge')['hidden'], 'R6 동의 뒤 안내 카드 숨김')
    ck(not p.el('#pushRow')['hidden'] and '켜짐' in p.el('#pushRowV')['text'],
       'R6 ★newAgreement → 안내가 사라진 «자리»를 설정 행이 잇는다·「켜짐」 — %s' % p.el('#pushRowV')['text'])
    ck(p.page.evaluate("() => window.__removed.filter(f => f === 'requestNotificationAgreement').length") == 1, 'R6 ★결과 뒤 브릿지 콜백 해제(removeEventListener 1)')
    kv = p.kv()
    ck(PUSH_KEY in kv and 'agreedAt' in json.loads(kv[PUSH_KEY]), 'R6 네이티브 Storage 에 %s 기록' % PUSH_KEY)
    p.shot(shots, 'R6_title_push_on_390.png')
    health(p, 'R6')
    p.close()
    p = Page(browser, url, kv=kv)
    ck('켜짐' in p.el('#pushRowV')['text'] and p.el('#pushNudge')['hidden'], 'R6 ★재시작 → 「켜짐」 유지·안내 없음(네이티브에서 복원)')
    p.page.click('#pushRowBtn')
    p.page.wait_for_timeout(200)
    p.page.evaluate("() => window.__pushFire('alreadyAgreed')")
    p.page.wait_for_timeout(300)
    ck('켜짐' in p.el('#pushRowV')['text'], 'R6 켜짐 재탭 → alreadyAgreed → 켜짐 유지')
    p.close()
    # 거부·오류는 «설정 행» 경로로 본다 — 안내를 닫은 기기(행이 보이는 상태)를 시드한다.
    dismissed_kv = {PUSH_KEY: json.dumps({'dismissedAt': 1757000000000})}
    p = Page(browser, url, kv=dismissed_kv)
    ck(not p.el('#pushRow')['hidden'] and p.el('#pushNudge')['hidden'], 'R6 안내를 닫은 기기 → 설정 행이 보인다')
    p.page.click('#pushRowBtn')
    p.page.wait_for_timeout(200)
    ck('확인 중' in p.el('#pushRowV')['text'] and p.el('#pushRowBtn')['disabled'], 'R6 행 대기 중 「확인 중」·비활성')
    p.page.evaluate("() => window.__pushFire('agreementRejected')")
    p.page.wait_for_timeout(300)
    ck('다시 켜기' in p.el('#pushRowV')['text'] and p.el('#pushNudge')['hidden'], 'R6 ★거부 → 「다시 켜기」·안내 없음')
    p.page.click('#pushRowBtn')
    p.page.wait_for_timeout(200)
    p.page.evaluate("() => window.__pushError('UNSUPPORTED_APP_VERSION')")
    p.page.wait_for_timeout(300)
    ck('업데이트' in p.el('#pushRowH')['text'] and not p.el('#pushRowBtn')['disabled'], 'R6 ★오류 → 힌트 오류 문구·행 재탭 가능 — %s' % p.el('#pushRowH')['text'])
    ck(not [c for c in p.console if c[0] == 'pageerror'], 'R6 오류 경로 pageerror 0')
    p.shot(shots, 'R6_title_push_row_390.png')
    p.close()
    p = Page(browser, url)
    p.page.click('#pushNudgeX')
    p.page.wait_for_timeout(200)
    ck(p.el('#pushNudge')['hidden'] and len(p.page.evaluate('() => window.__pushSubs()')) == 0, 'R6 ★닫기 → 안내 숨김·브릿지 0')
    ck(not p.el('#pushRow')['hidden'] and '받기' in p.el('#pushRowV')['text'], 'R6 ★닫아도 설정 행이 남는다(다시 켤 길) — %s' % p.el('#pushRowV')['text'])
    kv = p.kv()
    ck(PUSH_KEY in kv and 'dismissedAt' in json.loads(kv[PUSH_KEY]), 'R6 닫음 기록(dismissedAt)')
    p.close()
    p = Page(browser, url, kv=kv)
    ck(p.el('#pushNudge')['hidden'] and '받기' in p.el('#pushRowV')['text'], 'R6 ★재시작 → 닫은 안내 안 뜸·행은 「받기」')
    ck(p.page.evaluate('() => window.__nudgeEverVisible') is False,
       'R6 ★닫은 기기에서 안내가 «한 프레임도» 안 보였다(hydrated 게이트 — 기록 읽기 전 번쩍임 0)')
    p.close()
    # 동의한 기기도 같다 — 기록을 읽기 전에 「받기」 카드가 번쩍이면 안 된다.
    p = Page(browser, url, kv={PUSH_KEY: json.dumps({'agreedAt': 1757000000000})})
    ck(p.page.evaluate('() => window.__nudgeEverVisible') is False, 'R6 ★동의한 기기도 안내 번쩍임 0')
    ck('켜짐' in p.el('#pushRowV')['text'], 'R6 동의 기록 기기 → 행 「켜짐」')
    p.close()


def r7(browser, url, shots, quick):
    p = Page(browser, url)
    p.result_with_prisms()
    x = p.el('#xpromo')
    ck(bool(x) and not x['hidden'] and '추천' in x['text'] and '머니 리그' in x['text'] and '열기' in x['text'], 'R7 ★첫 결과 카드(추천·머니 리그·열기) — %s' % (x and x['text']))
    ck(p.el('#xpromoGo')['h'] >= 36 and p.el('#xpromoX')['w'] >= 24, 'R7 버튼 터치 타깃')
    rec = p.ls(XPROMO_KEY)
    ck(bool(rec) and rec['d'] == TODAY and rec['shown'] == 1, 'R7 기록 d=오늘·shown 1 — %s' % rec)
    ck('xpromo_impression' in p.evs(), 'R7 xpromo_impression 계측')
    p.shot(shots, 'R7_result_xpromo_390.png')
    p.page.click('#xpromoGo')
    p.page.wait_for_timeout(300)
    opens = p.page.evaluate("() => (window.__adCalls||[]).filter(m => m.type==='method' && m.functionName==='openURL').map(m => (m.args||[])[0])")
    ck(opens == [XPROMO_URL], 'R7 ★열기 → openURL(%s) 정확히 1회 — %s' % (XPROMO_URL, opens))
    ck('xpromo_click' in p.evs() and p.ls(XPROMO_KEY)['clicked'] == 1, 'R7 클릭 기록·계측')
    ck(p.ev_params('xpromo_open').get('outcome') == 'ok', 'R7 열기 결과 ok — %s' % p.ev_params('xpromo_open'))
    ck('열 수 없어요' not in p.el('#xpromo')['text'], 'R7 성공 시 실패 문구 없음')
    p.close()
    # ★무응답(unknown) — 미니앱이 «열려서» 우리 웹뷰가 백그라운드가 된 상황. 실패 문구를 띄우면 거짓 실패다.
    p = Page(browser, url)
    p.result_with_prisms()
    p.set_plan({'openSilent': True})
    p.page.click('#xpromoGo')
    p.page.wait_for_timeout(5200)
    ck(p.ev_params('xpromo_open').get('outcome') == 'unknown', 'R7 ★무응답 4s → outcome=unknown — %s' % p.ev_params('xpromo_open'))
    ck('열 수 없어요' not in p.el('#xpromo')['text'], 'R7 ★무응답에는 «실패 문구를 띄우지 않는다» — %s' % p.el('#xpromo')['text'])
    ck(p.ls(XPROMO_KEY)['clicked'] == 1, 'R7 무응답이어도 클릭 기록 1')
    p.close()
    p = Page(browser, url, ls={XPROMO_KEY: {'d': TODAY, 'shown': 1, 'clicked': 0, 'closed': 0}})
    p.result_with_prisms()
    ck(p.el('#xpromo')['hidden'], 'R7 ★오늘 이미 보인 기록 → 카드 없음')
    p.close()
    p = Page(browser, url)
    p.result_with_prisms()
    p.page.click('#xpromoX')
    p.page.wait_for_timeout(150)
    ck(p.el('#xpromo')['hidden'] and p.ls(XPROMO_KEY)['closed'] == 1, 'R7 닫기 → 숨김·closed 1')
    health(p, 'R7')
    p.close()


def r8(browser, url, shots, quick):
    dwell = 6000 if quick else 60000
    p = Page(browser, url)
    n0 = len(p.groups())
    p.page.wait_for_timeout(dwell)
    ck(len(p.groups()) - n0 == 0, 'R8 ★타이틀 %ds 체류 → 광고 요청 0' % (dwell // 1000))
    p.result_with_prisms()
    n1 = len(p.groups())
    p.page.wait_for_timeout(dwell)
    ck(len(p.groups()) - n1 == 0, 'R8 ★결과 화면 %ds 체류 → 광고 요청 0' % (dwell // 1000))
    p.close()


def r9(browser, url, shots, quick):
    for lang in ('ko', 'en'):
        for w in (375, 390, 430):
            p = Page(browser, url, save=save_base(lang=lang), width=w, ls=ADS_SEED)
            bp = p.el('#btnPlay')
            ck(bp['top'] >= 0 and bp['bottom'] <= 844, 'R9 [%s·%d] 「시작하기」 첫 화면 안 (top=%s bottom=%s)' % (lang, w, bp['top'], bp['bottom']))
            nudge_v, row_v = p.visible('#pushNudge'), p.visible('#pushRow')
            ck(not p.el('#shieldLine')['hidden'] and nudge_v and not row_v,
               'R9 [%s·%d] 타이틀 신규 요소: 보호막 pill + 출석 알림 «안내 하나»(행은 숨김) — 안내=%s 행=%s' % (lang, w, nudge_v, row_v))
            health(p, 'R9 [%s·%d] 타이틀' % (lang, w))
            p.shot(shots, 'R9_title_%s_%d.png' % (lang, w))
            if w == 390:
                p.shot(shots, 'R9_title_%s_%d_full.png' % (lang, w), full=True)
            p.result_with_prisms()
            ck(not p.el('#rBonus')['hidden'] and not p.el('#xpromo')['hidden'], 'R9 [%s·%d] 결과 카드 2종 노출' % (lang, w))
            health(p, 'R9 [%s·%d] 결과' % (lang, w))
            p.shot(shots, 'R9_result_%s_%d.png' % (lang, w))
            if lang == 'en' and w == 390:
                p.set_plan(PLAN_OK)
                p.page.click('#rBonusGo')
                p.page.wait_for_function("() => document.getElementById('rBonus').classList.contains('done')", timeout=10000)
                p.shot(shots, 'R9_result_en_done_390.png')
                health(p, 'R9 [en·390] 결과(2배 완료)')
            p.close()


def rc(browser, url, shots, quick):
    """RC — Codex GPT-6 Astra 적대적 리뷰(2026-09-10 13:43 부분 실행)가 «메모리 실행»으로 잡은 결함 3건의 재현·회귀 + 홀드 해제 공백."""
    # ── RC1 저장 실패 → 보호막이 «매 충돌»을 먹는가 (원문: 「저장 실패 뒤 보호막 소모가 4회 연속 true 를 반환」) ──
    p = Page(browser, url, ls={LEDGER_KEY: ledger(shield=1, armed=True)}, block_ls=LEDGER_KEY)
    ck(p.page.evaluate("() => { try { localStorage.setItem('%s', '1'); return false; } catch (e) { return true; } }" % LEDGER_KEY),
       'RC1 대조: 원장 키 저장이 «실제로» 막혔다(quota 재현)')
    s = p.el('#shieldLine')
    ck(bool(s) and not s['hidden'] and 'ready' in s['cls'], 'RC1 준비된 보호막 pill 노출 — %s' % (s and s['text']))
    p.page.evaluate("() => document.getElementById('btnPlay').click()")
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    p.wait_offer_or_result(35000)   # 첫 충돌은 무효 → 불씨 3개를 다 잃어야 판이 끝난다
    n_consume = p.evs().count('shield_consume')
    ck(n_consume == 1, 'RC1 ★저장이 실패해도 보호막 소모는 «1회»뿐 (실측 %d회) — 메모리 래치' % n_consume)
    ck(p.offer_open() or p.screen('scrResult'), 'RC1 판이 «정상적으로» 끝났다(무한 보호막 아님) — %s' % p.diag())
    p.close()

    # ── RC2 중복 loaded → 표시 호출 2회? (원문: 「리워드의 중복 loaded 는 광고 표시를 2회 호출」) ──
    p = Page(browser, url)
    plan = dict(PLAN_OK)
    plan['loadTwice'] = True
    p.set_plan(plan)
    p.page.click('#shieldLine')
    p.page.wait_for_function("() => document.getElementById('shieldLine').classList.contains('ready')", timeout=10000)
    p.page.wait_for_timeout(400)
    ck(p.req_count('loadFullScreenAd', AD_SHIELD) == 1, 'RC2 로드 요청 1회')
    ck(p.req_count('showFullScreenAd', AD_SHIELD) == 1,
       'RC2 ★중복 loaded 가 와도 «표시 호출 1회» (실측 %d회) — 헛요청 0' % p.req_count('showFullScreenAd', AD_SHIELD))
    ck(p.ls(LEDGER_KEY)['n']['shield'] == 1, 'RC2 지급도 1회')
    p.close()

    # ── RC3 2배 지급이 «누른 판»의 값인가 (원문: 「전역 info 를 읽어 화면 전환 중 오지급 가능」) ──
    p = Page(browser, url)
    n1 = p.result_with_prisms()
    ck(n1 > 0, 'RC3 첫 판 프리즘 %d' % n1)
    # 보상이 «늦게» 오는 광고 — 그 사이에 다음 판을 끝내 전역 info 를 갈아치운다.
    p.set_plan({'show': [{'t': 40, 'e': {'type': 'requested'}}, {'t': 120, 'e': {'type': 'show'}},
                         {'t': 6000, 'e': {'type': 'userEarnedReward', 'data': {'unitType': 'reward', 'unitAmount': 1}}},
                         {'t': 6100, 'e': {'type': 'dismissed'}}]})
    p.page.click('#rBonusGo')
    p.page.wait_for_timeout(700)
    # 광고가 도는 «동안» 게임이 다음 판의 결과를 알린다 — 게임이 쏘는 것과 «같은» 이벤트를 그대로 넣는다(결정적 대조).
    n2 = n1 + 99
    p.page.evaluate(
        "(n) => document.dispatchEvent(new CustomEvent('nt:result-shown', {detail:{collected:n,total:n,win:false,course:0,endless:false,meters:1,score:1,stars:0}}))",
        n2)
    p.page.wait_for_timeout(200)
    ck(n2 != n1, 'RC3 광고 중 도착한 다음 판의 프리즘 %d ≠ 첫 판 %d (대조가 성립)' % (n2, n1))
    ck(p.wait_ev('double_grant', 12), 'RC3 늦은 보상이 지급됐다')
    g = p.ev_params('double_grant')
    ck(g.get('n') == n1, 'RC3 ★지급 금액 = «버튼을 누른 판»의 %d (실측 %s) — 전역 info 오지급 없음' % (n1, g.get('n')))
    ck(('+%d' % n1) in p.el('#rBonus')['text'], 'RC3 완료 문구도 스냅샷 값 — %s' % p.el('#rBonus')['text'])
    p.close()

    # ── RC4 홀드가 «영구히» 남지 않는가 (리뷰 지적: 「2배 완료 뒤 다음 결과에서 전면형이 다시 가능한지 검사 안 함」) ──
    p = Page(browser, url, ls=ADS_SEED, kv=ADS_KV)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.page.click('#rBonusGo')
    p.page.wait_for_function("() => document.getElementById('rBonus').classList.contains('done')", timeout=10000)
    p.advance_guard(SKIP_SESSION)   # 세션 가드를 걷어내 «홀드»만 남긴다
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'RC4 2배를 본 결과 화면에서는 전면형 요청 0')
    p.page.evaluate('() => window.__diag.lose()')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(300)
    ck(p.ls(ADS_KEY)['debt'] == 1, 'RC4 빚 유지 — %s' % p.ls(ADS_KEY))
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RC4 ★«다음» 결과 화면에서는 전면형이 다시 뜬다(홀드 해제, 요청 1 = 표시 1) — %s' % p.groups())
    ck(p.ls(ADS_KEY)['debt'] == 0, 'RC4 표시 뒤 빚 소비')
    health(p, 'RC4')
    p.close()


def rg(browser, url, shots, quick):
    """RG — 전면형 «정책 가드» 3종(세션 60초 · 10분 간격 · 일 3회). Partner 결정 ①, 레인 A 와 같은 판정 기준.
    ★검사마다 «대조쌍»이다: 한 가지 조건만 바꿔 결과가 뒤집히는 것을 보인다(요청 0 ↔ 요청 1).
      그래야 「요청 0」이 «가드가 막아서»인지 «배관이 죽어서»인지 갈린다."""
    now_ms = int(time.time() * 1000)

    # ── RG1 세션 60초 : 안 → 0 / 밖 → 1 ────────────────────────────────────────
    ls, kv = ads_seed(plays=1, debt=1)
    p = Page(browser, url, ls=ls, kv=kv)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'RG1 ★세션 시작 60초 «안» → 전면형 요청 0')
    ck('session_start' in p.guard_reasons(), 'RG1 차단 사유 = session_start (%s)' % p.guard_reasons())
    ck(p.ls(ADS_KEY)['debt'] == 1, 'RG1 빚 유지(다음 합법 지점으로 미룬다)')
    ck(p.advance_guard(SKIP_SESSION) > 0, 'RG1 가드 시계 훅 동작')
    p.page.evaluate('() => window.__diag.lose()')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(200)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RG1 ★대조: 60초를 넘기면 «요청 1 = 표시 1» — %s' % p.groups())
    a = p.ls(ADS_KEY)
    ck(a['shownToday'] == 1 and a['lastShownAt'] > 0 and a['shownDay'] == TODAY,
       'RG1 표시 기록이 저장된다(간격·일 상한의 근거) — %s' % a)
    p.close()

    # ── RG2 10분 간격 : 안 → 0 / 밖 → 1 ────────────────────────────────────────
    ls, kv = ads_seed(plays=1, debt=1, shown_today=1, last_shown_at=now_ms - 1000)
    p = Page(browser, url, ls=ls, kv=kv)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)          # 세션 가드는 걷어낸다 — 이 검사는 «간격»만 잰다
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'RG2 ★직전 표시로부터 10분 «안» → 전면형 요청 0')
    ck('interval' in p.guard_reasons(), 'RG2 차단 사유 = interval (%s)' % p.guard_reasons())
    p.advance_guard(SKIP_GAP)
    p.page.evaluate('() => window.__diag.lose()')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(200)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RG2 ★대조: 10분을 넘기면 «요청 1 = 표시 1» — %s' % p.groups())
    ck(p.ls(ADS_KEY)['shownToday'] == 2, 'RG2 오늘 표시 수 2 로 누적 — %s' % p.ls(ADS_KEY))
    p.close()

    # ── RG3 일 3회 : 3회째 이후 → 0 / 2회면 → 1 ────────────────────────────────
    ls, kv = ads_seed(plays=1, debt=1, shown_today=3, last_shown_at=0)
    p = Page(browser, url, ls=ls, kv=kv)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0, 'RG3 ★오늘 3회를 채웠으면 → 전면형 요청 0')
    ck('daily_cap' in p.guard_reasons(), 'RG3 차단 사유 = daily_cap (%s)' % p.guard_reasons())
    ck(p.ls(ADS_KEY)['debt'] == 1, 'RG3 빚 유지(내일로 미룬다)')
    p.close()
    ls, kv = ads_seed(plays=1, debt=1, shown_today=2, last_shown_at=0)
    p = Page(browser, url, ls=ls, kv=kv)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RG3 ★대조: 2회까지는 «요청 1 = 표시 1»(3회째) — %s' % p.groups())
    ck(p.ls(ADS_KEY)['shownToday'] == 3, 'RG3 3회로 누적 — %s' % p.ls(ADS_KEY))
    p.close()

    # ── RG4 어제 기록은 오늘로 넘어오지 않는다(자정 경계) ────────────────────────
    ls, kv = ads_seed(plays=1, debt=1, shown_today=3, last_shown_at=now_ms - 3 * 3600 * 1000, day='2020-01-01')
    p = Page(browser, url, ls=ls, kv=kv)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)
    p.advance_guard(SKIP_GAP)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    ck(p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RG4 ★어제 3회 기록은 오늘 상한에 들어가지 않는다(표시 1) — %s' % p.groups())
    ck(p.ls(ADS_KEY)['shownDay'] == TODAY and p.ls(ADS_KEY)['shownToday'] == 1, 'RG4 오늘 날짜로 새로 세기 시작 — %s' % p.ls(ADS_KEY))
    p.close()

    # ── RG5 표기 정확성 — 「하루 3번」이 무엇에 걸리는지 화면이 말한다 ────────────
    p = Page(browser, url, ls={LEDGER_KEY: ledger(revive=3)})
    s = p.el('#shieldLine')
    ck('보호막' in s['text'] and '광고 보상' not in s['text'],
       'RG5 ★pill 상한 문구가 «보호막»만 말한다(전체 광고를 다 받았다고 말하지 않는다) — %s' % s['text'])
    p.result_with_prisms()
    rb = p.el('#rBonus')['text']
    ck('하루 3번' in rb and '이어하기' in rb and '보호막' in rb and '2배' in rb,
       'RG5 ★결과 카드가 «무엇이 합쳐 하루 3번인지» 이름을 댄다 — %s' % rb)
    ck(rb.count('·') <= 1, 'RG5 카피 규율: 한 줄 가운뎃점 2개 금지 (실측 %d개)' % rb.count('·'))
    p.close()


ANON_KEY = 'neon:localAnonId'


def ri(browser, url, shots, quick):
    """RI — 자체 생성 기기 식별자(neon:localAnonId) 를 «만들지도 남기지도» 않는다(2026-09-10 제거).
    ★옛 코드는 토스 키를 못 받으면 `local-<uuid>` 를 만들어 네이티브·localStorage 에 영구 저장했다.
      그 값을 읽는 곳이 «0건»이라 고지 대신 제거했다. 여기서 그 제거를 실행으로 증명한다."""
    # RI1 토스 키를 «못 받는» 상황 → 자체 ID 를 만들지 않는다
    p = Page(browser, url, no_identity=True)
    ck(p.screen('scrTitle'), 'RI1 토스 키 없이도 앱이 정상 부팅한다')
    ck(p.page.evaluate("() => localStorage.getItem('%s')" % ANON_KEY) is None,
       'RI1 ★localStorage 에 자체 식별자 «없음»')
    ck(ANON_KEY not in p.kv(), 'RI1 ★네이티브 저장소에도 «없음» — %s' % [k for k in p.kv() if k.startswith('neon:')])
    ck(any(k.startswith('neon:') for k in p.kv()),
       'RI1 대조: 다른 neon: 키는 저장된다(저장 경로가 살아 있다 — 「없음」이 배관 사망이 아니다)')
    ck(not [c for c in p.console if c[0] == 'pageerror'], 'RI1 pageerror 0')
    p.close()

    # RI2 옛 값이 남아 있던 기기 → 부팅 때 «파기»된다
    old = 'local-11111111-2222-3333-4444-555555555555'
    p = Page(browser, url, no_identity=True, raw_ls={ANON_KEY: old}, kv={ANON_KEY: old})
    ck(p.page.evaluate("() => localStorage.getItem('%s')" % ANON_KEY) is None,
       'RI2 ★옛 로컬 식별자가 localStorage 에서 지워졌다')
    ck(ANON_KEY not in p.kv(), 'RI2 ★네이티브 저장소에서도 지워졌다')
    p.close()

    # RI3 토스 밖(브릿지 없음) → 웹 shim 도 자체 ID 를 만들지 않는다
    p = Page(browser, url, toss=False, raw_ls={ANON_KEY: old})
    ck(p.page.evaluate("() => localStorage.getItem('%s')" % ANON_KEY) is None,
       'RI3 ★토스 밖에서도 자체 식별자를 만들지 않고 옛 값을 지운다')
    ck(not [c for c in p.console if c[0] == 'pageerror'], 'RI3 pageerror 0')
    p.close()


def shield_n(p):
    """원장에 적힌 오늘 보호막 지급 횟수. 원장이 아직 없으면 0."""
    led = p.ls(LEDGER_KEY)
    return ((led or {}).get('n') or {}).get('shield', 0)


def rd(browser, url, shots, quick):
    """RD — Codex(GPT-6 Astra · xhigh) 22:18 적대적 리뷰 10건의 «수정 회귀».
    ★각 항목은 「고쳤다」가 아니라 「옛 결함을 재현하는 순서를 그대로 태워도 안 난다」를 본다.
      가능한 곳마다 «대조쌍»을 붙인다 — 조건 하나만 되돌리면 결과가 뒤집혀야 「배관이 죽어서 0」이 아니다."""

    # ── RD1 (P1-1) 로딩 중 화면을 떠나면 «표시하지 않는다» ───────────────────────────
    #   옛 결함: 보호막 탭 → 로딩 중 시작하기 → loaded 도착 → 게임 위에 광고가 떴다(표시 1회).
    plan_slow = dict(PLAN_OK)
    plan_slow['loadDelay'] = 2500
    p = Page(browser, url)
    p.set_plan(plan_slow)
    p.page.click('#shieldLine')
    p.page.wait_for_timeout(300)
    ck(p.req_count('loadFullScreenAd', AD_SHIELD) == 1, 'RD1 탭 뒤 보호막 로드 요청 1회(요청은 «보일 때»가 아니라 «누를 때»)')
    ck(p.req_count('showFullScreenAd', AD_SHIELD) == 0, 'RD1 아직 loaded 전이라 표시 0')
    p.page.evaluate("() => document.getElementById('btnPlay').click()")
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=6000)
    p.page.wait_for_timeout(2800)   # 늦은 loaded 가 도착하고도 남는 시간
    ck(p.req_count('showFullScreenAd', AD_SHIELD) == 0,
       'RD1 ★게임이 시작된 뒤 도착한 loaded 로는 광고를 «표시하지 않는다» (실측 표시 %d회)' % p.req_count('showFullScreenAd', AD_SHIELD))
    ck(shield_n(p) == 0, 'RD1 이탈한 요청은 지급도 0 (실측 %d)' % shield_n(p))
    ck('left_screen' in [(e.get('params') or {}).get('reason') for e in p.page.evaluate(EVT_JS)]
       or 'left_screen' in json.dumps(p.page.evaluate(EVT_JS), ensure_ascii=False),
       'RD1 이탈 사유가 기록된다(조용히 삼키지 않는다)')
    p.close()

    # RD1 대조 — 화면을 «떠나지 않으면» 같은 늦은 loaded 로 정상 표시된다(느린 로드가 원인이 아니다)
    p = Page(browser, url)
    p.set_plan(plan_slow)
    p.page.click('#shieldLine')
    p.page.wait_for_timeout(3200)
    ck(p.req_count('showFullScreenAd', AD_SHIELD) == 1,
       'RD1 ★대조: 타이틀에 그대로 있으면 늦은 loaded 로도 «표시 1회» — %s' % p.groups())
    ck(shield_n(p) == 1, 'RD1 대조: 지급 1회')
    p.close()

    # ── RD2 (P1-2) 두 저장소가 어긋나도 «가드가 되감기지 않는다» ─────────────────────
    #   옛 결함: 네이티브(오늘 2회·1시간 전)만 골라 로컬(오늘 3회·1초 전)을 버려 상한이 풀렸다.
    now_ms = int(time.time() * 1000)
    ls_hi, _ = ads_seed(plays=1, debt=1, shown_today=3, last_shown_at=now_ms - 1_000)      # 로컬 = 오늘 3회
    _, kv_lo = ads_seed(plays=1, debt=1, shown_today=2, last_shown_at=now_ms - 3_600_000)  # 네이티브 = 오늘 2회
    p = Page(browser, url, ls=ls_hi, kv=kv_lo)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    p.page.wait_for_timeout(300)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0,
       'RD2 ★한쪽 저장소만 골라 상한을 되감지 않는다 — 전면형 요청 0 (실측 %d)' % p.req_count('loadFullScreenAd', AD_INTER))
    # 1차 — 간격: «1초 전»은 로컬에만 있다. 네이티브(1시간 전)만 봤다면 여기서 통과해 버린다.
    ck('interval' in p.guard_reasons(),
       'RD2 ★두 저장소의 마지막 표시 시각 중 «늦은 쪽»이 이긴다 — 사유 interval (%s)' % p.guard_reasons())
    # 2차 — 일 상한: 간격까지 넘겨 놓고도 막혀야 한다. 오늘 3회도 로컬에만 있는 값이다.
    p.advance_guard(SKIP_GAP)
    p.page.evaluate('() => window.__diag.lose()')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(200)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    p.page.wait_for_timeout(300)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 0,
       'RD2 ★간격을 넘겨도 요청 0 (실측 %d)' % p.req_count('loadFullScreenAd', AD_INTER))
    ck('daily_cap' in p.guard_reasons(),
       'RD2 ★두 저장소의 오늘 횟수 중 «많은 쪽»이 이긴다 — 사유 daily_cap (%s)' % p.guard_reasons())
    p.close()

    # RD2 대조 — 양쪽 다 0회면 같은 순서로 «요청 1 = 표시 1»
    ls0, kv0 = ads_seed(plays=1, debt=1, shown_today=0, last_shown_at=0)
    p = Page(browser, url, ls=ls0, kv=kv0)
    p.result_with_prisms()
    p.set_plan(PLAN_OK)
    p.advance_guard(SKIP_SESSION)
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    p.page.wait_for_timeout(400)
    ck(p.req_count('loadFullScreenAd', AD_INTER) == 1 and p.req_count('showFullScreenAd', AD_INTER) == 1,
       'RD2 ★대조: 상한이 남아 있으면 «요청 1 = 표시 1» — %s' % p.groups())
    p.close()

    # ── RD3 (P1-3) 늦은 보상 + 재시도가 겹쳐도 보호막은 «1회» ────────────────────────
    p = Page(browser, url)
    p.set_plan({'show': [{'t': 40, 'e': {'type': 'requested'}}, {'t': 120, 'e': {'type': 'show'}},
                         {'t': 220, 'e': {'type': 'dismissed'}},
                         {'t': 3200, 'e': {'type': 'userEarnedReward', 'data': {'unitType': 'reward', 'unitAmount': 1}}}]})
    p.page.click('#shieldLine')
    p.page.wait_for_timeout(800)
    ck(shield_n(p) == 0, 'RD3 첫 광고는 보상 없이 닫혔다 — 아직 0회 (실측 %d)' % shield_n(p))
    p.set_plan(PLAN_OK)
    p.page.evaluate("() => document.getElementById('shieldLine').click()")   # 재시도(막혀 있어도 무해)
    p.page.wait_for_timeout(3400)   # 두 번째 보상 + 첫 광고의 «늦은» 보상이 모두 도착하고 남는 시간
    n_grant = p.evs().count('shield_grant')
    ck(shield_n(p) <= 1 and n_grant <= 1,
       'RD3 ★늦은 보상과 재시도가 겹쳐도 보호막 지급은 «1회 이하» (원장 %d회 · 이벤트 %d회) — 요청 %d회'
       % (shield_n(p), n_grant, p.req_count('loadFullScreenAd', AD_SHIELD)))
    ck(p.el('#shieldLine')['hidden'] is False, 'RD3 pill 은 계속 살아 있다(무응답 아님) — %s' % p.el('#shieldLine')['text'])
    p.close()

    # ── RD4 (P2-6) 백오프 중 재탭이 «시도 기회를 먹지 않는다» ────────────────────────
    p = Page(browser, url)
    p.result_with_prisms()
    p.set_plan(PLAN_LOADFAIL)
    p.page.click('#rBonusGo')
    p.page.wait_for_timeout(700)
    ck(p.req_count('loadFullScreenAd', AD_DOUBLE) == 1, 'RD4 첫 시도는 SDK 까지 갔고 실패했다')
    p.page.evaluate("() => document.getElementById('rBonusGo').click()")
    p.page.wait_for_timeout(500)
    ck(p.req_count('loadFullScreenAd', AD_DOUBLE) == 1,
       'RD4 백오프 중에는 SDK 요청이 안 나간다(요청 1 유지 · 실측 %d)' % p.req_count('loadFullScreenAd', AD_DOUBLE))
    ck(p.visible('#rBonusGo'),
       'RD4 ★요청 전 차단은 시도 횟수를 먹지 않는다 — 버튼이 남아 있다 (%s)' % (p.el('#rBonus') or {}).get('text'))
    p.close()

    # ── RD5 (P2-8) 저장이 실패해도 닫은 교차추천은 «그날 다시 안 뜬다» ───────────────
    p = Page(browser, url, block_ls=XPROMO_KEY)
    ck(p.page.evaluate("() => { try { localStorage.setItem('%s','1'); return false; } catch (e) { return true; } }" % XPROMO_KEY),
       'RD5 대조: 교차추천 키 저장이 «실제로» 막혔다')
    p.result_with_prisms()
    p.page.wait_for_timeout(250)
    ck(p.visible('#xpromo'), 'RD5 첫 결과에서 추천 카드 노출')
    p.page.click('#xpromoX')
    p.page.wait_for_timeout(200)
    ck(not p.visible('#xpromo'), 'RD5 닫으면 사라진다')
    p.page.click('#btnRetry')
    p.page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)
    p.page.evaluate('() => window.__diag.lose()')
    p.page.wait_for_selector('#scrResult:not(.hidden)', timeout=8000)
    p.page.wait_for_timeout(300)
    ck(not p.visible('#xpromo'),
       'RD5 ★저장이 실패해도 «다음» 결과 화면에서 다시 뜨지 않는다 — 메모리 래치')
    ck(p.evs().count('xpromo_impression') == 1, 'RD5 노출 기록도 1회 (실측 %d)' % p.evs().count('xpromo_impression'))
    p.close()

    # ── RD6 (P2-7) 토스 키 «성공» 경로에서도 옛 자체 식별자를 지운다 ────────────────
    old = 'local-aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'
    p = Page(browser, url, raw_ls={ANON_KEY: old}, kv={ANON_KEY: old})   # no_identity 를 «주지 않는다» = 키 확보 성공
    ck(p.page.evaluate("() => localStorage.getItem('%s')" % ANON_KEY) is None,
       'RD6 ★토스 키를 «받은» 경로에서도 옛 자체 식별자가 localStorage 에서 지워진다')
    ck(ANON_KEY not in p.kv(), 'RD6 ★네이티브 저장소에서도 지워진다 — %s' % [k for k in p.kv() if k.startswith('neon:')])
    ck(any(k.startswith('neon:') for k in p.kv()), 'RD6 대조: 다른 neon: 키는 남아 있다(전체 삭제가 아니다)')
    p.close()

    # ── RD7 (P2-4) 늦은 초기 조회가 «방금 켠 동의»를 덮지 않는다 ────────────────────
    p = Page(browser, url, kv={PUSH_KEY: json.dumps({})},
             init_js="window.__slowGet = %s;" % json.dumps({PUSH_KEY: 1600}))
    p.page.evaluate("() => document.getElementById('pushRowBtn').click()")
    p.page.wait_for_timeout(200)
    fired = p.page.evaluate("() => window.__pushFire('newAgreement')")
    ck(bool(fired and fired.get('ok')), 'RD7 초기 조회가 «도는 동안» 동의창을 띄워 동의를 마쳤다')
    p.page.wait_for_timeout(2200)   # 늦은 «옛» 조회 결과가 도착하고도 남는 시간
    ck((p.el('#pushRowV') or {}).get('text') == '켜짐',
       'RD7 ★늦게 도착한 옛 조회 결과가 「켜짐」을 되돌리지 않는다 (실측 %s)' % (p.el('#pushRowV') or {}).get('text'))
    ck(not p.visible('#pushNudge'), 'RD7 ★안내 카드도 다시 뜨지 않는다')
    p.close()

    # ── RD8 (P2-5) 안내 카드에서 난 오류가 «보이는 쪽»에 뜬다 ──────────────────────
    p = Page(browser, url)
    ck(p.visible('#pushNudge') and not p.visible('#pushRow'), 'RD8 1회 안내 노출(설정 행은 숨김)')
    p.page.click('#pushNudgeGo')
    p.page.wait_for_timeout(200)
    ck(bool(p.page.evaluate("() => window.__pushError('UNSUPPORTED_APP_VERSION')")), 'RD8 동의창이 오류로 끝났다')
    p.page.wait_for_timeout(300)
    sub = p.el('#pushNudgeS') or {}
    ck('불러오지 못했어요' in (sub.get('text') or ''),
       'RD8 ★오류가 «보이는 안내»에 그대로 뜬다 — %s' % sub.get('text'))
    ck('err' in (sub.get('cls') or ''), 'RD8 오류 표시가 강조된다 (%s)' % sub.get('cls'))
    p.close()


SCENARIOS = [('R0', r0), ('R1', r1), ('R2', r2), ('R3', r3), ('R4', r4), ('R5', r5), ('R6', r6), ('R7', r7), ('R8', r8), ('R9', r9), ('RC', rc), ('RD', rd), ('RG', rg), ('RI', ri)]


def run(url, shots, quick, only):
    with open_browser() as (_pw, browser):
        for name, fn in SCENARIOS:
            if only and name not in only:
                continue
            print('\n── %s ──' % name, flush=True)
            try:
                fn(browser, url, shots, quick)
            except Exception as e:  # 한 시나리오의 예외가 나머지를 막지 않는다 — 예외는 FAIL 로 기록
                ck(False, '%s 예외: %s\n%s' % (name, str(e).splitlines()[0][:200], traceback.format_exc()[-800:]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ait', default=None)
    ap.add_argument('--shots', default=None)
    ap.add_argument('--quick', action='store_true')
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
    src = extract_web(a.ait) if a.ait else DIST
    if not os.path.isfile(os.path.join(src, 'index.html')):
        print('index.html 이 없다. 먼저: npx vite build --mode toss  (또는 --ait <file.ait>)')
        sys.exit(2)
    root = prepare_serving_copy(src)
    srv, url = serve(root)
    print('[verify_reward_headless] src=%s url=%s today(KST)=%s' % (src, url, TODAY))
    t0 = time.time()
    only = set(x.strip() for x in a.only.split(',') if x.strip())
    try:
        run(url, a.shots, a.quick, only)
    finally:
        srv.shutdown()
    if errs:
        print('\n=== FAIL %d ===' % len(errs))
        print('\n'.join(errs))
    print('\nRESULT: %s (pass %d / fail %d) in %.0fs' % ('OK' if not errs else 'FAILED', len(notes), len(errs), time.time() - t0))
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
