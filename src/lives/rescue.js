/* Finding animals: how word arrives, four different first meetings, the walk to the clinic, and the card at reception. */
(function (LW) {
'use strict';
const L = LW.lives, R = LW.rescue = {}, S = () => LW.S, st = () => L.state(), pic = r => ({ pic: `life_${r.look}_ill_sit`, name: r.stage === 'wild' || r.stage === 'escort' ? '???' : L.nameOf(r) });
R.BRAMBLE = [172, 400]; R.BOX = [574, 256]; R.HEDGE = [764, 319];
const call = k => { if (st().calls[k]) return; st().calls[k] = S().day; const c = LW.CALLS[k]; LW.quest(c[0], c[1]); };
R.done = k => LW.questDone(LW.CALLS[k][0], 1);
R.met = () => !!S().flags.first;
/* each new call waits until the last animal is out of danger, so nobody is ever left waiting for you */
R.look = function () {
  if (!R.met()) return; st().met = 1; let prev = null;
  for (const k of LW.LIVES_ORDER) { if (prev && !L.at(prev, 'recovering')) return; if (!st().calls[k] && LW.ui.busy()) return; const had = st().calls[k]; prev = L.make(k); if (!had) { call(k); LW.world.rebuild(); L.sync(); return; } }
};
R.wild = k => { const r = L.byDef(k); return r && r.stage === 'wild' ? r : null; };
/* where an animal who has not been met is waiting, and what it does there */
R.spot = function (r) {
  if (r.def === 'thimble') return [R.HEDGE[0], R.HEDGE[1], 0, function (dt) { this.t += 0; this.pose = 'hide'; void dt; }];
  if (r.def === 'quaver') { const o = LW.world.objs.find(q => q.id === 'pots'); return o ? [o.x, o.y + .5, Math.max(16, (LW.E.spr(o.s) || { h: 30 }).h - 6), function () { this.pose = this.t % 9 < 6 ? 'sleep' : 'sit'; }] : [200, 200]; }
  return null;
};
R.props = function (id) {
  const out = [], [x, y] = id === 'woods' ? R.BRAMBLE : R.BOX;
  if (id === 'woods' && st().calls.barley && R.wild('barley')) out.push({ s: 'bramble', x, y, b: [x - 24, y - 10, 48, 9], id: 'bramble', sway: 1 });
  if (id === 'town' && st().calls.nutmeg && R.wild('nutmeg')) out.push({ s: 'foundbox', x, y, b: [x - 13, y - 9, 26, 8], id: 'foundbox', anim: 1 });
  return out;
};
const found = function (r) {
  const d = L.def(r); r.stage = 'escort'; r.since = L.now(); L.log(r, 'found', d.where); L.trust(r, 10, 'found'); L.rep('rescue', 6); R.done(r.def); L.sync(); LW.world.rebuild(); LW.save(); return L.find(r);
};
R.meet = async function (c) { return R[c.r.def](c); };
R.thimble = async function (c) {
  const r = c.r; await LW.say(null, 'Two eyes, a long way in. One of them is shut. They have been watching you for some time.');
  const i = await LW.ask(null, 'What do you do?', ['Sit down, and look at something else', 'Reach in', 'Call to it']);
  if (i === 1) { r.mem.bad++; LW.audio.sfx('flutter'); return LW.say(null, 'The eyes go out like two candles. You wait, with your hand in a hedge. After a while they come back, further in.'); }
  if (i === 2) return LW.say(null, 'You say something soft and foolish. The eyes narrow. It is not a no. It is a “go on.”');
  if (i < 0) return; const ok = await LW.care.blink(c, 'You sit on the grass and take an interest in a snail. When the eyes close slowly, close yours too.');
  if (!ok) return; await LW.say(null, ['She comes out one paw at a time: a small tortoiseshell cat, with dust on her whiskers and one eye shut tight.', 'Walk to the clinic. Do not look round too often. She would like it to be her own idea.']); found(r); const n = L.find(r); if (n) { n.x = c.x; n.y = c.y; }
};
R.bramble = async function () {
  const r = R.wild('barley'); LW.audio.sfx('woof'); await LW.say(null, 'The bramble barks. Somewhere in the middle of it, a tail is going like a drum.');
  const i = await LW.ask(null, 'The thorns are thick, but they are only holding on.', ['Lift the stems away, one by one', 'Whistle, and hope']); if (i === 1) return LW.say(null, 'The whole bush wags. Nothing comes out of it.'); if (i !== 0) return;
  if (!await LW.vet.clear()) return; const [x, y] = R.BRAMBLE; found(r); const n = L.find(r); if (n) { n.x = x; n.y = y + 6; n.love = 3; } LW.world.puff(x, y - 14, 'leaf', 6); LW.world.puff(x, y - 14, 'heart', 5); LW.audio.sfx('woof');
  await LW.say(null, ['A dog the colour of toast comes out backwards, turns round, and is delighted to find that it is you.', 'He is holding up one front paw, as if it were somebody else’s. He will follow you to the clinic. He would follow you anywhere.']);
};
R.box = async function () {
  const r = R.wild('nutmeg'); await LW.say(null, ['There is a note on the box. “I cannot keep her. She likes to be under things. She has had a long journey. I am sorry.”', 'Inside, on a pink towel, are two long ears, and a nose that has almost stopped moving.']);
  const i = await LW.ask(null, 'She is looking at your hands.', ['Lift the whole box, slowly', 'Pick her up']); if (i === 1) { r.mem.bad++; return LW.say(null, 'She presses herself into the corner. Of course. Everything she still knows is in this box.'); } if (i !== 0) return;
  found(r); LW.audio.sfx('wood'); await LW.say(null, 'You carry it as if it were full to the brim.'); return LW.main.travel('clinic', 168, 192, 'up');
};
R.quaver = async function (c) {
  const r = c.r; await LW.say(null, 'It is the yellow of the inside of a lemon, with lavender wings, and it is puffed up to twice its size. It opens one eye.');
  const i = await LW.ask(null, 'It makes a very small sound: three notes, and a wheeze.', ['Whistle the three notes back', 'Hold out a finger', 'Leave it to rest']);
  if (i === 1) { r.mem.bad++; return LW.say(null, 'It looks at the finger as one might look at a stranger’s umbrella. You have not been introduced.'); } if (i !== 0) return;
  if (!await LW.care.tune(c, 1)) return; found(r); LW.audio.sfx('tweet'); await LW.say(null, ['It thinks about that. Then it steps from the lobster pots on to your shoulder, as if changing trains.', 'It weighs about as much as a letter. Better take it to the clinic, and mind the wind.']);
};
/* R.desk is the animal whose card is about to be written: nobody examines them before that.
   reception: what can be seen from here, a name for the card, and what happens first */
R.arrive = async function () {
  const r = L.all().find(q => q.stage === 'escort'); if (!r || LW.world.id !== 'clinic') return; r.stage = 'waiting'; R.desk = r; L.sync(); const d = L.def(r); let c = L.find(r); if (c) { c.trail = null; c.stand(150, 164, 0); c.settle('sit', 12); }
  L.log(r, 'brought'); LW.save(); await LW.wait(700); while (LW.ui.busy()) await LW.wait(120);
  const pick = await LW.ui.open('paper care', (w, close) => {
    const top = LW.care.head(r, true), box = LW.el('div', 'body'), f = LW.el('dl', 'facts'); const row = (a, b) => f.append(LW.el('dt', '', a), LW.el('dd', '', b));
    row('Kind', d.coat); row('Age', d.age); row('Where', LW.tr(d.where)); row('How', d.kind); row('First look', d.exam.watch[0]); const name = LW.el('input'); name.type = 'text'; name.maxLength = 18; name.value = LW.tr(d.name); name.setAttribute('aria-label', LW.tr('Name')); name.addEventListener('keydown', e => { if (e.key === 'Enter') e.stopPropagation(); });
    const take = k => { const v = name.value.trim(); close([v && v !== LW.tr(d.name) ? v : d.name, k]); }; const b = LW.el('div', 'row'); b.append(LW.btn('Examine now', () => take('exam'), 'main'), LW.btn('Let them rest first', () => take('rest')));
    box.append(f, LW.el('p', 'soft', 'A name for the card. You can keep this one, or give them another.'), name); w.append(LW.el('div', 'kicker', 'Clover Bay Clinic: a new arrival'), top, box, b);
  }, { esc: false, outside: false }) || [d.name, 'rest'];
  R.desk = null; r.name = pick[0]; L.log(r, 'named'); c = L.find(r); LW.save();
  if (pick[1] === 'rest') { L.trust(r, 6, 'quiet'); L.need(r, 'rest', 30); if (c) c.wait = 0; return LW.say('marsh', 'Good. A blanket first, and questions afterwards. Come to the table when the two of you are ready.'); }
  return LW.vet.exam(r);
};
})(window.LW = window.LW || {});
