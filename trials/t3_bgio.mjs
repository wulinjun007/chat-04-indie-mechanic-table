// t3 试跑 boardgame.io + rot.js：同一个「推运」机制，比较 有/无 保底 对爆牌率与平均得分的影响（纯模拟，数值为示例）
import pkg from 'boardgame.io/dist/cjs/client.js';
const { Client } = pkg;
import { RNG } from 'rot-js';
import fs from 'fs';
function makeGame(pity) {
  return {
    setup: () => ({ pot: 0, banked: 0, busts: 0, misses: 0, rounds: 0 }),
    moves: {
      draw: ({ G }) => {
        const r = RNG.getUniform();
        let bust = r < 0.25;
        if (bust && pity && G.misses >= 2) bust = false; // 保底：连续 2 次爆后下一次必不爆
        if (bust) { G.pot = 0; G.busts++; G.misses++; G.rounds++; }
        else { G.pot += 1 + Math.floor(RNG.getUniform() * 3); }
      },
      bank: ({ G }) => { G.banked += G.pot; G.pot = 0; G.misses = 0; G.rounds++; },
    },
    endIf: ({ G }) => (G.rounds >= 10 ? { score: G.banked } : undefined),
  };
}
function run(pity, seed) {
  RNG.setSeed(seed);
  const c = Client({ game: makeGame(pity), numPlayers: 1 });
  c.start();
  let guard = 0;
  while (!c.getState().ctx.gameover && guard++ < 500) {
    const G = c.getState().G;
    if (G.pot >= 6) c.moves.bank(); else c.moves.draw();
  }
  const s = c.getState(); c.stop();
  return { score: s.ctx.gameover?.score ?? null, busts: s.G.busts };
}
const out = {};
for (const pity of [false, true]) {
  const rs = Array.from({ length: 500 }, (_, i) => run(pity, 1000 + i));
  const avg = k => +(rs.reduce((a, r) => a + r[k], 0) / rs.length).toFixed(2);
  const zero = rs.filter(r => r.score === 0).length;
  const done = rs.filter(r => r.score !== null).length;
  out[pity ? 'with_pity' : 'no_pity'] = { games: rs.length, finished: done, avgScore: avg('score'), avgBusts: avg('busts'), zeroScoreGames: zero };
}
fs.writeFileSync('t3_bgio_result.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
