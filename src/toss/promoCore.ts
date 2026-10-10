/**
 * 프로모션 지급 «코어» — 의존성 주입형(저장·브릿지·설정을 밖에서 꽂는다). 2026-08-29 신설
 *
 * 왜 분리하는가: 락·기록·폴백·소급차단 규칙을 «실행으로» 세기 위해서다(scripts/check_promo_hooks.mjs 가
 * 가짜 저장·가짜 브릿지를 꽂아 이 파일을 «그대로» 돌리고 브릿지 호출 «횟수»를 센다).
 * 스모 바운스 src/toss/promoCore.ts(2026-08-29, 3앱 결함 수정판)를 네온 3훅용으로 옮기고
 * «소급 차단(baseline/prior)»을 더했다.
 *
 * ── 방어 4중 + 소급 차단 ─────────────────────────────────────────────────────
 *   ① 로컬 기록 — ★«프로모션 코드별» 키. 콘솔에서 코드를 바꾸면 옛 기록이 새 지급을 막지
 *      않는다(08-29 해오름·미리 실결함: 단일 키라 코드 교체 시 영구 차단). 기록 안에도 code 를
 *      적어 두고 «키와 code 둘 다» 맞을 때만 「이미 받음」으로 본다.
 *   ② in-flight 락 — 저장 왕복이 비동기라 그 사이 두 번 불리면 둘 다 "아직 안 받았다"로 읽는다.
 *   ③ 세션 락 — 이 실행(페이지 수명)에서 한 코드는 «한 번만» 처리한다. 기록 저장이 실패해도
 *      같은 세션에서 두 번 못 부른다.
 *   ④ 토스 4113(이미 지급) — 서버가 막으면 그 사실을 로컬에 «복원» 기록한다.
 *   ⑤ 소급 차단(President 2026-08-29 「이미 달성한 사람들에게는 지급하지 않도록」) —
 *      baseline(prior): 이 버전을 «처음 켤 때» 이미 그 스테이지를 해금·플레이한 유저는
 *      코드별 기록에 prior=true 를 남기고, 이후 진입에서 브릿지를 «타지 않는다».
 *      claim({played}) 의 played 는 «이번 진입 전» 플레이 흔적(별·클리어·최고점) — baseline 이
 *      기록되지 못한 경우(저장 실패)의 2차 방어선이다.
 *      ⛔ baseline 은 «기록만» 한다. 브릿지(지급) 호출은 claim() 에만 있다 — 부팅 경로 grant 0.
 *
 * ── ⛔ 한계(숨기지 마라) ─────────────────────────────────────────────────────
 *   서버 없음. 저장을 지우거나 재설치하면 같은 사람이 다시 받을 수 있다(재설치 시 baseline 도
 *   초기화돼 «기존 유저»가 «새 유저»로 보인다). 토스도 지급 내역 조회 API 를 주지 않는다.
 *   최종 방어선은 콘솔 예산 하나다 — 소진 시 4112 로 닫힌다.
 *
 * ⛔ 이 파일은 «절대 throw 하지 않는다». 게임 화면을 막으면 안 된다.
 */
import type { GrantPromotionResult } from './bridge';

export type BridgeMethod = 'grantPromotionReward' | 'grantPromotionRewardForGame';

export type PromoOutcome =
  | 'granted' // 실제로 지급됐다
  | 'already' // 이미 받았다(로컬 기록 또는 토스 4113)
  | 'locked' // 이 세션에서 이미 한 번 처리했다 — 저장도 브릿지도 «안 탄다»
  | 'ineligible' // 소급 차단 — 이 버전 이전에 이미 달성한 유저(브릿지 «안 탄다»)
  | 'unconfigured' // 프로모션 코드가 안 꽂혔다(index.html data-promo-*)
  | 'unsupported' // 토스 밖이거나 앱 버전 미달
  | 'failed'; // 지급 시도했으나 실패(다음 «실행»에서 재시도 가능)

export interface PromoRecord {
  grantedAt?: number;
  key?: string;
  code?: string;
  viaAlreadyGranted?: boolean;
  /** 소급 차단 기준선을 «언제» 찍었는가(이 버전 첫 부팅). */
  baselineAt?: number;
  /** 기준선 시점에 이미 해금·플레이했는가 → true 면 영구 미지급. */
  prior?: boolean;
}

export interface PromoConfig {
  code: string;
  amount: number;
}

export interface PromoDeps {
  inToss(): boolean;
  readConfig(): PromoConfig;
  /** ★code 별로 «다른 키»를 읽어야 한다(구현은 promotion.ts). */
  loadRecord(code: string): Promise<PromoRecord>;
  saveRecord(code: string, rec: PromoRecord): Promise<void>;
  callBridge(method: BridgeMethod, params: { promotionCode: string; amount: number }): Promise<GrantPromotionResult>;
  now(): number;
  /** 로그 접두(어느 훅인지). */
  label?: string;
  log?: (level: 'log' | 'warn' | 'error', msg: string) => void;
}

export interface ClaimOptions {
  /** «이번 진입 전» 이미 플레이한 흔적이 있는가(게임이 save 에서 계산해 넘긴다). */
  played?: boolean;
}

export interface PromoClaimer {
  claim(opts?: ClaimOptions): Promise<PromoOutcome>;
  /**
   * 소급 차단 기준선. 코드별 기록이 «없을 때만» {baselineAt, prior, code} 를 쓴다.
   * ⛔브릿지 호출 없음. 반환: 'recorded' | 'exists' | 'unconfigured' | 'failed'.
   */
  baseline(prior: boolean): Promise<'recorded' | 'exists' | 'unconfigured' | 'failed'>;
  /** 이 세션에서 이미 처리됐는가(코드 기준). */
  settled(): boolean;
  alreadyRewarded(): Promise<boolean>;
  /** 검사용 — 브릿지 실호출 횟수. */
  bridgeCalls(): number;
}

function isSuccess(r: GrantPromotionResult): r is { key: string } {
  return !!r && r !== 'ERROR' && typeof (r as { key?: unknown }).key === 'string';
}
function isFailure(r: GrantPromotionResult): r is { errorCode: string; message: string } {
  return !!r && r !== 'ERROR' && typeof (r as { errorCode?: unknown }).errorCode === 'string';
}

export function createPromoClaimer(deps: PromoDeps): PromoClaimer {
  const log = deps.log ?? ((level, msg) => console[level](msg));
  const label = deps.label ?? 'promo';
  /** 세션 락·in-flight 락은 «코드별»이다(코드가 바뀌면 새 프로모션). */
  const sessionDone = new Set<string>();
  const inFlight = new Map<string, Promise<PromoOutcome>>();
  let calls = 0;

  function safeConfig(): PromoConfig {
    try {
      const c = deps.readConfig();
      return { code: (c?.code ?? '').trim(), amount: c?.amount > 0 ? c.amount : 0 };
    } catch {
      return { code: '', amount: 0 };
    }
  }

  async function safeLoad(code: string): Promise<PromoRecord> {
    try {
      return (await deps.loadRecord(code)) ?? {};
    } catch {
      return {};
    }
  }

  async function run(code: string, amount: number, opts: ClaimOptions): Promise<PromoOutcome> {
    const rec = await safeLoad(code);
    // ★「이미 받음」= 기록의 code 가 현재 code 와 같을 때만. code 없는 옛 기록은 다른 프로모션 것.
    if (rec.grantedAt && rec.code === code) return 'already';

    // ⑤ 소급 차단 — 기준선에 prior=true 가 찍혀 있으면 브릿지를 «타지 않는다».
    if (rec.code === code && rec.prior === true) {
      log('log', `[${label}] 이 버전 이전에 이미 달성한 유저 — 지급하지 않는다(소급 금지)`);
      return 'ineligible';
    }
    // ⑤-2 기준선이 없었는데(저장 실패·구버전 저장) «이번 진입 전» 플레이 흔적이 있으면 역시 차단하고 기록.
    if (opts.played === true) {
      try {
        await deps.saveRecord(code, { ...rec, baselineAt: rec.baselineAt ?? deps.now(), prior: true, code });
      } catch {
        /* 기록 실패해도 이번 진입은 어쨌든 지급하지 않는다 */
      }
      log('log', `[${label}] 이미 플레이한 흔적 — 지급하지 않는다(소급 금지)`);
      return 'ineligible';
    }

    if (!deps.inToss()) return 'unsupported';

    log('log', `[${label}] 지급 요청 code=${code} amount=${amount}`);
    const params = { promotionCode: code, amount };

    let res: GrantPromotionResult;
    try {
      calls += 1;
      res = await deps.callBridge('grantPromotionReward', params);
      if (res === undefined || res === 'ERROR') {
        log('warn', `[${label}] grantPromotionReward 미응답/오류 — 레거시(ForGame)로 폴백`);
        calls += 1;
        res = await deps.callBridge('grantPromotionRewardForGame', params);
      }
    } catch (e) {
      log('error', `[${label}] 브릿지 예외: ${String(e)}`);
      return 'failed';
    }

    if (isSuccess(res)) {
      try {
        await deps.saveRecord(code, { ...rec, grantedAt: deps.now(), key: res.key, code });
      } catch (e) {
        log('error', `[${label}] 지급 기록 저장 실패 — 세션 락이 이번 세션을 막고, 다음 실행은 4113 이 막는다: ${String(e)}`);
      }
      log('log', `[${label}] 지급 성공 key=${res.key}`);
      return 'granted';
    }

    if (isFailure(res)) {
      log('error', `[${label}] 지급 실패 code=${res.errorCode} msg=${res.message}`);
      if (res.errorCode === '4113') {
        try {
          await deps.saveRecord(code, { ...rec, grantedAt: deps.now(), viaAlreadyGranted: true, code });
        } catch {
          /* 다음 실행에서 또 4113 으로 닫힌다 */
        }
        return 'already';
      }
      if (res.errorCode === '4112') log('warn', `[${label}] 프로모션 예산 소진 — 더 지급하지 않는다`);
      return 'failed';
    }

    if (res === undefined) {
      log('warn', `[${label}] 토스 앱 버전이 낮아 프로모션 미지원 — 건너뛴다`);
      return 'unsupported';
    }
    log('error', `[${label}] 알 수 없는 오류(ERROR) — 지급되지 않았다`);
    return 'failed';
  }

  function claim(opts: ClaimOptions = {}): Promise<PromoOutcome> {
    const { code, amount } = safeConfig();
    if (!code || !(amount > 0)) {
      log('warn', `[${label}] 프로모션 코드/금액 미설정 — 지급 요청 생략. index.html 의 data-promo-* 확인`);
      return Promise.resolve('unconfigured');
    }
    if (sessionDone.has(code)) return Promise.resolve('locked'); // ③
    const busy = inFlight.get(code);
    if (busy) return busy; // ②
    const p = run(code, amount, opts ?? {})
      .catch((e) => {
        log('error', `[${label}] 예상 밖 예외 — 게임은 계속: ${String(e)}`);
        return 'failed' as PromoOutcome;
      })
      .then((out) => {
        sessionDone.add(code);
        inFlight.delete(code);
        return out;
      });
    inFlight.set(code, p);
    return p;
  }

  async function baseline(prior: boolean): Promise<'recorded' | 'exists' | 'unconfigured' | 'failed'> {
    try {
      const { code } = safeConfig();
      if (!code) return 'unconfigured';
      const rec = await safeLoad(code);
      if (rec.code === code && (rec.grantedAt || rec.baselineAt)) return 'exists';
      await deps.saveRecord(code, { baselineAt: deps.now(), prior: !!prior, code });
      log('log', `[${label}] 소급 기준선 기록 prior=${!!prior}`);
      return 'recorded';
    } catch (e) {
      log('warn', `[${label}] 기준선 기록 실패(무해): ${String(e)}`);
      return 'failed';
    }
  }

  return {
    claim,
    baseline,
    settled: () => sessionDone.has(safeConfig().code),
    async alreadyRewarded() {
      try {
        const { code } = safeConfig();
        if (!code) return false;
        const rec = await safeLoad(code);
        return !!rec?.grantedAt && rec.code === code;
      } catch {
        return false;
      }
    },
    bridgeCalls: () => calls,
  };
}
