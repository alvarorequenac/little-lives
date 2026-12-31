/* Ducks on the ponds, birds on the ground, gulls over the water, butterflies over the flowers. */
(function (LW) {
'use strict';
const E = LW.E, A = LW.animals = { list: [] };
class Duck { constructor(i, p) { this.i = i; this.a = i * 2.1; this.p = p; this.x = p[0]; this.y = p[1]; }
  update(dt) { const [cx, cy, rx, ry] = this.p, k = .42 + this.i * .16, px = this.x; this.a += dt * (.075 + this.i * .02); this.x = cx + Math.cos(this.a) * (rx * k + Math.sin(this.a * 3) * 4); this.y = cy + 5 + Math.sin(this.a) * ry * k; this.left = this.x < px; }
  draw(g) { if (LW.season() === 3) return; const x = this.x - 9 - LW.cam.ix, y = this.y - 14 - LW.cam.iy; g.fillStyle = 'rgba(211,235,230,.5)'; g.fillRect(Math.round(x) + (this.left ? 12 : -2), Math.round(y) + 13, 9, 1); E.draw(g, this.i % 2 ? 'duck_b' : 'duck_a', x, y, Math.floor(E.t * 1.2 + this.i) % 3 === 0 ? 1 : 0, this.left); } }
class Bird { constructor(x, y) { this.x = x; this.y = y; this.k = Math.random() < .6 ? 'bird_a' : 'bird_b'; this.t = Math.random() * 5; this.left = Math.random() < .5; this.z = 0; }
  update(dt) { this.t += dt; const p = LW.player; if (this.fly) { this.x += (this.left ? -1 : 1) * 95 * dt; this.z += 70 * dt; if (this.z > 260) this.dead = 1; } else { if (Math.hypot(p.x - this.x, p.y - this.y) < 38) { this.fly = 1; this.left = p.x > this.x; LW.audio.sfx('flutter'); } else if (Math.random() < dt * .5) { this.left = Math.random() < .5; this.x += this.left ? -5 : 5; } } }
  draw(g) { const x = this.x - 6 - LW.cam.ix, y = this.y - 11 - LW.cam.iy; g.fillStyle = 'rgba(20,14,36,.2)'; g.fillRect(Math.round(x) + 2, Math.round(y) + 10, 7, 1); E.draw(g, this.k, x, y - this.z, this.fly ? 2 + Math.floor(this.t * 14) % 2 : this.t % 2 < .5 ? 1 : 0, this.left); } }
class Butterfly { constructor(x, y) { this.hx = x; this.hy = y; this.x = x; this.t = Math.random() * 9; this.k = 'butterfly_' + LW.pick(['a', 'b', 'c', 'd']); this.y = y; }
  update(dt) { this.t += dt; const nx = this.hx + Math.sin(this.t * .7) * 26 + Math.sin(this.t * 1.9) * 9; this.x = nx; this.z = 14 + Math.sin(this.t * 2.3) * 7; this.y = this.hy + Math.cos(this.t * .5) * 14; }
  draw(g) { E.draw(g, this.k, this.x - 4 - LW.cam.ix, this.y - this.z - LW.cam.iy, Math.floor(this.t * 9) % 2); } }
class Gull { constructor(x, y, i) { this.x = this.hx = x; this.hy = y; this.y = y; this.t = Math.random() * 40; this.i = i; }
  update(dt) { this.t += dt; const px = this.x; this.x = this.hx + Math.cos(this.t * .22 + this.i) * 130; this.z = 74 + Math.sin(this.t * .5 + this.i) * 14; this.y = this.hy + Math.sin(this.t * .22 + this.i) * 34; this.left = this.x < px; }
  draw(g) { const x = this.x - 6 - LW.cam.ix, y = this.y - LW.cam.iy; g.fillStyle = 'rgba(20,14,36,.14)'; g.fillRect(Math.round(x) + 2, Math.round(y), 7, 1); E.draw(g, 'gull', x, y - this.z, this.t % 5 < 1.6 ? 2 + Math.floor(this.t * 9) % 2 : 2, this.left); } }
A.enter = function () {
  A.list = []; const m = LW.world.map, s = LW.season(), h = LW.hour(), light = h > 6 && h < 19.5, dry = !/rain|snow/.test(LW.world.weather); if (!m.outdoor) return;
  (m.ponds || []).forEach((p, k) => { for (let i = 0; i < 3; i++) A.list.push(new Duck(i + k, p)); }); if (!light || !dry) return;
  for (const [x, y] of m.birds || []) for (let i = 0; i < 2; i++) { const q = LW.world.near(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 26); if (q) A.list.push(new Bird(q[0], q[1])); }
  if (s !== 3) for (const [x, y] of m.flutter || []) A.list.push(new Butterfly(x, y)); (Array.isArray(m.gulls) ? m.gulls : m.gulls ? [[200, 300], [460, 300], [640, 260]] : []).forEach(([x, y], i) => A.list.push(new Gull(x, y, i * 2.1)));
};
A.update = function (dt) { for (const a of A.list) a.update(dt); if (A.list.some(a => a.dead)) A.list = A.list.filter(a => !a.dead); };
})(window.LW = window.LW || {});
