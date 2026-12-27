/* Hand-carved props: VFX, games, about. x: left to right, y: back to front, z: up. (x, y) is the middle of the footprint, z the first free cell. No DOM, safe in a Worker. */
(() => {
const P = (self.PROPS ??= {});
const K = {
  ink: '#1b1838', dk: '#2b2a45', md: '#3e3c60', hi: '#6a6894', wh: '#fbf7ec', wh2: '#d9d3d6', gr: '#9d97a6',
  rd: '#d8342c', rd2: '#a5242f', rd3: '#ff5a55', gd: '#ffc81f', gd2: '#d6901c', gd3: '#ffe76b',
  wd: '#c98a4b', wd2: '#a9682f', wd3: '#74401f', bl: '#3f7fe0', bl2: '#2c55a8', bl3: '#8cc4ff',
  cy: '#4fdfe0', cy2: '#2fafc4', cy3: '#c2fbf3', gn: '#35c45c', gn2: '#22904a', gn3: '#8ff08a',
  or: '#ff7a2b', or2: '#cf521f', cl: '#d9743f', cl2: '#ad5530', cl3: '#f29c5e', pu: '#7a4fc0', pu2: '#55348f', pu3: '#a57fe0',
};
const pal = c => new Proxy({}, { get: (_, n) => c(K[n]) });

/* shapes */
const span = (a, b, f) => { for (let i = Math.round(a); i <= Math.round(b); i++) f(i); };
/* walk a whole region and ask the painter what is in each cell */
const fill = (v, x0, x1, y0, y1, z0, z1, f) => span(z0, z1, Z => span(y0, y1, Y => span(x0, x1, X => { const k = f(X, Y, Z); if (k !== undefined) v.set(X, Y, Z, k); })));
/* a fat line */
const rod = (v, a, b, r, k, r1 = r) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1; for (let i = 0; i <= n; i++) { const t = i / n, q = r + (r1 - r) * t; v.ell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, q, q, q, typeof k === 'function' ? (X, Y, Z) => k(t, X, Y, Z) : k); } };
/* a flat shape seen from the front, given thickness: points are [x, z] */
const poly = (v, pts, y0, y1, k) => { const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); span(Math.min(...zs), Math.max(...zs), Z => span(Math.min(...xs), Math.max(...xs), X => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, az] = pts[i], [bx, bz] = pts[j], z = Z + .01, x = X + .01; if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) on = !on; } if (on) span(y0, y1, Y => v.set(X, Y, Z, k)); })); };

/* ticket booth: no ticket, no film */
P['p-tk-title'] = (v, x, y, z, c) => {
  const p = pal(c);
  v.box(x - 16, y - 9, z, x + 16, y + 9, z + 2, p.wd3);
  v.box(x - 14, y - 8, z + 3, x + 14, y + 7, z + 9, (X, Y, Z) => Y === y + 7 && Math.abs(Math.abs(X - x) - 6) < 5 && Z > z + 3 && Z < z + 9 ? p.bl2 : p.bl);
  v.box(x - 17, y - 8, z + 10, x + 17, y + 11, z + 12, (X, Y, Z) => Z === z + 12 ? p.wd : p.wd2);
  v.box(x - 14, y - 8, z + 13, x + 14, y + 7, z + 31, (X) => Math.abs(X - x) > 11 ? p.bl2 : p.bl);
  /* the window: gold arch, lit glass, a round speaking hole, the slot the money goes through */
  const arch = (X, Z, r, top) => Math.abs(X - x) <= r && (Z <= top - 4 || (X - x) ** 2 / (r * r) + ((Z - top + 4) / 4.3) ** 2 <= 1);
  fill(v, x - 11, x + 11, y + 7, y + 8, z + 13, z + 28, (X, Y, Z) => {
    if (!arch(X, Z, 8, z + 26)) return arch(X, Z, 10, z + 28) ? p.gd : undefined;
    if (Y === y + 8) return;
    const q = Math.hypot(X - x, Z - z - 20);
    return q < 2 ? p.gd2 : q < 3.6 ? p.dk : Math.abs(X - x) < 5 && Z < z + 16 ? p.dk : 254;
  });
  /* striped awning, sloping to the front, scalloped */
  fill(v, x - 19, x + 19, y - 9, y + 8, z + 28, z + 37, (X, Y, Z) => { const top = z + 37 - Math.round((Y - y + 9) * .2), s = ((X - x + 21) / 6 | 0) & 1, k = s ? p.wh : p.rd; if (Z <= top && Z >= top - 2) return k; if (Y >= y + 7 && Z < top - 2 && Z >= top - 4) { const u = (X - x + 21) % 6 - 2.5; return (top - 2 - Z) <= 2.4 - u * u * .3 ? (s ? p.wh2 : p.rd2) : undefined; } });
  /* a big ticket up on the roof */
  v.box(x - 7, y - 4, z + 34, x - 6, y - 3, z + 36, p.wd3); v.box(x + 6, y - 4, z + 34, x + 7, y - 3, z + 36, p.wd3);
  fill(v, x - 13, x + 13, y - 4, y - 1, z + 34, z + 43, (X, Y, Z) => { const a = Math.abs(X - x), b = Z - z - 38.5; if ((a - 13) ** 2 + b * b < 12) return; return a > 11 || Math.abs(b) > 3 ? p.gd2 : a === 6 && Z % 2 === 0 ? p.rd2 : Math.abs(b) < 1 && a < 5 ? p.rd : p.gd3; });
};

/* three red velvet seats */
P['p-tk-screen'] = (v, x, y, z, c) => {
  const p = pal(c);
  for (const d of [-18.6, 0, 18.6]) {
    const m = x + d;
    v.box(m - 6, y - 5, z, m + 6, y - 1, z + 9, (X) => Math.abs(X - m) < 4 ? p.ink : p.dk);
    /* back with a round top and a seam */
    fill(v, m - 8, m + 8, y - 9, y - 3, z + 9, z + 36, (X, Y, Z) => { const a = Math.abs(X - m), top = z + 36 - (a > 3 ? (a - 3) ** 2 * .22 : 0); if (Z > top || (Y === y - 3 && (a > 7 || Z > top - 2))) return; return a > 6 || Z > top - 3 ? p.rd2 : Z > z + 25 && Z < z + 32 && a < 5 ? p.rd3 : (a === 2 || a === 3) && Z < z + 24 ? p.rd3 : p.rd; });
    v.box(m - 7, y - 3, z + 9, m + 7, y + 9, z + 14, (X, Y, Z) => Z === z + 14 ? (Math.abs(X - m) < 5 && Y > y - 1 && Y < y + 8 ? p.rd3 : p.rd) : Z < z + 11 ? p.rd2 : p.rd);
  }
  for (const d of [-28, -9, 9, 28]) { const m = x + d; v.box(m - 1, y - 5, z, m + 1, y + 1, z + 17, p.md); v.box(m - 1.5, y - 7, z + 18, m + 1.4, y + 9, z + 20, (X, Y, Z) => Z === z + 20 ? p.wd : p.wd3); v.box(m - 1, y + 2, z + 15, m + 1, y + 7, z + 17, p.md); }
};

/* old projector: two reels, a lens, a stand */
P['p-tk-booth'] = (v, x, y, z, c) => {
  const p = pal(c);
  v.box(x - 14, y - 8, z, x + 16, y + 8, z + 1, p.wd3);
  for (const d of [-9, 11]) rod(v, [x + d * 1.25, y, z + 2], [x + d * .7, y, z + 11], 1.6, p.md);
  v.box(x - 9, y - 7, z + 10, x + 13, y + 7, z + 12, p.wd2);
  v.box(x - 11, y - 6, z + 13, x + 14, y + 6, z + 26, (X, Y, Z) => Y === y + 6 && X > x - 2 && X < x + 12 && Z > z + 15 && Z < z + 23 ? (Z % 2 ? p.ink : p.hi) : Z > z + 24 ? p.hi : Z < z + 15 ? p.dk : p.md);
  v.disc(x - 6, y + 7, y + 8, z + 19, 3, p.gd);
  /* lens barrel, lit */
  span(x - 22, x - 12, X => fill(v, X, X, y - 6, y + 6, z + 13, z + 27, (_, Y, Z) => { const r = X < x - 18 ? 6 : 4; if ((Y - y) ** 2 + (Z - z - 20) ** 2 > r * r) return; return X === x - 22 ? 254 : X === x - 18 || X === x - 21 ? p.gd : p.gr; }));
  v.box(x - 23, y + 1, z + 17, x - 23, y + 5, z + 23, 254);
  const reel = (cx, cz, r) => { fill(v, cx - r, cx + r, y - 1, y + 3, cz - r, cz + r, (X, Y, Z) => { const q = Math.hypot(X - cx, Z - cz), a = (Math.atan2(Z - cz, X - cx) / (Math.PI / 2) + 9) % 1; if (q > r - .2) return; if (q > r - 2.4) return p.wh2; if (q < 2.3) return Y === y + 3 ? p.gd : p.gr; if (q > 3.2 && Math.abs(a - .5) < .3) return Y < y ? p.ink : undefined; return p.gr; }); };
  rod(v, [x - 7, y, z + 27], [x - 10, y, z + 33], 1.4, p.dk); rod(v, [x + 9, y, z + 27], [x + 12, y, z + 32], 1.4, p.dk);
  reel(x - 11, z + 35, 9); reel(x + 12, z + 34, 9);
  rod(v, [x - 9, y + 4, z + 26], [x - 19, y + 4, z + 34], .9, p.ink); rod(v, [x + 16, y + 4, z + 26], [x + 20, y + 4, z + 33], .9, p.ink);
};

/* the burst sack and the two hundred */
P['p-tk-note'] = (v, x, y, z, c) => {
  const p = pal(c), b0 = c('#f3c9a2'), b1 = c('#d98a5e'), b2 = c('#fff0d8'), b3 = c('#6b2f2a');
  const sack = (X, Y, Z) => { const q = Math.sin(X * .5 + Z * .9) + Math.sin(Y * .7 - Z * .4 + X * .2); return Z > z + 29 && Z < z + 33 ? p.rd3 : q > 1.1 ? p.wh2 : p.wh; };
  v.ell(x + 3, y - 7, z + 13, 25, 9, 13, sack); v.ell(x + 6, y - 8, z + 24, 17, 8, 11, sack);
  /* gathered neck, red tie, the loose mouth flaring above it */
  v.cyl(x + 7, y - 8, z + 33, z + 35, 5, sack); v.cyl(x + 7, y - 8, z + 36, z + 37, 4.4, p.rd);
  fill(v, x - 3, x + 17, y - 11, y - 5, z + 38, z + 43, (X, Y, Z) => { const u = X - x - 7, h = Z - z - 38; return Math.abs(u) <= 4 + h * 1.1 && h <= 5 - (Math.abs(u % 5) > 1 && Math.abs(u % 5) < 4 ? 2 : 0) ? ((u + 20) % 5 === 0 ? p.wh2 : p.wh) : undefined; });
  /* split at the shoulder, rice bursting out */
  v.ell(x - 14, y - 6, z + 30, 7, 6, 5, (X, Y, Z) => ((X >> 1) + (Z >> 1)) % 3 ? p.gd3 : p.wh);
  for (const [a, b, r] of [[-22, 34, 2.6], [-26, 28, 2], [-19, 39, 2], [-12, 37, 1.6], [-27, 37, 1.4]]) v.ell(x + a, y - 3, z + b, r, r, r, p.gd3);
  const NW = 56, NH = 27, RS = ['#########', '....##...', '.....##..', '#########', '.....##..', '....##...', '#####....', '..##.....', '...##....', '....##...', '.....##..'], D = { 2: ['111', '001', '001', '111', '100', '100', '111'], 0: ['111', '101', '101', '101', '101', '101', '111'] };
  const face = (u, w) => { const o = Math.min(u, w, NW - 1 - u, NH - 1 - w); if (o < 2) return b1; if (o === 2) return b2;
    if (u >= 3 && u < 12 && w >= 3 && w < 25 && RS[(w - 3) >> 1][u - 3] === '#') return b3;
    let g = 14; for (const n of ['2', '0', '0']) { if (u >= g && u < g + 9 && w >= 3 && w < 24 && D[n][(w - 3) / 3 | 0][(u - g) / 3 | 0] === '1') return b3; g += 11; }
    const e = ((u - 49) / 4.3) ** 2 + ((w - 13) / 11) ** 2; if (e < 1) { const q = Math.hypot(u - 49, w - 10); if (q < 3.2) return w < 9 ? b3 : b1; return w >= 15 && Math.abs(u - 49) <= (w - 14) * .8 ? b3 : b2; }
    return b0; };
  for (let u = 0; u < NW; u++) for (let w = 0; w < NH; w++) { const lift = Math.round(Math.sin(u / NW * 3.1) * 2); for (let k = 0; k < 3; k++) v.set(x - 29 + u, y + 8 - k + Math.sin(u / NW * 7 + .4) * 2, z + lift + NH - 1 - w, face(u, w)); }
  const flat = (v.flat ??= new Set()); [b0, b1, b2, b3].forEach(k => flat.add(k));
};

/* the signal; lamps 251 to 253 blink in the engine */
P['p-traffic-light'] = (v, x, y, z, c) => {
  const p = pal(c), m = x - 5;
  v.cyl(m + 19, y - 3, z, z + 85, 3, (X, Y, Z) => Z < z + 7 ? p.gd : (Z - z) % 26 === 0 ? p.md : p.hi); v.cyl(m + 19, y - 3, z, z + 6, 5.4, p.gd);
  v.box(m, y - 5, z + 82, m + 19, y - 2, z + 85, p.hi); v.box(m - 2, y - 4, z + 77, m + 2, y - 2, z + 82, p.md); v.cyl(m + 19, y - 3, z + 86, z + 87, 4.2, p.md);
  v.box(m - 13, y - 7, z + 12, m + 13, y + 7, z + 77, (X, Y, Z) => { const e = (X === m - 13 || X === m + 13) + (Y === y - 7 || Y === y + 7) + (Z === z + 12 || Z === z + 77); return e > 1 ? undefined : Y > y + 5 && (Z - z - 12) % 22 === 0 ? p.ink : p.dk; });
  [[66, 1], [45, 2], [23, 3]].forEach(([h, n]) => { v.disc(m, y + 7, y + 9, z + h, 11, p.md); v.disc(m, y + 7, y + 10, z + h, 9, 250 + n); v.disc(m, y + 10, y + 15, z + h, 10, (X, Y) => Y > y + 13 ? p.hi : p.md, 8.4, 4); });
};

/* a wand on two old books */
P['p-spells'] = (v, x, y, z, c) => {
  const p = pal(c);
  const book = (x0, x1, h0, h1, y0, y1, k, k2) => fill(v, x0, x1, y0, y1, z + h0, z + h1, (X, Y, Z) => {
    const h = Z - z, cover = h < h0 + 3 || h > h1 - 3, spine = X < x0 + 5;
    if (cover || spine) return spine && (X === x0 || X === x0 + 4) && Y === y1 ? p.gd2 : (X === x1 || X === x1 - 1) && Y === y1 ? p.gd : h > h1 - 1 ? k : cover && h < h0 + 1 ? k2 : spine && (h - h0) % 6 === 3 ? p.gd : k;
    if (Y > y1 - 2 || X > x1 - 2) return; return (h - h0) % 3 === 0 ? p.wd : p.wh;
  });
  book(x - 26, x + 22, 0, 11, y - 10, y + 9, p.pu, p.pu2);
  book(x - 21, x + 17, 12, 21, y - 9, y + 7, p.gn2, p.dk);
  v.box(x + 6, y + 8, z + 5, x + 9, y + 10, z + 12, p.rd); v.box(x + 6, y + 8, z + 2, x + 6, y + 10, z + 4, p.rd); v.box(x + 9, y + 8, z + 2, x + 9, y + 10, z + 4, p.rd);
  rod(v, [x - 22, y + 4, z + 23.5], [x - 9, y + 3, z + 26], 2.6, (t) => Math.abs(t - .12) < .07 || t > .9 ? p.gd : p.wd3);
  rod(v, [x - 9, y + 3, z + 26], [x + 16, y + 2, z + 35], 1.9, (t) => t > .93 ? p.wh : p.wd, 1.2);
  v.ell(x - 23, y + 4, z + 23.5, 2.8, 2.8, 2.6, p.gd);
  const sx = x + 19, sz = z + 36;
  fill(v, sx - 7, sx + 7, y + 1, y + 3, sz - 7, sz + 7, (X, Y, Z) => { const a = Math.abs(X - sx), b = Math.abs(Z - sz); return Math.sqrt(a) + Math.sqrt(b) <= 2.95 ? (a + b < 3 ? p.wh : 254) : undefined; });
  for (const [a, b] of [[8, -5], [-8, 4], [6, 6]]) v.box(sx + a, y + 2, sz + b, sx + a + 1, y + 3, sz + b + 1, 254);
};

P['p-banana'] = (v, x, y, z, c) => {
  const p = pal(c), y1 = c('#ffd52e'), y2 = c('#f2b31c'), R = 28.5, cz = z + R + 8;
  for (let i = 0; i <= 220; i++) {
    const t = i / 220, a = (202 + t * 136) * Math.PI / 180, r = t < .07 ? 2.3 : t > .965 ? 2.4 : 8 * Math.pow(Math.sin(Math.PI * (.06 + t * .88)), .42), px = x + R * Math.cos(a), pz = cz + R * Math.sin(a);
    v.ell(px, y + Math.sin(t * 3) * 2, pz, r, r, r, (X, Y, Z) => { if (t < .045 || t > .972) return p.wd3; const q = Math.atan2(Y - y, Math.hypot(X - x, Z - cz) - R), k = Math.abs(((q / Math.PI * 2.5 + 9) % 1) - .5); return k > .44 ? y2 : q > .3 && q < 1.4 ? p.gd3 : y1; });
  }
};

/* two oil drums, one standing, one on its side */
P['p-camera-track'] = (v, x, y, z, c) => {
  const p = pal(c), g1 = c('#7d8a5c'), g2 = c('#66734a'), g3 = c('#4c5838'), ring = (h, H) => h < 2 || h >= H - 2 || Math.abs(h - H / 3) < 1.2 || Math.abs(h - H * 2 / 3) < 1.2;
  const a = x - 14, H = 34;
  fill(v, a - 14, a + 14, y - 14, y + 13, z, z + H, (X, Y, Z) => {
    const h = Z - z, d = Math.hypot(X - a, Y - y), r = ring(h, H) ? 12.4 : 11.4; if (d > r) return;
    if (h >= H - 1) return d > r - 1.6 ? g1 : Math.hypot(X - a - 5, Y - y - 4) < 2.2 ? p.dk || g3 : g2;
    return ring(h, H) ? g1 : (X * 7 + Z * 3) % 29 === 0 ? g3 : g2;
  });
  const x0 = x + 1, L = 30, cz = z + 12;
  fill(v, x0, x0 + L, y - 10, y + 16, z, z + 25, (X, Y, Z) => {
    const u = X - x0, d = Math.hypot(Y - y - 3, Z - cz), r = ring(u, L) ? 12.2 : 11.2; if (d > r) return;
    if (u >= L - 1) return d > r - 1.6 ? g1 : Math.hypot(Y - y - 7, Z - cz - 4) < 2.2 ? g3 : g2;
    return ring(u, L) ? g1 : (Z * 5 + u) % 31 === 0 ? g3 : g2;
  });
};

/* dynamite, a clock, a lit fuse */
P['p-explosion'] = (v, x, y, z, c) => {
  const p = pal(c);
  for (const [d, e, h] of [[-13, 0, 30], [13, 0, 30], [0, 2, 33]]) {
    v.cyl(x + d, y + e, z, z + h, 5.4, (X, Y, Z) => Z <= z + 2 || Z >= z + h - 2 ? p.wd : X - x - d < -1 && X - x - d > -4 ? p.rd3 : X - x - d > 2 ? p.rd2 : p.rd);
    v.cyl(x + d, y + e, z + h + 1, z + h + 1, 3, p.wd3); v.cyl(x + d, y + e, z + h + 2, z + h + 2, 1.5, p.ink);
  }
  v.box(x - 19, y - 1, z + 6, x + 19, y + 8, z + 9, (X, Y, Z) => Z === z + 9 ? p.md : p.dk);
  const cz = z + 14;
  for (const s of [-1, 1]) v.ell(x + s * 6, y + 10, cz + 8, 3, 2, 2.8, p.gd);
  v.disc(x, y + 8, y + 11, cz, 9, p.gd); v.disc(x, y + 10, y + 12, cz, 7, p.wh);
  for (const [a, b] of [[0, 5], [5, 0], [0, -5], [-5, 0]]) v.box(x + a, y + 13, cz + b, x + a, y + 13, cz + b, p.gr);
  v.box(x, y + 13, cz, x + 1, y + 13, cz + 4, p.ink); v.box(x - 3, y + 13, cz - 1, x + 1, y + 13, cz, p.ink);
  for (const [a, b] of [[[0, 35], [2, 39]], [[2, 39], [8, 41]], [[8, 41], [14, 38]], [[14, 38], [19, 38]]]) rod(v, [x + a[0], y + 2, z + a[1]], [x + b[0], y + 2, z + b[1]], 1, p.gr);
  const sx = x + 21, sz = z + 38;
  for (const [a, b] of [[5, 0], [-4, 4], [0, 5], [4, 4], [4, -4], [0, -5]]) rod(v, [sx, y + 3, sz], [sx + a, y + 3, sz + b], .9, p.or);
  v.ell(sx, y + 3, sz, 2.8, 2.8, 2.8, 254);
};

/* small jet on a stand, nose left and up */
P['p-aircraft-palm'] = (v, x, y, z, c) => {
  const p = pal(c);
  v.cyl(x + 3, y, z, z + 1, 10, p.dk); v.cyl(x + 3, y, z + 2, z + 2, 8, p.hi); rod(v, [x + 3, y, z + 3], [x + 3, y, z + 22], 1.4, p.gr);
  const mid = X => z + 25 - (X - x) * .15;
  /* far wing and tail plane, raised behind */
  poly(v, [[x - 5, z + 27], [x + 8, z + 27], [x + 15, z + 34], [x + 9, z + 34]], y - 10, y - 7, p.bl2);
  fill(v, x - 28, x + 25, y - 7, y + 7, z + 15, z + 38, (X, Y, Z) => {
    const u = X - x, r = u < -14 ? 1.2 + 5.3 * Math.sqrt(Math.max(0, (u + 28) / 14)) : u > 12 ? 6.5 - (u - 12) * .24 : 6.5, h = Z - mid(X); if ((Y - y) ** 2 + h * h > r * r) return;
    return u < -24 ? p.rd : u > 24 ? p.ink : h > -1.6 && h < .6 ? p.rd : h < -1.6 ? p.wh2 : p.wh;
  });
  fill(v, x - 19, x - 8, y - 4, y + 7, z + 28, z + 37, (X, Y, Z) => ((X - x + 13.5) / 6) ** 2 + ((Y - y - 1) / 5) ** 2 + ((Z - mid(X) - 4) / 5) ** 2 <= 1 && Z - mid(X) > 2.6 ? (X < x - 15 && Z - mid(X) > 5 ? p.cy3 : p.bl3) : undefined);
  for (let X = x - 8; X <= x + 9; X += 4) v.box(X, y + 6, mid(X) + 1, X + 1, y + 7, mid(X) + 2, p.bl2);
  /* tail fin */
  poly(v, [[x + 10, z + 27], [x + 20, z + 42], [x + 27, z + 42], [x + 25, z + 24]], y - 1, y + 1, p.bl);
  poly(v, [[x + 18, z + 38], [x + 27, z + 38], [x + 27, z + 42], [x + 20, z + 42]], y + 1, y + 2, p.rd);
  poly(v, [[x + 16, z + 21], [x + 24, z + 21], [x + 29, z + 17], [x + 24, z + 17]], y + 4, y + 9, p.bl);
  /* near wing, swept down and back */
  poly(v, [[x - 9, z + 24], [x + 7, z + 23], [x + 19, z + 9], [x + 11, z + 9]], y + 6, y + 11, (X, Y, Z) => Z < z + 12 ? p.rd : p.bl);
  fill(v, x - 2, x + 10, y + 6, y + 14, z + 11, z + 19, (X, Y, Z) => (Y - y - 10) ** 2 + (Z - z - 15) ** 2 <= 13 ? (X < x ? p.ink : X < x + 2 ? p.wh : p.gr) : undefined);
};

/* a torch and a green-screen phone */
P['p-torch'] = (v, x, y, z, c) => {
  const p = pal(c);
  const ax = -.82, ay = .57, ox = x - 3, oy = y - 6, cz = z + 9;
  fill(v, x - 30, x + 6, y - 14, y + 15, z, z + 20, (X, Y, Z) => {
    const u = (X - ox) * ax + (Y - oy) * ay, s = -(X - ox) * ay + (Y - oy) * ax, h = Z - cz, d = Math.hypot(s, h), r = u < 2 ? 6.2 : u < 16 ? 5.6 : u < 20 ? 5.6 + (u - 16) * .9 : 9.2;
    if (u < -1 || u > 25 || d > r) return;
    if (u > 23) return d < 3.5 ? p.wh : d < 7 ? 254 : p.gr;
    if (u < 2) return p.ink;
    if (u > 19) return u < 21 ? p.gd : p.gr;
    if (u > 5 && u < 14 && h > 4.5 && Math.abs(s) < 2) return p.rd3;
    return u > 4 && u < 15 && (Math.floor(u) % 3 === 0) ? p.bl2 : p.bl;
  });
  const m = x + 17;
  fill(v, m - 11, m + 11, y - 2, y + 2, z, z + 40, (X, Y, Z) => {
    const a = Math.abs(X - m), h = Z - z; if (a > 9 && (h < 3 || h > 37) && (a - 9) ** 2 + (h < 3 ? 3 - h : h - 37) ** 2 > 5) return;
    if (Y === y + 2) { if (a <= 8 && h >= 4 && h <= 36) return h > 33 && a < 4 ? p.ink : (X - m) - (h - 20) * .6 < -9 ? p.gn3 : p.gn; return h === 2 && a < 3 ? p.gr : p.dk; }
    return p.md;
  });
  for (const [a, b] of [[-4, 14], [4, 14], [-4, 26], [4, 26]]) { v.box(m + a - 1, y + 3, z + b, m + a + 1, y + 3, z + b, p.gn2); v.box(m + a, y + 3, z + b - 1, m + a, y + 3, z + b + 1, p.gn2); }
};

/* market stall: umbrella, fruit crate, clay jar */
P['p-market'] = (v, x, y, z, c) => {
  const p = pal(c);
  rod(v, [x - 6, y - 10, z + 2], [x - 6, y - 10, z + 33], 1.4, p.wd3);
  fill(v, x - 30, x + 20, y - 16, y + 6, z + 26, z + 41, (X, Y, Z) => {
    const a = (X - x + 6) / 23.5, b = (Y - y + 7) / 9, d = a * a + b * b; if (d > 1) return;
    const top = z + 29 + Math.round(11 * Math.sqrt(1 - d * .92)), s = ((Math.floor((Math.atan2(X - x + 6, (Y - y + 7) * 1.6) / Math.PI) * 6 + 12.5)) & 1);
    if (Z > top || Z < top - 3) return; return s ? p.wh : p.or;
  });
  v.ell(x - 6, y - 10, z + 41, 2.2, 2.2, 1.6, p.gd);
  const x0 = x - 27, x1 = x + 2;
  v.box(x0, y - 6, z, x1, y + 10, z + 13, (X, Y, Z) => { const h = Z - z, post = X < x0 + 3 || X > x1 - 3; return post ? p.wd3 : h === 4 || h === 9 ? p.ink : h > 9 ? p.wd : p.wd2; });
  [[-23, 3, p.rd, p.rd3], [-14, 2, p.or, p.gd], [-5, 3, p.gn, p.gn3], [-19, -2, p.or, p.gd], [-9, -2, p.rd, p.rd3], [-1, -1, p.gd, p.gd3], [-14, 8, p.rd, p.rd3], [-22, 8, p.gn, p.gn3], [-4, 8, p.or, p.gd]].forEach(([a, b, k, l]) => v.ell(x + a, y + b, z + 16, 4.6, 4.6, 4.4, (X, Y, Z) => X < x + a && Z > z + 17 ? l : k));
  const jx = x + 17, R = [6, 8, 9.5, 10.5, 11.3, 11.7, 12, 12, 11.8, 11.4, 11, 10.2, 9.3, 8, 6.5, 5, 4.2, 4, 4, 4.4, 6, 6.6, 6.2];
  R.forEach((r, i) => v.cyl(jx, y + 3, z + i, z + i, r, (X) => i === 8 || i === 11 ? p.gd3 : i === 9 || i === 10 ? p.bl2 : i > 19 ? p.cl3 : X < jx - 4 && X > jx - 9 ? p.cl3 : X > jx + 6 ? p.cl2 : p.cl));
  v.cyl(jx, y + 3, z + 22, z + 22, 4, p.ink);
};

/* the car, three quarters from the front, lights on */
P['p-nightdrive'] = (v, x, y, z, c) => {
  const p = pal(c), A = 40 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), Q = .665;   /* Q squeezes depth to fit 32 cells */
  fill(v, x - 29, x + 29, y - 16, y + 16, z, z + 30, (X, Y, Z) => {
    const dx = X - x, dy = (Y - y) / Q, f = -dx * S + dy * C, s = dx * C + dy * S, h = Z - z, a = Math.abs(s);
    /* wheels */
    for (const w of [-12, 13]) { const q = Math.hypot(f - w, h - 6.5); if (q <= 7 && a >= 9.5 && a <= 15) return q < 2 ? p.wh : q < 3.8 ? p.gr : p.ink; }
    if (h >= 4 && h <= 16 && f >= -21 && f <= 21 && a <= 13) {
      if (h > 14 && (f > 19 || f < -19 || a > 11.5)) return;
      for (const w of [-12, 13]) if (Math.hypot(f - w, h - 6.5) < 8.6 && a > 9.5) return;
      if (f > 18.6) { if (h >= 8 && h <= 13 && a >= 5 && a <= 11) return 254; if (h >= 8 && h <= 12 && a < 4) return h % 2 ? p.ink : p.gr; return h < 7 ? p.wh2 : p.rd; }
      if (f < -19.5) return h >= 10 && h <= 12 && a > 6 ? p.or : h < 7 ? p.gr : p.rd2;
      if (h < 7) return p.rd2; if (h === 16 && a < 3) return p.wh; return h === 16 ? p.rd3 : p.rd;
    }
    if (h > 16 && h <= 27) {
      const front = 9 - (h - 17) * .9, back = -16 + (h - 17) * .35, wide = 11.6 - (h - 17) * .22; if (f > front || f < back || a > wide) return;
      if (h >= 25) return a < 3 && h === 27 ? p.wh : p.rd;
      const nose = f > front - 2, side = a > wide - 2;
      if (nose && a < wide - 1.6) return s < -2 + (h - 20) ? p.cy3 : p.bl3;
      if (side && h > 17 && f < front - 3 && f > back + 2) return f > -5 && f < -2 ? p.rd : p.bl2;
      return p.rd;
    }
  });
};

/* XPC Lab: a little computer and its ghost */
P['p-xpc-lab'] = (v, x, y, z, c) => {
  const p = pal(c);
  v.box(x - 7, y - 7, z, x + 7, y + 1, z + 1, p.gr); v.box(x - 3, y - 6, z + 2, x + 3, y - 3, z + 3, p.gr);
  v.box(x - 15, y - 9, z + 4, x + 15, y - 1, z + 18, (X, Y, Z) => (X === x - 15 || X === x + 15) && (Z === z + 4 || Z === z + 18) ? undefined : Z > z + 16 ? p.wh : p.wh2);
  fill(v, x - 12, x + 12, y, y, z + 6, z + 16, (X, Y, Z) => { const u = X - x + 12, w = z + 16 - Z; if (w % 3 === 2 && w < 11) { const a = w === 5 ? 4 : w === 8 ? 4 : 2, n = w === 2 ? 11 : w === 5 ? 17 : 8; if (u >= a && u < a + n) return w === 2 ? p.gn3 : w === 5 ? p.gd : p.pu3; } return p.dk; });
  v.box(x - 16, y + 3, z, x + 12, y + 12, z + 2, (X, Y, Z) => Z === z + 2 && (X - x + 16) % 3 !== 0 && (Y - y - 3) % 3 !== 0 ? p.wh : p.gr);
  v.ell(x + 17, y + 8, z + 2, 3, 4, 2.4, p.wh2);
  /* ghost */
  const gx = x + 8, gz = z + 31;
  fill(v, gx - 12, gx + 12, y - 2, y + 11, z + 18, z + 42, (X, Y, Z) => {
    const u = X - gx, w = Z - gz, r = w > 0 ? Math.sqrt(Math.max(0, 121 - w * w)) : 11; if (w > 11 || Math.abs(u) > r || (u / (r + .1)) ** 2 + ((Y - y - 4) / 6.6) ** 2 > 1) return;
    if (w < -8 - 4 * Math.abs(Math.sin((u + 11) * Math.PI / 7.34))) return;
    return u > 6 || w < -9 ? p.cy2 : u < -3 && u > -9 && w > 3 && w < 9 ? p.cy3 : p.cy;
  });
  for (const s of [-4, 4]) { v.box(gx + s - 2, y + 10, gz - 1, gx + s + 1, y + 11, gz + 4, p.ink); v.box(gx + s - 2, y + 11, gz + 3, gx + s - 1, y + 11, gz + 4, p.wh); }
  v.box(gx - 2, y + 10, gz - 5, gx + 1, y + 11, gz - 4, p.ink);
  for (const s of [-13, 13]) v.ell(gx + s - Math.sign(s), y + 4, gz - 3, 3, 3, 2.6, p.cy);
};

/* brass padlock, pick in the keyway */
P['p-lockbeat'] = (v, x, y, z, c) => {
  const p = pal(c), m = x + 6;
  fill(v, m - 14, m + 14, y - 3, y + 1, z + 22, z + 42, (X, Y, Z) => { const u = X - m, w = Z - z - 30, q = w > 0 ? Math.hypot(u, w) : Math.abs(u); return q <= 12.4 && q >= 6.6 ? (u < -8 && Y === y + 1 ? p.wh : u > 8 ? p.gr : p.wh2) : undefined; });
  fill(v, m - 18, m + 18, y - 6, y + 5, z, z + 26, (X, Y, Z) => {
    const a = Math.abs(X - m), h = Z - z; if (a > 12 && (h < 5 || h > 21) && (a - 12) ** 2 + (h < 5 ? 5 - h : h - 21) ** 2 > 37) return; if (Y === y + 5 && (a > 16 || h < 2 || h > 24)) return;
    if (Y === y + 5 && ((X - m) ** 2 + (h - 16) ** 2 < 24 || (a <= 2 + (16 - h) * .18 && h >= 6 && h < 15))) return p.ink;
    if (Y === y + 5 && (X - m) ** 2 + (h - 14) ** 2 < 81 && (X - m) ** 2 + (h - 14) ** 2 > 56) return p.gd2;
    return a > 15 || h < 4 ? p.gd2 : h > 21 || (X - m < -9 && X - m > -14) ? p.gd3 : p.gd;
  });
  rod(v, [m, y + 7, z + 15], [m - 12, y + 9, z + 13], 1.1, p.wh); rod(v, [m, y + 7, z + 15], [m + 1, y + 7, z + 18], 1.1, p.wh);
  rod(v, [m - 12, y + 9, z + 13], [m - 18, y + 10, z + 8], 1.1, p.wh);
  rod(v, [m - 18, y + 10, z + 8], [m - 29, y + 11, z + 3], 2.3, (t) => t < .14 || t > .86 ? p.gr : p.dk);
  rod(v, [m, y + 7, z + 9], [m + 14, y + 9, z + 7], 1.1, p.gr); rod(v, [m + 14, y + 9, z + 7], [m + 16, y + 9, z + 1], 1.1, p.gr);
};

/* Night Shift: the cat is half out of its paper */
P['p-night-shift'] = (v, x, y, z, c) => {
  const p = pal(c), or = c('#f08a2c'), or2 = c('#cf5f1c'), cr = c('#fff0d2'), pk = c('#f2a08c'), nv = c('#27508c'), nv2 = c('#1c3c6e'), st = c('#ffdf8a'), m = x + 2;
  const star = (a, b) => ((a % 9 + 9) % 9 === 4 && (b % 8 + 8) % 8 === 3) || ((a % 9 + 9) % 9 === 0 && (b % 8 + 8) % 8 === 7);
  /* the box, its paper torn along the top */
  fill(v, m - 17, m + 17, y - 11, y + 10, z, z + 21, (X, Y, Z) => {
    const h = Z - z, rim = 16 + Math.round(2 * Math.sin(X * .9) + 1.6 * Math.sin(X * 2.3 + Y) + 1.2 * Math.cos(Y * 1.4)); if (h > rim) return;
    const edge = Math.abs(X - m) > 14 || Y > y + 7 || Y < y - 8; if (h > 13 && !edge) return;
    if (h >= rim - 1) return p.wh; if (Math.abs(X - m) <= 2 || (Math.abs(Y - y) <= 2 && Math.abs(X - m) === 17)) return h % 5 === 0 ? p.gd2 : p.gd;
    return star(Y === y + 10 ? X - m : Y, h) ? st : Y === y + 10 ? nv : nv2;
  });
  /* neck, head, ears */
  v.ell(m, y, z + 15, 11, 8, 7, or);
  v.ell(m, y, z + 29, 13.5, 9.5, 10.5, (X, Y, Z) => { const u = X - m, w = Z - z - 29; if (Y > y + 5 && (u / 7.5) ** 2 + ((w + 4.5) / 5) ** 2 < 1) return cr; return w > 3 && Math.abs(u) < 8 && Math.abs(u) % 4 < 1.4 ? or2 : Math.abs(u) > 10 && ((w + 20) % 5) < 1.6 ? or2 : or; });
  for (const d of [-1, 1]) for (let i = 0; i <= 10; i++) { const w = 5.2 - i * .5; v.box(m + d * (8.5 + i * .18) - w, y - 2, z + 36 + i, m + d * (8.5 + i * .18) + w, y + 2, z + 36 + i, (X, Y) => Y === y + 2 && Math.abs(X - m - d * (8.5 + i * .18)) < w - 2 ? pk : or); }
  /* the look: two green eyes under heavy brows */
  for (const d of [-1, 1]) {
    fill(v, m + d * 6 - 3, m + d * 6 + 3, y + 7, y + 10, z + 28, z + 32, (X, Y, Z) => { const a = (X - m) * d - 6, h = Z - z - 28; if (h > 2.6 + a * .55) return; return a >= -2 && a <= 0 && h < 4 ? p.ink : p.gn3; });
    rod(v, [m + d * 2, y + 10, z + 30], [m + d * 10, y + 9, z + 34], 1.15, p.ink);
  }
  v.box(m - 1, y + 10, z + 26, m + 1, y + 11, z + 27, pk); rod(v, [m - 4, y + 10, z + 22], [m, y + 11, z + 24], .8, p.ink); rod(v, [m + 4, y + 10, z + 22], [m, y + 11, z + 24], .8, p.ink);
  /* one paw over the edge, one scrap of paper left on the ear */
  rod(v, [m + 11, y + 6, z + 17], [m + 12, y + 12, z + 15], 3.2, or); v.ell(m + 12, y + 13, z + 13, 3.8, 3, 3.4, cr);
  rod(v, [m - 11, y + 6, z + 17], [m - 12, y + 12, z + 15], 3.2, or); v.ell(m - 12, y + 13, z + 13, 3.8, 3, 3.4, cr);
  v.box(m - 13, y - 2, z + 41, m - 6, y + 3, z + 45, (X, Y, Z) => (X + Z) % 7 === 0 ? undefined : star(X, Z) ? st : nv);
  /* the roll it came off */
  fill(v, x - 29, x - 19, y - 14, y + 14, z, z + 10, (X, Y, Z) => { const q = Math.hypot(X - x + 24, Z - z - 5); if (q > 5.2) return; return q < 1.8 ? p.wd3 : Math.abs(Y - y) === 14 ? (Math.round(q) % 2 ? p.wh : nv) : star(Y, Math.round(Math.atan2(Z - z - 5, X - x + 24) * 5)) ? st : nv; });
};

/* Peacock Lodge: the night desk, its lamp, its bell and the key to 101 */
P['p-peacock'] = (v, x, y, z, c) => {
  const p = pal(c), g = c('#1f7a4d'), g2 = c('#15573a'), g3 = c('#4fb37a'), tl = c('#1d4f4a'), w1 = c('#8a4a26'), w2 = c('#6d3719'), w3 = c('#a9623a');
  v.box(x - 27, y - 12, z, x + 27, y + 11, z + 9, (X, Y, Z) => { const u = ((X - x + 27) % 18), h = Z - z; return Y === y + 11 && u > 2 && u < 16 && h > 1 && h < 8 ? (u === 3 || u === 15 || h === 2 || h === 7 ? p.gd2 : tl) : w2; });
  v.box(x - 29, y - 14, z + 10, x + 29, y + 13, z + 12, (X, Y, Z) => Z === z + 12 && (Y + (X >> 4)) % 7 === 0 ? w3 : w1);
  const t = z + 13, lx = x - 10;
  /* lamp: brass foot and stem, green glass, warm light under it */
  v.cyl(lx, y, t, t + 1, 8, p.gd2); v.cyl(lx, y, t + 2, t + 2, 6, p.gd); v.cyl(lx, y, t + 3, t + 20, 1.6, p.gd);
  fill(v, lx - 16, lx + 16, y - 7, y + 7, t + 16, t + 27, (X, Y, Z) => { const h = Z - t - 16, a = Math.abs(X - lx); if (Math.hypot((Y - y) / 7.6, Math.max(0, h - 1) / 10.4) > 1) return; return h < 2 ? 254 : a > 14 ? g2 : h > 8 ? g3 : h < 5 ? g2 : g; });
  v.cyl(lx, y, t + 28, t + 29, 2.2, p.gd); rod(v, [lx + 11, y + 5, t + 16], [lx + 11, y + 5, t + 11], .7, p.gd); v.ell(lx + 11, y + 5, t + 10, 1.4, 1.4, 1.4, p.gd3);
  /* bell */
  v.cyl(x + 17, y - 1, t, t + 1, 8, p.ink); v.ell(x + 17, y - 1, t + 2, 7, 7, 7, (X, Y, Z) => Z < t + 2 ? undefined : X < x + 15 && Z > t + 4 ? p.wh : X > x + 20 ? p.gd2 : p.gd); v.cyl(x + 17, y - 1, t + 9, t + 11, 1.4, p.gd2);
  /* the key, hanging over the front on its brass tag */
  v.box(x + 4, y + 12, z + 1, x + 16, y + 14, z + 11, (X, Y, Z) => { const a = X - x - 4, h = Z - z - 1; if ((a === 0 || a === 12) && (h === 0 || h === 10)) return; return Y === y + 14 && h > 2 && h < 8 && (a === 2 || a === 10 || a === 5 || a === 7 || (a === 6 && (h === 3 || h === 7))) ? p.ink : p.gd; });
  rod(v, [x + 10, y + 13, z + 12], [x + 10, y + 11, t + 1], .8, p.gr);
  /* the ledger, open */
  v.box(x - 14, y + 8, t, x + 5, y + 12, t + 1, (X, Y) => X === x - 5 || X === x - 4 ? p.wh2 : Math.abs(X - x + 4.5) > 8.6 ? p.rd2 : Y % 2 && Math.abs(X - x + 4.5) < 8 ? p.gr : p.wh);
};

/* Adda: one phone, a hand of game cards and somebody has to hold the bomb */
P['p-adda'] = (v, x, y, z, c) => {
  const p = pal(c), pk = c('#ff4fa3'), ye = c('#ffd23f'), bu = c('#2f5bff'), li = c('#c3adff'), sk = c('#7fd3ff'), ck = c('#c79a6b'), ck2 = c('#b98a5a'), gl = c('#35b36a');
  const f = x - 13;
  fill(v, f - 14, f + 14, y - 9, y - 3, z, z + 52, (X, Y, Z) => {
    const u = X - f + 14, h = Z - z, cn = (u < 3 ? 3 - u : u > 25 ? u - 25 : 0) + (h < 3 ? 3 - h : h > 49 ? h - 49 : 0); if (cn > 3) return;
    if (Y < y - 3 || u < 2 || u > 26 || h < 2 || h > 50) return Y === y - 3 && (u === 1 || u === 27) ? p.md : p.ink;
    /* its screen: the name on top, four cards */
    if (h > 40) { const a = u - 4, b = h - 43; return a >= 0 && a <= 20 && b >= 0 && b <= 5 ? (a % 5 === 4 || a === 20 ? pk : [[[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]], [[1, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 0]], [[1, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 0]], [[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]]][Math.floor(a / 5)]?.[5 - b]?.[a % 5] ? p.ink : pk) : pk; }
    const col = u < 14 ? 0 : 1, row = h < 21 ? 0 : 1, a = u - (col ? 15 : 3), b = h - (row ? 23 : 5); if (a < 0 || a > 10 || b < 0 || b > 14) return (u * 7 + h * 5) % 11 === 0 ? ck2 : ck;
    if ((a === 0 || a === 10) && (b === 0 || b === 14)) return ck; const k = [[ye, li], [bu, sk]][row][col]; return b > 10 && b < 13 && a > 1 && a < 6 ? p.ink : (b === 7 && a > 1 && a < 9) || (b === 5 && a > 1 && a < 7) ? (k === bu ? p.wh : p.ink) : k;
  });
  /* a bottle on its side, ready to spin */
  rod(v, [x - 24, y + 9, z + 4], [x - 9, y + 11, z + 4], 4, (t) => t > .28 && t < .68 ? p.wh : gl); rod(v, [x - 9, y + 11, z + 4], [x - 2, y + 12, z + 4], 3.6, gl, 1.7); rod(v, [x - 2, y + 12, z + 4], [x + 1, y + 12, z + 4], 1.8, pk);
  /* the bomb */
  const bx = x + 16, by = y + 1; v.ell(bx, by, z + 12, 12.5, 11, 12.5, (X, Y, Z) => X < bx - 4 && Z > z + 17 && X > bx - 8 ? p.hi : p.ink);
  fill(v, bx - 7, bx + 7, by + 8, by + 12, z + 4, z + 18, (X, Y, Z) => { const u = Math.abs(X - bx), w = Z - z - 11, q = Math.hypot(u, w); return q > 7 ? undefined : q > 5.6 ? p.wh : u < 2 && ((w >= -1 && w <= 4) || w === -4 || w === -3) ? p.ink : pk; });
  v.cyl(bx, by, z + 24, z + 27, 3.6, p.gr); let q = [bx, by, z + 27]; for (let i = 1; i <= 10; i++) { const n = [bx + Math.sin(i / 10 * 2.4) * 8, by, z + 27 + i * 1.5]; rod(v, q, n, 1.1, p.wd); q = n; }
  v.ell(q[0], q[1], q[2] + 1, 2.4, 2.4, 2.4, 254); for (const [a, b] of [[5, 2], [-4, 4], [2, 6], [6, -3], [-3, -2]]) v.box(q[0] + a, q[1], q[2] + b, q[0] + a + 1, q[1] + 1, q[2] + b + 1, ye);
};

/* clapperboard and coffee */
P.about = (v, x, y, z, c) => {
  const p = pal(c), x0 = x - 27, x1 = x + 5;
  v.box(x0, y - 3, z, x1, y + 2, z + 21, (X, Y, Z) => { const h = Z - z, u = X - x0; return Y === y + 2 && u > 1 && u < 31 && (h === 14 || h === 7 || (u === 15 && h > 1 && h < 14) || (h === 11 && u > 3 && u < 12) || (h === 4 && u > 18 && u < 28)) ? p.wh : p.dk; });
  const stripe = (X, Z, d) => (((X + Z * d) / 5 | 0) & 1) ? p.ink : p.wh;
  v.box(x0, y - 3, z + 22, x1, y + 3, z + 27, (X, Y, Z) => stripe(X - x0 + 40, Z - z, -1));
  for (let i = 0; i <= 32; i++) v.box(x0 + i, y - 3, z + 29 + i * .27, x0 + i, y + 3, z + 34.5 + i * .27, (X, Y, Z) => stripe(i + 40, Z - z - Math.round(i * .27), 1));
  v.disc(x0 + 2, y + 3, y + 4, z + 28, 3, p.gr);
  const mx = x + 15, my = y + 5;
  v.cyl(mx, my, z, z + 20, 9, (X, Y, Z) => Z > z + 7 && Z < z + 13 ? p.wh : X < mx - 3 && X > mx - 7 ? p.gd : p.or);
  v.cyl(mx, my, z + 20, z + 20, 7, p.wd3); v.cyl(mx, my, z + 20, z + 20, 2.5, p.wd);
  for (let a = -1.5; a < 1.6; a += .06) v.ell(mx + 8 + Math.cos(a) * 5, my, z + 10 + Math.sin(a) * 6, 1.7, 2, 1.7, p.or);
  for (let i = 0; i <= 14; i++) { v.ell(mx - 3 + Math.sin(i / 14 * 6.3) * 2.2, my, z + 24 + i, 1.2, 1.2, 1.2, p.wh2); if (i < 10) v.ell(mx + 4 + Math.sin(i / 10 * 6.3 + 1) * 1.8, my, z + 25 + i, 1.1, 1.1, 1.1, p.wh2); }
};
})();
