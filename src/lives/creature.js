/* How a rescued animal moves and makes up its mind. The body comes from its species, the choices from its temper,
   and how near you may come from what the two of you have been through. */
(function (LW) {
'use strict';
const E = LW.E, L = LW.lives, W = () => LW.world;
const FRAMES = { walk: 8, fly: 10, eat: 3, groom: 2.4, play: 4, sing: 3, thump: 3, sleep: .8, up: 1.4, loaf: .7, flop: .7, hide: .8, sit: 1.6 };
class Creature {
  constructor(r, x, y, lift) { Object.assign(this, { r, id: r.id, x, y, lift: lift || 0, kind: 'life', k: L.sp(r), t: Math.random() * 9, left: Math.random() < .5, wait: 1 + Math.random() * 4, pose: 'sit', route: null, love: 0, wary: 0, say: null, sayT: 0 }); }
  get temper() { return L.temper(this.r); }
  look() { const r = this.r, s = LW.LIFE_STATES[r.sp], ill = L.rank(r) < 4 || r.stage === 'recovering' && LW.vet.progress(r) < .5; return ill ? 'ill' : r.stage === 'recovering' && s.includes('mend') ? 'mend' : 'well'; }
  sprite(p) { const b = `life_${this.r.look}_${this.look()}_`; return E.spr(b + p) ? b + p : b + 'sit'; }
  /* how close a person may come before this one would rather they did not */
  room() { const t = this.temper; return Math.max(0, t.near * (1 - this.r.trust / 62) + this.r.mem.bad * 1.5 - 6); }
  bubble(k, s) { this.say = k; this.sayT = s || 1.8; }
  go(x, y, then, run) {
    this.then = null; this.run = run;
    if (this.k.move === 'fly') { this.fly = { x0: this.x, y0: this.y, l0: this.lift, x, y, l: this.goLift || 0, t: 0, d: Math.max(.35, Math.hypot(x - this.x, y - this.y) / (run ? 120 : 84)) }; this.goLift = 0; this.then = then; this.left = x < this.x; this.pose = 'fly'; LW.audio.sfx('flutter'); return true; }
    if (this.lift) { this.x = this.ground ? this.ground[0] : this.x; this.y = this.ground ? this.ground[1] : this.y + 8; this.lift = 0; const q = W().near(this.x, this.y); if (q) { this.x = q[0]; this.y = q[1]; } }
    const r = W().path(this.x, this.y, x, y); if (!r) return false; if (!r.length) { this.route = null; if (then) then(); return true; } this.route = r; this.then = then; return true;
  }
  stop() { this.route = this.fly = this.then = null; }
  settle(p, s) { this.pose = p; this.wait = s; }
  perch(q) { this.stand(q[0], q[1], q[2]); }
  stand(x, y, l) { if (!this.lift && this.k.move !== 'fly') this.ground = [this.x, this.y]; this.x = x; this.y = y; this.lift = l || 0; }
  update(dt) {
    this.t += dt; if (this.sayT > 0) this.sayT -= dt; if (this.love > 0) this.love -= dt; if (this.script) return this.script(dt);
    if (this.r.stage === 'escort') return this.escort(dt); if (this.owner) return this.walkWith(this.owner, dt);
    if (this.fly) return this.flap(dt); if (this.route) return this.step(dt);
    const p = LW.player, d = Math.hypot(p.x - this.x, p.y - this.y), room = this.room();
    if (this.love <= 0 && d < room && !p.sit && !LW.ui.busy() && !(this.held > 0)) { this.wary += dt * (p.moving ? 2.2 : .7) * (.4 + this.temper.startle); if (this.wary > .9) { this.wary = 0; return this.retreat(); } } else this.wary = Math.max(0, this.wary - dt);
    if (this.held > 0) this.held -= dt;
    if ((this.wait -= dt) < 0) this.decide(d);
  }
  flap(dt) { const f = this.fly; f.t = Math.min(1, f.t + dt / f.d); this.x = LW.lerp(f.x0, f.x, f.t); this.y = LW.lerp(f.y0, f.y, f.t); this.lift = LW.lerp(f.l0, f.l, f.t) + Math.sin(f.t * Math.PI) * 16; this.pose = 'fly'; if (f.t >= 1) { this.fly = null; this.lift = f.l; this.pose = 'sit'; this.wait = 2 + Math.random() * 6; const g = this.then; this.then = null; if (g) g(); } }
  step(dt) {
    const n = this.route[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy), hop = this.k.move === 'hop' ? Math.max(.12, Math.sin(this.t * 7.5)) * 1.5 : 1, tired = L.rank(this.r) < 5 ? .62 : 1, sp = (this.run ? this.k.run : this.k.sp) * hop * (this.run ? 1 : tired) * dt;
    if (q <= Math.max(1.5, sp)) { this.x = n[0]; this.y = n[1]; this.route.shift(); if (!this.route.length) { this.route = null; this.pose = 'sit'; this.wait = 1.5 + Math.random() * 4; const f = this.then; this.then = null; if (f) f(); } return; }
    this.x += dx / q * sp; this.y += dy / q * sp; this.pose = this.r.sp === 'cat' && Math.abs(dy) > Math.abs(dx) * 1.3 ? (dy > 0 ? 'down' : 'up') : 'walk'; if (Math.abs(dx) > .8) this.left = dx < 0;
  }
  spots() { const m = W().map, s = m.spots && m.spots.pet; if (!s) return null; return s.dens ? Object.assign({}, s, s.dens[this.r.sp]) : s; }
  retreat() {                                   // shy animals hide, bold ones only step aside
    const s = this.spots(), p = LW.player; this.bubble('b_think', 1.4); if (this.r.sp === 'rabbit') { LW.audio.sfx('thump'); }
    if (this.k.move === 'fly' && s && s.perch.length) { const q = LW.pick(s.perch); this.goLift = q[2]; return this.go(q[0], q[1], null, true); }
    if (s && this.temper.startle > .6 && s.hide.length) { const h = s.hide.slice().sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.y) - Math.hypot(a[0] - p.x, a[1] - p.y))[0]; if (this.go(h[0], h[1], () => this.settle(this.r.sp === 'cat' ? 'hide' : 'sit', 7 + Math.random() * 6), true)) return; }
    const a = Math.atan2(this.y - p.y, this.x - p.x), q = W().near(this.x + Math.cos(a) * 46, this.y + Math.sin(a) * 34); if (q) this.go(q[0], q[1], () => this.settle('sit', 4), true);
  }
  /* every few seconds: what do I want most? Needs speak first, temper colours everything else */
  decide(d) {
    const r = this.r, N = r.needs, t = this.temper, s = this.spots(), p = LW.player, R = Math.random, want = []; const add = (w, f) => { if (w > 0) want.push([w * (.6 + R() * .8), f]); };
    const near = (q, f, run) => { const n = this.k.move === 'fly' ? q : W().near(q[0], q[1]); if (!n || !this.go(n[0], n[1], f, run)) this.wait = 2; };
    if (!s) { this.wait = 4 + R() * 6; this.pose = LW.pick(this.k.idle); if (R() < .4) this.wander([this.x - 40, this.y - 24, 80, 48]); return; }
    const weak = L.rank(r) < 5 ? .35 : 1, night = LW.isNight(), key = k => `${W().id}:${s.dens ? r.sp : ''}:${k}`, B = L.state().bowls;
    if (s.food) add(N.food < 62 ? (75 - N.food) / 28 : 0, () => near(s.food, () => { this.settle('eat', 4); if (B[key('food')] !== 0) { L.need(r, 'food', 40); if (R() < .4) B[key('food')] = 0; } else this.bubble('b_think', 3); }));
    if (s.water) add(N.water < 62 ? (75 - N.water) / 26 : 0, () => near(s.water, () => { this.settle('eat', 3.4); if (B[key('water')] !== 0) { L.need(r, 'water', 45); if (R() < .3) B[key('water')] = 0; } else this.bubble('b_think', 3); }));
    if (s.bed.length) add((night ? 2.4 : 0) + (100 - N.rest) / 60 * (.5 + t.sleep) + (weak < 1 ? 1.1 : 0), () => { const b = s.bed[L.all().indexOf(r) % s.bed.length] || s.bed[0]; const lie = () => { if (this.k.move !== 'fly') this.stand(b[0], b[1] + .4, b[2] || 3); this.settle(this.r.sp === 'rabbit' && R() < .4 ? 'flop' : 'sleep', 9 + R() * 14); L.need(r, 'rest', 12); }; this.goLift = 3; near(b, lie); });
    if (s.perch.length && weak === 1) add(.8 + (r.sp === 'cat' ? .7 : .4) * (1 + t.startle), () => { const q = LW.pick(s.perch); if (this.k.move === 'fly') { this.goLift = q[2]; return this.go(q[0], q[1], () => this.settle(R() < .5 ? 'sing' : 'sit', 5 + R() * 8)); } near([q[0], q[1] + 8], () => { this.perch(q); this.settle(LW.pick(['loaf', 'sit', 'sleep', 'groom']), 9 + R() * 12); }); });
    if (s.play && weak === 1) add(t.play * (130 - N.joy) / 70, () => near([s.play[0][0] + R() * 20 - 10, s.play[0][1] + R() * 10 - 5], () => { this.settle(r.sp === 'rabbit' ? 'thump' : r.sp === 'bird' ? 'sing' : 'play', 4 + R() * 3); L.need(r, 'joy', 14); }, t.play > .8));
    if (s.roam) add(t.roam * weak, () => this.wander(s.roam)); add(.7, () => this.settle(LW.pick(this.k.idle), 4 + R() * 7));
    if (d < 150 && !p.moving) add((t.greet + r.trust / 55) * weak - r.mem.bad * .1, () => { const a = this.room() + 16, q = [p.x + (this.x > p.x ? 1 : -1) * a, p.y + 3]; near(q, () => { this.left = p.x < this.x; this.settle('sit', 4 + R() * 5); if (r.trust > 45 && R() < .5) { W().puff(this.x, this.y - 14, 'heart', 1); LW.audio.sfx(this.k.voice); } }); });
    const pal = LW.lives.list.find(c => c !== this && !c.script && c.r.stage !== 'escort' && Math.hypot(c.x - this.x, c.y - this.y) < 190);
    if (pal && weak === 1) add(t.social * .9 + (r.rel[pal.id] || 0) * .06, () => near([pal.x + (this.x > pal.x ? 18 : -18), pal.y + 2], () => { this.left = pal.x < this.x; this.settle(R() < .4 ? 'groom' : 'sit', 5 + R() * 6); this.friend(pal); }));
    want.sort((a, b) => b[0] - a[0]); want[0][1]();
  }
  wander(b) { if (this.k.move === 'fly') { this.go(b[0] + Math.random() * b[2], b[1] + Math.random() * b[3]); return; } const q = W().near(b[0] + Math.random() * b[2], b[1] + Math.random() * b[3]); if (!q || !this.go(q[0], q[1], null, this.temper.play > .9 && Math.random() < .5 && L.rank(this.r) >= 5)) this.wait = 3; }
  friend(o) { const a = this.r, b = o.r, n = a.rel[b.id] = b.rel[a.id] = Math.min(20, (a.rel[b.id] || 0) + 1); if (n === 4) { L.log(a, 'friend', L.nameOf(b)); L.log(b, 'friend', L.nameOf(a)); W().puff(this.x, this.y - 14, 'heart', 3); L.learn(a, 'friend'); L.learn(b, 'friend'); } }
  /* on the way to the clinic */
  escort(dt) {
    const p = LW.player, r = this.r; if (r.sp === 'bird') { this.x = p.x + (p.face === 'left' ? 4 : -4); this.y = p.y + .1; this.lift = 23; this.left = p.face === 'left'; this.pose = p.moving ? 'sit' : 'sleep'; return; }
    this.lift = 0; const gap = r.sp === 'cat' ? 44 : 24, dx = p.x - this.x, watched = r.sp === 'cat' && !p.moving && Math.hypot(dx, p.y - this.y) < 80 && { left: this.x < p.x, right: this.x > p.x, up: this.y < p.y, down: this.y > p.y }[p.face];
    this.follow(p, gap, dt); if (watched && this.pose !== 'walk') this.pose = 'sit'; void dx;
  }
  walkWith(o, dt) { this.lift = 0; if (o.map !== W().id) { this.owner = null; return; } this.follow(o, 20, dt); }
  follow(p, gap, dt) {
    const T = this.trail || (this.trail = []), l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.y) > 3) T.push([p.x, p.y]); let len = 0, a = [this.x, this.y]; for (const b of T) { len += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    if (len > gap + 3 && T.length) { let go = Math.min(len - gap, Math.max(34, Math.min(150, (len - gap) * 3)) * dt); while (go > 0 && T.length) { const n = T[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy); if (q <= go) { this.x = n[0]; this.y = n[1]; go -= q; T.shift(); } else { this.x += dx / q * go; this.y += dy / q * go; go = 0; } if (Math.abs(dx) > .6) this.left = dx < 0; } this.pose = 'walk'; this.idle = 0; }
    else { this.idle = (this.idle || 0) + dt; if (this.idle > .2) this.pose = this.idle > 12 ? 'sleep' : 'sit'; }
  }
  draw(g) {
    const n = this.sprite(this.pose), s = E.spr(n); if (!s) return; const hop = this.k.move === 'hop' && this.pose === 'walk' ? Math.max(0, Math.sin(this.t * 7.5)) * 3 : 0, x = Math.round(this.x - s.w / 2 - LW.cam.ix), y = Math.floor(this.y) - this.k.base - Math.round(this.lift + hop) - LW.cam.iy;
    if (x < -40 || y < -50 || x > E.vw + 10 || y > E.vh + 10) return;
    if (this.pose !== 'hide') { g.fillStyle = 'rgba(20,14,36,.26)'; g.fillRect(x + 4, Math.floor(this.y) - LW.cam.iy - (this.fly ? 0 : Math.round(this.lift)), s.w - 8, 2); }
    let f = Math.floor(this.t * (FRAMES[this.pose] || 2) * (this.run && this.pose === 'walk' ? 1.6 : 1)); if (this.pose === 'sit') f = this.t % 5 > 4.8 ? 3 : Math.floor(this.t * (this.love > 0 && this.r.sp === 'dog' ? 9 : 1.6)) % 3; E.draw(g, n, x, y, f % s.n, this.left);
    if (this.toy) E.draw(g, this.toy, x + (this.left ? -3 : s.w - 12), y + s.h - 13);
    if (this.pose === 'sleep' && this.t % 4 < 2.2) { const k = this.t % 4; g.globalAlpha = 1 - k / 2.2; g.fillStyle = '#ddd0ec'; const zx = Math.round(x + s.w / 2 + Math.sin(k * 3) * 2), zy = Math.round(y + 4 - k * 6); g.fillRect(zx, zy, 3, 1); g.fillRect(zx + 1, zy + 1, 1, 1); g.fillRect(zx, zy + 2, 3, 1); g.globalAlpha = 1; }
    const b = this.sayT > 0 ? this.say : LW.vet.wants(this.r) ? 'b_quest' : null; if (b && !LW.ui.busy()) E.draw(g, b, x + s.w / 2 - 9, y - 17 + Math.round(Math.sin(E.t * 3 + this.x)));
  }
}
LW.Creature = Creature;
/* who is in this place just now. Checked every second, so that animals come and go with the hours and with their people */
const place = function (r) {
  const m = W().map, id = W().id, s = m.spots && m.spots.pet, p = LW.player; let c;
  if (r.stage === 'escort') return new Creature(r, p.x, p.y);
  if (r.stage === 'wild') { const q = LW.rescue.spot(r); if (!q) return null; c = new Creature(r, q[0], q[1], q[2]); c.script = q[3]; return c; }
  const o = r.stage === 'adopted' && m.outdoor && LW.residents.all[r.owner]; if (o) { c = new Creature(r, o.x + 12, o.y); c.owner = o; return c; }
  const d = s && s.dens ? s.dens[r.sp] : s; if (!d) return null; const i = L.all().indexOf(r), b = d.bed[i % d.bed.length], ill = id === 'clinic';
  if (ill || LW.isNight()) { c = new Creature(r, b[0], b[1] + .4, b[2] || 3); const g = W().near(b[0], b[1] + 14); c.ground = g; c.pose = 'sleep'; c.wait = 4 + Math.random() * 9; return c; }
  const a = s.roam, g = W().near(a[0] + Math.random() * a[2], a[1] + Math.random() * a[3]) || b; return new Creature(r, g[0], g[1]);
};
let tick = 0;
L.sync = function () { const id = W().id; L.list = L.list.filter(c => (c.busy || L.where(c.r) === id) && L.get(c.id)); for (const r of L.all()) if (L.where(r) === id && !L.list.some(c => c.id === r.id)) { const c = place(r); if (c) L.list.push(c); } };
L.enter = function () { L.list = []; L.game = null; tick = 0; L.sync(); };
L.find = r => L.list.find(c => c.id === r.id);
L.update = function (dt) { if ((tick += dt) > 1) { tick = 0; L.sync(); if (LW.rescue) LW.rescue.look(); if (LW.adoption) LW.adoption.look(); } for (const c of L.list.slice()) c.update(dt); if (L.game) L.game.update(dt); };
/* a sound reaches ears according to temper */
L.noise = function (x, y, n) { for (const c of L.list) { if (c.script || c.owner || c.r.stage === 'escort' || Math.hypot(c.x - x, c.y - y) > 170) continue; if (Math.random() < c.temper.startle * n * (1 - c.r.trust / 160)) c.retreat(); else if (c.pose === 'sleep') { c.settle('sit', 3); } else { c.left = x < c.x; c.bubble('b_think', 1); } } };
})(window.LW = window.LW || {});
