# -*- coding: utf-8 -*-
"""
.ait 프로모션 훅 검사기 — 네온 스레드 「화음 종극 도전하기」 300원 · 「최후의 실 도전하기」 500원 (+기존 「레이저 주조소 클리어」 200원) (2026-08-29)
«0건은 부재의 증거가 아니다» — L2 양성대조 내장.

  python scripts/ait_scan_promo.py <file.ait> --mode canon
  python scripts/ait_scan_promo.py <file.ait> --mode testonly

  검사표                                              canon        testonly
    __PROMOTION_CODE__ (bare, TEST_ 미접두)       >=1          == 0
    __PROMOTION_CODE__ (bare, TEST_ 미접두)       >=1          == 0
    TEST_01M16R                                         == 0         >=2
    기존 __PROMOTION_CODE__                       index.html bare 1 / TEST_ 0     index.html TEST_ 1 (관행: -18 과 동일)
    PROMO_ENTER_COURSES                                  {12,15}      null(순서 모드: 세션 첫 플레이=harmonic, 둘째=lastThread)
    PROMO_IGNORE_PRIOR                                   false        true
    data-promo-*-amount 200/300/500/50                   각 == 1      각 == 1
    __PROMOTION_CODE__ (skins10, bare)           >=1          == 0   / TEST_01M1DT >=1
    data-promo-skins10-need                              == "10"      == "1"
    data-promo-skins10-ignore-prior (소급 차단 해제)        == "0"       == "1"
    promoNotifySkins( (정의+부팅+buildSkins+showResult)      == 4         == 4
    promoNotifySkins(1) (부팅 소급 기준선 신호)          == 1         == 1
    data-share-module-id (친구 공유, 게임 내 재화)        == 1         == 1
    data-share-prisms="500" · id="shareLine"            각 == 1      각 == 1
    contactsViral · sendViral (완료 판정)                각 >= 1      각 >= 1
    __ntPromoSkins                                       >=2 (game js + assets)
    grantPromotionReward (web/assets)                    >=1          >=1
    __ntPromoCourseEnter / __ntPromoBaseline             각 >=2 (game js + assets)
    __ntPromoCourseClear (기존 훅)                        >=2
    neon:promo.v1: (코드별 키) · neonthread.promo.v1 (기존 키 보존)   각 >=1
    부팅 경로 grant 0(정적 대리): promoNotifyEnter( 호출 == 2(정의+startRun) · promoNotifyBaseline(); == 1
    광고 지면 ID 3종 == 라이브(20260826-16)               동일         동일   (-17 홀드 지면 XXXXXXXX 는 0건이어야)

  함정 대응
    trap 1: .ait 은 프리앰블(AITBUNDL 매니페스트) + zip → raw grep 무효. PK 오프셋부터 풀어서 본다.
    trap 2: `TEST_` 만 찾으면 광고 SDK 의 TEST_MODE 가 잡힌다 → `TEST_01M16R`/`TEST_01M0X` 로 찾는다.
    trap 3: TEST_ 코드는 bare 코드를 «포함»한다 → bare 카운트는 (?<!TEST_) 로 센다.
    trap 4: RN 번들은 «셸»이라 앱 로직이 없다 → web/ 를 본다. 그래도 전 엔트리를 훑는다.
    trap 5: 검사기 자체가 죽어 있을 수 있다 → L2: 실제 .ait 를 «변조한 가짜 zip»을 같은 함수에 태워
            불합격이 나는지(양성), 원본은 통과하는지(음성) 본다.
    trap 6: 산출물 game js 는 terser(compress:false, mangle:false) 라 이름은 살고 공백만 빠질 수 있다 → 정규식은 공백 허용.
"""
import io
import re
import sys
import zipfile

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

LASER = '__PROMOTION_CODE__'
HARM = '__PROMOTION_CODE__'
LAST = '__PROMOTION_CODE__'
SK10 = '__PROMOTION_CODE__'
SHARE_MODULE = 'd6ade5e3-0930-47ab-9a9c-a0d0d3304298'
TEST_NEW = 'TEST_01M16R'
BARE_HARM = re.compile(r'(?<!TEST_)' + HARM)
BARE_LAST = re.compile(r'(?<!TEST_)' + LAST)
BARE_LASER = re.compile(r'(?<!TEST_)' + LASER)
BARE_SK10 = re.compile(r'(?<!TEST_)' + SK10)
TEST_SK10 = 'TEST_' + SK10
# terser 는 속성 문자열을 안 건드리지만, 혹시 모를 공백 변동을 흡수한다.
NEED_RE = re.compile(r'data-promo-skins10-need\s*=\s*"(\d+)"')
IGN_RE = re.compile(r'data-promo-skins10-ignore-prior\s*=\s*"(\d+)"')
ENTER_RE = re.compile(r'const PROMO_ENTER_COURSES\s*=\s*(null|\{\s*\d+\s*:\s*"harmonic"\s*,\s*\d+\s*:\s*"lastThread"\s*\})\s*;')
PRIOR_RE = re.compile(r'const PROMO_IGNORE_PRIOR\s*=\s*(true|false)\s*;')
AD_RE = re.compile(r'ait\.v2\.live\.[0-9a-f]{16}')
# 라이브 20260826-16(deploymentId 01a03a1a-…) 지면. 근거: -16 과 같은 소스에서 2분 뒤 빌드된 -18(TESTONLY) web/ 실측
# + 콘솔 iaa_placement_group_list(2026-08-29) 이름 대조. -17(01a03c6e, 「이미지 강조형 배너: 홀드」, 미출시)의
# XXXXXXXXXXXXXXXX 는 «라이브가 아니다».
LIVE_ADS = {
    'ait.v2.live.XXXXXXXXXXXXXXXX',  # 전면형(interstitial) — web/assets
    'ait.v2.live.XXXXXXXXXXXXXXXX',  # 스킨 해금 리워드 — web/assets
    # (2026-09-10) 'ait.v2.live.XXXXXXXXXXXXXXXX' 시작화면하단 배너 «제거» — 아래 REMOVED_ADS 로 이동(0건 필수)
}
# -- 2026-08-31 추가 승인 (Partner) ---------------------------------------------
# 부활 리워드 지면. Partner 가 오늘 토스 콘솔에서 직접 생성한 정식 지면이다
# (REWARDED, 보상 단위 부활권 1). src/reviveAd.ts 의 REVIVE_AD_GROUP_ID 정본과 같아야 한다.
# * 묱(tools/scan_ads.mjs)과 같은 엄격도로 넣는다 -- 목록에 있음만이 아니라
#   번들 내 등장 횟수까지 1회로 고정한다. 지면ID 는 파일 한 곳에만 있어야 하므로
#   2회 이상 나오면 복사됐다는 뜻이고, 0회면 트리셰이킹으로 배선이 끊겼다는 뜻이다.
# -- 2026-09-10 추가 (레인 C, Partner 콘솔 생성) ------------------------------------
# 시작 보호막(unitType 보호막) · 결과 보상 2배(unitType 2배권). 각각 src/shieldAd.ts · src/resultBonus.ts 의 상수 하나.
NEW_ADS = {
    'ait.v2.live.XXXXXXXXXXXXXXXX': '부활 1회 리워드 - src/reviveAd.ts',
    'ait.v2.live.XXXXXXXXXXXXXXXX': '시작 보호막 리워드 - src/shieldAd.ts (2026-09-10)',
    'ait.v2.live.XXXXXXXXXXXXXXXX': '결과 보상 2배 리워드 - src/resultBonus.ts (2026-09-10)',
}
LIVE_ADS_ALL = LIVE_ADS | set(NEW_ADS)
# -- 2026-09-10 제거 지면 (Codex 전략 2-4 「두 배너는 제거한다」) — 번들 어디에도 0건이어야 한다 ---------
REMOVED_ADS = {
    'ait.v2.live.XXXXXXXXXXXXXXXX': '시작화면 하단 배너(09-04 이후 0원) — index.html #adSlot·src/titleBanner.ts 제거',
    'ait.v2.live.XXXXXXXXXXXXXXXX': '패널 스크롤 배너(-17 홀드, 누적 노출 0) — 원래 번들에 없었다',
}
# 토스 푸시 동의 templateCode(콘솔 기능성 정기 발송 코드, 2026-09-10). src/pushAgreement.ts 상수 하나 → 번들 정확히 1회.
PUSH_TEMPLATE = '__PUSH_TEMPLATE_CODE__'
# ★substring 함정(trap 3 과 같은 병) — 단순 count 는 '__PUSH_TEMPLATE_CODE__' 안에서도 1을 센다.
#   그래서 오타 주입 양성대조가 «못 잡음»으로 나왔다(2026-09-10 실측). 코드 문자 경계를 요구한다.
PUSH_TPL_RE = re.compile(r'(?<![0-9A-Za-z_-])' + re.escape(PUSH_TEMPLATE) + r'(?![0-9A-Za-z_-])')

HELD_AD = 'ait.v2.live.XXXXXXXXXXXXXXXX'
EXPECT = {
    'canon': {'enter': '{12:"harmonic",15:"lastThread"}', 'prior': 'false'},
    'testonly': {'enter': 'null', 'prior': 'true'},
}
ESC = re.compile(r"\\u([0-9a-fA-F]{4})")


def unescape(s):
    return ESC.sub(lambda m: chr(int(m.group(1), 16)), s)


def open_zip(src):
    d = src if isinstance(src, bytes) else open(src, 'rb').read()
    i = d.find(b'PK\x03\x04')
    if i < 0:
        raise SystemExit('not a zip/.ait')
    return zipfile.ZipFile(io.BytesIO(d[i:])), d[:i]


def scan(src):
    z, pre = open_zip(src)
    m = re.search(rb'01a0[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', pre)
    r = {'deploymentId': m.group().decode() if m else None,
         'bare_harm': 0, 'bare_last': 0, 'test_new': 0, 'bare_laser': 0, 'test_laser': 0,
         'bare_sk10': 0, 'test_sk10': 0, 'amt50': 0, 'need': [], 'ign': [], 'hook_skins': 0, 'notify_skins_calls': 0, 'notify_skins_boot': 0,
         'share_mod': 0, 'share_prisms': 0, 'share_viral': 0, 'share_sent': 0, 'share_line': 0, 'share_plain': 0,
         'html_laser_bare': 0, 'html_laser_test': 0,
         'enter': [], 'prior': [], 'amt200': 0, 'amt300': 0, 'amt500': 0,
         'grant': 0, 'hook_enter': 0, 'hook_base': 0, 'hook_clear': 0, 'key_new': 0, 'key_legacy': 0,
         'notify_enter_calls': 0, 'notify_base_calls': 0,
         'ads': set(), 'ads_n': {}, 'held': 0, 'entries': 0, 'web_entries': [], 'hits': [],
         'removed_n': {k: 0 for k in REMOVED_ADS}, 'push_tpl': 0, 'push_api': 0, 'adslot': 0, 'adgroup_attr': 0, 'banner_tag': 0}
    for n in z.namelist():
        if n.endswith('.map'):
            continue
        r['entries'] += 1
        u = unescape(z.read(n).decode('utf-8', errors='replace'))
        if n.startswith('web/'):
            r['web_entries'].append(n)
        bh, bl, tn = len(BARE_HARM.findall(u)), len(BARE_LAST.findall(u)), u.count(TEST_NEW)
        blaser, tlaser = len(BARE_LASER.findall(u)), u.count('TEST_' + LASER)
        if bh or bl or tn or blaser or tlaser:
            r['hits'].append((n, bh, bl, tn, blaser, tlaser))
        r['bare_harm'] += bh
        r['bare_last'] += bl
        r['test_new'] += tn
        r['bare_laser'] += blaser
        r['test_laser'] += tlaser
        r['bare_sk10'] += len(BARE_SK10.findall(u))
        r['test_sk10'] += u.count(TEST_SK10)
        r['amt50'] += u.count('data-promo-skins10-amount="50"')
        r['need'] += NEED_RE.findall(u)
        r['ign'] += IGN_RE.findall(u)
        r['hook_skins'] += u.count('__ntPromoSkins')
        r['share_mod'] += u.count('data-share-module-id="' + SHARE_MODULE + '"')
        r['share_prisms'] += u.count('data-share-prisms="500"')
        r['share_viral'] += u.count('contactsViral')
        r['share_sent'] += u.count('sendViral')
        r['share_line'] += u.count('id="shareLine"')
        if n == 'web/index.html':
            r['html_laser_bare'] += u.count('data-promo-code="' + LASER + '"')
            r['html_laser_test'] += u.count('data-promo-code="TEST_' + LASER + '"')
        r['enter'] += [re.sub(r'\s+', '', x) for x in ENTER_RE.findall(u)]  # terser 공백 변동 흡수
        r['prior'] += PRIOR_RE.findall(u)
        r['amt200'] += u.count('data-promo-amount="200"')
        r['amt300'] += u.count('data-promo-harmonic-amount="300"')
        r['amt500'] += u.count('data-promo-lastthread-amount="500"')
        r['grant'] += u.count('grantPromotionReward')
        r['hook_enter'] += u.count('__ntPromoCourseEnter')
        r['hook_base'] += u.count('__ntPromoBaseline')
        r['hook_clear'] += u.count('__ntPromoCourseClear')
        r['key_new'] += u.count('neon:promo.v1:')
        r['key_legacy'] += u.count('neonthread.promo.v1')
        if n.endswith('neon-thread-game.js'):
            r['notify_enter_calls'] += u.count('promoNotifyEnter(')
            r['notify_base_calls'] += u.count('promoNotifyBaseline();')
            # ★terser 가 블록 끝 세미콜론을 지운다(refreshWallets();promoNotifySkins()}) — '(' 까지만 센다.
            r['notify_skins_calls'] += u.count('promoNotifySkins(')
            r['notify_skins_boot'] += u.count('promoNotifySkins(1)')
        found = AD_RE.findall(u)
        r['ads'] |= set(found)
        for _id in found:
            r['ads_n'][_id] = r['ads_n'].get(_id, 0) + 1
        r['held'] += u.count(HELD_AD)
        for _id in REMOVED_ADS:
            r['removed_n'][_id] += u.count(_id)
        if n.startswith('web/'):
            r['push_tpl'] += len(PUSH_TPL_RE.findall(u))
            r['push_api'] += u.count('requestNotificationAgreement')
            r['adslot'] += u.count('id="adSlot"')
            r['adgroup_attr'] += u.count('data-ad-group=')
            r['banner_tag'] += u.count('[banner]')
    return r


def judge(r, mode):
    f = []
    e = EXPECT[mode]
    if mode == 'canon':
        if r['bare_harm'] < 1: f.append('harmonic bare 코드 0건 (>=1 필요)')
        if r['bare_last'] < 1: f.append('lastThread bare 코드 0건 (>=1 필요)')
        if r['test_new'] != 0: f.append(f"TEST_ 신규 코드 {r['test_new']}건 (0 필요) ← 검수 사고")
        if r['html_laser_bare'] != 1 or r['html_laser_test'] != 0: f.append(f"index.html laser 코드 bare={r['html_laser_bare']} test={r['html_laser_test']} (1/0 필요)")
        if r['test_laser'] != 0: f.append(f"TEST_ laser 코드 {r['test_laser']}건 (0 필요)")
        if r['bare_sk10'] < 1: f.append('skins10 bare 코드 0건 (>=1 필요)')
        if r['test_sk10'] != 0: f.append(f"TEST_ skins10 코드 {r['test_sk10']}건 (0 필요) ← 검수 사고")
        if r['need'] != ['10'] * len(r['need']) or not r['need']: f.append(f"skins10 임계 {r['need']} (전부 '10' 이어야 한다)")
        if r['ign'] != ['0'] * len(r['ign']) or not r['ign']: f.append(f"skins10 소급차단 해제 스위치 {r['ign']} (정본은 전부 '0') ← 소급 지급 사고")
    else:
        if r['bare_harm'] != 0: f.append(f"harmonic bare 코드 {r['bare_harm']}건 (0 필요)")
        if r['bare_last'] != 0: f.append(f"lastThread bare 코드 {r['bare_last']}건 (0 필요)")
        if r['test_new'] < 2: f.append(f"TEST_ 신규 코드 {r['test_new']}건 (>=2 필요)")
        if r['html_laser_test'] != 1 or r['html_laser_bare'] != 0: f.append(f"index.html laser 코드 test={r['html_laser_test']} bare={r['html_laser_bare']} (1/0 필요, -18 관행)")
        if r['bare_sk10'] != 0: f.append(f"skins10 bare 코드 {r['bare_sk10']}건 (0 필요)")
        if r['test_sk10'] < 1: f.append(f"TEST_ skins10 코드 {r['test_sk10']}건 (>=1 필요)")
        if r['need'] != ['1'] * len(r['need']) or not r['need']: f.append(f"skins10 임계 {r['need']} (TESTONLY 는 전부 '1')")
        if r['ign'] != ['1'] * len(r['ign']) or not r['ign']: f.append(f"skins10 소급차단 해제 {r['ign']} (TESTONLY 는 전부 '1')")
    if r['bare_laser'] < 1: f.append('기존 laser 코드 0건 (>=1 필요; 정본 index.html 또는 LEGACY_LASER_CODE 상수)')
    if r['enter'] != [e['enter']]: f.append(f"코스 매핑 {r['enter']} (기대 [{e['enter']}])")
    if r['prior'] != [e['prior']]: f.append(f"PROMO_IGNORE_PRIOR {r['prior']} (기대 [{e['prior']}])")
    if r['amt200'] != 1: f.append(f"amount=200 속성 {r['amt200']}건 (1 필요)")
    if r['amt300'] != 1: f.append(f"harmonic amount=300 속성 {r['amt300']}건 (1 필요)")
    if r['amt500'] != 1: f.append(f"lastThread amount=500 속성 {r['amt500']}건 (1 필요)")
    if r['amt50'] != 1: f.append(f"skins10 amount=50 속성 {r['amt50']}건 (1 필요)")
    if r['grant'] < 1: f.append('grantPromotionReward 0건 — 브릿지가 안 실림')
    if r['hook_enter'] < 2: f.append(f"__ntPromoCourseEnter {r['hook_enter']}건 (game js + assets >=2)")
    if r['hook_base'] < 2: f.append(f"__ntPromoBaseline {r['hook_base']}건 (>=2)")
    if r['hook_clear'] < 2: f.append(f"__ntPromoCourseClear {r['hook_clear']}건 (기존 훅 >=2)")
    if r['key_new'] < 1: f.append('코드별 키 접두 neon:promo.v1: 0건')
    if r['key_legacy'] < 1: f.append('기존 키 neonthread.promo.v1 0건 (보존돼야 한다)')
    if r['notify_enter_calls'] != 2: f.append(f"promoNotifyEnter( {r['notify_enter_calls']}건 (정의1+startRun1 = 2 필요) ← 부팅 소급 경로 의심")
    if r['notify_base_calls'] != 1: f.append(f"promoNotifyBaseline(); {r['notify_base_calls']}건 (1 필요)")
    if r['hook_skins'] < 2: f.append(f"__ntPromoSkins {r['hook_skins']}건 (game js + assets >=2)")
    # ── 친구 공유 리워드(2026-09-01). 프로모션 아님 — 게임 내 재화 500프리즘, 콘솔 예산 무관. ──
    if r['share_mod'] != 1: f.append(f"공유 moduleId 속성 {r['share_mod']}건 (web/index.html 에 정확히 1 필요)")
    if r['share_prisms'] != 1: f.append(f"공유 수량 500 속성 {r['share_prisms']}건 (1 필요)")
    if r['share_line'] != 1: f.append(f"공유 표시줄 DOM {r['share_line']}건 (1 필요)")
    if r['share_viral'] < 1: f.append('contactsViral 0건 — 공유 배선이 안 실렸다')
    if r['share_sent'] < 1: f.append('sendViral 0건 — 공유 «완료» 판정이 안 실렸다')
    if r['notify_skins_calls'] != 4: f.append(f"promoNotifySkins( {r['notify_skins_calls']}건 (정의1+부팅1+buildSkins1+showResult1 = 4 필요) ← 배선 끊김/중복")
    if r['notify_skins_boot'] != 1: f.append(f"promoNotifySkins(1) {r['notify_skins_boot']}건 (부팅 기준선 신호 1 필요) ← 소급 차단 꺼짐")
    if r['ads'] != LIVE_ADS_ALL: f.append(f"광고 지면 ID 불일치: 번들={sorted(r['ads'])} 허용={sorted(LIVE_ADS_ALL)}")
    for _id, _why in sorted(NEW_ADS.items()):
        _n = r['ads_n'].get(_id, 0)
        if _n != 1: f.append(f"신규 지면 {_id} ({_why}) {_n}회 (정확히 1회 필요 - 0=배선끊김 / 2+=복사됨)")
    if r['held'] != 0: f.append(f"-17 홀드 지면 {HELD_AD} {r['held']}건 (0 필요)")
    # ── 2026-09-10 배너 제거 검증 ──
    for _id, _why in sorted(REMOVED_ADS.items()):
        if r['removed_n'][_id] != 0: f.append(f"제거 지면 {_id} ({_why}) {r['removed_n'][_id]}건 (0 필요) ← 배너 재유입")
    if r['adslot'] != 0: f.append(f"#adSlot 컨테이너 {r['adslot']}건 (0 필요 — 유령 여백)")
    if r['adgroup_attr'] != 0: f.append(f"data-ad-group 속성 {r['adgroup_attr']}건 (0 필요)")
    if r['banner_tag'] != 0: f.append(f"배너 모듈 로그 태그 [banner] {r['banner_tag']}건 (0 필요 — titleBanner.ts 가 번들에 남아 있다)")
    # ── 2026-09-10 푸시 동의 배선 ──
    if r['push_tpl'] != 1: f.append(f"푸시 templateCode {PUSH_TEMPLATE} {r['push_tpl']}회 (정확히 1회 필요 - 0=배선끊김 / 2+=복사됨)")
    if r['push_api'] < 1: f.append('requestNotificationAgreement 0건 — 동의 브릿지가 안 실림')
    if not any(n == 'web/index.html' for n in r['web_entries']): f.append('web/index.html 없음')
    return f


def mutate(src, old, new):
    d = src if isinstance(src, bytes) else open(src, 'rb').read()
    i = d.find(b'PK\x03\x04')
    zin = zipfile.ZipFile(io.BytesIO(d[i:]))
    out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zo:
        for n in zin.namelist():
            b = zin.read(n)
            if not n.endswith('.map'):
                b = b.replace(old.encode(), new.encode())
            zo.writestr(n, b)
    return d[:i] + out.getvalue()


def selftest(src, mode):
    other = 'testonly' if mode == 'canon' else 'canon'
    cases = []
    if mode == 'canon':
        m1 = mutate(src, HARM, 'TEST_' + HARM)
    else:
        m1 = mutate(src, 'TEST_' + HARM, HARM)
    cases.append(('코드 접두 변조(harmonic)', bool(judge(scan(m1), mode))))
    e = EXPECT[mode]['enter']
    m2 = mutate(src, f'const PROMO_ENTER_COURSES={e};', 'const PROMO_ENTER_COURSES={3:"harmonic",4:"lastThread"};')
    cases.append(('코스 매핑 변조(3/4)', bool(judge(scan(m2), mode))))
    m2b = mutate(src, f'const PROMO_ENTER_COURSES={e};', 'const PROMO_ENTER_COURSES=' + ('null' if mode == 'canon' else '{12:"harmonic",15:"lastThread"}') + ';')
    cases.append(('정본↔순서모드 뒤바뀜', bool(judge(scan(m2b), mode))))
    p = EXPECT[mode]['prior']
    m3 = mutate(src, f'const PROMO_IGNORE_PRIOR={p};', f"const PROMO_IGNORE_PRIOR={'true' if p == 'false' else 'false'};")
    cases.append(('소급 차단 상수 변조', bool(judge(scan(m3), mode))))
    # (2026-09-10) 배너 지면이 번들에 없으므로 옛 m4(0bb24→홀드) 는 «아무것도 바꾸지 못하는» 죽은 대조가 된다 → 교체.
    m4 = mutate(src, 'ait.v2.live.XXXXXXXXXXXXXXXX', 'ait.v2.live.XXXXXXXXXXXXXXXX')
    cases.append(('광고 지면 변조(보호막 지면 → 제거된 배너 지면 재유입)', bool(judge(scan(m4), mode))))
    m4b = mutate(src, 'ait.v2.live.XXXXXXXXXXXXXXXX', HELD_AD)
    cases.append(('광고 지면 변조(2배 지면 → -17 홀드 지면 혼입)', bool(judge(scan(m4b), mode))))
    m4c = mutate(src, PUSH_TEMPLATE, PUSH_TEMPLATE + '-x')
    cases.append(('푸시 templateCode 오타 주입', bool(judge(scan(m4c), mode))))
    m5 = mutate(src, '__ntPromoCourseEnter', '__ntPromoXXXXXXXXXX')
    cases.append(('훅 제거', bool(judge(scan(m5), mode))))
    m6 = mutate(src, 'promoNotifyBaseline();', 'promoNotifyBaseline();promoNotifyEnter(12);')
    cases.append(('부팅 소급 진입 삽입', bool(judge(scan(m6), mode))))
    m7 = mutate(src, 'neonthread.promo.v1', 'neonthread.promo.v9')
    cases.append(('기존 키 개명', bool(judge(scan(m7), mode))))
    cases.append((f'원본을 {other} 로 판정', bool(judge(scan(src), other))))
    return cases


def main():
    path = sys.argv[1]
    mode = sys.argv[sys.argv.index('--mode') + 1] if '--mode' in sys.argv else 'canon'
    src = open(path, 'rb').read()
    r = scan(src)
    print(f"[ait_scan_promo] {path} mode={mode} deploymentId={r['deploymentId']} entries={r['entries']} web={len(r['web_entries'])}")
    print(f"  bare_harm={r['bare_harm']} bare_last={r['bare_last']} test_new={r['test_new']} bare_laser={r['bare_laser']} test_laser={r['test_laser']} html_laser(bare/test)={r['html_laser_bare']}/{r['html_laser_test']}")
    print(f"  enter={r['enter']} prior={r['prior']} amt200/300/500={r['amt200']}/{r['amt300']}/{r['amt500']} grant={r['grant']} hooks(enter/base/clear)={r['hook_enter']}/{r['hook_base']}/{r['hook_clear']} keys(new/legacy)={r['key_new']}/{r['key_legacy']} notify(enter/base)={r['notify_enter_calls']}/{r['notify_base_calls']}")
    print(f"  ads={sorted(r['ads'])} held={r['held']} removed={r['removed_n']} adslot={r['adslot']} adgroup={r['adgroup_attr']} bannerTag={r['banner_tag']}")
    _new_counts = {k: r['ads_n'].get(k, 0) for k in NEW_ADS}
    print(f"  push templateCode={r['push_tpl']} requestNotificationAgreement={r['push_api']} newAds={_new_counts}")
    for n, bh, bl, tn, blaser, tlaser in r['hits']:
        print(f"  hit {n}: harm={bh} last={bl} test_new={tn} laser={blaser} test_laser={tlaser}")
    st = selftest(src, mode)
    ok_st = all(v for _, v in st)
    for name, v in st:
        print(f"  L2 양성대조 {name}: {'잡음' if v else '★못 잡음'}")
    f = judge(r, mode)
    if f or not ok_st:
        print('[ait_scan_promo] FAIL')
        for x in f:
            print('  - ' + x)
        if not ok_st:
            print('  - L2 양성대조 실패 — 검사기 자체가 죽어 있다')
        sys.exit(1)
    print(f'[ait_scan_promo] PASS ({mode})')


if __name__ == '__main__':
    main()
