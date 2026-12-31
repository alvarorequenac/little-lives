/* A day at the clinic: the sign on the door, who is on the bench, the consultation, the tin, and what the tin buys. */
(function (LW) {
'use strict';
const L = LW.lives, C = LW.clinic = { list: [], OPEN: 8, CLOSE: 17 }, el = LW.el, K = () => LW.S.clinic, first = id => LW.first(id);
const BED = [216, 142.5, 26];
C.seats = () => K().up.bench ? 4 : 2;
C.has = k => !!K().up[k];
C.pet = e => LW.PATIENTS[e.p];
C.can = () => LW.hour() >= 5 && LW.hour() < 16.5;
/* a visiting pet is drawn and moved by the same body as a rescued one, but it is never in the register */
const record = (e, well) => { const p = C.pet(e); return { id: 'guest-' + e.p, sp: p.sp, look: p.look, temper: 'gentle', stage: well ? 'well' : 'waiting', trust: 60, mem: { good: 0, bad: 0 }, needs: {}, rel: {}, med: { looked: {}, care: 0 }, since: e.at, name: p.name }; };
const trail = (c, man) => function (dt) { this.t += 0; if (this.r.sp === 'bird') { this.x = man.x + (man.face === 'left' ? 4 : -4); this.y = man.y + .1; this.lift = 21; this.left = man.face === 'left'; this.pose = 'sit'; } else { this.lift = 0; this.follow(man, 17, dt); } void c; };
const rest = (c, s) => function (dt) {
  if (this.r.sp === 'bird') { this.x = s[0] + 6; this.y = s[1] + .8; this.lift = 11; this.pose = this.t % 11 < 8 ? 'sit' : 'sleep'; return; }
  const dx = s[2] - this.x, dy = s[3] - this.y, d = Math.hypot(dx, dy), q = 38 * dt; this.lift = 0; if (d > 1.5) { const k = Math.min(1, q / d); this.x += dx * k; this.y += dy * k; this.pose = 'walk'; if (Math.abs(dx) > 1) this.left = dx < 0; } else this.pose = this.t % 23 < 15 ? 'sit' : 'sleep'; void c;
};
const bring = function (e, walking) {
  const s = LW.MAPS.clinic.seats[e.seat], p = new LW.Person(C.pet(e).who, 200, 226), c = new LW.Creature(record(e), 200, 238); p.client = c.client = e; e.t = null; const sit = () => { p.x = s[0]; p.y = s[1] + .4; p.seat = 1; p.route = null; p.face = 'down'; c.trail = null; c.script = rest(c, s); };
  p.bubble = () => null; c.script = trail(c, p); C.list.push(p, c); if (walking) p.go(s[0], s[1] + 12, sit); else { sit(); c.x = s[2]; c.y = s[3]; } return [p, c];
};
C.of = e => C.list.filter(a => a.client === e);
C.enter = function (id) { C.list = []; if (id === 'clinic') for (const e of K().queue) bring(e, false); };
const goes = function (e) { K().queue = K().queue.filter(q => q !== e); const [p, c] = C.of(e); if (!p) return; const s = LW.MAPS.clinic.seats[e.seat]; p.seat = 0; p.leaving = 1; p.y = s[1] + 12; c.lift = 0; c.x = p.x + 10; c.y = p.y + 4; c.trail = null; c.script = trail(c, p); p.go(200, 232, () => { C.list = C.list.filter(a => a.client !== e); LW.audio.sfx('bell'); }); };
/* who comes next: somebody whose person is not already here, and preferably somebody you have seen least */
C.arrive = function () {
  const k = K(), used = k.queue.map(e => C.pet(e).who), taken = k.queue.map(e => e.seat); let seat = 0; while (taken.includes(seat)) seat++; if (seat >= C.seats()) return null; let e;
  if (!k.helped && !k.queue.length) e = { p: 'crumpet', k: 'burrs' };
  else { const ids = Object.keys(LW.PATIENTS).filter(p => !used.includes(LW.PATIENTS[p].who) && p !== k.last).sort((a, b) => (k.book[a] || 0) - (k.book[b] || 0) + (Math.random() - .5) * 1.6), p = ids[0]; if (!p) return null; const all = Object.keys(LW.CASES).filter(c => LW.CASES[c].sp.includes(LW.PATIENTS[p].sp) && !k.recent.includes(c)); e = { p, k: LW.pick(all.length ? all : ['checkup']) }; }
  e.seat = seat; e.at = L.now(); k.queue.push(e); k.recent = k.recent.concat(e.k).slice(-5); k.last = e.p; k.next = L.now() + 32 + Math.random() * 26; LW.audio.sfx('bell');
  if (LW.world.id === 'clinic') bring(e, true); else LW.toast(LW.tr(`${LW.PATIENTS[e.p].name} is in the waiting room, with ${first(LW.PATIENTS[e.p].who)}.`), 'u_clinic'); LW.hud(); LW.save(); return e;
};
C.toggle = async function () {
  const k = K(); if (!k.open && !C.can()) return LW.say(null, LW.hour() < 5 ? 'It is the middle of the night. Even the sign is asleep.' : 'The day is nearly over. The sign can wait until the morning.');
  const i = await LW.ask(null, k.open ? 'The sign says OPEN.' : 'The sign says CLOSED. Beyond the glass, somebody small is sitting very straight, with a dog.', k.open ? ['Close for today', 'Leave it open'] : ['Turn it to OPEN', 'Not yet']); if (i !== 0) return; if (k.open) return C.shut(true);
  k.open = true; k.next = L.now() + (k.helped ? 8 : 1.5); LW.audio.sfx('click'); LW.toast('The clinic is open.', 'u_clinic'); LW.world.rebuild(); LW.hud(); LW.save();
};
C.shut = function (early) {
  const k = K(); if (!k.open) return; k.open = false; LW.audio.sfx('click'); const n = k.queue.length; for (const e of k.queue.slice()) goes(e); if (n) LW.earn(n * 3, 'in'); LW.toast(n ? 'Closed for today. Dr. Marsh sees the last ones out.' : early ? 'Closed for today.' : 'Five o\u2019clock. The sign goes back to CLOSED.', 'u_clinic'); LW.world.rebuild(); LW.hud(); LW.save();
};
let sec = 0;
C.update = function (dt) {
  for (const a of C.list.slice()) a.update(dt); if (LW.ui.busy() || (sec += dt) < .5) return; sec = 0; const k = K(), now = L.now(); if (!k.open) return; if (LW.hour() >= C.CLOSE || LW.hour() < 5) return C.shut();
  for (const e of k.queue.slice()) if (now - e.at > 230 && k.helped) { goes(e); LW.earn(3, 'in'); LW.toast(`Dr. Marsh saw ${LW.tr(C.pet(e).name)} while you were busy.`, 'u_clinic'); LW.hud(); }
  if (now >= k.next) C.arrive();
};
/* ---------- the consultation ---------- */
C.see = async function (e) {
  const pet = C.pet(e), P = LW.CASES[e.k], n = LW.tr(pet.name, 1), who = pet.who, [man, c] = C.of(e); if (!man || !man.seat) return; const r = c.r;
  await LW.say(who, P.say(n)); const s = c.script; c.script = function () { this.pose = 'sit'; this.lift = BED[2]; this.x = BED[0]; this.y = BED[1]; }; LW.player.x = BED[0]; LW.player.y = 154; LW.player.face = 'up'; LW.player.goal = null;
  const done = await C.look(e, r, n); if (!done || P.step && !await LW.vet.play(r, P.step, `${LW.tr(pet.name)}, ${LW.tr(LW.REMEDY[P.r][0]).toLowerCase()}`)) { c.script = s; c.lift = 0; LW.toast('They go back to the bench. They do not mind.'); return; }
  r.stage = 'well'; c.love = 3; LW.world.puff(c.x, c.y - 40, 'heart', 7); LW.audio.sfx(c.k.voice); await LW.say(who, P.ok(n));
  const k = K(), fee = 8 + (e.miss ? 0 : 3) + Math.floor(L.state().rep.vet / 25) * 2, old = k.helped; k.helped++; k.today.seen++; k.book[e.p] = (k.book[e.p] || 0) + 1; L.rep('vet', 2); goes(e); LW.pay(fee, e.miss ? 'for the visit' : 'for the visit, and a little extra', 'in');
  for (const [at, sum] of [[10, 40], [25, 60], [50, 100]]) if (k.helped === at) { await LW.wait(400); await LW.say(null, `A letter from the harbour council. ${at} patients seen, it says, and not one complaint. There is a grant inside.`); LW.pay(sum, 'from the harbour council', 'gift'); }
  LW.hud(); LW.save(); if (!old) await C.start();
};
/* the first patient is seen, and there is somebody else to think about */
C.start = async function () {
  if (LW.S.flags.first) return; LW.S.flags.first = 1; LW.save(); await LW.wait(900); while (LW.ui.busy()) await LW.wait(100);
  await LW.say('marsh', ['That is all it is. Ask, look, help, and wash your hands. You will do very well.', 'Now. The other half of the job is next door, and it is empty. The red barn is our shelter, for animals who have nobody to bring them in.', 'There is a cat in the hedge, past the square on the east side. Two eyes, and one of them shut. I cannot get near her.', 'Go when it is quiet here. Do not chase. Sit down, look at something else, and let her be the one to decide.']); LW.rescue.look();
};
C.look = (e, r, n) => LW.ui.open('exam consult', (w, close, me) => {
  const V = LW.vet, P = LW.CASES[e.k], P0 = V.portrait(r), left = el('div', 'bench'), side = el('div', 'cards'), note = el('p', 'note', 'Touch a place to look closer.'), spots = LW.FACE_SPOTS[r.sp], keys = Object.keys(P.look), seen = {}, out = []; note.setAttribute('aria-live', 'polite');
  const x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave it for now')); x.addEventListener('click', () => close(0));
  const ready = () => keys.length ? seen[keys[0]] : Object.keys(seen).length >= 3;
  const look = k => { seen[k] = 1; note.textContent = LW.tr(P.look[k] || LW.CHECKS[k].ok); LW.audio.sfx(P.look[k] ? 'pick' : 'page'); marks[k].classList.add('seen', k === keys[0] ? 'sign' : 'ok'); marks[k].classList.remove('hint'); draw(); };
  const give = k => { if (k === P.r) { LW.audio.sfx('chime'); return close(1); } out.push(k); e.miss = 1; note.textContent = LW.tr(LW.pick(['Dr. Marsh coughs, very quietly. Perhaps something else.', 'It would do no harm, and no good either. Look again at what you found.'])); LW.audio.sfx('page'); draw(); };
  const marks = {}; for (const k in spots) { const b = el('button', 'spot'); b.type = 'button'; b.setAttribute('aria-label', LW.tr(LW.CHECKS[k].t)); b.title = LW.tr(LW.CHECKS[k].t); b.style.left = spots[k][0] / .96 + '%'; b.style.top = spots[k][1] / .8 + '%'; if (C.has('lens') && k === keys[0]) b.classList.add('hint'); b.addEventListener('click', () => look(k)); marks[k] = b; P0.box.append(b); }
  const draw = () => {
    side.textContent = ''; side.append(el('h3', '', `${LW.first(LW.PATIENTS[e.p].who)} says`), el('p', 'quote', P.say(n)), el('h3', '', 'What you have found')); const f = Object.keys(seen); if (!f.length) side.append(el('p', 'soft', 'Nothing yet. Look at the picture, and touch the places marked on it.')); const u = el('ul', 'signs'); f.forEach(k => u.append(el('li', k === keys[0] ? '' : 'no', P.look[k] || LW.CHECKS[k].ok))); side.append(u);
    side.append(el('h3', '', 'What would help?')); if (!ready()) side.append(el('p', 'soft', keys.length ? 'Find out what is wrong first.' : 'Look at three places, to be sure.')); else { const g = el('div', 'remedies'); P.o.forEach(k => { const b = el('button', 'rcard guess'); b.type = 'button'; b.append(LW.icon(LW.REMEDY[k][1]), el('b', '', LW.REMEDY[k][0])); b.disabled = out.includes(k); b.addEventListener('click', () => give(k)); g.append(b); }); side.append(g); }
  };
  left.append(el('div', 'kicker', `${LW.tr(LW.PATIENTS[e.p].name)}, ${LW.tr(LW.SPECIES[r.sp].t).toLowerCase()}`), P0.box, note); w.append(left, side, x); draw(); V.run(me, (dt, t) => P0.draw(t)); me.consult = { look, give, ready, e };
}, { outside: false });

/* ---------- money, evenings, and what the clinic can be given ---------- */
LW.earn = (n, k) => { LW.S.coins = Math.max(0, LW.S.coins + n); const t = K().today; t[k || 'in'] += n; };
LW.spend = function (n) { if (LW.S.coins < n) { LW.toast('Not quite enough coins. A morning at the clinic will fix that.', 'i_coin'); return false; } LW.S.coins -= n; K().today.out += n; LW.audio.sfx('coin'); LW.hud(); LW.save(); return true; };
LW.pay = function (n, why, k) { LW.earn(n, k); LW.audio.sfx('coin'); LW.toast(LW.tr(n === 1 ? '1 coin' : `${n} coins`) + (why ? ', ' + LW.tr(why) : ''), 'i_coin'); LW.hud(); LW.save(); };
const cared = () => L.all().filter(r => !/wild|escort|adopted/.test(r.stage)).length, box = () => { const r = L.state().rep; return Math.round(r.trust / 10 + r.adopt / 10 + r.rescue / 12); };
/* what the night will do to the tin; done once, when the day turns over */
C.sums = () => ({ seen: K().today.seen, in: K().today.in, gift: K().today.gift, out: K().today.out, feed: Math.min(cared() * 2, LW.S.coins), box: box() });
C.newDay = function () { const k = K(), s = C.sums(); LW.S.coins = LW.S.coins - s.feed + s.box; k.today = { seen: 0, in: 0, gift: 0, out: 0 }; if (k.open) C.shut(); k.next = 0; };
C.night = async function () {
  const s = C.sums(), S = LW.S, n = cared(), went = await LW.ui.open('paper day', (w, close) => {
    const d = el('dl', 'facts sums'), row = (a, b) => d.append(el('dt', '', a), el('dd', '', b)); row('Patients seen', String(s.seen)); row('Consultations', '+' + s.in); if (s.gift) row('Presents and grants', '+' + s.gift); row('The donation box', '+' + s.box); if (s.out) row('Spent today', '\u2212' + s.out); if (n) row(n === 1 ? 'Dinner for one' : `Dinner for ${n}`, '\u2212' + s.feed); row('In the tin tomorrow', String(S.coins - s.feed + s.box));
    const g = el('div', 'sleepers'); L.all().filter(r => !/wild|escort/.test(r.stage)).forEach(r => { const f = el('figure'); f.append(LW.icon(`life_${r.look}_${L.at(r, 'well') ? 'well' : 'ill'}_sleep`), el('figcaption', '', L.nameOf(r))); g.append(f); }); w.append(el('div', 'kicker', LW.tr(`${LW.SEASONS[LW.season()]}, day ${S.day}`)), el('h2', '', 'The end of the day'), d); if (g.children.length) w.append(el('p', 'soft', 'Asleep, or pretending:'), g); const r = el('div', 'row'); r.append(LW.btn('Not yet', () => close(false), 'quiet'), LW.btn('Turn out the lamp', () => close(true), 'main')); w.append(r);
  }); if (!went) return; await LW.main.passTime(7.5);
};
C.improve = () => LW.ui.open('shop', (w, close) => {
  const list = el('div', 'list'), purse = el('span', 'purse'), head = el('div', 'head'); head.append(el('h2', '', 'Improve the clinic'), purse); const draw = () => { purse.textContent = ''; purse.append(LW.icon('i_coin'), el('span', '', String(LW.S.coins))); list.textContent = ''; for (const k in LW.UPGRADES) { const U = LW.UPGRADES[k], r = el('div', 'item'), d = el('div', 'd'); d.append(el('b', '', U.t), el('span', '', U.b)); r.append(LW.thumb(U.pic), d); if (K().up[k]) r.append(el('em', '', 'Done')); else { const b = LW.btn(String(U.c), () => { if (!LW.spend(U.c)) return; K().up[k] = 1; LW.audio.sfx('fanfare'); LW.toast(U.t, 'u_clinic'); LW.world.rebuild(); LW.main.unstick(); LW.save(); draw(); }); b.prepend(LW.icon('i_coin')); r.append(b); } list.append(r); } }; draw(); w.append(head, list, LW.btn('Done', () => close(), 'quiet'));
});
C.props = function (id) {
  const u = K().up, out = []; if (id === 'clinic') { if (u.bench) out.push({ s: 'waitbench', x: 47, y: 226, b: [17, 212, 60, 12] }); if (u.heat) out.push({ s: 'heatlamp', x: 384, y: 166, b: [376, 158, 14, 6], glowlamp: 1 }); if (u.lens) out.push({ s: 'lenslamp', x: 256, y: 140, b: [250, 134, 12, 5], glowlamp: 1 }); }
  if (id === 'town' && u.yard) out.push({ s: 'tunnel', x: 312, y: 202, b: [288, 190, 48, 10] }, { s: 'hurdle', x: 372, y: 224, b: [356, 220, 32, 3] }); return out;
};
/* what is worth doing now, most pressing first. The corner of the screen shows the first line, the journal all of them */
LW.today = function () {
  const S = LW.S, k = K(), out = [], add = (t, b, pic) => out.push({ t, b: b || '', pic: pic || 'u_tasks' }), q = L.all();
  if (!S.flags.key) { add('Meet Dr. Marsh outside the clinic', 'The white house with the green roof, a little way along the road to the left.', 'u_clinic'); return out; }
  if (!S.flags.first) { add(k.queue.length ? `See ${LW.PATIENTS[k.queue[0].p].name}` : k.open ? 'Somebody is coming in' : 'Turn the sign to OPEN', k.queue.length ? 'On the bench, by the door.' : 'The sign hangs inside the clinic, beside the window.', 'u_clinic'); return out; }
  for (const e of k.queue) add(`See ${LW.PATIENTS[e.p].name}`, `${LW.first(LW.PATIENTS[e.p].who)} is waiting on the bench in the clinic.`, 'u_clinic');
  const esc = q.find(r => r.stage === 'escort'); if (esc) add('Walk to the clinic together', 'Slowly. They are following you.', 'u_paw'); for (const r of q) { const d = LW.vet.due(r); if (d) add({ exam: `Examine ${L.nameOf(r)}`, treat: `Treat ${L.nameOf(r)}`, dose: `Second dose for ${L.nameOf(r)}`, check: `Last look at ${L.nameOf(r)}` }[d], 'At the clinic.', 'u_clinic'); }
  if (!k.open && LW.hour() >= 7 && LW.hour() < 13 && !k.today.seen) add('Open the clinic', 'Turn the sign, beside the window.', 'u_clinic'); const wild = LW.LIVES_ORDER.find(d => LW.rescue.wild(d)); if (wild) add(LW.CALLS[wild][0], LW.CALLS[wild][1], 'u_paw');
  for (const r of q) { if (r.stage === 'well') add(`Get to know ${L.nameOf(r)}`, `${L.hearts(r)} of 5 hearts, and ${Object.keys(r.known).length} of 3 things to write on the page.`, 'heart'); if (r.stage === 'listed') add(r.apps.length ? `Letters about ${L.nameOf(r)}` : `Waiting for letters about ${L.nameOf(r)}`, r.apps.length ? 'On the desk at the shelter.' : 'Somebody will write in a few hours.', 'i_letter'); if (r.home && r.home.trouble) add(`Visit ${L.nameOf(r)}`, 'They are not settling, and would like some help.', 'u_paw'); }
  if (LW.homes.unread().length) add('Read the post', 'On the desk at the clinic.', 'i_letter'); if (LW.hour() >= 19 || LW.hour() < 5) add('Go to bed, when you like', 'Up the stairs in the clinic.', 'u_home'); if (!out.length) add('Nothing is waiting for you', 'Walk, visit somebody, or sit on a bench.', 'heart'); return out;
};
})(window.LW = window.LW || {});
