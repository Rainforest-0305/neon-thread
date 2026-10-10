#!/usr/bin/env node
/**
 * 4차(2026-08-30, 리워드 광고 해금 실패 대응) — 3차 패치 결과(public/game/neon-thread-game.js) 위에 «추가로» 적용한다.
 *   node scripts/gfx_patch_game.mjs && node scripts/gfx_patch_game2.mjs && node scripts/gfx_patch_game3.mjs && node scripts/gfx_patch_game4.mjs
 * 내용: G14 — window.__neonAdView 안에서 save.adv 가 배열이 아니면 만든다(옛 세이브·런타임 손상 방어. padSave 가 부팅 시 채우지만 이중 방어).
 *       게임 쪽 변경은 이 1줄뿐. 조작·코스·점수·저장(load/persist/padSave)·프로모션·광고 지면 무접촉.
 * 규율: 앵커는 «정확히 1회». __neonAdView 는 window 대입식이라 check_logic_bytes 의 최상위 선언 목록 밖(2차부터 그랬다).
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
const OLD = 'window.__neonAdView=function(i){\n  try{\n    i=i|0;const S=SKINS[i],m=skinAdViews(i);';
const NEW = 'window.__neonAdView=function(i){\n  try{\n    i=i|0;if(!Array.isArray(save.adv))save.adv=[];const S=SKINS[i],m=skinAdViews(i);';
if (js.includes(NEW)) { console.log('already patched (4차) — nothing to do'); process.exit(0); }
const n = js.split(OLD).length - 1;
if (n !== 1) throw new Error(`patch «G14 adv guard» anchor found ${n} times (need 1)`);
js = js.replace(OLD, () => NEW);
writeFileSync(FILE, crlf ? js.replace(/\n/g, '\r\n') : js);
console.log('patched: G14 adv guard (1 line)');
