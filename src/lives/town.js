/* The furniture of the town, and what people have to say about it all. */
(function (LW) {
'use strict';
const L = LW.lives, T = LW.town = {}, el = LW.el, btn = LW.btn;
T.LABEL = { bramble: 'Look into the brambles', foundbox: 'Look in the box', board: 'Read', lanepost: 'Read', clinicdesk: 'Desk', opensign: 'Turn the sign', till: 'Shop', goods: 'Look along the shelf', examtable: 'Examining table', medshelf: 'Look', washstand: 'Wash your hands', famwall: 'Look at the frames', ledger: 'The shelter book', names: 'Read', toychest: 'Rummage', groomstand: 'Look', bowl: 'Fill the bowls', homephoto: 'Look closer' };
const quietly = t => LW.say(null, t);
T.DO = {
  bramble: () => LW.rescue.bramble(), foundbox: () => LW.rescue.box(), clinicdesk: () => T.desk(), ledger: () => LW.adoption.ledger(),
  opensign: () => LW.clinic.toggle(), till: async () => { const b = LW.residents.all.bea; if (b && b.map === 'shop' && !(LW.S.npc.bea && LW.S.npc.bea.heard && LW.S.npc.bea.heard.length)) await LW.story.talk(b); return LW.shop(); },
  goods: () => quietly(LW.pick(['Tins, in order of how loudly they are requested.', 'A squeaky fish. You squeak it. Bea, without looking up, squeaks one back.', 'Collars in every colour, and one very small bow tie.'])),
  lanepost: () => quietly({ town: 'WOODS, to the left. SHORE, to the right. Under that, in smaller letters: LUNCH, wherever you find it.', woods: 'PLEASE WALK. THE MOSS IS THINKING.', shore: 'MIND THE GULLS. Somebody has crossed out GULLS, and written CHIPS.' }[LW.world.id]),
  board: async () => { const c = Object.keys(LW.CALLS).filter(k => k !== 'invite' && LW.rescue.wild(k)), r = L.state().rep; await quietly(c.length ? LW.CALLS[c[0]][1] : L.all().some(q => q.stage === 'listed') ? 'Your page is pinned in the middle, where the light is best. Somebody has drawn a small heart in the corner of it.' : 'Found: one glove. Lost: one glove. Somebody has drawn an arrow.'); LW.toast(`${LW.tr('The clinic')}: ${LW.tr(L.repWord(r.vet)).toLowerCase()}`, 'u_paw'); },
  examtable: async () => { const w0 = LW.S.clinic.queue[0]; if (w0 && LW.clinic.of(w0).some(p => p.seat)) return LW.clinic.see(w0); const q = L.all().filter(r => LW.vet.due(r) && LW.rescue.desk !== r); if (q.length) return LW.vet.next(q[0]); const w = L.all().find(r => r.stage === 'recovering'); return quietly(w ? `Nothing to do here but wait. ${L.nameOf(w)} is getting better at exactly the right speed.` : 'Clean, warm, and just the right height for looking somebody in the eye.'); },
  medshelf: () => quietly(LW.pick(['Every jar has a label, and every label has a small drawing, for animals who cannot read.', '“For sore paws.” “For sore eyes.” “For sore hearts (it is only camomile).”'])), washstand: () => { LW.audio.sfx('drop'); return quietly('Warm water, and soap that smells of rosemary. Clean hands are a way of knocking first.'); },
  groomstand: () => quietly('Three brushes: soft, softer, and one for the nose.'), toychest: () => quietly(LW.pick(['A ball with teeth marks. A mouse with none. Somebody was saving it.', 'You find a ribbon, a bell, and half a biscuit. You leave the biscuit. It is clearly somebody’s.'])),
  names: () => { const r = L.all().filter(q => q.stage === 'well' || q.stage === 'listed'); return quietly(r.length ? `${LW.tr('In chalk, under STAYING WITH US:')} ${r.map(q => LW.tr(L.nameOf(q))).join(', ')}.` : 'STAYING WITH US: nobody, just now. Somebody has added: “good.”'); },
  famwall: async () => { const h = L.all().filter(q => q.stage === 'adopted'); if (!h.length) return quietly('Four empty frames, hung very straight. Somebody here is an optimist.'); return LW.album.open(h[h.length - 1].id); },
  bowl: t => { const o = t.o, s = LW.world.map.spots.pet, k = `${LW.world.id}:${s.dens ? o.sp : ''}:`, B = L.state().bowls; if (B[k + 'food'] !== 0 && B[k + 'water'] !== 0) return LW.toast('Full already. It is nice to be asked, though.'); B[k + 'food'] = B[k + 'water'] = 1; LW.audio.sfx('drop'); LW.toast('Fresh water, fresh dinner. Somewhere, an ear goes up.', 'i_feed'); LW.save(); },
  homephoto: async () => { const r = L.ownerOf(LW.world.map.home); if (!r) return quietly('An empty frame. It has been dusted, all the same.'); return LW.album.show(r, r.photos[r.photos.length - 1]); },
};
/* the clinic desk: the post, the plans, and Dr. Marsh, when she is behind it */
T.desk = async function () {
  const n = LW.homes.unread().length, m = LW.residents.all.marsh, near = m && m.map === 'clinic' && Math.hypot(m.x - 100, m.y - 102) < 40, o = [], f = [], add = (t, g) => { o.push(t); f.push(g); };
  if (n) add('Read the post', () => LW.homes.post()); if (near) add('Ask Dr. Marsh', () => LW.story.talk(m)); add('Improve the clinic', () => LW.clinic.improve()); add('Leave it', () => 0); const i = await LW.ask(null, n === 1 ? 'There is a letter in the tray.' : n ? `There are ${n} letters in the tray.` : 'An appointment book, a tin with a slot in the lid, and a drawing of the clinic with a great deal pencilled in.', o); if (i >= 0) return f[i]();
};
/* people talk. This runs before anybody's ordinary conversation, and steps aside when it has nothing to add */
T.hint = id => { if (id === 'marsh' && !LW.S.flags.key) return 'b_quest'; for (const k in LW.REPORT) if (LW.REPORT[k][0] === id && LW.rescue.wild(k) && !L.state().seen['report' + k]) return 'b_quest'; const r = L.ownerOf(id); return r && r.home.trouble ? 'b_quest' : null; };
T.talk = async function (n) {
  const id = n.id, s = L.state(), S = LW.S, say = t => LW.say(id, t);
  if (id === 'marsh' && !S.flags.key) {
    await say(['There you are. You found us. I am Marsh, and I was not waiting. I was looking at the weather.', 'Thirty-one years I have opened this door. From today, I would like to watch somebody else do it.']); LW.item('key', 1, 1); S.flags.key = 1; LW.found('key', LW.KEEP.key.t, LW.KEEP.key.b, 'i_key'); LW.audio.sfx('fanfare');
    await say(['That is the only key. There has never been a second one. I lose things, but not that.', 'Go in, and have a look round. When you are ready, turn the sign beside the window. Somebody will be along. Somebody always is.']); LW.hud(); return true;
  }
  if (id === 'marsh' && !S.flags.first) { await say(S.clinic.queue.length ? 'Go on. Ask what is the matter, look for yourself, and then help. In that order.' : S.clinic.open ? 'It is open. Now comes the only difficult part of the morning, which is the first three minutes.' : 'The sign is beside the window. I have not touched it. I am being very good.'); return true; }
  for (const k in LW.REPORT) if (LW.REPORT[k][0] === id && LW.rescue.wild(k) && !s.seen['report' + k]) { s.seen['report' + k] = 1; await say(LW.REPORT[k][1]); LW.save(); return true; }
  const m = S.npc[id]; if (id !== 'marsh' && (!m || !(m.heard || []).length)) return false; if (LW.ADOPTERS[id] && await LW.homes.talk(id)) return true; if (id === 'remy') { const d = L.ownerOf('ada'); if (d && Math.random() < .6) { await say(LW.pick([`${L.nameOf(d)} sleeps on my feet. My feet are the warmest feet in school.`, `I told ${L.nameOf(d)} the whole list. It took two days. ${L.nameOf(d)} is a very good listener.`])); return true; } }
  if (id === 'marsh') { const t = T.advice(); if (t && s.seen.advice !== t) { s.seen.advice = t; await say(t); return true; } return false; }
  const key = 'talk' + id, now = LW.S.day; if (s.seen[key] === now) return false; const sick = L.all().filter(r => L.at(r, 'waiting') && !L.at(r, 'well')), well = L.all().filter(r => r.stage === 'well' || r.stage === 'listed'), home = L.all().filter(r => r.stage === 'adopted' && r.owner !== id), rnd = LW.rng(LW.S.seed + now * 31 + id.charCodeAt(0) * 7 + id.length); rnd(); const all = [];
  for (const r of sick) LW.TALK.sick.forEach(f => all.push(f(L.nameOf(r)))); for (const r of well) LW.TALK.well.forEach(f => all.push(f(L.nameOf(r)))); for (const r of home) LW.TALK.home.forEach(f => all.push(f(L.nameOf(r), L.whoOf(r.owner)))); if (s.rep.trust >= 15) all.push(...LW.TALK.good); if (!all.length || rnd() > .7) return false; s.seen[key] = now; await say(all[Math.floor(rnd() * all.length)]); LW.save(); return true;
};
T.advice = function () {
  const q = L.all(), d = q.find(r => LW.vet.due(r)); if (d) return { exam: `${L.nameOf(d)} is waiting to be looked at. The table is warm.`, treat: `We know what it is. Now ${L.nameOf(d)} would like us to do something about it.`, dose: `Time for ${L.nameOf(d)}’s second dose.`, check: `I think ${L.nameOf(d)} is ready for a last look.` }[LW.vet.due(d)];
  const u = LW.homes.unread().length; if (u) return 'There is post in the tray. I recognise the handwriting, and I am trying not to look pleased.'; const l = q.find(r => r.stage === 'listed' && r.apps.length); if (l) return `Families have written about ${L.nameOf(l)}. The letters are next door, on the desk.`; const w = q.find(r => r.stage === 'well'); if (w) return `${L.nameOf(w)} is well, and next door. Go and be somebody’s favourite person for a while.`; const c = LW.LIVES_ORDER.find(k => LW.rescue.wild(k)); if (c) return LW.CALLS[c][1]; const r = q.find(x => x.stage === 'recovering'); if (r) return `${L.nameOf(r)} is resting. Go for a walk by the sea, and come back later.`;
  return '';
};
/* things that are in a place because of what has happened there */
L.props = function (id) {
  const out = LW.rescue.props(id).concat(LW.homes.props(id), LW.clinic.props(id)), n = L.all().filter(r => r.stage === 'adopted').length; if (id === 'town' && n >= 2) for (const x of [446, 530, 616]) out.push({ s: 'paperlantern', x, y: 329.6, lift: 24, anim: 3, lantern: 1 }); return out;
};
/* small living details drawn on top of the furniture */
L.paint = function (g, o, x, y) {
  if (o.id !== 'famwall' && o.id !== 'homephoto') return; const h = o.id === 'famwall' ? L.all().filter(r => r.stage === 'adopted' || r.past.length) : [L.ownerOf(LW.world.map.home)]; h.slice(0, 4).forEach((r, i) => { if (!r) return; const s = LW.E.spr(`life_${r.look}_well_sit`), X = x + (o.id === 'famwall' ? i * 29 + 4 : 4), Y = y + 4, W = o.id === 'famwall' ? 21 : 18, H = o.id === 'famwall' ? 21 : 17; g.fillStyle = ['#93bfca', '#e2aba9', '#c9d8a8', '#cdbbe0'][i]; g.fillRect(X, Y, W, H); g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); LW.E.draw(g, `life_${r.look}_well_sit`, X + Math.floor((W - s.w) / 2), Y + H - s.h + 1); g.restore(); });
};
L.frame = function (o) { const s = LW.world.map.spots.pet, v = L.state().bowls[`${LW.world.id}:${s && s.dens ? o.sp : ''}:${o.bowl}`]; return v === 0 ? 0 : 1; };
})(window.LW = window.LW || {});
