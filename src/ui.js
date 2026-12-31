/* Everything drawn with HTML: dialogue, letters, the shop, little notices. */
(function (LW) {
'use strict';
const E = LW.E, U = LW.ui = { stack: [], locked: 0 }, $ = id => document.getElementById(id);
const el = LW.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.textContent = LW.tr(html); return e; };
const btn = LW.btn = (label, fn, cls) => { const b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); LW.audio.sfx('click'); fn(b); }); return b; };
LW.icon = function (n, cls) { const s = E.spr(n), c = el('canvas', 'px ' + (cls || '')); c.setAttribute('aria-hidden', 'true'); if (!s) { c.width = c.height = 16; return c; } c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; E.draw(g, n, 0, 0); return c; };
/* wide or tall sprites, fitted into a square thumbnail */
LW.thumb = function (n) { const s = E.spr(n), c = el('canvas', 'px thumb'); const z = s && Math.max(s.w, s.h) <= 18 ? 18 : 36; c.width = c.height = z; if (!s) return c; const k = Math.min(1, z / Math.max(s.w, s.h)), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(E.img[s.img], s.x, s.y, s.w, s.h, Math.round((z - s.w * k) / 2), Math.round((z - s.h * k) / 2), s.w * k, s.h * k); return c; };
U.busy = () => !!(U.locked || U.stack.length || U.dlg);

/* ---------- dialogue ---------- */
function portrait(who) {
  const c = $('d-face'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 30, 30);
  if (!who) { c.parentNode.style.display = 'none'; return; } c.parentNode.style.display = '';
  g.fillStyle = '#c4dcc4'; g.fillRect(0, 0, 30, 30); g.fillStyle = '#d9e9d2'; for (let y = 0; y < 30; y += 6) for (let x = (y / 6 & 1) * 3; x < 30; x += 6) g.fillRect(x, y, 1, 1);
  if (who.pic) { const s = E.spr(who.pic); E.draw(g, who.pic, Math.round((30 - s.w) / 2), 29 - s.h); return; }
  const s = LW.PEOPLE[who]; if (s) E.person(g, 'people', s[0], s[1], 15, 33, 'down', 0);
}
const line = (who, text, opts) => new Promise(done => {
  text = LW.tr(text);
  const d = $('dialog'), t = $('d-text'), o = $('d-opts'), nm = who ? (who.name || LW.NAMES[who] || '') : '';
  portrait(who); $('d-name').textContent = nm; $('d-name').style.display = nm ? '' : 'none'; d.classList.toggle('narr', !who); d.classList.add('on'); o.textContent = ''; o.style.display = 'none';
  t.textContent = ''; const full = el('span', '', ''), rest = el('span', 'ghost', text); t.append(full, rest); $('d-more').style.visibility = 'hidden';
  const st = { n: 0, sel: 0, acc: 0 }; U.dlg = st; const sp = [0, 40, 80, 99999][LW.S.set.text] || 40; let last = performance.now(), blip = 0;
  const finish = () => { full.textContent = text; rest.textContent = ''; st.full = 1; if (opts) { o.style.display = ''; opts.forEach((q, i) => { const b = el('button', 'opt', q); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); close(i); }); b.addEventListener('pointerenter', () => sel(i)); o.append(b); }); sel(0); } else $('d-more').style.visibility = ''; $('live').textContent = (nm ? nm + ': ' : '') + text; };
  const sel = i => { const b = o.children; if (!b.length) return; st.sel = (i + b.length) % b.length; [...b].forEach((x, k) => x.classList.toggle('sel', k === st.sel)); };
  const close = i => { if (st.closed) return; st.closed = 1; clearInterval(st.timer); U.dlg = null; d.classList.remove('on'); LW.audio.sfx('click'); done(i); };
  st.timer = setInterval(() => { const now = performance.now(); st.acc += (now - last) / 1000 * sp; last = now; const n = Math.min(text.length, Math.floor(st.acc)); if (n > st.n) { st.n = n; full.textContent = text.slice(0, n); rest.textContent = text.slice(n); if (who && !who.pic && n - blip > 2) { blip = n; LW.audio.voice(who); } } if (n >= text.length) { clearInterval(st.timer); finish(); } }, 24);
  st.go = () => { if (!st.full) { clearInterval(st.timer); finish(); st.at = performance.now(); } else if (!opts) close(0); else if (performance.now() - (st.at || 0) > 120) close(st.sel); };
  st.tap = () => { if (!st.full) st.go(); else if (!opts) close(0); };
  st.key = e => { const c = e.code; if (/^(KeyE|Space|Enter|NumpadEnter)$/.test(c)) { if (!e.repeat) st.go(); } else if (opts && st.full && /^(ArrowUp|KeyW)$/.test(c)) sel(st.sel - 1); else if (opts && st.full && /^(ArrowDown|KeyS)$/.test(c)) sel(st.sel + 1); else if (opts && st.full && /^Digit[1-9]$/.test(c) && +c[5] <= opts.length) close(+c[5] - 1); else if (c === 'Escape' && opts && st.full) close(-1); return true; };
});
LW.say = async function (who, text) { for (const t of [].concat(text)) await line(who, t); };
LW.ask = (who, text, opts) => line(who, text, opts);

/* ---------- windows ---------- */
U.open = function (cls, build, opt) {
  opt = opt || {}; LW.input.clear();
  return new Promise(done => {
    const back = el('div', 'back'), w = el('div', 'win ' + cls); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.tabIndex = -1; back.append(w); $('overlay').append(back);
    const prev = document.activeElement, me = { el: w, key: opt.key, esc: opt.esc !== false }; let closed = false;
    me.close = v => { if (closed) return; closed = true; U.stack = U.stack.filter(x => x !== me); back.classList.add('off'); setTimeout(() => back.remove(), 180); if (opt.onclose) opt.onclose(); if (prev && prev.focus && document.contains(prev) && prev !== document.body) prev.focus({ preventScroll: true }); done(v); };
    if (opt.outside !== false) back.addEventListener('pointerdown', e => { if (e.target === back) me.close(); });
    U.stack.push(me); build(w, me.close, me); requestAnimationFrame(() => { back.classList.add('on'); w.focus({ preventScroll: true }); });
  });
};
U.key = function (e) {
  const top = U.stack[U.stack.length - 1];
  if (U.dlg) { if (/^(INPUT)$/.test(e.target.tagName)) return false; if (e.code !== 'Tab') e.preventDefault(); return U.dlg.key(e); }
  if (top) {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.code === 'Escape' && top.esc) top.close(); return true; }
    if (top.key && top.key(e)) { e.preventDefault(); return true; }
    if (e.code === 'Escape' && top.esc) { e.preventDefault(); top.close(); }
    else if (/^Arrow/.test(e.code) && e.target.type !== 'range') { const f = [...top.el.querySelectorAll('button:not(:disabled),input,select')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement); if (f.length) { const a = e.code === 'ArrowDown' || e.code === 'ArrowRight' ? 1 : -1; f[(i + a + f.length) % f.length].focus(); e.preventDefault(); } }
    else if (e.code === 'Tab') { const f = [...top.el.querySelectorAll('button:not(:disabled),input,select,[tabindex="0"]')].filter(x => x.offsetParent); if (f.length) { const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }
    return true;
  }
  if (U.locked) { if (/^(Space|Arrow)/.test(e.code)) e.preventDefault(); return true; }
  if (!LW.main || !LW.main.playing || e.repeat) return false;
  const tab = { KeyJ: 'today', KeyI: 'bag', Tab: 'bag', KeyM: 'map', KeyC: 'clinic' }[e.code];
  if (tab) { e.preventDefault(); LW.journal.open(tab); return true; }
  if (e.code === 'KeyL') { e.preventDefault(); LW.album.open(); return true; }
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); LW.main.pause(); return true; }
  return false;
};
U.tap = () => { if (U.dlg) U.dlg.tap(); };

const proceed = close => e => { if (/^(KeyE|Space|Enter|NumpadEnter)$/.test(e.code)) { if (!e.repeat) close(); return true; } };
LW.read = (title, body, by) => U.open('paper', (w, close, me) => {
  w.append(el('h2', '', title)); if (by) w.append(el('p', 'by', by));
  const b = el('div', 'body'); b.tabIndex = 0; for (const p of LW.tr(body).split('\n\n')) b.append(el('p', '', p)); w.append(b, btn('Fold it away', () => close(), 'quiet'));
  let ready = 0; setTimeout(() => ready = 1, 250); me.key = e => { if (ready) return proceed(close)(e); return /^(KeyE|Space|Enter)$/.test(e.code); };
});
LW.askName = (text, val) => U.open('paper small', (w, close) => { w.append(el('p', '', text)); const i = el('input'); i.type = 'text'; i.maxLength = 18; i.value = val; i.setAttribute('aria-label', LW.tr('Name')); const ok = () => close(i.value.trim() || val); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); ok(); } }); w.append(i, btn('That\u2019s the one', ok)); setTimeout(() => { i.focus(); i.select(); }, 60); }, { esc: false, outside: false });
LW.confirm = (text, yes, no) => U.open('paper small', (w, close) => { w.append(el('p', '', text)); const r = el('div', 'row'); r.append(btn(no || 'Keep it', () => close(false), 'quiet'), btn(yes, () => close(true), 'danger')); w.append(r); });

/* ---------- notices ---------- */
LW.toast = function (text, icon) { const t = el('div', 'toast'); if (icon) t.append(LW.icon(icon)); t.append(el('span', '', text)); const b = $('toasts'); b.append(t); while (b.children.length > 3) b.firstChild.remove(); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 3200 + text.length * 26); };
const KIND = { new: 'Found for the first time', decor: 'For your loft', key: 'Yours now' };
LW.found = function (kind, title, text, icon) { const t = el('div', 'toast found'); t.append(LW.icon(icon, 'big')); const d = el('div'); d.append(el('small', '', KIND[kind] || ''), el('b', '', title), el('span', '', text)); t.append(d); const b = $('toasts'); b.append(t); while (b.children.length > 3) b.firstChild.remove(); requestAnimationFrame(() => t.classList.add('on')); LW.audio.sfx('found'); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 5200 + text.length * 24); };

/* ---------- the corner of the screen ---------- */
let hudKey = '', looked = 0;
LW.hud = function (soft) {
  if (soft && performance.now() - looked < 250) return; looked = performance.now(); const S = LW.S, h = Math.floor(S.min / 60), m = Math.floor(S.min % 60 / 10) * 10, w = LW.world.weather, ic = w === 'clear' ? (LW.isNight() ? 'wx_night' : 'wx_clear') : 'wx_' + w, C = S.clinic, now = LW.today()[0], k = [h, m, ic, S.coins, S.day, LW.season(), LW.lang, now.t, C.open, C.queue.map(e => e.p)].join(); if (soft && k === hudKey) return; hudKey = k;
  const wx = $('h-wx'); wx.textContent = ''; wx.append(LW.icon(ic)); $('h-time').textContent = `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; $('h-day').textContent = LW.tr(`${LW.SEASONS[LW.season()]}, day ${S.day}`); const p = $('h-coin'); p.textContent = ''; p.append(LW.icon('i_coin'), el('span', '', String(S.coins)));
  const t = $('tickets'); t.textContent = ''; const a = el('button', 'ticket now'); a.type = 'button'; a.append(LW.icon(now.pic), el('span', '', now.t)); a.addEventListener('click', () => { if (!U.busy()) LW.journal.open('today'); a.blur(); }); t.append(a);
  if (C.queue.length) { const q = el('div', 'ticket line'); C.queue.forEach(e => q.append(LW.icon(`life_${LW.PATIENTS[e.p].look}_well_sit`))); q.append(el('span', '', C.queue.length === 1 ? '1 waiting' : `${C.queue.length} waiting`)); t.append(q); }
};
U.prompt = function (t) {
  const p = $('prompt'); if (!t || U.busy()) { p.classList.remove('on'); return; } if (p.dataset.l !== t.label) { p.dataset.l = t.label; p.textContent = ''; if (!LW.input.touch) p.append(el('kbd', '', 'E')); p.append(el('span', '', t.label)); }
  const s = E.scale, x = (t.x - LW.cam.x) * s, y = Math.max(46, (t.y - LW.cam.y) * s), w = p.offsetWidth / 2 + 6; p.style.transform = `translate(${Math.round(LW.clamp(x, w, innerWidth - w))}px,${Math.round(y)}px) translate(-50%,-100%)`; p.classList.add('on');
};
U.fade = async function (fn, ms) { U.locked++; const f = $('fade'); f.classList.add('on'); await LW.wait(ms || 320); try { await fn(); } finally { await LW.wait(90); f.classList.remove('on'); U.locked--; } };

/* make sure a window's loop and listeners end with it, however it is closed */
const openRaw = U.open; U.open = function (c, build, opt) { let mine; const p = openRaw(c, (w, close, me) => { mine = me; build(w, close, me); }, opt); return p.then(v => { if (mine && mine.stop) mine.stop(); return v; }); };

/* ---------- Bea's shop: dinners and presents, things for the loft, and whatever is in your pockets ---------- */
const GOODS = [['treat', 2], ['biscuit', 2], ['leafy', 2], ['seedcake', 2], ['ball', 6], ['blanket', 9], ['petbell', 7]];
LW.shop = from => U.open('shop', (w, close) => {
  const S = LW.S, head = el('div', 'head'), purse = el('span', 'purse'), list = el('div', 'list'), tabs = el('div', 'seg'); let at = from || 'pets'; head.append(el('h2', '', 'Bea\u2019s Pet Supplies'), purse);
  const row = (ic, t, b, label, fn, done) => { const r = el('div', 'item'), d = el('div', 'd'); d.append(el('b', '', t), el('span', '', b)); r.append(typeof ic === 'string' ? LW.thumb(ic) : ic, d); if (done) r.append(el('em', '', done)); else { const q = btn(label, () => { if (fn() !== false) { LW.save(); draw(); } }); q.prepend(LW.icon('i_coin')); r.append(q); } list.append(r); };
  const draw = () => {
    const y = list.scrollTop; list.textContent = ''; purse.textContent = ''; purse.append(LW.icon('i_coin'), el('span', '', String(S.coins))); tabs.textContent = ''; for (const [k, t] of [['pets', 'For animals'], ['home', 'For your loft'], ['sell', 'Sell finds']]) { const b = btn(t, () => { at = k; list.scrollTop = 0; draw(); }, at === k ? 'sel' : ''); b.setAttribute('aria-pressed', String(at === k)); tabs.append(b); }
    if (at === 'pets') for (const [k, c] of GOODS) { const D = LW.KEEP[k]; row('i_' + k, LW.tr(D.t) + (S.items[k] ? ` \u00d7${S.items[k]}` : ''), D.b, String(c), () => LW.spend(c) && LW.item(k, 1, 1)); }
    if (at === 'home') for (const k in LW.DECOR) { const D = LW.DECOR[k]; if (D.cost) row(D.slot === 'wall' ? LW.journal.swatch(k) : k, D.t, LW.SLOTS[D.slot], String(D.cost), () => { if (!LW.spend(D.cost)) return false; S.decor[k] = 1; const free = !S.placed[D.slot]; if (free) S.placed[D.slot] = k; LW.toast(free ? 'Sent up to your loft, and put in its place.' : 'Sent up to your loft. Swap it in from your notebook, under Loft.', 'u_home'); }, S.decor[k] && 'Yours'); }
    if (at === 'sell') { const f = Object.keys(LW.COLLECT).filter(k => S.items[k] > 0); if (!f.length) list.append(el('p', 'soft', 'Your pockets are empty. The shore is good for shells, and the woods for nearly everything else.')); else if (f.length > 1 || S.items[f[0]] > 1) { const sum = f.reduce((a, k) => a + S.items[k] * LW.COLLECT[k].p, 0); row('u_bag', 'Everything', 'All of it, at once. Bea finds a bigger jar.', String(sum), () => { f.forEach(k => LW.item(k, -S.items[k])); LW.pay(sum, 'from Bea'); }); } f.forEach(k => { const D = LW.COLLECT[k]; row('i_' + k, `${LW.tr(D.t)} \u00d7${S.items[k]}`, D.b, String(D.p), () => { LW.item(k, -1); LW.pay(D.p, 'from Bea'); }); }); } list.scrollTop = y;
  }; draw(); w.append(head, tabs, list, btn('Goodbye for now', () => close(), 'quiet'));
});
})(window.LW = window.LW || {});
