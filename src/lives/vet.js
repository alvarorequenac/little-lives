/* The examining table. Look first, collect signs, suspect something, prove it, then help.
   A sign is something you saw. A suspicion needs two signs. Only a test makes it certain. */
(function (LW) {
'use strict';
const L = LW.lives, V = LW.vet = {}, E = LW.E, el = LW.el, DAY = () => LW.clinic.has('heat') ? 650 : 1080;     // minutes from first treatment to well again: eighteen hours, or eleven under the heat lamp
V.progress = r => { if (r.stage !== 'recovering') return L.at(r, 'well') ? 1 : 0; const m = r.med, n = L.now(), extra = m.care * .02; return m.dose ? Math.min(1, .5 + (n - m.doseAt) / DAY() + extra) : Math.min(.5, (n - m.at) / DAY() + extra); };
V.due = r => r.stage === 'waiting' ? 'exam' : r.stage === 'known' ? 'treat' : r.stage === 'recovering' ? (!r.med.dose && V.progress(r) >= .5 ? 'dose' : r.med.dose && V.progress(r) >= 1 ? 'check' : '') : '';
V.wants = r => LW.world.id === 'clinic' && V.due(r) ? 1 : 0;
/* a large portrait, drawn on whatever canvas the window gives it */
V.paint = function (g, r, t, more) {
  g.fillStyle = '#bcd8c6'; g.fillRect(0, 0, 96, 80); g.fillStyle = '#cde4d2'; for (let y = 0; y < 80; y += 8) for (let x = (y / 8 & 1) * 4; x < 96; x += 8) g.fillRect(x, y, 1, 1); g.fillStyle = '#f3ead2'; g.fillRect(0, 70, 96, 10); g.fillStyle = '#fffaea'; g.fillRect(0, 70, 96, 1);
  const s = LW.LIFE_STATES[r.sp], ill = L.rank(r) < 4 || r.stage === 'recovering' && V.progress(r) < .5, k = ill ? 'ill' : r.stage === 'recovering' && s.includes('mend') ? 'mend' : 'well'; E.draw(g, `face_${r.look}_${k}`, 0, 0, more && more.shut || t % 4.2 > 4 ? 1 : 0);
};
const portrait = (r, extra) => { const box = el('div', 'table'), c = el('canvas', 'px'); c.width = 96; c.height = 80; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; box.append(c); return { box, g, draw: t => { V.paint(g, r, t); if (extra) extra(g, t); } }; };
/* one loop for each window, ended with it */
const run = (me, fn) => { let raf, last = 0, on = true; const f = now => { if (!on) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); const old = me.stop; me.stop = () => { on = false; cancelAnimationFrame(raf); if (old) old(); }; };
const bar = (cls, label) => { const b = el('div', 'meter ' + cls), i = el('i'); b.setAttribute('role', 'img'); b.setAttribute('aria-label', LW.tr(label)); i.style.width = '0%'; b.append(i); b.set = v => { i.style.width = Math.round(LW.clamp(v, 0, 1) * 100) + '%'; }; return b; };

V.exam = async function (r) {
  const d = L.def(r), m = r.med, sp = r.sp, spots = LW.FACE_SPOTS[sp], signs = () => m.signs, c = L.find(r), keep = c && [c.x, c.y, c.lift]; if (c) { c.script = function () { this.pose = 'sit'; }; [c.x, c.y] = LW.MAPS.clinic.table; c.lift = 26; }
  const first = !Object.keys(m.looked).length; if (first) await LW.say('marsh', r.def === 'thimble' ? ['On the table, gently. I will hold the lamp, and you do the looking.', 'Write down what you see, not what you think it means. We get to that part second.'] : 'Look first. I am only here for the lamp.');
  let calm = Math.min(1, .55 + r.trust / 140); const out = await LW.ui.open('exam', (w, close, me) => {
    const P = portrait(r), left = el('div', 'bench'), note = el('p', 'note'), meter = bar('calm', 'How calm they are'), side = el('div', 'cards'), marks = {}, far = el('div', 'row'); note.setAttribute('aria-live', 'polite'); let page = 'look';
    const x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave it for now')); x.addEventListener('click', () => close(0));
    const soothe = LW.btn('Soothe', () => { calm = Math.min(1, calm + .3); LW.audio.sfx(sp === 'cat' ? 'purr' : 'chime'); note.textContent = LW.tr(LW.pick(['You say their name, and then say it again more quietly.', 'You leave your hand where they can see it, doing nothing.', 'You breathe slowly on purpose, until it stops being on purpose.'])); });
    const check = k => {
      const K = LW.CHECKS[k], f = d.exam[k], seen = m.looked[k]; if (!K.far && calm < .22) { note.textContent = LW.tr('They have had enough of being looked at. Soothe them first.'); return; }
      m.looked[k] = 1; if (!K.far && !seen) calm = Math.max(0, calm - .2 * (1.5 - r.trust / 100) * (.6 + L.temper(r).touch * .7)); note.textContent = LW.tr(f ? f[0] : K.ok); if (f) for (const s of f[1]) if (!m.signs.includes(s)) { m.signs.push(s); LW.audio.sfx('pick'); } if (marks[k]) marks[k].classList.add('seen', f && f[1].length ? 'sign' : 'ok'); LW.audio.sfx('page'); LW.save(); draw();
    };
    for (const k in spots) { const b = el('button', 'spot'); b.type = 'button'; b.setAttribute('aria-label', LW.tr(LW.CHECKS[k].t)); b.title = LW.tr(LW.CHECKS[k].t); b.style.left = spots[k][0] / .96 + '%'; b.style.top = spots[k][1] / .8 + '%'; if (m.looked[k]) b.classList.add('seen', d.exam[k] && d.exam[k][1].length ? 'sign' : 'ok'); b.addEventListener('click', () => check(k)); marks[k] = b; P.box.append(b); }
    for (const k of ['watch', 'history']) far.append(LW.btn(LW.CHECKS[k].t, () => check(k), 'link'));
    const draw = () => {
      side.textContent = ''; const n = Object.keys(m.looked).length;
      if (page === 'look') {
        side.append(el('h3', '', 'What you have seen')); if (!m.signs.length) side.append(el('p', 'soft', 'Nothing written down yet. Touch the places marked on the picture, or start from a distance.')); const u = el('ul', 'signs'); m.signs.forEach(s => u.append(el('li', '', LW.SIGNS[s]))); side.append(u);
        const b = LW.btn('What could it be?', () => { page = 'think'; draw(); }, 'main'); b.disabled = m.signs.length < 2; side.append(b); if (b.disabled) side.append(el('p', 'soft', n > 5 ? 'Keep looking. Something is still hiding.' : 'You need at least two signs before guessing is fair.'));
      } else {
        side.append(el('h3', '', 'It could be')); const list = Object.keys(LW.CONDITIONS).map(k => [k, LW.CONDITIONS[k].signs.filter(s => m.signs.includes(s)).length]).filter(a => a[1]).sort((a, b) => b[1] - a[1]);
        for (const [k, n] of list) { const C = LW.CONDITIONS[k], b = el('button', 'rcard guess'); b.type = 'button'; const out = m.ruled.includes(k); b.append(el('b', '', C.t), el('span', '', out ? 'Ruled out' : `${n} of its ${C.signs.length} signs seen`)); b.disabled = out; b.addEventListener('click', () => suspect(k, n)); side.append(b); }
        side.append(LW.btn('Look again', () => { page = 'look'; draw(); }, 'quiet'));
      }
    };
    const suspect = (k, n) => {
      const C = LW.CONDITIONS[k]; side.textContent = ''; side.append(el('h3', '', C.t), el('p', '', C.b), el('p', 'soft', LW.tr('Its signs:') + ' ' + C.signs.map(s => LW.tr(LW.SIGNS[s]).toLowerCase() + (m.signs.includes(s) ? ' ✓' : '')).join(', ') + '.'));
      if (n < 2) side.append(el('p', '', 'One sign is a coincidence, Dr. Marsh says. Two is a conversation.')); else side.append(LW.btn(C.test, () => prove(k), 'main')); side.append(LW.btn('Something else', () => draw(), 'quiet'));
    };
    const prove = k => { const C = LW.CONDITIONS[k]; if (k === d.cond) { m.cond = k; r.stage = 'known'; note.textContent = LW.tr(C.yes); LW.audio.sfx('fanfare'); side.textContent = ''; side.append(el('div', 'kicker', 'Certain'), el('h3', '', C.t), el('p', '', C.b)); const b = LW.btn('Begin the treatment', () => close(1), 'main'); side.append(b, LW.btn('In a little while', () => close(0), 'quiet')); b.focus({ preventScroll: true }); L.log(r, 'examined'); L.log(r, 'diagnosed', C.t.toLowerCase()); L.rep('vet', m.ruled.length ? 4 : 7); L.trust(r, 7, 'exam'); LW.save(); } else { if (!m.ruled.includes(k)) m.ruled.push(k); note.textContent = LW.tr(C.no) + ' ' + LW.tr('So it is not that. Ruling something out is still finding out.'); LW.audio.sfx('page'); page = 'think'; LW.save(); draw(); } };
    left.append(P.box, meter, note, far, soothe); w.append(left, side, x); note.textContent = LW.tr('Touch a place to look closer.'); draw(); run(me, (dt, t) => { P.draw(t); calm = Math.min(1, calm + dt * .012); meter.set(calm); }); me.debug = { check, prove };
  }, { outside: false });
  if (c) { c.script = null; if (keep) { c.x = keep[0]; c.y = keep[1]; c.lift = keep[2]; } c.wait = 1; } if (r.known.watch === undefined && m.looked.watch) L.learn(r, 'watch'); LW.save(); if (out) return V.treat(r);
};

/* ---------- hands ---------- */
const game = (r, step, title) => LW.ui.open('exam treat', (w, close, me) => {
  const T = LW.STEPS[step], P = portrait(r, (g, t) => { if (paint) paint(g, t); }), left = el('div', 'bench'), note = el('p', 'note', T.say), ctl = el('div', 'ctl'), x = el('button', 'x', '×'), m = el('div', 'gauge'), z = el('span', 'zone'), i = el('i'); let paint = null, over = false, hold = false; m.append(z, i); note.setAttribute('aria-live', 'polite');
  x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave it for now')); x.addEventListener('click', () => close(false)); left.append(P.box, note, ctl); w.append(el('div', 'kicker', title), el('h2', '', T.t), left, x);
  const win = () => { if (over) return; over = true; hold = false; LW.audio.pour(false); LW.audio.sfx('chime'); note.textContent = LW.tr(T.ok); ctl.textContent = ''; const b = LW.btn('Good', () => close(true), 'main'); ctl.append(b); b.focus({ preventScroll: true }); }; me.win = win;
  const zone = (a, b) => { z.style.left = a * 100 + '%'; z.style.width = (b - a) * 100 + '%'; }, at = v => { i.style.left = LW.clamp(v, 0, 1) * 100 + '%'; };
  const holder = (label, down, up) => { const b = el('button', 'btn hold', label); b.type = 'button'; const on = e => { if (e) { e.preventDefault(); if (e.pointerId !== undefined) try { b.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } } if (hold || over) return; hold = true; b.classList.add('sel'); if (down) down(); }, off = () => { if (!hold) return; hold = false; b.classList.remove('sel'); if (up && !over) up(); }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); ctl.append(m, b); b.focus({ preventScroll: true }); me.key = e => { if (over) return false; if (/^(Space|KeyE|Enter)$/.test(e.code)) { if (!e.repeat) on(); return true; } return false; }; const ku = e => { if (/^(Space|KeyE|Enter)$/.test(e.code)) off(); }; addEventListener('keyup', ku); me.stop = () => { removeEventListener('keyup', ku); LW.audio.pour(false); }; me.off = off; };
  let tick = null;
  if (T.kind === 'spots') {
    const [cx, cy] = LW.FACE_SPOTS[r.sp][T.at], rnd = LW.rng(r.since + step.length), left2 = new Set(), dots = []; for (let k = 0; k < T.n; k++) { const a = k / T.n * 6.28 + rnd(), q = T.at === 'eyes' ? 9 : 13, X = LW.clamp(cx + Math.cos(a) * q * (T.at === 'eyes' ? 1 : 1.5), 8, 88), Y = LW.clamp(cy + Math.sin(a) * q * .8, 6, 74), b = el('button', 'dot ' + T.dot); b.type = 'button'; b.setAttribute('aria-label', LW.tr(`${T.t}, ${k + 1} of ${T.n}`)); b.style.left = X / .96 + '%'; b.style.top = Y / .8 + '%'; const D = [X, Y]; dots.push(D); left2.add(D); b.addEventListener('click', () => { if (!left2.has(D)) return; left2.delete(D); b.remove(); LW.audio.sfx(T.dot === 'burr' ? 'pick' : 'drop'); if (!left2.size) win(); }); P.box.append(b); }
    paint = g => { for (const [X, Y] of left2) { if (T.dot === 'burr') E.draw(g, 'burr', X - 4, Y - 4); else { g.fillStyle = 'rgba(172,164,160,.9)'; g.fillRect(Math.round(X) - 2, Math.round(Y) - 1, 4, 3); g.fillRect(Math.round(X) - 1, Math.round(Y) - 2, 2, 5); } } };
  } else if (T.kind === 'band') {
    let v = 0; zone(.6, .84); at(0); holder('Hold', () => { v = 0; LW.audio.pour(true, 1); }, () => { LW.audio.pour(false); if (v >= .6 && v <= .84) win(); else note.textContent = LW.tr(v < .6 ? 'A little short. Tip it back, and try again.' : 'A little too much. Pour some back, and try again.'); }); tick = dt => { if (hold) { v = Math.min(1, v + dt * .5); at(v); if (v >= 1) me.off(); } };
  } else if (T.kind === 'warm') {
    let v = .1, ok = 0; const b = bar('fill', 'How long it has been just right'); zone(.48, .74); holder('Hold to warm', null, null); ctl.prepend(b); tick = dt => { if (over) return; v = LW.clamp(v + dt * (hold ? .36 : -.27), 0, 1); at(v); ok = LW.clamp(ok + dt * (v > .48 && v < .74 ? 1 : -.25), 0, 3.4); b.set(ok / 3.4); if (ok >= 3.4) win(); };
  } else if (T.kind === 'sip') {
    let v = 0, n = 0; zone(.22, .62); const b = bar('fill', 'How much they have had'); holder('Hold for a sip', () => { v = 0; LW.audio.sfx('sip'); }, () => { if (v < .22) note.textContent = LW.tr('Barely a drop. A moment longer.'); else if (v > .62) { note.textContent = LW.tr('Too much at once. They stop, and look at you, and you both start again.'); n = Math.max(0, n - 1); } else { n++; note.textContent = LW.tr(LW.pick(['That is it. A small one.', 'And another.', 'The nose has started moving again.'])); LW.audio.sfx('drop'); } b.set(n / 4); if (n >= 4) win(); v = 0; at(0); }); ctl.prepend(b); tick = dt => { if (hold) { v = Math.min(1, v + dt * .62); at(v); if (v >= 1) me.off(); } };
  } else {
    let q = 0, n = 0, miss = 0; zone(.38, .62); const go = LW.btn('Wrap', () => { const v = .5 + Math.sin(q * 2.1) * .5; if (v > .38 && v < .62) { n++; LW.audio.sfx('page'); note.textContent = LW.tr(['Once round.', 'Twice round. Not too tight.', 'And tuck it in.'][n - 1] || ''); if (n >= 3) win(); } else { miss++; note.textContent = LW.tr(miss > 3 ? 'Wait for the marker to cross the middle, then press.' : 'It slips. Bandages do. Again.'); } }, 'main'); ctl.append(m, go); go.focus({ preventScroll: true }); tick = dt => { q += dt; at(.5 + Math.sin(q * 2.1) * .5); };
    const [px, py] = LW.FACE_SPOTS[r.sp].paws; paint = g => { g.fillStyle = '#fbf4e0'; for (let k = 0; k < n; k++) g.fillRect(px - 7, py - 9 + k * 4, 13, 3); };
  }
  run(me, (dt, t) => { P.draw(t); if (tick) tick(dt); });
}, { outside: false });
V.play = game; V.portrait = portrait; V.run = run;
V.treat = async function (r) {
  const m = r.med, C = LW.CONDITIONS[m.cond]; if (!C) return V.exam(r); while (m.step < C.treat.length) { if (!await game(r, C.treat[m.step], LW.tr(`${LW.tr(C.t)}: step ${m.step + 1} of ${C.treat.length}`))) { LW.save(); LW.toast('It will keep. They are comfortable for now.'); return; } m.step++; L.trust(r, 4, 'treat' + m.step); LW.save(); }
  r.stage = 'recovering'; m.at = L.now(); m.dose = 0; L.log(r, 'treated'); L.rep('vet', 5); const c = L.find(r); if (c) c.wait = 0; LW.save(); LW.rescue.look();
  await LW.say('marsh', ['That was well done. Now the hard part, which is waiting.', 'Come back when they are half way, for a second dose. Sit with them in between, if you like. It helps, and nobody knows why.']);
};
V.dose = async function (r) { const s = LW.CONDITIONS[r.med.cond].treat; if (!await game(r, s[s.length - 1], 'Second dose')) return; r.med.dose = 1; r.med.doseAt = L.now(); r.med.care = 0; L.log(r, 'dose'); L.trust(r, 6, 'dose'); LW.save(); LW.toast('Look at that. Half way, and it shows.', 'heart'); };
V.check = async function (r) {
  const ok = await LW.ui.open('exam treat', (w, close, me) => { const P = portrait(r), left = el('div', 'bench'), m = r.med, C = LW.CONDITIONS[m.cond], note = el('p', 'note', 'Look at everything that was wrong, once more.'), u = el('ul', 'signs'), todo = new Set(C.signs); C.signs.forEach(s => { const li = el('li'), b = LW.btn(LW.SIGNS[s], () => { b.disabled = true; li.classList.add('gone'); todo.delete(s); LW.audio.sfx('pick'); note.textContent = LW.tr(LW.pick(['Gone.', 'No sign of it.', 'You look twice, to be fair. Nothing.'])); if (!todo.size) { note.textContent = LW.tr('All clear. There is nothing left to write down.'); const g = LW.btn('Sign the card', () => close(1), 'main'); left.append(g); g.focus({ preventScroll: true }); LW.audio.sfx('fanfare'); } }, 'link'); li.append(b); u.append(li); }); left.append(P.box, note, u); w.append(el('div', 'kicker', 'Follow-up'), el('h2', '', LW.tr(L.nameOf(r))), left); run(me, (dt, t) => P.draw(t)); });
  if (!ok) return; r.stage = 'well'; L.log(r, 'cleared'); L.rep('vet', 6); L.trust(r, 6, 'clear'); L.need(r, 'rest', 50); LW.pay(10, 'a rescue grant from the harbour council', 'gift'); LW.save();
  await LW.say('marsh', [LW.tr(`${L.nameOf(r)} is well. Go on, say it out loud. It is allowed.`), 'There is a place made up next door, at the shelter. Get to know each other. When you can write three true things about somebody, we can look for a family.']); L.sync();
};
V.next = r => ({ exam: V.exam, treat: V.treat, dose: V.dose, check: V.check }[V.due(r)] || (() => 0))(r);
/* the bramble uses the same careful hands */
V.clear = () => LW.ui.open('exam treat', (w, close, me) => {
  const c = el('canvas', 'px'), box = el('div', 'table'), g = c.getContext('2d'), note = el('p', 'note', 'Touch each stem to lift it aside. Mind the thorns.'), left = el('div', 'bench'), x = el('button', 'x', '×'); c.width = 96; c.height = 80; g.imageSmoothingEnabled = false; x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave it for now')); x.addEventListener('click', () => close(false)); box.append(c); let n = 7;
  const P = [[20, 30], [40, 22], [62, 26], [78, 38], [30, 52], [52, 48], [68, 58]], on = new Set(P); P.forEach((q, i) => { const b = el('button', 'dot'); b.type = 'button'; b.setAttribute('aria-label', LW.tr(`Stem ${i + 1} of 7`)); b.style.left = q[0] / .96 + '%'; b.style.top = q[1] / .8 + '%'; b.addEventListener('click', () => { on.delete(q); b.remove(); LW.audio.sfx('flutter'); note.textContent = LW.tr(['There.', 'A tail.', 'Definitely a tail.', 'A burr. Several burrs.', 'A nose. It is very pleased with you.', 'Nearly.'][7 - n] || 'Out you come.'); if (--n === 0) setTimeout(() => close(true), 500); }); box.append(b); });
  left.append(box, note); w.append(el('h2', '', 'The brambles'), left, x);
  run(me, (dt, t) => { g.fillStyle = '#1f3a30'; g.fillRect(0, 0, 96, 80); g.fillStyle = '#28483a'; for (let y = 0; y < 80; y += 6) for (let X = (y / 6 & 1) * 3; X < 96; X += 6) g.fillRect(X, y, 2, 1); const k = (7 - n) / 7; g.globalAlpha = .25 + k * .75; E.draw(g, 'life_wheat_ill_sit', 35, 32, Math.floor(t * 8) % 3); g.globalAlpha = 1; for (const [X, Y] of on) { g.save(); g.translate(X, Y); g.rotate(Math.sin(X) * .5 + Math.sin(t * 2 + X) * .04); E.draw(g, 'bramble', -26, -17); g.restore(); } });
}, { outside: false }).then(v => !!v);
})(window.LW = window.LW || {});
