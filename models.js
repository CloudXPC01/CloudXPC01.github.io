/* Every set is carved in code, one flat slice on top of another. x: left to right, y: back to front, z: up. Runs in a worker, so building a set never stops the page. */
self.SETS = (() => {
const W = 232, D = 88, H = 142, PLANE = 30, G = 23;     // the pictures stand at y = PLANE, the ground at z = G
let PAL = ['#000000'], of = {}; const c = h => of[h] ??= PAL.push(h) - 1;
const rnd = (x, y, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), f = e(x - i), g = e(y - j); return (rnd(i, j) * (1 - f) + rnd(i + 1, j) * f) * (1 - g) + (rnd(i, j + 1) * (1 - f) + rnd(i + 1, j + 1) * f) * g; };
function vol() {
  const a = new Uint8Array(W * D * H), set = (x, y, z, k) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (x >= 0 && y >= 0 && z >= 0 && x < W && y < D && z < H) { const q = typeof k === 'function' ? k(x, y, z) : k; if (q !== undefined) a[x + W * (y + D * z)] = q; } };
  const box = (x0, y0, z0, x1, y1, z1, k) => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, z, k); };
  const cyl = (cx, cy, z0, z1, r0, k, r1 = r0) => { for (let z = z0; z <= z1; z++) { const r = r0 + (r1 - r0) * (z - z0) / Math.max(1, z1 - z0); for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r + .3) set(cx + x, cy + y, z, k); } };
  const ell = (cx, cy, cz, rx, ry, rz, k) => { for (let z = -Math.ceil(rz); z <= rz; z++) for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1) set(cx + x, cy + y, cz + z, k); };
  const disc = (cx, y0, y1, cz, r, k, hole = 0, from = -99) => { for (let y = y0; y <= y1; y++) for (let z = -r - 1; z <= r + 1; z++) for (let x = -r - 1; x <= r + 1; x++) { const q = x * x + z * z; if (q <= (r - .25) ** 2 && q >= hole * hole && z >= from) set(cx + x, y, cz + z, k); } };
  return { a, set, box, cyl, ell, disc, get: (x, y, z) => a[x + W * (y + D * z)] };
}
/* a piece of ground torn out of its place and left floating */
function ground(v, top, layers, round = 4, sx = 113, sy = 41) {
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    const px = Math.abs(x - 115.5) / sx, py = Math.abs(y - 44) / sy, e = Math.pow(px ** round + py ** round, 1 / round) + (val(x / 9, y / 9) - .5) * .07; if (e > 1) continue;
    const t = Math.min(22, 5 + Math.pow(1 - e, .6) * 26 + val(x / 7 + 50, y / 7) * 9 + val(x / 2.5, y / 2.5 + 30) * 4); for (let z = Math.max(0, Math.round(G - t)); z < G; z++) { const q = (G - z) + (val(x / 6, y / 6) - .5) * 5; v.set(x, y, z, layers[q < 5 ? 0 : q < 11 ? 1 : 2]); } v.set(x, y, G, top(x, y));
  }
}

/* the frames take the shape of what they show, so nothing is cut off. one picture, or two or three standing side by side. the prop gets the free space beside them */
const UP = Math.cos(25 * Math.PI / 180);
function slots(ar, n) {
  const w = Math.round(n === 1 ? Math.min(172, (ar < 1 ? 98 : 93.3) * ar) : Math.min(n === 2 ? 74 : 52, (n === 2 ? 98 : 84) * ar) / 2) * (n === 1 ? 1 : 2) , h = Math.round(w / ar / UP), z = ar < 1 ? 29 : 33; if (n === 1) { const x = Math.round(116 - w / 2); return [[x, x + w, z, z + h]]; }
  const gap = 14, x0 = n === 2 ? (w > 66 ? 14 : 26) : 10; return Array.from({ length: n }, (_, i) => [x0 + i * (w + gap), x0 + i * (w + gap) + w, z, z + h]);
}
function screens(v, list, edge, light, post) {
  const INK = c('#1b1838'), b1 = c('#3a3560'), b2 = c('#2a2650'), p = PLANE;
  for (const [x0, x1, z0, z1] of list) {
    v.box(x0 - 5, p - 5, z0 - 5, x1 + 4, p - 1, z1 + 4, (x, y, z) => y < p - 3 ? ((x + z) % 12 < 2 || z % 24 < 2 ? b1 : b2) : INK);
    v.box(x0 - 5, p, z0 - 5, x1 + 4, p + 2, z1 + 4, (x, y, z) => { const o = Math.min(x - x0 + 5, x1 + 4 - x, z - z0 + 5, z1 + 4 - z); return o > 4 ? undefined : o === 0 ? INK : o < 3 ? edge : light; });
    for (const x of x1 - x0 > 80 ? [x0 + 12, x1 - 18] : [(x0 + x1) / 2 - 3]) if (z0 - 5 > G + 1) v.box(x, p - 5, G + 1, x + 6, p, z0 - 5, post);
  }
}
/* the grounds. each gives its own frame colours: edge, light, post */
const BASE = {
  street(v) { const as = c('#4d4f68'), as2 = c('#5a5c77'), wh = c('#f4f1e6'), kerb = c('#c9c4cf'), pv = c('#a9a5ba'), pv2 = c('#9793ab');
    ground(v, (x, y) => y > 50 ? (y > 58 && y < 82 && ((x + 6) % 22 < 11) && x > 60 && x < 176 ? wh : rnd(x, y) > .9 ? as2 : as) : y > 47 ? kerb : x % 16 === 0 || y % 14 === 0 ? pv2 : pv, [c('#6b5a63'), c('#8a5a44'), c('#5b3a3a')], 14); v.box(4, 6, G + 1, 227, 49, G + 2, (x, y) => v.get(x, y, G) ? (y > 46 ? kerb : x % 16 === 0 || y % 14 === 0 ? pv2 : pv) : undefined); return [c('#ffb21f'), c('#ffd968'), c('#55527a')]; },
  castle(v) { const g1 = c('#3f9a4a'), g2 = c('#54b356'), g3 = c('#2f7c44'), path = c('#c8b48c'); ground(v, (x, y) => Math.abs(x - 116 - Math.sin(y / 9) * 6) < 9 && y > 34 ? (rnd(x, y) > .8 ? c('#b39c74') : path) : val(x / 5, y / 5) > .58 ? g2 : rnd(x, y) > .93 ? g3 : g1, [c('#8a5a3c'), c('#6d4636'), c('#53576f')], 3.2);
  const s1 = c('#8d8aa8'), s2 = c('#7b7898'), mo = c('#5f5c80'), win = 254, roof = c('#c23b5a'), roof2 = c('#a02c4f'), gold = c('#ffd35a');
  const brick = (cx, cy) => (x, y, z) => { const a = Math.round(Math.atan2(y - cy, x - cx) * 9) + (z / 5 & 1) * 3; return z % 5 === 0 || ((a % 6) + 6) % 6 === 0 ? mo : rnd(a / 6 | 0, z / 5 | 0) > .6 ? s2 : s1; };
  for (const [cx, cy, r, h, rh] of [[20, 34, 15, 92, 40], [212, 34, 15, 84, 44], [200, 58, 9, 52, 28]]) { v.cyl(cx, cy, G + 1, h, r, brick(cx, cy)); v.cyl(cx, cy, h - 4, h + 3, r + 2.2, (x, y, z) => z > h && (Math.round(Math.atan2(y - cy, x - cx) * 5) & 1) ? undefined : z === h - 4 ? mo : s1); v.cyl(cx, cy, h + 1, h + rh, r + .5, (x, y, z) => (z % 4 === 0 ? roof2 : roof), .6); v.box(cx, cy, h + rh, cx + 1, cy + 1, Math.min(H - 1, h + rh + 4), gold);
    for (const z of [h - 22, h - 48]) if (z > G + 8) for (const dx of [-5, 4]) for (let q = 0; q < 9; q++) for (let w = 0; w < (q > 7 ? 2 : 3); w++) { const x = cx + dx + w, y = cy + Math.round(Math.sqrt(r * r - (x - cx) ** 2)); v.set(x, y, z + q, win); v.set(x, y + 1, z + q, undefined); } }
  for (const [x, y, r] of [[34, 70, 10], [50, 74, 8], [64, 70, 7], [168, 72, 9], [182, 76, 7], [152, 76, 6]]) { v.ell(x, y, G + r * .7, r, r * .8, r, (X, Y, Z) => rnd(X, Y, Z) > .96 ? c('#ff8fc4') : rnd(X >> 1, Y >> 1, Z >> 1) > .6 ? g2 : g3); }
    return [c('#6c6992'), c('#a19ec4'), mo]; },
  counter(v) { const m1 = c('#f3ead8'), m2 = c('#e2d3bb'), m3 = c('#cdb99d'); ground(v, (x, y) => x % 38 === 2 || y % 38 === 6 ? m3 : val(x / 13 + 9, y / 5) > .66 ? m2 : m1, [m2, c('#3d8f86'), c('#2f6f70')], 16); return [c('#e4574f'), c('#ff8f7a'), c('#2f6f70')]; },
  pavement(v) { const p1 = c('#9d97a6'), p2 = c('#8c8698'), p3 = c('#6f6980'); ground(v, (x, y) => { const row = y / 15 | 0, X = x + (row & 1) * 13; return X % 26 === 0 || y % 15 === 0 ? p3 : rnd(X / 26 | 0, row) > .55 ? p2 : p1; }, [p3, c('#7d5644'), c('#553c40')], 9); return [c('#5b3f8c'), c('#8f6cc4'), p3]; },
  desk(v) { const d1 = c('#c98a4b'), d2 = c('#b87639'), d3 = c('#96592b'); ground(v, (x, y) => y % 13 === 0 ? d3 : Math.sin(x / 11 + Math.sin(y / 5) * 2 + (y / 13 | 0) * 4) > .72 ? d2 : d1, [d3, c('#7a4524'), c('#5b321f')], 18); return [c('#e8dfcf'), c('#fffaf0'), c('#b9ad98')]; },
  /* games: a checkered level, a brick front, coins of light along the edge */
  level(v) { const a = c('#8d5bd6'), b = c('#7446bd'), k = c('#ffd23f'); ground(v, (x, y) => (Math.floor((x + 2) / 14) + Math.floor((y + 5) / 14)) & 1 ? a : b, [c('#ff7a59'), c('#d9503f'), c('#8c2f45')], 20); for (let x = 16; x < 220; x += 17) v.box(x, 80, G + 1, x + 5, 82, G + 3, 254); v.box(8, 8, G + 1, 224, 12, G + 5, (x) => x % 14 < 7 ? k : c('#2a2348')); return [c('#ff4f8b'), c('#ff9dc0'), c('#4a2f86')]; },
  /* editing: the ground is a timeline. tracks run left to right, the cut is the red line */
  timeline(v) { const bg = c('#2d3550'), ln = c('#232a42'), col = ['#4fb3d9', '#7ed0a5', '#f2b84b', '#e87461'].map(c), li = ['#7fd0ec', '#a5e5c1', '#ffd57f', '#ff9d8a'].map(c), red = c('#ff4a3d'); ground(v, (x, y) => (y - 4) % 19 < 2 ? ln : bg, [c('#4b5677'), c('#38415f'), c('#232a42')], 22);
    for (let t = 0; t < 4; t++) { let x = 9 + t * 5; const y = 7 + t * 19; for (let i = 0; x < 212; i++) { const w = 16 + Math.floor(rnd(i, t) * 34), e = Math.min(222, x + w); if (rnd(i + 9, t) > .16) v.box(x, y, G + 1, e - 2, y + 14, G + 2, (X, Y) => v.get(X, Y, G) ? (Y < y + 2 || X === x ? li[t] : t === 3 && (Y + Math.floor(rnd(X, t) * 6)) % 7 < 3 ? li[t] : col[t]) : undefined); x += w; } }
    v.box(146, 34, G + 3, 147, 84, G + 3, red); v.box(143, 80, G + 3, 150, 84, G + 6, red); return [c('#f2b84b'), c('#ffe0a0'), c('#4b5677')]; },
  /* 3D: the grid every scene starts on, with its two coloured axes */
  grid(v) { const a = c('#5d6675'), l = c('#8b95a6'), x_ = c('#e8505b'), y_ = c('#6cc04a'); ground(v, (x, y) => y === 58 || y === 59 ? x_ : x === 116 || x === 117 ? y_ : x % 15 === 0 || y % 15 === 0 ? l : a, [c('#444c5a'), c('#333a47'), c('#252b36')], 24); return [c('#ff9a3c'), c('#ffc684'), c('#444c5a')]; },
  /* design: a green cutting mat with its ruler */
  mat(v) { const a = c('#1f8a6d'), l = c('#5cc3a4'), w = c('#eafff6'); ground(v, (x, y) => x < 10 || x > 221 || y > 81 || y < 6 ? a : y > 76 ? (x % 5 === 0 ? w : a) : x % 12 === 0 || y % 12 === 0 ? l : a, [c('#17705a'), c('#e9dcc3'), c('#c9b795')], 26); return [c('#f7f3e8'), c('#ffffff'), c('#17705a')]; }
};
/* where a prop stands when nothing else is said: in front of a wide picture's corner, beside a narrow one */
const spot = l => l.length > 1 ? [Math.min(201, l[l.length - 1][1] + 38), 60] : l[0][1] - l[0][0] > 110 ? [187, 67] : [186, 58];
function tape(s) {
  const v = vol(), x0 = VX(s), x1 = x0 + 57, y0 = 39, y1 = 49, a = c(s.col[0]), hi = c(s.col[1]), lo = c(s.col[2]), pa = c('#fff6e0'), ink = c('#10123a'), gold = c('#ffcf5a'), dk = c('#8a5a1e'), H1 = 38, tw = s.rows[0].length, tx = Math.round((57 - tw) / 2);
  v.box(x0 + 5, y0 + 2, 0, x1 - 5, y1 - 2, 4, (x) => (x - x0) % 5 < 3 ? gold : dk);
  v.box(x0, y0, 4, x1, y1, H1, (x, y, z) => { const X = x - x0, Z = H1 - z; if ((X < 2 || X > 55) && (Z < 2 || z < 6)) return; if (Z < 5) return X > 6 && X < 51 && Z % 2 ? lo : hi; if (y === y1 && X > 3 && X < 54 && Z > 7 && Z < 29) { const r = Z - 11, q = X - tx; return s.rows[r] && s.rows[r][q] === '#' ? ink : Z === 27 || Z === 28 ? lo : pa; } return X < 2 ? hi : X > 55 ? lo : a; });
  return v;
}
const VX = () => W / 2 - 29;
function make(s) {
  PAL = ['#000000']; of = {}; if (s.tape) return bake(tape(s)); const v = vol(), list = s.slots, f = BASE[s.base](v), P = self.PROPS && self.PROPS[s.prop], q = s.at || spot(list); screens(v, list, ...(s.frame ? s.frame.map(c) : f)); if (P) P(v, q[0], q[1], (s.base === 'timeline' ? G + 3 : s.base === 'street' && q[1] < 50 ? G + 3 : G + 1), c); return bake(v);
}
/* surface direction, sun and shadow for every visible cell, packed beside its colour */
const AROUND = []; for (let z = -3; z < 4; z++) for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) { const l = Math.hypot(x, y, z); if (l && l < 3.6 && (x + y + z & 1)) AROUND.push([x, y, z, 1 / l]); }
function bake(v) {
  const a = v.a, out = new Uint8Array(W * D * H * 2), WD = W * D, pal = PAL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), full = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < D && z < H && a[x + W * y + WD * z] > 0; const pts = [], buried = [];
  for (let z = 0; z < H; z++) for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    const i = x + W * y + WD * z, k = a[i]; if (!k) continue; const o = i * 2; if (k >= 251) { out[o + 1] = k; continue; } out[o] = k;
    const L = !full(x - 1, y, z), Rr = !full(x + 1, y, z), B = !full(x, y - 1, z), F = !full(x, y + 1, z), U = !full(x, y, z + 1), Dn = !full(x, y, z - 1); if (!(L || Rr || B || F || U || Dn)) { out[o + 1] = 56; continue; }
    if (v.flat && v.flat.has(k)) { out[o + 1] = 104; continue; } let nx = 0, ny = 0, nz = 0; for (const [dx, dy, dz, w] of AROUND) if (full(x + dx, y + dy, z + dz)) { nx -= dx * w; ny -= dy * w; nz -= dz * w; } const nl = Math.hypot(nx, ny, nz) || 1, q = v => v / nl > .39 ? 1 : v / nl < -.39 ? -1 : 0; const code = (q(nx) + 1) + (q(ny) + 1) * 3 + (q(nz) + 1) * 9;
    let sh = 0; for (let s = 2; s < 60; s++) { const X = Math.round(x - s * .55), Y = Math.round(y + s * .42), Z = Math.round(z + 1 + s * .8); if (Z >= H || X < 0 || Y >= D) break; if (a[X + W * Y + WD * Z]) { sh = 1; break; } } out[o + 1] = (code + 1) * 4 + sh; if (rnd(x, y, z) < .012) pts.push([x, y, z, k]);
  }
  /* a slice shows up to two cells behind its front edge, so those take the look of the front one */
  const NEAR = [W, 2 * W, 1, -1, 2, -2]; for (let i = 2 * W; i < a.length - 2 * W; i++) if (a[i] && out[i * 2 + 1] === 56) for (const d of NEAR) { const j = i + d, q = out[j * 2 + 1]; if (a[j] && q !== 56) { out[i * 2] = out[j * 2]; buried.push(i, q); break; } }
  for (let k = 0; k < buried.length; k += 2) out[buried[k] * 2 + 1] = buried[k + 1];
  return { data: out, pts, pal };
}
return { W, D, H, PLANE, G, slots, make };
})();
/* the worker end: ask for a set by its recipe, get the finished cells back */
if (typeof importScripts === 'function') { importScripts('props-a.js', 'props-b.js'); onmessage = e => { const r = SETS.make(e.data.spec); postMessage({ key: e.data.key, data: r.data, pts: r.pts, pal: r.pal }, [r.data.buffer]); }; }
