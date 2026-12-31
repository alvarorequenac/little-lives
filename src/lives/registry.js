/* The animal register: one record for each life, found by its id, never deleted.
   Every other file in this folder reads and changes animals through here, so nothing about them is ever kept in two places.
   What an animal IS (species, coat, story) stays in data-lives.js; what has HAPPENED to it is in the record. */
(function (LW) {
'use strict';
const L = LW.lives = { list: [] }, ORDER = LW.STAGES;
L.fresh = () => ({ v: 1, next: 1, met: 0, animals: {}, calls: {}, rep: { vet: 0, rescue: 0, trust: 0, adopt: 0 }, bowls: {}, mail: [], seen: {}, guest: '' });
const st = () => LW.S.lives || (LW.S.lives = L.fresh());
L.state = st;
/* one clock that only goes forward: a day begins at five in the morning */
L.now = () => LW.S.day * 1440 + (LW.S.min < 300 ? LW.S.min + 1440 : LW.S.min);
L.all = () => Object.values(st().animals);
L.get = id => st().animals[id];
L.byDef = d => L.all().find(r => r.def === d);
L.def = r => LW.LIVES[r.def]; L.sp = r => LW.SPECIES[r.sp]; L.temper = r => LW.TEMPERS[r.temper];
L.rank = r => ORDER.indexOf(r.stage);
L.at = (r, stage) => L.rank(r) >= ORDER.indexOf(stage);
L.nameOf = r => r.name || LW.LIVES[r.def].name;
L.whoOf = id => LW.first(id);
L.hearts = r => Math.min(5, Math.floor(r.trust / 20 + .001));
L.ownerOf = id => L.all().find(r => r.owner === id && r.stage === 'adopted');

L.make = function (def) {
  const old = L.byDef(def); if (old) return old;                // the same animal is never found twice
  const s = st(), d = LW.LIVES[def], id = 'life-' + s.next++;
  return s.animals[id] = { id, def, sp: d.sp, look: d.look, name: d.name, nick: '', temper: d.temper, also: d.also, stage: 'wild', owner: '', trust: 0, since: L.now(),
    needs: { food: 45, water: 40, rest: 35, joy: 30 }, mem: { good: 0, bad: 0, last: '' }, done: {}, known: {}, med: { looked: {}, signs: [], ruled: [], cond: '', step: 0, at: 0, dose: 0, doseAt: 0, care: 0 }, log: [], rel: {}, page: [], apps: [], appAt: 0, home: null, past: [], photos: [] };
};
/* the diary of a life. Kept as a key and its words, so that it can be read in either language */
L.log = function (r, k, ...a) { r.log.push([LW.S.day, LW.season(), k].concat(a)); if (r.log.length > 160) { const i = r.log.findIndex(e => e[2] === 'visit' || e[2] === 'letter'); r.log.splice(i < 0 ? 40 : i, 1); } LW.save(); };
L.logText = function (r, e) { const f = LW.LOG[e[2]]; if (!f) return ''; const [a, b] = e.slice(3), w = v => typeof v === 'string' ? LW.tr(v, 1) : v; return LW.tr(f(L.nameOf(r), a === undefined ? '' : w(a), b === undefined ? '' : w(b))); };

/* Trust: kindness counts once for each part of the day, so it cannot be hurried; rough handling is remembered, gently. */
L.trust = function (r, n, why) {
  const key = why + LW.S.day + LW.part(), t = L.temper(r), was = L.hearts(r); if (n > 0 && why) { if (r.done[why] === key) n = Math.min(1, n * .15); r.done[why] = key; }
  if (n > 0) { if (why !== 'found' && LW.clinic.has('yard')) n *= 1.25; n *= why === 'quiet' && t.best === 'quiet' || why === 'hand' && t.best === 'hand' || why === 'toy' && t.best === 'toy' ? 1.35 : 1; r.mem.good++; } else r.mem.bad++;
  r.mem.last = why || ''; r.trust = LW.clamp(r.trust + n, 0, 100); const h = L.hearts(r);
  if (h > was && h >= 4 && !r.done.hearts) { r.done.hearts = 1; L.log(r, 'hearts'); }
  LW.save(); return n;
};
L.learn = function (r, k) { if (r.known[k]) return false; r.known[k] = LW.S.day; const t = L.def(r).traits[k]; L.log(r, 'trait', t); LW.toast(LW.LOG.trait('', LW.tr(t)), 'u_album'); return true; };
L.need = (r, k, n) => { r.needs[k] = LW.clamp(r.needs[k] + n, 0, 100); };
L.rep = (k, n) => { const s = st().rep; s[k] = Math.min(100, s[k] + n); };
L.repWord = n => n >= 60 ? 'Spoken of in other towns' : n >= 35 ? 'Trusted by everyone here' : n >= 15 ? 'Well thought of' : n > 0 ? 'Being talked about, kindly' : 'Nobody has heard yet';

/* where an animal is, from nothing but the record and the hour */
L.where = function (r) {
  const h = LW.hour();
  if (r.stage === 'wild') return { thimble: 'town', barley: '', nutmeg: '', quaver: 'shore' }[r.def] || '';
  if (r.stage === 'escort') return LW.world.id;
  if (r.stage === 'waiting' || r.stage === 'known' || r.stage === 'recovering') return 'clinic';
  if (r.stage === 'adopted') { if (LW.SPECIES[r.sp].walks || r.sp === 'rabbit') { const o = LW.residents.all[r.owner]; if (o && (o.map === 'town' || o.map === 'shore' && LW.SPECIES[r.sp].walks)) return o.map; } return LW.ADOPTERS[r.owner] ? LW.ADOPTERS[r.owner].home : 'shelter'; }
  if (st().guest === r.id && (h >= 18 || h < 9)) return 'loft';
  if (LW.SPECIES[r.sp].yard && h >= 9 && h < 16.5 && !/rain|snow/.test(LW.world.weather)) return 'town';
  return 'shelter';
};
/* time going by. An animal can be hungry or bored, but the clinic looks after everybody: nothing here can ever come to harm. */
L.pass = function (min) {
  if (!LW.S.lives) return; const h = min / 60;
  for (const r of L.all()) {
    if (r.stage === 'wild') continue; const home = r.stage === 'adopted', lo = home ? 45 : 22;
    r.needs.food = Math.max(lo, r.needs.food - h * 5); r.needs.water = Math.max(lo, r.needs.water - h * 6); r.needs.joy = Math.max(lo, r.needs.joy - h * 3.4); r.needs.rest = LW.isNight() ? Math.min(100, r.needs.rest + h * 11) : Math.max(lo, r.needs.rest - h * 3);
  }
};
L.newDay = function () { if (!LW.S.lives) return; st().bowls = {}; for (const r of L.all()) for (const k in r.done) if (typeof r.done[k] === 'string' && !r.done[k].includes(k + LW.S.day)) delete r.done[k]; if (LW.homes) LW.homes.newDay(); };

/* Put right anything a damaged or hand-edited save might hold. Never throws, never removes an animal that can be understood. */
L.repair = function (S) {
  const f = L.fresh(); let s = S.lives; if (!s || typeof s !== 'object' || Array.isArray(s)) { S.lives = f; return; }
  for (const k in f) if (s[k] === undefined || s[k] === null || typeof s[k] !== typeof f[k] || Array.isArray(s[k]) !== Array.isArray(f[k])) s[k] = f[k];
  for (const k in f.rep) s.rep[k] = isFinite(s.rep[k]) && typeof s.rep[k] === 'number' ? LW.clamp(s.rep[k], 0, 100) : 0;
  const seen = {}, out = {}, homes = {}; let top = 0;
  for (const key of Object.keys(s.animals)) {
    const r = s.animals[key], d = r && typeof r === 'object' && LW.LIVES[r.def]; if (!d || seen[r.def]) continue; seen[r.def] = 1;
    const m = /^life-(\d+)$/.exec(key), id = m ? key : 'life-x' + key.replace(/\W/g, ''); if (m) top = Math.max(top, +m[1]);
    S.lives = f; const b = L.make(r.def); delete f.animals[b.id]; S.lives = s;
    for (const k in b) { const v = r[k], w = b[k]; if (k === 'home') r.home = v && typeof v === 'object' ? v : null; else if (v === undefined || v === null || typeof v !== typeof w || Array.isArray(v) !== Array.isArray(w) || typeof v === 'number' && !isFinite(v)) r[k] = w; else if (w && typeof w === 'object' && !Array.isArray(w)) for (const q in w) if (v[q] === undefined || v[q] === null || typeof v[q] !== typeof w[q]) v[q] = w[q]; }
    r.id = id; r.sp = d.sp; r.look = d.look; r.temper = d.temper; r.also = d.also; r.trust = LW.clamp(r.trust, 0, 100); for (const k in r.needs) r.needs[k] = LW.clamp(+r.needs[k] || 0, 0, 100); r.log = r.log.filter(e => Array.isArray(e) && typeof e[2] === 'string'); r.photos = r.photos.filter(p => p && LW.MAPS[p.map]); r.apps = r.apps.filter(a => a && LW.ADOPTERS[a.who]);
    if (!ORDER.includes(r.stage)) r.stage = r.med.cond ? 'recovering' : 'waiting';
    if (r.stage === 'escort') r.stage = 'waiting';             // nobody is left standing on a road
    if (r.stage === 'adopted') { if (!LW.ADOPTERS[r.owner] || homes[r.owner]) { r.stage = 'well'; r.owner = ''; r.home = null; } else { homes[r.owner] = 1; if (!r.home) r.home = { day: S.day, fit: 60, settle: 60, visits: 0, last: 0, gifts: [], sent: {}, helped: 0 }; const H = r.home, g = { day: S.day, fit: 60, settle: 60, visits: 0, last: 0, helped: 0 }; for (const k in g) if (typeof H[k] !== 'number' || !isFinite(H[k])) H[k] = g[k]; if (!Array.isArray(H.gifts)) H.gifts = []; if (!H.sent || typeof H.sent !== 'object') H.sent = {}; } } else { r.owner = ''; r.home = null; }
    out[id] = r;
  }
  s.animals = out; s.next = Math.max(typeof s.next === 'number' && isFinite(s.next) ? s.next : 1, top + 1); s.mail = s.mail.filter(m => m && LW.LETTER[m.k] && out[m.id] && LW.ADOPTERS[m.who]);
};
})(window.LW = window.LW || {});
