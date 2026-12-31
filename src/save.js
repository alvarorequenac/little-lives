/* Progress lives in localStorage under one key. Unknown or damaged saves fall back safely. */
(function (LW) {
'use strict';
const KEY = 'little-lives-save', BAK = KEY + '-bak', BROKEN = KEY + '-broken', VERSION = 3;
const fresh = () => ({
  v: VERSION, started: false, look: { skin: 'peach', style: 'long', hair: 'chestnut', outfit: 'forest/trousers' },
  map: 'town', x: 728, y: 272, day: 1, min: 8 * 60 + 5, seed: Math.floor(Math.random() * 1e9),
  coins: 20, items: {}, found: {}, decor: { loft: 1, rug_moss: 1, pic_sea: 1, armchair: 1 }, placed: { wall: 'loft', rug: 'rug_moss', picA: 'pic_sea', chairs: 'armchair' },
  npc: {}, threads: {}, flags: {}, daily: {}, places: {},
  clinic: { open: false, queue: [], next: 0, helped: 0, up: {}, book: {}, recent: [], last: '', today: { seen: 0, in: 0, gift: 0, out: 0 } },
  lives: LW.lives ? LW.lives.fresh() : {},
  set: { music: .7, amb: .7, sfx: .8, mute: false, season: 'drift', text: 1, motion: true },
});
function merge(base, over) {
  for (const k in over) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object') merge(base[k], over[k]);
    else if (over[k] !== undefined && over[k] !== null && (base[k] === undefined || typeof base[k] === typeof over[k]) && !(typeof over[k] === 'number' && !isFinite(over[k]))) base[k] = over[k];
  }
  return base;
}
LW.fresh = fresh;
/* MIGRATE[n] turns a save of version n into version n + 1. Versions 1 and 2 were early trials set in another town:
   the animals you met, the settings and your own face are carried over, and the rest begins here. */
const MIGRATE = { 1: s => { s.v = 2; delete s.lives; return s; }, 2: s => { const t = fresh(), met = s.lives && s.lives.met; for (const k of ['started', 'look', 'set', 'day', 'seed', 'lives']) if (s[k] !== undefined) t[k] = s[k]; if (met) { t.flags = { key: 1, first: 1 }; t.items = { key: 1 }; t.clinic.helped = 1; } return t; } };
/* anything a damaged or hand-edited save could hold that the rest of the game would trip over */
function mend(S) {
  const C = S.clinic, num = (o, k, d, a, b) => { o[k] = typeof o[k] === 'number' && isFinite(o[k]) ? Math.max(a, Math.min(b, o[k])) : d; }; num(S, 'coins', 20, 0, 1e6); num(S, 'day', 1, 1, 1e6); num(S, 'min', 485, 0, 1439.9); num(C, 'helped', 0, 0, 1e6); for (const k in C.today) num(C.today, k, 0, 0, 1e6); S.coins = Math.round(S.coins);
  const seats = {}; C.queue = (Array.isArray(C.queue) ? C.queue : []).filter(e => e && LW.PATIENTS[e.p] && LW.CASES[e.k] && e.seat >= 0 && e.seat < 4 && !seats[e.seat] && (seats[e.seat] = 1)); C.recent = C.recent.filter(k => LW.CASES[k]);
  for (const b of [S.items, S.found]) for (const k in b) if (!LW.COLLECT[k] && !LW.KEEP[k] || !(b[k] > 0)) delete b[k]; for (const k in S.placed) if (!LW.DECOR[S.placed[k]]) delete S.placed[k]; if (!S.placed.wall) S.placed.wall = 'loft';
  for (const k of ['skin', 'style', 'hair', 'outfit']) if (!LW.LOOKS[k].includes(S.look[k])) S.look[k] = fresh().look[k]; if (!LW.MAPS[S.map]) { S.map = 'town'; S.x = 728; S.y = 272; } if (S.daily.drops && Array.isArray(S.daily.drops)) S.daily = {};
}
/* A save that cannot be understood is put to one side, never written over. false means there was one, and it could not be read. */
function read(key) {
  let t = null; try { t = localStorage.getItem(key); } catch (e) { return null; } if (t === null) return null;
  try { let s = JSON.parse(t); if (s && typeof s === 'object' && !Array.isArray(s) && s.v >= 1 && s.v <= VERSION) { while (s.v < VERSION) s = MIGRATE[s.v](s); return s; } } catch (e) { /* not a save */ }
  if (key === KEY) try { localStorage.setItem(BROKEN, t); } catch (e) { /* no room */ } return false;
}
LW.load = function () {
  let s = read(KEY); LW.recovered = false;
  if (s === false) { s = read(BAK) || null; LW.recovered = !!s; }
  LW.S = merge(fresh(), s || {}); LW.S.v = VERSION;
  LW.lives.repair(LW.S);
  if (s && !LW.recovered) try { const d = new Date().toDateString(); if (localStorage.getItem(BAK + '-day') !== d) { localStorage.setItem(BAK, JSON.stringify(s)); localStorage.setItem(BAK + '-day', d); } } catch (e) { /* no room for a second copy */ }
  if (s && s.placed && typeof s.placed === 'object') LW.S.placed = Object.assign({}, s.placed);   // spaces that were emptied stay empty
  mend(LW.S); for (const k of ['music', 'amb', 'sfx']) LW.S.set[k] = Math.max(0, Math.min(1, LW.S.set[k]));
  return LW.S;
};
let queued = 0;
LW.saveNow = function () {
  queued = 0;
  if (!LW.S || !LW.S.started) return;
  try { localStorage.setItem(KEY, JSON.stringify(LW.S)); LW.saveOK = true; }
  catch (e) { if (LW.saveOK !== false) { LW.saveOK = false; LW.toast && LW.toast('This browser will not let the game save. Private windows often forbid it.'); } }
};
LW.save = () => { if (!queued) queued = setTimeout(LW.saveNow, 400); };
LW.resetSave = function () {
  clearTimeout(queued); queued = 0; const keep = LW.S && LW.S.set;
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing stored */ }
  LW.S = fresh(); if (keep) LW.S.set = keep;
};
addEventListener('pagehide', () => LW.saveNow());
document.addEventListener('visibilitychange', () => { if (document.hidden) LW.saveNow(); });
})(window.LW = window.LW || {});
