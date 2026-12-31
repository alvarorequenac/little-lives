/* Conversations, things put in your hands, and the small list of what is going on. */
(function (LW) {
'use strict';
const T = LW.story = {}, st = id => LW.S.npc[id] || (LW.S.npc[id] = { heard: [], key: '', n: 0 });
const now = () => LW.S.day + LW.part();
function next(id) { const d = LW.PEOPLE_DATA[id], s = st(id), h = s.heard || (s.heard = []); const i = d.beats.findIndex((b, k) => !h.includes(k)); return i >= 0 && (!h.length || s.key !== now()) ? i : -1; }
T.hint = function (id) { if (!LW.S) return null; const t = LW.town.hint(id); if (t) return t; return next(id) >= 0 ? 'b_talk' : null; };
T.talk = async function (n) {
  const id = n.id, d = LW.PEOPLE_DATA[id], s = st(id), p = LW.player; n.talking = true; s.met = 1;
  p.face = Math.abs(n.x - p.x) > Math.abs(n.y - p.y) ? (n.x > p.x ? 'right' : 'left') : (n.y > p.y ? 'down' : 'up');
  try {
    if (await LW.town.talk(n)) return; const i = next(id);
    if (i >= 0) { await d.beats[i].run(); s.heard.push(i); s.key = now(); return; }
    await LW.say(id, T.weather(id) || d.small[s.n++ % d.small.length]);
  } finally { n.talking = false; LW.save(); }
};
T.weather = function () {
  if (Math.random() > .2) return null; const w = LW.world.weather, s = LW.season();
  return w === 'rain' ? LW.pick(['Good weather for ducks. They have been saying so since breakfast.', 'You are dripping. So is everybody. It is quite sociable.']) : w === 'snow' ? 'Snow on the beach. The gulls are furious about it.' : w === 'fog' ? 'I could hear the lighthouse, and not see it. Then I could hear you.' : w === 'wind' ? 'That wind has come a long way to mess up my hair.' : s === 0 ? 'Have you smelled the hedges? Something has decided to start again.' : null;
};
LW.item = function (id, n, quiet) {
  const S = LW.S, d = LW.COLLECT[id] || LW.KEEP[id]; S.items[id] = Math.max(0, (S.items[id] || 0) + n); if (!S.items[id]) delete S.items[id];
  if (n > 0) { S.found[id] = (S.found[id] || 0) + n; if (!quiet) { if (S.found[id] === n && LW.COLLECT[id]) LW.found('new', d.t, d.b, 'i_' + (d.icon || id)); else LW.toast(LW.tr(d.t) + (n > 1 ? ' \u00d7' + n : ''), 'i_' + (d.icon || id)); LW.audio.sfx('pick'); } LW.progress(); }
  LW.save();
};
LW.quest = function (title, text) { LW.S.threads[title] = { text, day: LW.S.day, done: 0 }; LW.toast(title, 'u_tasks'); LW.save(); };
LW.questDone = function (title, quiet) { const t = LW.S.threads[title]; if (t) t.done = 1; if (!quiet) LW.audio.sfx('fanfare'); LW.save(); };
/* two quiet milestones, never announced beforehand */
LW.progress = function () {
  const S = LW.S, once = (k, fn) => { if (!S.flags[k]) { S.flags[k] = 1; setTimeout(fn, 2200); } };
  if (Object.keys(LW.COLLECT).every(k => S.found[k])) once('allfinds', () => LW.pay(40, 'from Bea, for the museum shelf in her window', 'gift'));
  if (LW.LIVES_ORDER.every(d => { const r = LW.lives.byDef(d); return r && r.stage === 'adopted'; })) once('allhome', () => LW.say('marsh', ['Listen. Do you hear that? Nobody is waiting for us next door. I have not heard that sound in thirty-one years.', 'I am going to put my feet up. The clinic is yours. It has been for a while, if we are honest.']));
};
})(window.LW = window.LW || {});
