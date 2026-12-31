/* Afterwards. Homes settle, or do not; letters come; years go by; and the door is open to you. */
(function (LW) {
'use strict';
const L = LW.lives, H = LW.homes = {}, YEAR = 20, st = () => L.state();
const post = (k, r, day) => { st().mail.push({ k, id: r.id, who: r.owner, day: day || LW.S.day, read: 0 }); if (st().mail.length > 60) st().mail.shift(); };
H.unread = () => st().mail.filter(m => !m.read);
H.newDay = function () {
  let news = 0; for (const r of L.all()) {
    if (r.stage !== 'adopted' || !r.home) continue; const h = r.home, age = LW.S.day - h.day, once = (k, d) => { if (age >= d && !h.sent[k]) { h.sent[k] = LW.S.day; post(k, r); news++; return true; } };
    h.settle = LW.clamp(h.settle + (h.fit >= 55 ? 5 : -6) + (LW.S.day - h.last <= 2 && h.last ? 3 : 0), 0, 100); if (h.settle > 60) r.trust = Math.min(100, r.trust + 1);
    if (h.fit < 55 && !h.trouble && age >= 2) { h.trouble = LW.S.day; post('trouble', r); news++; LW.quest('A Hard Letter', `${L.whoOf(r.owner)} and ${L.nameOf(r)} are not settling. A visit might help.`); }
    else if (h.trouble && LW.S.day - h.trouble > 10 && h.settle < 15) { H.back(r); continue; }
    else if (!h.trouble) { once('first', 1); once('week', 4); if (age > 0 && age % YEAR === 0 && h.year !== age / YEAR) { h.year = age / YEAR; post('year', r); L.log(r, 'year', h.year); LW.pay(5, 'pressed into your hand, no arguments', 'gift'); news++; } else if (age > 8 && age % 10 === 5) { post('later', r); news++; } }
  }
  for (const r of L.all()) if (r.stage !== 'wild' && LW.S.day - Math.floor(r.since / 1440) >= YEAR / 2 && (LW.S.day + L.def(r).born) % YEAR === 0) { L.log(r, 'birthday'); LW.toast(`It is ${L.nameOf(r)}’s birthday, as near as anyone can guess.`, 'heart'); }
  if (news && LW.main.playing) LW.toast('A letter has come to the clinic. It is on the desk.', 'i_letter');
};
H.back = function (r) { const w = r.owner; L.log(r, 'back'); r.past.push({ who: w, from: r.home.day, to: LW.S.day }); r.stage = 'well'; r.owner = ''; r.home = null; r.apps = []; LW.questDone('A Hard Letter', 1); LW.toast(`${L.nameOf(r)} is back at the shelter. Nobody did anything wrong. Some doors just do not fit.`, 'u_paw'); L.sync(); LW.save(); };
H.read = async function (m) { const r = L.get(m.id); m.read = 1; if (!r) return; L.log(r, 'letter', LW.NAMES[m.who]); LW.audio.sfx('page'); await LW.read(LW.tr(`From ${LW.NAMES[m.who]}`), LW.LETTER[m.k](L.nameOf(r), LW.NAMES[m.who])); LW.save(); };
H.post = async function () { const m = H.unread(); if (!m.length) return LW.say(null, 'No post today. The tray is lined with old envelopes, all of them kept.'); for (const q of m) await H.read(q); };
/* coming through the door */
H.enter = function (id) {
  const who = LW.world.map.home; if (!who) return; const r = L.ownerOf(who); if (!r) return; const h = r.home; if (h.last === LW.S.day) return; h.last = LW.S.day; h.visits++; L.log(r, 'visit'); L.trust(r, 5, 'visit'); if (!h.trouble) h.settle = Math.min(100, h.settle + 4); L.rep('trust', 1); LW.save();
  setTimeout(() => { if (LW.world.id !== id || !LW.main.playing || !L.find(r)) return; const s = LW.SEEN[r.temper], c = L.find(r); LW.toast(h.trouble ? `${L.nameOf(r)} is sitting very straight, in the middle of the room, like a visitor.` : s[(h.visits - 1) % s.length](L.nameOf(r)), 'heart'); if (!h.trouble) { LW.world.puff(c.x, c.y - 14, 'heart', 3); LW.audio.sfx(c.k.voice); if (h.settle > 45) c.wait = 0; } }, 1500);
};
H.talk = async function (who) {
  const r = L.ownerOf(who); if (!r) return false; const h = r.home, a = LW.ADOPTERS[who], n = L.nameOf(r); if (h.trouble) { await H.help(r); return true; }
  const key = LW.S.day + LW.part(); if (h.said === key) return false; h.said = key; await LW.say(who, (h.settle < 45 ? a.low : h.settle < 80 ? a.mid : a.high)(n)); LW.save(); return true;
};
/* a poor match is not a punishment: it is something three of you can work on */
const ADVICE = { quiet: ['Make them a quiet corner, and do not go into it', 'A corner of their own. Nobody else allowed. I can do that.'], space: ['Take them down to the shore, twice a day', 'Twice a day. My shoes will be astonished.'], time: ['Find somebody to look in at midday', 'I will ask next door. They have been hinting.'], exp: ['Slow down, and let them do the deciding', 'So it is not that they dislike me. They are only reading me first.'] };
H.help = async function (r) {
  const h = r.home, w = LW.adoption.wants(r), g = LW.ADOPTERS[r.owner].gives, need = Object.keys(w).filter(k => g[k] < w[k]).sort((a, b) => w[b] - g[b] - w[a] + g[a])[0] || 'quiet', o = [need].concat(Object.keys(ADVICE).filter(k => k !== need).slice(0, 2)); if (LW.S.day % 2) o.push(o.shift());
  await LW.say(r.owner, `I am glad you came. ${L.nameOf(r)} is not happy, and I cannot tell what I am doing wrong.`); const i = await LW.ask(null, `You watch ${L.nameOf(r)} for a while. What would help?`, o.map(k => ADVICE[k][0]).concat([`Perhaps ${L.nameOf(r)} should come back with you`])); if (i < 0) return;
  if (i === 3) { if (await LW.confirm(`Take ${L.nameOf(r)} back to the shelter? You can look for another family together.`, 'Take them back', 'Give it more time')) { await LW.say(r.owner, 'Yes. I think so too. May I come and see them, sometimes?'); H.back(r); } return; }
  if (o[i] === need) { h.trouble = 0; h.helped++; h.fit = Math.max(60, h.fit + 18); h.settle = Math.max(50, h.settle + 20); await LW.say(r.owner, ADVICE[need][1]); L.log(r, 'helped', LW.NAMES[r.owner]); LW.questDone('A Hard Letter'); L.rep('trust', 6); } else { h.settle = Math.min(60, h.settle + 5); await LW.say(r.owner, 'We could try that. I am not sure it is the thing, though. Come back and look again?'); } LW.save();
};
H.gift = async function (r, c) { const have = LW.GIFTS.filter(g => LW.S.items[g] > 0), o = have.map(g => LW.tr(LW.KEEP[g].t)).concat(['Not now']), i = await LW.ask(null, `Something for ${L.nameOf(r)}?`, o); if (i < 0 || i >= have.length) return; const g = have[i]; LW.item(g, -1); if (!r.home.gifts.includes(g)) r.home.gifts.push(g); r.home.settle = Math.min(100, r.home.settle + 8); L.need(r, 'joy', 30); L.trust(r, 6, 'gift'); L.log(r, 'gift', LW.KEEP[g].t.toLowerCase()); if (c) { c.love = 3; LW.world.puff(c.x, c.y - 14, 'heart', 6); LW.audio.sfx(c.k.voice); } LW.world.rebuild(); LW.toast('It is carried off at once, to be looked at in private.', 'i_' + g); };
H.props = function (id) { const m = LW.MAPS[id]; if (!m || !m.home) return []; const r = L.ownerOf(m.home); if (!r) return []; const s = m.spots.pet.gift; return r.home.gifts.map((g, i) => ({ s: 'i_' + g, x: s[i % 2][0] + (i > 1 ? 20 : 0), y: s[i % 2][1], flat: 1 })); };
})(window.LW = window.LW || {});
