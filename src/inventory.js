/* Things lying about in the world: a new scatter every in-game day, seeded so a reload changes nothing. */
(function (LW) {
'use strict';
const E = LW.E, I = LW.items = { list: [] };
class Drop {
  constructor(o) { Object.assign(this, o); this.kind = 'drop'; this.p = Math.random() * 6; }
  draw(g) {
    const x = this.x - 8 - LW.cam.ix, y = this.y - 14 - LW.cam.iy; if (x < -20 || y < -20 || x > E.vw || y > E.vh) return; const b = Math.round(Math.sin(E.t * 2 + this.p));
    if (this.hidden) { if (Math.sin(E.t * 1.6 + this.p) > .3) E.draw(g, 'sparkle', x + 4, y + 5, Math.floor(E.t * 5) % 2); return; }
    g.fillStyle = 'rgba(20,14,36,.25)'; g.fillRect(Math.round(x) + 4, Math.round(y) + 14, 8, 1); E.draw(g, this.icon, x, y + b - 1);
    if (Math.sin(E.t * 1.3 + this.p * 3) > .82) E.draw(g, 'sparkle', x + 9, y - 1, Math.floor(E.t * 8) % 2);
  }
}
/* what there is to find today, in each of the three places */
const MANY = { town: 5, woods: 6, shore: 6 };
function roll() {
  const S = LW.S, D = S.daily, r = LW.rng(S.seed + S.day * 53), s = LW.season(); D.drops = {}; D.day = S.day;
  for (const id in MANY) { const pool = Object.keys(LW.COLLECT).filter(k => LW.COLLECT[k].at === id && LW.COLLECT[k].s.includes(s)); D.drops[id] = Array.from({ length: MANY[id] }, () => ({ k: pool[Math.floor(r() * pool.length)], u: r(), v: r(), got: 0 })); }
}
I.day = function () {
  const S = LW.S, W = LW.world; if (!S.daily.drops || S.daily.day !== S.day) roll(); I.list = []; const L = S.daily.drops[W.id]; if (!L) return;
  /* only on ground that can be walked to from where people arrive */
  const g = I.ground[W.id] || (I.ground[W.id] = open(W)); L.forEach((d, i) => { if (d.got || !g.length) return; const [x, y] = g[Math.floor(d.u * g.length)]; if (W.free(x, y)) I.list.push(new Drop({ x, y, k: d.k, i, icon: 'i_' + d.k })); });
};
I.ground = {};
function open(W) {
  const s = W.near(...W.map.at.start), seen = new Set(), q = [[Math.floor(s[0] / 8), Math.floor(s[1] / 8)]], out = []; seen.add(q[0].join());
  while (q.length) { const [i, j] = q.pop(); if (i > 5 && j > 2 && i < W.gw - 6 && j < W.gh - 2) out.push([i * 8 + 4, j * 8 + 6]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b, k = x + ',' + y; if (x < 0 || y < 0 || x >= W.gw || y >= W.gh || seen.has(k) || W.nav[y * W.gw + x]) continue; seen.add(k); q.push([x, y]); } }
  return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
I.take = async function (d) { I.list = I.list.filter(x => x !== d); LW.S.daily.drops[LW.world.id][d.i].got = 1; LW.world.puff(d.x, d.y - 8, 'spark', 5); LW.item(d.k, 1); LW.save(); };
})(window.LW = window.LW || {});
