#!/usr/bin/env node
/**
 * 그래픽 파일럿 3차(2026-08-30, 관문 깜빡임 긴급수정) — 2차 패치 결과(public/game/neon-thread-game.js) 위에 «추가로» 적용한다.
 *   node scripts/gfx_patch_game.mjs && node scripts/gfx_patch_game2.mjs && node scripts/gfx_patch_game3.mjs
 * 내용: G13 — draw() 가 POST.begin 에 «플레이 중» 플래그를 넘긴다 → neon-post 가 런 중 scene DPR 을 고정(캔버스 재할당 0).
 *       게임 쪽 변경은 이 1줄뿐. 나머지 수정은 public/game/neon-post.js(직접 편집, -22 판 보관: scripts/_neon-post_20260830-22.js).
 * 규율: 앵커는 «정확히 1회». draw() 는 check_logic_bytes.mjs 의 ALLOWED(렌더) 목록. 조작·코스·점수·프로모션·광고 무접촉.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const FILE = resolve(ROOT, 'public/game/neon-thread-game.js');
let js = readFileSync(FILE, 'utf8');
const crlf = js.includes('\r\n');
js = js.replace(/\r\n/g, '\n');
const OLD = 'const sctx=POST?POST.begin(w,h,view.dpr):null;';
const NEW = 'const sctx=POST?POST.begin(w,h,view.dpr,state==="playing"):null;';
if (js.includes(NEW)) { console.log('already patched (3차) — nothing to do'); process.exit(0); }
const n = js.split(OLD).length - 1;
if (n !== 1) throw new Error(`patch «G13 begin lock» anchor found ${n} times (need 1)`);
js = js.replace(OLD, () => NEW);
writeFileSync(FILE, crlf ? js.replace(/\n/g, '\r\n') : js);
console.log('patched: G13 begin lock (1 line)');
