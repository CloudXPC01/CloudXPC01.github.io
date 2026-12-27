/* The page opens on five islands, one for each kind of work. Picking one flies the camera in; from there the kinds of work are five tapes,
   and the picked tape drops into the slot on top of the screen and the set changes from the slot down. */
(() => {
const { CATS, Inst, become, view, E, clamp, mix, calm, $, steps, sets, stage, pix, arrow, pager } = STACK, el = $('#switch'), root = document.documentElement, KINDS = CATS.slice(0, 5), cat = id => CATS.find(c => c.id === id);
const INKS = { vfx: ['#ff6a2b', '#ff9a63', '#c4431a'], games: ['#8d5bd6', '#b58cf0', '#613aa3'], video: ['#2aa7b8', '#63d3dc', '#1b7684'], '3d': ['#5d6a80', '#8d9bb3', '#3e4759'], design: ['#e8518a', '#ff8db5', '#ad2f62'] };

/* ---------- islands ---------- */
const set = Object.fromEntries(CATS.map(c => [c.id, Inst()])), lift = {}; for (const c of CATS) lift[c.id] = 0;
let main = set.vfx, f = 0, run = null, P = {}, isles, hot = null, home = true;
/* VFX is the big one, the rest sit round it at their own sizes and heights */
function plan() {
  const w = view.W / view.u, h = view.H / view.u, top = 56 / view.u, put = (id, x, y, k) => { P[id] = { x, y: y - 19 * k, k }; };
  if (view.small) {
    const lab = 31 / view.u, y0 = Math.max(top, (plan.y ?? 366) / view.u), H = h - y0 - 6 / view.u, k = Math.min((H * .43 - lab) / 158, (w - 6) / 240), q = Math.min((H * .262 - lab) / 158, (w / 2 - 3) / 236);
    put('vfx', w * .5, y0 + H * .43 - lab, k); put('games', w * .26, y0 + H * .705 - lab, q); put('video', w * .75, y0 + H * .725 - lab, q * 1.02); put('3d', w * .25, y0 + H * .985 - lab, q); put('design', w * .74, y0 + H - lab, q);
  } else {
    const lab = (view.low ? 26 : 50) / view.u, H = h - top, k = Math.min((H * .6 - lab) / 160, w * .5 / 240), q = Math.min((H * .4 - lab) / 158, w / 4.15 / 236);
    put('vfx', w * .69, top + H * .6 - lab, k); put('games', w * .125, h - lab - H * .035, clamp((h - lab - H * .035 - (plan.btm || 0) / view.u - 3) / 158, q * .72, q)); put('video', w * .375, h - lab - H * .005, q * .92); put('3d', w * .628, h - lab - H * .012, q * .96); put('design', w * .874, h - lab - H * .045, q * .98);
  }
  P.about = { x: w * 1.55, y: h * .55, k: .5 };
}
const owner = () => CATS.find(c => set[c.id] === main).id, now1 = (o, s) => { if (o.b === s) return; if (sets.has(s.key)) { o.a = o.next = null; o.b = s; o.t = 1; } else become(o, s); };
function fly(to, d) { run = { a: f, b: to, t: 0, d: calm ? .01 : d }; }

/* ---------- tapes ---------- */
const rows = t => { const c = LETTERS.draw([t], () => '#000'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return Array.from({ length: c.height }, (_, y) => Array.from({ length: c.width }, (_, x) => d[(y * c.width + x) * 4 + 3] ? '#' : '.').join('')); };
const flat = c => { const k = document.createElement('canvas'), g = k.getContext('2d'), [a, hi, lo] = INKS[c.id], p = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }; k.width = 60; k.height = 40; p(1, 0, 58, 37, '#10123a'); p(0, 1, 60, 35, '#10123a'); p(5, 36, 50, 4, '#10123a'); p(1, 1, 58, 35, a); p(1, 1, 58, 5, hi); for (const y of [2, 4]) p(8, y, 44, 1, lo); p(1, 1, 2, 35, hi); p(57, 1, 2, 35, lo); p(5, 9, 50, 21, '#fff6e0'); p(5, 28, 50, 2, lo); for (let x = 6; x < 53; x += 5) p(x, 36, 3, 3, '#ffcf5a'); const n = LETTERS.draw([c.name], () => '#10123a'); g.drawImage(n, Math.round((60 - n.width) / 2), 12); k.setAttribute('aria-hidden', 'true'); return k; };
const tape = {}; for (const c of KINDS) { const o = Inst(), s = { key: 'tape-' + c.id, spec: { tape: true, col: INKS[c.id], rows: rows(c.name) }, slots: [], screens: [], sky: null }; o.show = false; o.grip = 1; o.a = null; o.b = s; o.at = 0; o.cat = c; tape[c.id] = o; }
let land = null, dropAt = 0; const but = c => $(`[data-cat="${c.id}"]`, el);
const spot = c => { const b = but(c).getBoundingClientRect(), r = stage.getBoundingClientRect(), k = b.width / 60 / view.u; return { x: (b.left + b.width / 2 - r.left) / view.u, y: (b.bottom - r.top) / view.u - 3 * k, k }; };
const slot = deep => { const s = main.b || steps[1], r = s.slots[Math.floor((s.slots.length - 1) / 2)], p = STACK.at(main, (r[0] + r[1]) / 2, 27, r[3] + 4); return { x: p[0] / view.u, y: p[1] / view.u + deep * main.k, k: main.k }; };
function toss(o, dir) { o.show = true; o.dir2 = dir; o.t2 = 0; o.from = { x: o.cx, y: o.cy, k: o.k, spin: o.spin || 0 }; but(o.cat).classList.add('out'); }
function insert(c) { const o = tape[c.id]; if (!o || o.dir2 === 1) return; if (!o.show) { const p = spot(c); o.cx = p.x; o.cy = p.y; o.k = p.k; o.spin = 0; } toss(o, 1); }
function eject(but1) { for (const k in tape) if (tape[k].dir2 === 1 && k !== but1) toss(tape[k], -1); }

STACK.start({
  extra: Object.values(tape).map(o => o.b), skyWait: 330, head: 31,
  build() {
    el.innerHTML = `<div class="shelf">${KINDS.map(c => `<button type="button" data-cat="${c.id}" aria-label="${c.name}, ${c.n} projects"><span class="slot"><span>${c.name}</span><b class="cnt"></b></span></button>`).join('')}</div><div class="ticks"></div>`; KINDS.forEach((c, i) => $('.shelf', el).children[i].append(flat(c)));
    isles = document.createElement('div'); isles.className = 'isles'; isles.innerHTML = KINDS.map(c => `<button type="button" data-cat="${c.id}" aria-label="${c.name}, ${c.n} projects"><small>${c.n}<u> projects</u></small></button>`).join(''); stage.insertBefore(isles, el);
    isles.querySelectorAll('button').forEach((b, i) => { const c = KINDS[i]; b.prepend(pix(c.name, (view.W || innerWidth) > 1000 ? 3 : 2, '#10123a')); for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => { hot = c.id; }); for (const n of ['pointerleave', 'blur']) b.addEventListener(n, () => { if (hot === c.id) hot = null; }); });
    /* contact */
    const ADDR = 'invincibleshadow1923@gmail.com', card = $('#card'), key = $('.contact'); let by = key;
    card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Contact'); card.tabIndex = -1;
    card.innerHTML = `<button type="button" class="x">Close</button><form class="msg"><h2>Send me a message</h2><label>Name<input name="name" autocomplete="name" maxlength="80" required></label><label>Your email<input name="email" type="email" autocomplete="email" maxlength="120" required></label><label class="long">Message<textarea name="message" rows="4" maxlength="4000" required></textarea></label><input class="trap" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="row"><button class="btn" aria-label="Send"></button><small>I reply within a day. It comes to my inbox through FormSubmit.</small></p></form><div class="sent" tabindex="-1" hidden><h2>Sent</h2><p></p><button type="button" class="copy again">Write another</button></div><p class="state" role="status"></p><p class="or"><span>Or email</span> <a href="${STACK.mail()}">${ADDR}</a> <button type="button" class="copy addr">Copy</button></p>${STACK.social()}`;
    const form = $('form', card), send = $('.btn', form), sent = $('.sent', card), state = $('.state', card), face = t => send.replaceChildren(pix(t, 2, undefined, t === 'Send')), typed = () => [...form.elements].some(f => f.name && f.value), field = e => e.target.matches?.('input,textarea'); face('Send');
    const open = on => { card.hidden = !on; key.setAttribute('aria-expanded', on); }, show_ = from => { by = from; open(true); /* a finger would bring the keyboard up over the card */ (matchMedia('(pointer:coarse)').matches || form.hidden ? card : form.elements.name).focus({ preventScroll: true }); };
    key.addEventListener('click', () => card.hidden ? show_(key) : open(false)); document.addEventListener('click', e => { const b = e.target.closest('[data-msg]'); if (b) show_(b); });
    document.addEventListener('pointerdown', e => { if (!card.hidden && !e.target.closest('#card,.contact,[data-msg]')) open(false); }); const away = () => { open(false); (by.isConnected ? by : key).focus({ preventScroll: true }); }; $('.x', card).addEventListener('click', away); addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) away(); });
    /* typing is typing: none of the site's keys, and the page behind stays where it is */
    for (const n of ['keydown', 'keyup']) card.addEventListener(n, e => { if (field(e) && e.key !== 'Escape') e.stopPropagation(); }); card.addEventListener('wheel', e => { e.stopPropagation(); if (card.scrollHeight <= card.clientHeight + 1) e.preventDefault(); }, { passive: false });
    let at = null; card.addEventListener('focusin', e => { if (field(e) && at === null) at = scrollY; }); card.addEventListener('focusout', e => { if (at !== null && !card.contains(e.relatedTarget)) { if (!card.hidden && Math.abs(scrollY - at) > 2) scrollTo(0, at); at = null; } }); addEventListener('scroll', () => { if (!card.hidden && at === null && !typed()) open(false); }, { passive: true });
    form.addEventListener('input', () => { state.textContent = ''; for (const f of form.elements) f.setCustomValidity?.(''); });
    form.addEventListener('submit', async e => { e.preventDefault(); if (send.disabled) return; const d = Object.fromEntries(new FormData(form)); for (const k in d) d[k] = d[k].trim();
      const empty = ['name', 'email', 'message'].find(k => !d[k]); if (empty) { form.elements[empty].setCustomValidity('Please fill in this field.'); form.reportValidity(); return; }
      if (!/^\S+@[^\s@]+\.[^\s@.]{2,}$/.test(d.email)) { form.elements.email.setCustomValidity('This address looks cut short. It should end in something like .com or .in'); form.reportValidity(); return; }
      /* FormSubmit can take half a minute to answer, and a message it was slow about has still gone out */
      const lock = on => { send.disabled = on; face(on ? 'Sending' : 'Send'); for (const f of form.elements) f.readOnly = on; }; lock(true); state.textContent = ''; const stop = new AbortController(), late = setTimeout(() => stop.abort(), 90000), slow = setTimeout(() => { state.textContent = 'Still sending. This can take a minute. You can close this and look around.'; state.scrollIntoView({ block: 'nearest' }); }, 4000); let ok = false;
      try { const r = await fetch('https://formsubmit.co/ajax/' + ADDR, { method: 'POST', keepalive: true, signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, _subject: `Portfolio message from ${d.name}`, _template: 'table' }) }); ok = r.ok && String((await r.json()).success) === 'true'; } catch {} clearTimeout(late); clearTimeout(slow); lock(false); state.textContent = '';
      if (ok) { $('p', sent).textContent = `Thanks, ${d.name}. I’ll reply to ${d.email} within a day.`; form.reset(); form.hidden = true; sent.hidden = false; if (!card.hidden) sent.focus({ preventScroll: true }); return; }
      const a = document.createElement('a'); a.href = `mailto:${ADDR}?subject=${encodeURIComponent('Message from ' + d.name)}&body=${encodeURIComponent(d.message)}`; a.textContent = 'send it from your own email'; state.append(stop.signal.aborted ? 'No answer from the mail service yet. Your message may have reached me. To be sure, ' : 'That didn’t send. Your message is still here: try again, or ', a, '.'); if (card.hidden) open(true); state.scrollIntoView({ block: 'nearest' }); });
    $('.again', sent).addEventListener('click', () => { sent.hidden = true; form.hidden = false; form.elements.message.focus({ preventScroll: true }); });
    /* the keys: a list whose caps go down when you press them */
    const cap = t => { const b = document.createElement('kbd'); b.dataset.k = t.toLowerCase(); b.append(t === '<' ? arrow(-1) : t === '>' ? arrow(1) : pix(t, 2)); b.insertAdjacentHTML('beforeend', `<span class="sr">${{ '<': 'Left arrow', '>': 'Right arrow', '?': 'Question mark' }[t] || t}</span>`); return b; }, list = document.createElement('div'), ask = document.createElement('button'); list.className = 'card keys'; list.id = 'keys'; list.hidden = true;
    const rows = [[['Shift'], 'Hold to take it apart'], [['A', 'D'], 'Hold to turn it'], [['<', '>'], 'Previous and next project'], [['1', '5'], 'VFX, Games, Editing, 3D, Design'], [['Enter'], 'Press the orange button'], [['C'], 'Contact'], [['Esc'], 'Back to all work'], [['Space', 'M', 'F'], 'In a video: pause, sound, full screen']];
    const dl = document.createElement('dl'); for (const [k, t] of rows) { const a = document.createElement('dt'), b = document.createElement('dd'); k.forEach((c, i) => { if (c === '5') a.append('to'); a.append(cap(c)); }); b.textContent = t; dl.append(a, b); } list.append(dl); stage.append(list);
    ask.type = 'button'; ask.className = 'ask'; ask.append(pix('?', 2)); ask.setAttribute('aria-label', 'Keyboard controls'); ask.setAttribute('aria-expanded', 'false'); ask.setAttribute('aria-controls', 'keys'); pager.prepend(ask);
    const show = on => { list.hidden = !on; list.querySelectorAll('.down').forEach(c => c.classList.remove('down')); ask.setAttribute('aria-expanded', on); if (on) open(false); }; ask.addEventListener('click', () => show(list.hidden)); STACK.help(() => show(list.hidden));
    const NAME = { arrowleft: '<', arrowright: '>', ' ': 'space', escape: 'esc' }; for (const n of ['keydown', 'keyup']) addEventListener(n, e => { const q = e.key.toLowerCase(); if (list.hidden) return; for (const c of list.querySelectorAll('kbd')) if (c.dataset.k === (NAME[q] || q)) c.classList.toggle('down', n === 'keydown'); if (n === 'keydown' && q === 'escape') show(false); });
    document.addEventListener('pointerdown', e => { if (!list.hidden && !e.target.closest('#keys,.ask')) show(false); });
    $('.addr', card).addEventListener('click', e => navigator.clipboard?.writeText(ADDR).then(() => { e.target.textContent = 'Copied'; }, () => {}));
  },
  inst: () => main,
  /* s: where to, c: its kind, b: where from */
  turn(s, c, b, was) {
    home = !!s.hello; view.keep = !!b && (home ? el : isles).contains(document.activeElement); root.classList.toggle('home-on', home); el.inert = home; isles.inert = !home; view.away = home;
    const rest = () => { for (const q of KINDS) if (set[q.id] !== main && !set[q.id].next) become(set[q.id], steps[q.first]); };
    if (!b) { main = set[c.id]; f = home ? 0 : 1; become(main, home ? steps[c.first] : s); if (home) rest(); else { STACK.later(rest); const o = tape[c.id]; if (o) { o.show = true; o.dir2 = 1; o.t2 = 1; but(c).classList.add('out'); } } return 0; }
    if (home) { /* the camera pulls back; whatever was on becomes the island of its own kind */
      land = null; eject(); const old = set[was.id]; if (old !== main) { const k = owner(); set[k] = old; set[was.id] = main; now1(old, steps[cat(k).first]); } rest(); setTimeout(() => { if (home) become(main, steps[cat(owner()).first]); }, calm ? 0 : 900); fly(0, 1.25); return calm ? 0 : 640;
    }
    if (b.hello) { main = set[c.id]; become(main, s); fly(1, c.id === 'about' ? 1.5 : 1.3); clearTimeout(dropAt); dropAt = setTimeout(() => { if (!home && STACK.catOf(STACK.cur) === c) insert(c); }, calm ? 0 : 800); return calm ? 0 : 980; }
    if (c === was) { if (land) land = s; else become(main, s); return 0; }
    eject(c.id); if (c.id === 'about' || calm || !sets.has(tape[c.id].b.key)) { land = null; become(main, s, c.id === 'about' ? 1 : -1); if (tape[c.id]) insert(c); return calm ? 0 : 380; }
    land = s; insert(c); return 800;
  },
  mark(i, c) {
    $('#card .or a').href = STACK.mail(home ? '' : c.id);
    STACK.ticks($('.ticks', el), i); for (const b of document.querySelectorAll('.shelf button,.to-about')) b.dataset.cat === c.id && !home ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); home ? $('.home').setAttribute('aria-current', 'page') : $('.home').removeAttribute('aria-current');
  },
  words() { if (home) { const w = STACK.words, r = w.lastElementChild.getBoundingClientRect(), s = stage.getBoundingClientRect(); plan.to = r.bottom - s.top + 10; plan.btm = view.low ? 0 : r.bottom - s.top + 8; if (f < .02 || plan.y == null) plan.y = plan.to; } plan(); },
  lay() { plan(); },
  layout(dt) {
    if (run) { run.t = Math.min(1, run.t + dt / run.d); f = mix(run.a, run.b, E.io(run.t)); if (run.t >= 1) { f = run.b; run = null; } }
    if (view.small && home && Math.abs((plan.to ?? plan.y) - plan.y) > .5) { plan.y += (plan.to - plan.y) * (1 - Math.exp(-dt * 7)); plan(); } if (!P.vfx) plan(); const id = owner(), p = P[id], z = Math.exp(Math.log(1 / p.k) * f), sp = 1 + f * f * 1.4, ax = mix(p.x, view.cx, f), ay = mix(p.y, view.cy, f), out = [];
    for (const c of CATS) { const o = set[c.id], q = P[c.id], up = hot === c.id && home ? 1 : 0; lift[c.id] += (up - lift[c.id]) * (calm ? 1 : 1 - Math.exp(-dt * 11)); const open = o === main ? clamp(o.burst) * f : 0; /* taken apart it is taller, so it steps back to stay whole on the screen */ o.k = q.k * z * (1 - .08 * open); o.cx = ax + (q.x - p.x) * z * sp; o.cy = ay + (q.y - p.y) * z * sp - lift[c.id] * 5 + 6 * open; o.room = home ? c.id === 'vfx' ? .12 : .42 : null; o.depth = o === main ? 5 : 4 - (1 - q.y / view.ah); o.show = o === main || f < .995; o.play = up || c.id === 'vfx' && f < .5; out.push(o); }
    const T = calm ? .01 : .56;
    for (const k in tape) { const o = tape[k]; o.on = main; if (!o.show || !main.b) continue; o.t2 = Math.min(1, o.t2 + dt / T); const t = o.t2, A = o.from; let L = slot(view.small ? 8 : 9), S = spot(o.cat); /* standing in the slot it slants with the set instead of turning, so its word keeps every column */ o.slant = o.dir2 === 1 && t >= 1;
      if (o.dir2 === 1) { if (t < 1) { const top = slot(-15), a = clamp(t / .74), e = E.io(a), d = E.in(clamp((t - .72) / .28)); o.cx = mix(A.x, top.x, e); o.cy = mix(mix(A.y, top.y, e) - Math.sin(Math.PI * e) * 6, L.y, d); o.k = mix(A.k, main.k, e); o.spin = mix(A.spin, Math.PI * 2, E.sine(a)); o.grip = clamp((a - .8) * 5); if (o.grip && a >= 1) o.spin -= Math.PI * 2; o.depth = t > .7 ? 9 : 1; } else { o.cx = L.x; o.cy = L.y; o.k = main.k; o.spin = 0; o.grip = 1; o.depth = 9; }
        if (t >= .985 && land && STACK.catOf(STACK.cur) === o.cat) { become(main, land, -1); land = null; main.jv -= 62; } }
      else { const up = clamp(t / .2), e = E.io(clamp((t - .12) / .88)); o.cx = mix(A.x, S.x, e); o.cy = mix(A.y - E.out(up) * 14 * (A.k > .9 ? 1 : 0), S.y, e) - Math.sin(Math.PI * e) * 8; o.k = mix(A.k, S.k, e); o.spin = mix(A.spin, -Math.PI * 2, E.sine(clamp((t - .12) / .88))); o.grip = 1 - clamp(t * 5); o.depth = t < .16 ? 9 : 2; if (t >= 1) { o.show = false; o.dir2 = 0; but(o.cat).classList.remove('out'); } }
      out.push(o); }
    return out;
  },
  /* the names stay under their islands */
  after() { if (f > .5) return; const u = view.u; KINDS.forEach((c, i) => { const o = set[c.id], w = 236 * o.k * u, h = 160 * o.k * u, lab = view.small ? 31 : view.low ? 26 : 50; isles.children[i].style.cssText = `width:${w}px;height:${h + lab}px;transform:translate(${o.cx * u - w / 2}px,${(o.cy + 19 * o.k) * u - h + lift[c.id] * 5 * u}px)`; }); }
});
})();
