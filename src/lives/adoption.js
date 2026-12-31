/* Finding the right family. Fit is worked out from what an animal wants and what a home can give, and always says why. */
(function (LW) {
'use strict';
const L = LW.lives, A = LW.adoption = {}, el = LW.el, btn = LW.btn, WAIT = 150;
const HAVE = { quiet: 'It is a quiet house', space: 'There is room to run', time: 'Somebody is there, most of the day', exp: 'They have done this before' }, LACK = { quiet: 'It is a noisy house', space: 'There is not much room', time: 'The house is empty for long stretches', exp: 'They have never done this before' };
A.wants = r => { const w = {}, a = L.sp(r).wants, b = L.temper(r).wants; for (const k in HAVE) w[k] = Math.min(2, (a[k] || 0) + (b[k] || 0)); return w; };
/* how well a home would suit, from 0 to 100, with the reasons */
A.fit = function (r, who) {
  const h = LW.ADOPTERS[who], w = A.wants(r), good = [], bad = []; let n = 60; if (h.likes.includes(r.sp)) { n += 15; good.push('They have been hoping for exactly this kind of company'); } else { n -= 5; bad.push('They had pictured somebody else, though they are willing'); }
  for (const k in w) { const d = h.gives[k] - w[k]; if (d < 0) { n += d * 18; bad.push(LACK[k]); } else if (w[k]) { n += 6; good.push(HAVE[k]); } }
  if (h.kids) { if (L.temper(r).startle > .6) { n -= 20; bad.push('There is a seven-year-old, at full volume'); } else { n += 8; good.push('There is a seven-year-old to wear out'); } } return { n: LW.clamp(Math.round(n), 5, 98), good, bad };
};
A.word = n => n >= 80 ? 'This could be the one' : n >= 60 ? 'A good, kind match' : n >= 45 ? 'It might work, with help' : 'It would be hard for both of them';
A.free = () => Object.keys(LW.ADOPTERS).filter(a => !L.ownerOf(a));
A.page = async function (r) {
  const k = Object.keys(r.known); if (r.trust < 40 || k.length < 3) return LW.say('marsh', r.trust < 40 ? 'Not yet. They need to know that people can be good news. Two hearts, at the least, and then we will write.' : 'You need three true things to write on the page. Feed them something they love. Play. Do the slow thing. You will notice.');
  const pick = [], ok = await LW.ui.open('paper care', (w, close) => { const d = L.def(r), box = el('div', 'body'), g = el('div', 'acts one'), go = btn('Pin it up at the shelter', () => close(true), 'main'); go.disabled = true; box.append(el('p', '', 'Choose three things a family ought to know.')); k.forEach(q => { const b = el('button', 'rcard guess', d.traits[q]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const i = pick.indexOf(q); if (i >= 0) pick.splice(i, 1); else if (pick.length < 3) pick.push(q); b.classList.toggle('want', pick.includes(q)); b.setAttribute('aria-pressed', String(pick.includes(q))); go.disabled = pick.length < 3; LW.audio.sfx('page'); }); g.append(b); }); box.append(g, el('p', 'soft', d.need)); w.append(C().head(r), box, go, btn('Not yet', () => close(false), 'quiet')); });
  if (!ok) return; r.page = pick; r.stage = 'listed'; r.appAt = L.now() + WAIT; r.apps = []; L.log(r, 'listed'); LW.audio.sfx('fanfare'); LW.toast('Pinned up. Somebody will write in a few hours. People take their time over this, and so they should.', 'u_quill'); LW.save();
};
const C = () => LW.care;
/* letters come from everyone the page speaks to */
A.look = function () { for (const r of L.all()) if (r.stage === 'listed' && !r.apps.length && L.now() >= r.appAt) { r.apps = A.free().map(who => ({ who, n: A.fit(r, who).n })).filter(a => a.n >= 34).sort((a, b) => b.n - a.n).slice(0, 4).sort((a, b) => a.who < b.who ? -1 : 1); if (!r.apps.length) r.apps = A.free().slice(0, 2).map(who => ({ who, n: A.fit(r, who).n })); LW.quest('Letters about ' + L.nameOf(r), 'Families have written to the shelter. Read their letters at the desk there, or on the animal’s card.'); LW.save(); } };
const chair = who => { const c = el('canvas', 'px'), g = c.getContext('2d'), s = LW.PEOPLE[who]; c.width = 30; c.height = 34; g.imageSmoothingEnabled = false; g.fillStyle = '#c4dcc4'; g.fillRect(0, 0, 30, 34); LW.E.person(g, 'people', s[0], s[1], 15, 35, 'down', 0); return c; };
A.chair = chair;
A.letters = async function (r) {
  if (!r.apps.length) { const h = Math.max(1, Math.ceil((r.appAt - L.now()) / 60)); return LW.say(null, h === 1 ? 'Nothing yet. Within the hour, perhaps.' : `Nothing yet. Give it ${h} hours or so. The best letters are written slowly.`); }
  const who = await LW.ui.open('paper care apps', (w, close) => {
    const box = el('div', 'body'); r.apps.filter(a => !L.ownerOf(a.who)).forEach(({ who }) => { const h = LW.ADOPTERS[who], f = A.fit(r, who), d = el('div', 'app'), t = el('div'); t.append(el('b', '', LW.NAMES[who]), el('small', '', h.place), el('p', 'quote', h.why), el('span', '', h.life), el('span', '', h.years)); const u = el('ul', 'signs'); f.good.forEach(g => u.append(el('li', 'yes', g))); f.bad.forEach(g => u.append(el('li', 'no', g))); t.append(u, el('em', '', A.word(f.n)), btn(`Invite ${LW.first(who)} to meet ${L.nameOf(r)}`, () => close(who), f.n >= 60 ? 'main' : '')); d.append(chair(who), t); box.append(d); });
    w.append(el('h2', '', `Letters about ${L.nameOf(r)}`), el('p', 'soft', L.def(r).need), box, btn('Think about it', () => close(null), 'quiet'));
  }); if (who) return A.meet(r, who);
};
/* the first meeting, in the shelter, in person */
A.meet = async function (r, who) {
  const h = LW.ADOPTERS[who], f = A.fit(r, who), n = LW.residents.all[who], kid = h.kids && LW.residents.all.remy, me = { pic: `life_${r.look}_well_sit`, name: L.nameOf(r) }, first = LW.first(who); let c;
  const put = (q, x, y, face) => { q.route = null; q.then = null; q.leaving = false; q.talking = true; q.map = 'shelter'; q.x = x; q.y = y; q.face = face; q.look = () => { q.face = face; }; };
  await LW.ui.fade(() => { if (LW.world.id !== 'shelter') LW.main.arrive('shelter', 172, 196, 'right'); else LW.player.place(172, 196, 'right'); put(n, 228, 186, 'left'); if (kid) put(kid, 246, 196, 'left'); r.busy = 0; c = L.find(r); if (!c) { c = new LW.Creature(r, 186, 170); L.list.push(c); } c.busy = 1; c.stop(); c.lift = 0; c.x = 190; c.y = 170; c.left = false; c.script = function (dt) { if (this.fly) this.flap(dt); else if (this.route) this.step(dt); }; c.pose = 'sit'; }, 500);
  const done = () => { if (c) { c.busy = 0; c.script = null; } for (const q of [n, kid]) if (q) { q.talking = false; delete q.look; LW.residents.settle(q); } L.sync(); };
  await LW.say(who, h.hello); const o = [['quiet', 'Everybody sit down, and let them come in their own time'], ['hand', 'Offer a hand, low and open'], ['toy', 'Bring out their favourite toy']], i = await LW.ask(null, `${L.nameOf(r)} looks at ${first}, and then at you. How shall we begin?`, o.map(q => q[1])), pick = i < 0 ? 'quiet' : o[i][0], best = L.temper(r).best === pick; let score = f.n + (best ? 12 : -6) + (r.trust - 50) / 6;
  if (best || pick === 'quiet') c.go(214, 184, () => { c.pose = 'sit'; c.left = false; }); else c.go(170, 160, () => { c.pose = 'sit'; }); await LW.wait(1100);
  if (score >= 78) { LW.world.puff(c.x, c.y - 14, 'heart', 6); LW.audio.sfx(c.k.voice); } else if (score < 52) c.bubble('b_think', 3);
  await LW.say(null, score >= 78 ? `${L.nameOf(r)} crosses the floor as if it had been measured for the purpose, and stops against ${first}’s knee, and stays.` : score >= 58 ? `${L.nameOf(r)} goes half way, and sits. ${first} goes the other half. It takes a while. Nobody minds.` : `${L.nameOf(r)} looks at the door. ${first} notices, and pretends not to.`);
  r.met = r.met || {}; r.met[who] = Math.round(score); L.log(r, 'met', LW.NAMES[who]); if (f.bad.length && score < 78) await LW.say('marsh', `A word in your ear. ${f.bad.map(b => LW.tr(b)).join('. ')}. It is your decision. You know them best.`);
  const j = await LW.ask(null, `Is this the home for ${L.nameOf(r)}?`, ['Yes. This is home', 'Not this time']);
  if (j !== 0) { await LW.say(who, 'I understand. Better to know now. Would you tell me if there is ever somebody else?'); r.apps = r.apps.filter(a => a.who !== who); if (!r.apps.length) { r.appAt = L.now() + WAIT; } done(); L.rep('trust', 1); LW.save(); return; }
  await LW.say(who, h.yes); await A.ceremony(r, who); A.home(r, who, score); await LW.ui.fade(() => done(), 600); LW.pay(20, 'from the town fund, for hay and biscuits', 'gift'); LW.toast(`${L.nameOf(r)} lives with ${first} now. You can visit whenever you like.`, 'heart'); LW.progress(); if (L.state().guest === r.id) L.state().guest = ''; void me;
};
A.home = function (r, who, score) { r.stage = 'adopted'; r.owner = who; r.home = { day: LW.S.day, fit: LW.clamp(Math.round(score), 10, 100), settle: LW.clamp(Math.round(score) - 25, 20, 75), visits: 0, last: 0, gifts: [], sent: {}, helped: 0 }; r.apps = []; L.log(r, 'adopted', LW.NAMES[who]); L.trust(r, 6, 'home'); L.rep('adopt', score >= 60 ? 12 : 6); L.rep('trust', score >= 60 ? 6 : 2); LW.questDone('Letters about ' + L.nameOf(r), 1); LW.album.snap(r, 'shelter', 200, 176); LW.save(); };
A.ceremony = (r, who) => LW.ui.open('paper cert', (w, close) => {
  LW.audio.sfx('fanfare'); const h = el('div', 'pair'), c = el('canvas', 'px'); c.width = 96; c.height = 80; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const old = r.stage; r.stage = 'well'; LW.vet.paint(g, r, 1); r.stage = old; h.append(c, chair(who)); const seal = LW.icon('u_seal', 'seal');
  w.append(el('div', 'kicker', 'Clover Bay, by general agreement'), el('h2', '', 'A Place to Belong'), h, el('p', 'vow', `${L.nameOf(r)} and ${LW.NAMES[who]} have chosen each other, before witnesses, one of whom was asleep.`), el('p', 'soft', LW.tr(`${LW.SEASONS[LW.season()]}, day ${LW.S.day}`)), seal, btn('Sign your name', () => { LW.audio.sfx('page'); close(true); }, 'main'));
}, { esc: false, outside: false });
/* the shelter desk */
A.ledger = async function () {
  const f = await LW.ui.open('paper care', (w, close) => { const box = el('div', 'body'), all = L.all().filter(r => L.at(r, 'waiting')); if (!all.length) box.append(el('p', 'soft', 'The book is new. The first page has been ruled, in a careful hand, and left blank for you.')); all.forEach(r => { const d = el('div', 'cat'), b = el('div'), t = el('span', 'links'); d.append(LW.icon(`life_${r.look}_${L.at(r, 'recovering') ? 'well' : 'ill'}_sit`)); b.append(el('b', '', L.nameOf(r)), el('small', '', r.stage === 'adopted' ? LW.tr(`At home with ${L.whoOf(r.owner)}`) : LW.STAGE_TEXT[r.stage])); if (r.stage === 'well') t.append(btn('Write their page', () => close(() => A.page(r)), 'link')); if (r.stage === 'listed') t.append(btn(r.apps.length ? 'Read the letters' : 'Any letters?', () => close(() => A.letters(r)), 'link')); t.append(btn('Scrapbook', () => close(() => LW.album.open(r.id)), 'link')); b.append(t); d.append(b); box.append(d); }); w.append(el('h2', '', 'The shelter book'), box, btn('Close it', () => close(null), 'quiet')); }); if (f) return f();
};
})(window.LW = window.LW || {});
