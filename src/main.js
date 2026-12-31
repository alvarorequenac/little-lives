/* Ties it together: title, travelling, the passing of time, and the frame. */
(function (LW) {
'use strict';
const E = LW.E, W = LW.world, M = LW.main = { playing: false }, $ = id => document.getElementById(id);
const MINUTES_PER_SECOND = 1.8;     // one day here lasts a little over thirteen minutes

function banner(id) { const b = $('place'); b.classList.remove('on'); b.textContent = LW.tr(LW.PLACES[id]); void b.offsetWidth; b.classList.add('on'); }
function populate() { const id = W.id; LW.animals.enter(); LW.items.day(); LW.lives.enter(id); LW.clinic.enter(id); }
M.arrive = function (id, x, y, face) {
  const S = LW.S; W.enter(id); LW.player.place(x, y, face); LW.cam.shift = 0; S.map = id; S.x = x; S.y = y; S.places[id] = 1; sky(); populate(); LW.hud(); banner(id); LW.audio.scene(); LW.homes.enter(id); if (id === 'clinic') LW.rescue.arrive().catch(e => console.error(e)); LW.save();
};
M.travel = (id, x, y, face) => { LW.audio.sfx(/^(clinic|shop)$/.test(id) && W.id === 'town' ? 'bell' : 'wood'); return LW.ui.fade(() => M.arrive(id, x, y, face)); };
let hourSeen = -1;
const sky = () => W.setWeather(W.forecast(LW.S.day, LW.part()));
function newDay() { const S = LW.S, before = LW.season(); S.day++; S.daily = {}; LW.clinic.newDay(); LW.lives.newDay(); if (LW.season() !== before && M.playing) LW.toast(`Overnight, it has become ${LW.SEASONS[LW.season()].toLowerCase()}.`, 'i_leaf'); }
function advance(min) { const S = LW.S, a = S.min; S.min += min; LW.lives.pass(min); if (a < 300 && S.min >= 300) newDay(); if (S.min >= 1440) { S.min -= 1440; if (S.min >= 300) newDay(); } }
M.passTime = async function (h) {
  await LW.ui.fade(async () => { const S = LW.S; let d = h * 60 - S.min; if (d <= 0) d += 1440; advance(d); hourSeen = Math.floor(LW.hour()); sky(); LW.residents.reset(); const p = LW.player, sit = p.sit; populate(); p.sit = sit; LW.hud(); LW.audio.scene(); await LW.wait(500); }, 700);
  LW.toast(LW.pick(h < 12 ? ['Morning. Gulls, bread, and somebody barking at the bread.', 'You slept well. Something small slept on your slippers.'] : h < 20 ? ['The light has gone long and gold over the bay.', 'A few hours go by, on soft feet.'] : ['The lamps are lit, all the way down to the water.', 'Night. The lighthouse has the bay to itself.'])); LW.save();
};
M.unstick = function () {
  const p = LW.player, m = W.map, bad = (x, y) => x < 0 || y < 0 || x > m.w || y > m.h || W.hit(x - 5, y - 4, 10, 5); if (!bad(p.x, p.y)) return;
  for (let r = 1; r < 40; r++) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * .3927) * r, y = p.y + Math.sin(a * .3927) * r; if (!bad(x, y) && W.free(x, y)) { p.x = x; p.y = y; return; } }
  const d = m.doors[0], n = W.near(p.x, p.y) || (d ? W.near(d.x + d.w / 2, d.y + (m.outdoor ? 20 : -8)) : W.near(...m.at.start)); if (n) p.place(n[0], n[1]);
};
M.refresh = function () { if (!M.playing) return; sky(); W.rebuild(); LW.animals.enter(); LW.hud(); };

function door() {
  const p = LW.player; if (!p.moving) return; for (const d of W.map.doors) {
    if (d.side) { if (p.face === d.side && p.x > d.x && p.x < d.x + d.w && p.y > d.y && p.y < d.y + d.h) { M.travel(d.to, d.tx, d.ty, d.side); return; } continue; }
    const up = W.map.outdoor || d.up, inX = p.x > d.x - 1 && p.x < d.x + d.w + 1; if (!inX) continue;
    if (up ? p.y < d.y + d.h + 10 && p.y > d.y - 6 && LW.input.y <= 0 && p.face === 'up' : p.y > d.y + 1) { M.travel(d.to, d.tx, d.ty, up ? 'up' : 'down'); return; }
  }
}
function tick(dt) {
  LW.input.read(); if (!M.playing) return title(dt);
  const S = LW.S, busy = LW.ui.busy();
  if (!busy) { advance(dt * MINUTES_PER_SECOND); const h = Math.floor(LW.hour()); if (h !== hourSeen) { hourSeen = h; const was = W.weather; sky(); if (was !== W.weather) LW.animals.enter(); LW.audio.scene(); LW.items.day(); LW.save(); } }
  LW.player.update(dt, busy); if (!busy) { LW.residents.update(dt); door(); }
  LW.lives.update(dt); LW.clinic.update(dt); LW.animals.update(dt); W.update(dt);
  const p = LW.player; if (!p.sit) { S.x = Math.round(p.x); S.y = Math.round(p.y); }
  LW.cam.update(dt, p.x, p.y, W.map.w, W.map.h);
  const act = [p, ...LW.residents.here(), ...LW.clinic.list, ...LW.lives.list, ...(LW.lives.game && LW.lives.game.things || []), ...LW.animals.list, ...LW.items.list];
  W.draw(E.g, act); W.light(E.g);
  const t = LW.inter.target = busy ? null : LW.inter.find(); LW.ui.prompt(t); $('btn-act').classList.toggle('live', !!t || !!LW.ui.dlg); LW.hud(true);
}
/* ---------- title: a spring morning over the bay, and four of the town waiting by the gate ---------- */
const FOUR = [['tortie', 212, 238], ['wheat', 350, 243], ['lop', 392, 246], ['canary', 170, 236]], petals = [];
function title(dt) {
  const g = E.g, { vw, vh } = E, k = Math.max(1, Math.ceil(Math.max(vw / 480, vh / 270) - .02)), w = 480 * k, h = 270 * k, fx = vw / vh < 1 ? .8 : .5, x = Math.round((vw - w) * fx), y = vh - h, t = E.t; E.el.style.transform = '';
  g.imageSmoothingEnabled = false; g.drawImage(E.img.title_sky, x, y, w, h);
  g.fillStyle = '#fffdf2'; for (let i = 0; i < 46; i++) { const a = Math.sin(t * 1.5 + i * 1.9); if (a > .1) { g.globalAlpha = a * .8; g.fillRect(x + (i * 71 % 480 + Math.round(Math.sin(t * .4 + i) * 3)) * k, y + (160 + i * 7 % 50) * k, (2 + (a * 4 | 0)) * k, k); } } g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const s = E.spr('gull'), q = (t * (7 + i * 2) + i * 190) % 560 - 40, f = (t + i * 2) % 6 < 2 ? 2 + Math.floor(t * 8) % 2 : 2; g.drawImage(E.img[s.img], s.x + f * s.w, s.y, s.w, s.h, x + Math.round(q) * k, y + Math.round(96 + i * 17 + Math.sin(t * .7 + i) * 5) * k, s.w * k, s.h * k); }
  g.drawImage(E.img.title_front, x, y, w, h);
  FOUR.forEach(([n, px, py], i) => { const s = E.spr(`life_${n}_well_sit`), f = (t + i * 1.7) % 5 > 4.8 ? 3 : Math.floor(t * 1.6 + i) % 3; g.fillStyle = 'rgba(24,44,36,.25)'; g.fillRect(x + (px + 4) * k, y + (py - 1) * k, (s.w - 8) * k, 2 * k); g.drawImage(E.img[s.img], s.x + f * s.w, s.y, s.w, s.h, x + px * k, y + (py - s.h) * k, s.w * k, s.h * k); });
  if (LW.S.set.motion && petals.length < 22 && Math.random() < dt * 4) petals.push({ x: Math.random() * 480, y: 60 + Math.random() * 90, p: Math.random() * 6, l: 12 }); for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.l -= dt; p.x += (9 + Math.sin(t + p.p) * 8) * dt; p.y += 10 * dt; if (p.l < 0) { petals.splice(i, 1); continue; } g.globalAlpha = Math.min(1, p.l); g.fillStyle = i % 2 ? '#fff4ee' : '#f2c9c1'; const f = Math.sin(t * 4 + p.p) > 0; g.fillRect(x + Math.round(p.x) * k, y + Math.round(p.y) * k, (f ? 3 : 2) * k, (f ? 1 : 2) * k); } g.globalAlpha = 1;
}
function showTitle() {
  M.playing = false; document.body.classList.remove('playing'); $('title').classList.add('on'); const m = $('menu'); m.textContent = ''; const S = LW.S;
  if (S.started) m.append(LW.btn('Continue', () => go(false), 'main'), LW.btn('New game', async () => { if (await LW.confirm('Start again from the first morning? The clinic you have now will be forgotten.', 'Start again')) { LW.resetSave(); wake(); await begin(); } }, 'quiet'));
  else m.append(LW.btn('New game', begin, 'main')); m.append(LW.btn('Settings', () => LW.journal.settings(), 'quiet'), LW.btn(LW.lang === 'es' ? 'English' : 'Espa\u00f1ol', () => { LW.setLang(LW.lang === 'es' ? 'en' : 'es'); M.relabel(); }, 'quiet lang')); LW.audio.scene(); setTimeout(() => { const b = m.querySelector('button'); if (b && !LW.input.touch) b.focus({ preventScroll: true }); }, 50);
}
M.relabel = () => { if (!M.playing) showTitle(); };
function wake() { LW.residents.init(); LW.clinic.list = []; hourSeen = -1; }
async function go(first) {
  await LW.ui.fade(() => { const S = LW.S; $('title').classList.remove('on'); document.body.classList.add('playing'); M.playing = true; M.arrive(S.map, S.x, S.y, 'down'); M.unstick(); });
  if (!first) LW.toast(LW.pick(['Everybody noticed you were gone. Nobody will admit it.', 'The kettle is on, and there is hair on your coat already.']));
  if (LW.recovered) { LW.recovered = false; LW.toast('The last save was damaged, so this is the copy from the day before. The damaged one has been kept.'); }
}
async function begin() {
  if (!await M.wardrobe(true)) return; const S = LW.S; S.started = true; LW.saveNow(); await go(true); await LW.wait(700);
  await LW.say(null, ['The bus sighs, lowers you on to the pavement, and goes away. It is quiet. There is salt in the air, and somebody is baking.', 'You have one suitcase, a new white coat, and a letter that you have already read four times.']);
  await LW.read('From Dr. Marsh, Clover Bay', 'Dear doctor,\n\nThe clinic is small. The town is smaller. Between them they contain one hundred and four animals, and I know the name of every one.\n\nMy hands are not what they were, and I would like to hand over the key while I can still find it. There is a room for you upstairs, and a barn next door that has been empty for too long.\n\nCome on the early bus. I will be outside, pretending that I am not waiting.\n\nE. Marsh');
  S.flags.letter = 1; LW.hud(); LW.save(); LW.toast(LW.input.touch ? 'Drag anywhere to walk. Tap things, or the round button, to look closer.' : 'Walk with WASD or the arrows. Press E to look closer. J opens your notebook.', 'u_book');
}
M.reset = function () { LW.resetSave(); wake(); LW.ui.fade(showTitle); };
M.pause = () => LW.ui.open('paper small', (w, close, me) => { const go2 = f => () => { close(); f(); }; const c = LW.el('div', 'col'); c.append(LW.btn('Carry on', () => close(), 'main'), LW.btn('Notebook', go2(() => LW.journal.open('today'))), LW.btn('Scrapbook', go2(() => LW.album.open())), LW.btn('Settings', go2(() => LW.journal.open('settings'))), LW.btn('Save, and go to the title', go2(() => { LW.saveNow(); LW.ui.fade(showTitle); }), 'quiet')); w.append(LW.el('h2', '', 'Paused'), LW.el('p', 'soft', 'Everybody is having a short nap until you come back.'), c); me.key = e => { if (e.code === 'KeyP') { close(); return true; } }; });
LW.journal.settings = () => LW.ui.open('paper', (w, close) => { const p = LW.el('div', 'page inset'); LW.journal.close = close; w.append(p, LW.btn('Done', () => close(), 'quiet')); LW.journal.fill('settings', p); });

M.wardrobe = first => LW.ui.open('paper wardrobe', (w, close) => {
  const S = LW.S, L = LW.LOOKS, c = LW.el('canvas', 'px'); c.width = 40; c.height = 40; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; let face = 0, t = 0; const F = ['down', 'left', 'up', 'right'];
  const draw = () => { g.fillStyle = '#cfe3cf'; g.fillRect(0, 0, 40, 40); g.fillStyle = '#e3efda'; for (let i = 0; i < 40; i += 8) g.fillRect(i, 0, 4, 31); g.fillStyle = '#c99a6a'; g.fillRect(0, 31, 40, 9); g.fillStyle = '#e0b888'; g.fillRect(0, 31, 40, 1); E.player(g, S.look, 20, 36, F[face], [1, 0, 2, 0][t % 4]); }; const iv = setInterval(() => { t++; draw(); }, 190); draw();
  const row = (n, k) => { const r = LW.el('div', 'wrow'), v = LW.el('span'); const say = x => { const [c, d] = x.split('/'); return LW.tr(c === 'lav' ? 'lavender' : c) + (d ? LW.tr(', ' + d) : ''); }; const set = d => { const a = L[k]; S.look[k] = a[(a.indexOf(S.look[k]) + d + a.length) % a.length]; v.textContent = say(S.look[k]); draw(); }; const a = LW.btn('\u2039', () => set(-1), 'arrow'), b = LW.btn('\u203a', () => set(1), 'arrow'); a.setAttribute('aria-label', LW.tr(`Previous: ${n}`)); b.setAttribute('aria-label', LW.tr(`Next: ${n}`)); r.append(LW.el('b', '', n), a, v, b); v.textContent = say(S.look[k]); return r; };
  const turn = LW.btn('Turn', () => { face = (face + 1) % 4; draw(); }, 'quiet'); const side = LW.el('div', 'pre'); side.append(c, turn); const rows = LW.el('div', 'rows'); rows.append(row('Skin', 'skin'), row('Hair', 'style'), row('Colour', 'hair'), row('Under the coat', 'outfit')); const both = LW.el('div', 'both'); both.append(side, rows);
  w.append(LW.el('h2', '', first ? 'The new vet' : 'The mirror'), LW.el('p', 'soft', first ? 'This is you. You can change it whenever you like, at the mirror upstairs.' : 'There is hair on the coat. It is not yours.'), both, LW.btn(first ? 'That\u2019s me' : 'That\u2019s better', () => { clearInterval(iv); LW.save(); close(true); }, 'main')); LW.main._iv = iv;
}, { esc: true }).then(v => { clearInterval(LW.main._iv); LW.save(); return v; });

/* ---------- waking up ---------- */
async function boot() {
  LW.load(); E.init(); LW.input.init(); const bar = $('bar');
  try { await E.loadAll(p => { bar.style.transform = `scaleX(${p})`; }); }
  catch (e) { $('loading').querySelector('p').textContent = LW.tr('Some of the pictures did not arrive. Check the connection and reload.'); console.error(e); return; }
  wake(); const first = () => { LW.audio.unlock(); }; for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, first);
  $('btn-book').addEventListener('click', () => { if (!LW.ui.busy()) LW.journal.open(); }); $('btn-pause').addEventListener('click', () => { if (!LW.ui.busy()) M.pause(); }); $('dialog').addEventListener('click', () => LW.ui.tap()); $('btn-book').append(LW.icon('u_book')); $('btn-album').append(LW.icon('u_album')); $('btn-album').addEventListener('click', () => { if (!LW.ui.busy()) LW.album.open(); }); $('btn-album').addEventListener('pointerup', e => e.currentTarget.blur()); for (const b of [$('btn-book'), $('btn-pause')]) b.addEventListener('pointerup', () => b.blur());
  addEventListener('blur', () => { if (M.playing) LW.saveNow(); }); $('loading').classList.add('off'); setTimeout(() => $('loading').remove(), 700); showTitle(); E.start(tick); offline();
}
function offline() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  /* a new version arrived while the title was showing: open it now. Mid-visit, it waits for next time. */
  const had = navigator.serviceWorker.controller; let once = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once && !M.playing && !LW.ui.busy()) { once = 1; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(() => { LW.offline = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }).catch(e => console.warn('Offline play is unavailable:', e.message));
}
M.tick = tick; M.advance = advance; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})(window.LW = window.LW || {});
