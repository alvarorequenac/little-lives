/* What is in front of the player, and what happens when they look at it. */
(function (LW) {
'use strict';
const X = LW.inter = { target: null };
const LABEL = { mirror: 'Mirror', sit: 'Sit down', bench: 'Sit a while', stump: 'Sit by the fire', campfire: 'Warm your hands', tent: 'Look', statue: 'Look', postbox: 'Look', busstop: 'Read', lighthouse: 'Look up', pots: 'Look', rowboat: 'Look', mybed: 'Bed' };
const distRect = (px, py, b) => Math.hypot(Math.max(b[0] - px, 0, px - b[0] - b[2]), Math.max(b[1] - py, 0, py - b[1] - b[3]));
const AHEAD = { up: [0, -7], down: [0, 7], left: [-7, 0], right: [7, 0] };
X.find = function () {
  const p = LW.player, [ax, ay] = AHEAD[p.face], x = p.x + ax, y = p.y - 2 + ay; let best = null, bd = 99;
  const offer = (o, d, max, bonus) => { if (d < max && d - (bonus || 0) < bd) { bd = d - (bonus || 0); best = o; } };
  if (LW.lives.game) return { kind: 'game', x: LW.lives.game.x, y: LW.lives.game.y, label: LW.lives.game.label };
  if (p.sit) return p.sit.actions ? { kind: 'seat', x: p.x, y: p.y - 30, label: p.sit.label } : null;
  for (const o of LW.world.objs) { const L = LABEL[o.id] || LW.town.LABEL[o.id]; if (!o.id || !L) continue; const b = o.ib || o.b || [o.x - 12, o.y - 10, 24, 10]; offer({ kind: 'obj', o, id: o.id, x: o.x, y: o.y - (o.lift || 0) - Math.min(52, (LW.E.spr(o.sn || LW.E.seasonal(o.s)) || { h: 20 }).h) - 3, label: L }, distRect(x, y, b), 12); }
  for (const c of LW.clinic.list) if (c.kind === 'person' && c.seat) offer({ kind: 'client', o: c, x: c.x, y: c.y - 34, label: `See ${LW.tr(LW.clinic.pet(c.client).name)}` }, Math.hypot(c.x - x, c.y - y), 32, 10);
  for (const n of LW.residents.here()) offer({ kind: 'npc', o: n, x: n.x, y: n.y - 32, label: `Talk to ${LW.first(n.id)}` }, Math.hypot(n.x - x, n.y - y), 24, 8);
  for (const c of LW.lives.list) if (!c.fly) offer({ kind: 'life', o: c, x: c.x, y: c.y - c.lift - 22, label: c.r.stage === 'wild' ? 'Look closer' : c.r.stage === 'escort' ? 'This way' : LW.vet.wants(c.r) ? { exam: 'Examine', treat: 'Treat', dose: 'Second dose', check: 'Follow-up' }[LW.vet.due(c.r)] : LW.lives.nameOf(c.r) }, Math.hypot(c.x - x, c.y - y), c.lift > 8 ? 34 : 25, c.r.stage === 'escort' ? -8 : 9);
  for (const d of LW.items.list) offer({ kind: 'drop', o: d, x: d.x, y: d.y - 18, label: 'Pick up' }, Math.hypot(d.x - x, d.y - y), 20, 9);
  return best;
};
const sitDown = (x, y, face, back, opt) => { const p = LW.player; p.sit = Object.assign({ back }, opt); p.x = x; p.y = y; p.face = face; };
const rest = async function () {
  const p = LW.part(), opts = [], to = []; const add = (t, h) => { opts.push(t); to.push(h); };
  if (p === 'morning') add('Until midday', 12); if (p === 'morning' || p === 'day') add('Until the evening', 18); if (p === 'evening') add('Until dark', 21.2); if (p === 'night') add('Until morning', 7.5); opts.push('Only a minute');
  const i = await LW.ask(null, 'You could let a little time go by.', opts); if (i < 0 || i >= to.length) return; await LW.main.passTime(to[i]);
};
const DO = {
  mirror: () => LW.main.wardrobe(),
  mybed: async () => { if (LW.hour() >= 17 || LW.hour() < 5) return LW.clinic.night(); const i = await LW.ask(null, 'It is made, more or less. It is also the middle of the day.', ['A short nap', 'Not now']); if (i === 0) await LW.main.passTime((LW.hour() + 2) % 24); },
  sit: async t => { const o = t.o; sitDown(o.x, o.y + .4, 'down', [o.x, o.y + 10], { actions: 1, label: 'Rest' }); LW.toast('Move to stand up.'); },
  bench: async t => { const o = t.o; sitDown(o.x - 6, o.y + .4, 'down', [o.x - 6, o.y + 10], { actions: 1, label: 'Rest' }); LW.toast(LW.pick(LW.world.id === 'shore' ? ['The sea says the same thing again, and it is still interesting.', 'A gull looks at you as if you might be a sandwich.'] : ['Somebody has carved a very small paw into the armrest.', 'You sit. The town goes by on four legs, and on two.', 'The wood is warm. A cat was here until quite recently.'])); },
  stump: async t => { const o = t.o; sitDown(o.x, o.y - 6 + .4, 'down', [o.x, o.y + 10], { actions: 1, label: 'Rest' }); LW.player.y = o.y + .4; LW.toast(LW.pick(['The fire pops. Something small in the ferns pretends that it did not jump.', 'Pine smoke, and no hurry at all.'])); },
  campfire: () => LW.say(null, LW.pick(['It has been banked by somebody who knows how. There is a potato in the ashes, with a flag in it that says TOBIAS.', 'You hold out your hands. The fire takes an interest.'])), tent: () => LW.say(null, LW.pick(['Inside: a sleeping bag, a book about moss, and a bowl marked GUEST. The bowl is at fox height.', 'The flap is tied with a bow. It is a very neat bow.'])),
  statue: () => LW.say(null, LW.pick(['A bronze dog, looking out to sea. The nose has been rubbed gold by several hundred hands. You add yours.', 'FOR ADMIRAL, WHO MET EVERY BOAT. There is a fresh stick between the paws. There is always a fresh stick.'])),
  postbox: () => LW.say(null, LW.pick(['Ada empties it at nine. Until then it holds the whole town\u2019s news, and does not say a word.', 'Someone has posted a biscuit. It is not the first time.'])),
  busstop: () => LW.say(null, 'One bus in the morning, and one in the evening. Under the timetable, in pencil: \u201cYou can stay, though.\u201d'),
  lighthouse: () => LW.say(null, LW.isNight() ? 'The beam goes over your head, out to sea, and comes back to check on you.' : 'It is very tall and very white, and has one small round window with a geranium in it.'),
  pots: () => LW.say(null, 'Lobster pots, stacked to dry. No lobsters. They have been told.'),
  rowboat: () => LW.say(null, 'NOT TODAY, it says on the bow, where other boats have a name. Nobody can tell you whether it is the name.'),
};
let running = false;
LW.act = async function () {
  if (running && !LW.lives.game || LW.ui.busy() || !LW.S || !LW.main.playing) return; const t = X.target || X.find(); if (!t) return;
  if (t.kind === 'game') return LW.lives.game.press(); running = true; LW.input.clear();
  try {
    if (t.kind === 'obj') { const p = LW.player; if (!p.sit) { const c = t.o.x - p.x; if (Math.abs(c) > 16 && Math.abs(t.o.y - p.y) < 14) p.face = c > 0 ? 'right' : 'left'; } await (DO[t.id] || LW.town.DO[t.id])(t); }
    else if (t.kind === 'client') await LW.clinic.see(t.o.client); else if (t.kind === 'npc') await LW.story.talk(t.o); else if (t.kind === 'life') await LW.lives.interact(t.o); else if (t.kind === 'drop') await LW.items.take(t.o); else if (t.kind === 'seat') await rest();
  } catch (e) { console.error(e); } finally { running = false; }
};
/* tapping: on something close, use it; otherwise walk over */
LW.tapWorld = function (sx, sy) {
  if (!LW.main.playing || LW.ui.busy()) return; const s = LW.E.scale, x = sx / s + LW.cam.x, y = sy / s + LW.cam.y, p = LW.player, t = X.target; if (LW.lives.game && (Math.hypot(t && t.x - x || 0, t && t.y + 20 - y || 0) < 60 || p.sit)) return LW.act();
  if (t && Math.abs(t.x - x) < 26 && y > t.y - 16 && y < t.y + 62) return LW.act();
  if (p.sit) return p.stand(); const r = LW.world.path(p.x, p.y, x, y); if (!r) return; p.goal = r.length ? r : null;
  if (p.goal) p.goal.then = () => { const dx = x - p.x, dy = y - p.y; if (Math.hypot(dx, dy) > 5) p.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); const f = X.find(); if (f && Math.abs(f.x - x) < 26 && y > f.y - 16 && y < f.y + 62) { X.target = f; LW.act(); } };
};
})(window.LW = window.LW || {});
