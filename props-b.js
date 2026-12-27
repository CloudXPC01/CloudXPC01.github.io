/* Little voxel things for the Editing, 3D and Design projects. (x, y) is the middle of the footprint, z the first free cell.
   Front is +y. No DOM, so it also runs in a Worker. */
(() => {
const P = (self.PROPS ??= {});
const INK = '#1b1838', WHITE = '#fbf7ec', PAPER = '#e4ddd0', GREY = '#a7a6bd', DGREY = '#6e6d8a', DARK = '#3a3858', DARKER = '#2a2845',
  RED = '#e4383f', RED2 = '#b52c45', RED3 = '#ff6f64', ORANGE = '#ff7a2b', ORANGE2 = '#d85a22',
  YEL = '#ffd52e', YEL2 = '#eea91f', YEL3 = '#ffe87a', GREEN = '#4aab4e', GREEN2 = '#2f7c44', GREEN3 = '#7ccd5e',
  TEAL = '#2fb3a4', TEAL2 = '#1f8285', TEAL3 = '#6fd8c4', BLUE = '#3f7fe0', BLUE2 = '#2d58a8', BLUE3 = '#86baff',
  PURPLE = '#8a55c8', PURPLE2 = '#64399a', PURPLE3 = '#b083e6', PINK = '#ff7fb2', PINK2 = '#d9528c',
  WOOD = '#c98a4b', WOOD2 = '#9c6234', WOOD3 = '#e8b06c', BROWN = '#6d4230', BROWN2 = '#4c2c26',
  KRAFT = '#c99a62', KRAFT2 = '#a87a48', KRAFT3 = '#e2b97e';

/* a shape drawn as seen from the front, pushed from depth y0 to y1; u is across (0 = x), h is up (0 = z) */
function face(v, x, y, z, u0, u1, h0, h1, y0, y1, fn) {
  for (let h = h0; h <= h1; h++) for (let u = u0; u <= u1; u++) for (let d = y0; d <= y1; d++) { const k = fn(u, h, d); if (k !== undefined) v.set(x + u, y + d, z + h, k); }
}
/* a thick stroke between two points given as [u, depth, height] */
function line(v, x, y, z, a, b, r, k) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6));
  for (let i = 0; i <= n; i++) { const t = i / n; v.ell(x + a[0] + (b[0] - a[0]) * t, y + a[1] + (b[1] - a[1]) * t, z + a[2] + (b[2] - a[2]) * t, r, r, r, k); }
}
const path = (v, x, y, z, pts, r, k) => { for (let i = 1; i < pts.length; i++) line(v, x, y, z, pts[i - 1], pts[i], r, k); };
const inE = (u, h, cu, ch, ru, rh) => ((u - cu) / ru) ** 2 + ((h - ch) / rh) ** 2 <= 1;
const ball = (v, cx, cy, cz, r, c3, c1, c2) => v.ell(cx, cy, cz, r, r, r, (X, Y, Z) => { const q = (-(X - cx) * .6 + (Z - cz) * .8) / r; return q > .55 ? c3 : q < -.4 ? c2 : c1; });
/* a flat thing tipped up toward the camera: s runs up the slope from the front edge, t is thickness */
function tipped(v, x, y, z, u0, u1, len, thick, front, fn, lean = .82) {
  const C = Math.cos(lean), S = Math.sin(lean);
  for (let s = 0; s <= len; s += .5) for (let t = 0; t <= thick; t += .5) for (let u = u0; u <= u1; u++) { const k = fn(u, s, t); if (k !== undefined) v.set(x + u, y + front - s * C + t * S, z + s * S + t * C, k); }
}

/* a film reel standing on its edge, its tail of film running off across the floor */
P['p-reel'] = (v, x, y, z, c) => {
  const a = c('#c9ced8'), b = c('#9aa2b3'), d = c('#5b6275'), k = c('#1b1838'), f = c('#3a3350'), o = c('#ff7a2b'), w = c('#fff3d6'), R = 20, cz = z + R;
  for (let Z = z; Z <= z + 2 * R; Z++) for (let X = x - R - 4; X <= x + R - 4; X++) { const u = X - x + 4, h = Z - cz, r = Math.hypot(u, h); if (r > R) continue;
    let hole = false; for (let i = 0; i < 5; i++) { const t = i / 5 * 6.2832 + .3; if (Math.hypot(u - Math.cos(t) * 11.5, h - Math.sin(t) * 11.5) < 4.7) hole = true; }
    for (const Y of [y - 6, y - 5, y + 5, y + 6]) if (!hole) v.set(X, Y, Z, r > R - 1.5 ? d : r < 2.6 ? k : r < 5 ? o : (u + h) % 13 === 0 ? b : a);
    if (r < R - 3) for (let Y = y - 4; Y <= y + 4; Y++) v.set(X, Y, Z, r > R - 5 ? k : f); }
  for (let i = 0; i <= 30; i++) { const X = x + 8 + i, Z = z + Math.max(0, Math.round(5 - i * .55)) + (i > 22 ? Math.round((i - 22) * .3) : 0); for (let Y = y - 5; Y <= y + 5; Y++) { const e = Math.abs(Y - y); v.set(X, Y, Z, e === 4 && i % 3 === 0 ? w : e < 3 && i % 7 > 1 ? o : k); v.set(X, Y, Z + 1, e === 4 && i % 3 === 0 ? w : e < 3 && i % 7 > 1 ? o : k); } }
};

/* ---------------- video ---------------- */
P['p-blinkit'] = (v, x, y, z, c) => {
  const k1 = c(KRAFT), k2 = c(KRAFT2), k3 = c(KRAFT3);
  face(v, x, y, z, -27, -1, 0, 34, -8, 3, (u, h) => {
    const zig = 34 - Math.abs(((u + 27) % 6) - 3); if (h > zig) return;
    if (h > 27) return h === 28 ? k2 : k3;
    return u < -22 ? k3 : u > -6 ? k2 : u === -10 && h < 22 ? k2 : h < 2 ? k2 : k1;
  });
  path(v, x, y, z, [[-21, 4, 29], [-19, 4, 39], [-11, 4, 39], [-9, 4, 29]], 1.3, c(BROWN));
  const r1 = c(RED), r2 = c(RED2), r3 = c(RED3), col = (X, Y, Z) => { const u = X - x - 11, h = Z - z; return inE(u, h, -5, 19, 3.6, 4.6) ? r3 : h < 7 || u > 10 ? r2 : r1; };
  v.ell(x + 7, y + 6, z + 13, 11, 8, 13.4, col); v.ell(x + 16, y + 6, z + 13, 11, 8, 13.4, col);
  v.ell(x + 11.5, y + 8, z + 27, 3, 6, 2.4, 0);
  path(v, x, y, z, [[11, 8, 23], [12, 8, 29], [15, 8, 33]], 1.3, c(BROWN2));
  const g1 = c(GREEN), g3 = c(GREEN3); face(v, x, y, z, 14, 28, 27, 38, 7, 10, (u, h) => { const a = (u - 21) * .9 + (h - 33) * .45, b = -(u - 21) * .45 + (h - 33) * .9; return (a / 7.5) ** 2 + (b / 4.2) ** 2 <= 1 ? (Math.abs(b) < .7 ? c(GREEN2) : b > 0 ? g3 : g1) : undefined; });
};

P['p-calma'] = (v, x, y, z, c) => {
  const p1 = c(PURPLE), p2 = c(PURPLE2), p3 = c(PURPLE3);
  /* the flat tail of the mat */
  v.box(x - 12, y - 6, z, x + 12, y + 9, z + 2, (X, Y, Z) => Z === z + 2 ? (X > x + 9 ? p3 : p1) : p2);
  face(v, x, y, z, -28, 0, 0, 27, -8, 10, (u, h, d) => {
    const du = u + 13.5, dh = h - 13.5, r = Math.hypot(du, dh); if (r > 13.8) return;
    const a = (Math.atan2(dh, du) / (2 * Math.PI) + 1) % 1, turn = (r / 4.4 - a + 10) % 1;
    if (d < 10) return r > 11.8 ? (dh > 5 ? p3 : p1) : p2;
    return r > 12.4 ? p1 : turn < .36 || r < 1.8 ? p2 : p3;
  });
  const t1 = c(TEAL), t2 = c(TEAL2), t3 = c(TEAL3), body = (X) => X < x + 15 ? t3 : X > x + 21 ? t2 : t1;
  v.cyl(x + 19, y + 4, z, z + 26, 7, body); v.cyl(x + 19, y + 4, z + 27, z + 29, 7, body, 3.6);
  v.cyl(x + 19, y + 4, z + 30, z + 32, 3.6, body); v.cyl(x + 19, y + 4, z + 33, z + 37, 4.6, X => X < x + 18 ? c(GREY) : c(DARK));
  v.cyl(x + 19, y + 4, z + 10, z + 17, 7.4, X => X < x + 15 ? c(WHITE) : c(PAPER));
};

P['p-niren'] = (v, x, y, z, c) => {
  const b1 = c(TEAL), b2 = c(TEAL2), b3 = c(TEAL3), dk = c(DARKER), wh = c(WHITE), pa = c(PAPER), ink = c(DGREY), gy = c(GREY);
  /* paper first, behind */
  face(v, x, y, z, -13, 13, 20, 43, -10, -9, (u, h) => { if (h > 41 && u > 9) return; const row = h % 4 === 0 && h > 26 && h < 40 && u > -10 && u < (h === 28 ? 0 : 10); return row ? ink : u > 9 ? pa : wh; });
  v.box(x - 25, y - 9, z, x + 25, y + 1, z + 17, (X, Y, Z) => Z === z + 17 ? b3 : Z < z + 3 ? b2 : b1);
  for (let h = 16; h <= 23; h++) for (let d = -12; d <= -6; d++) for (let u = -20; u <= 20; u++) if ((d + 9) ** 2 + (h - 20) ** 2 <= 13) v.set(x + u, y + d, z + h, h > 21 ? c(DARK) : dk);
  for (const s of [-1, 1]) face(v, x, y, z, s > 0 ? 21 : -26, s > 0 ? 26 : -21, 16, 24, -11, -6, (u, h) => inE(u, h, s * 23.5, 20, 3.4, 4.2) ? (h > 21 ? wh : gy) : undefined);
  path(v, x, y, z, [[-24, -8, 23], [-28, -4, 28]], 1.3, gy);
  /* the sloping keyboard */
  for (let d = 2; d <= 15; d++) { const top = Math.round(14 - (d - 2) * .95); v.box(x - 25, y + d, z, x + 25, y + d, z + top, (X, Y, Z) => Z < z + 2 ? b2 : Math.abs(X - x) > 22 ? b1 : dk); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - (r & 1); i++) { const u = -20 + i * 5 + (r & 1) * 2.5, d = 3 + r * 4.5, h = 16.5 - r * 4; v.ell(x + u, y + d, z + h, 1.9, 1.9, 1.2, (X, Y, Z) => Z > z + h - .5 ? wh : gy); }
  face(v, x, y, z, -10, 10, 1, 2, 16, 16, () => wh);
  face(v, x, y, z, -8, 8, 9, 13, 2, 2, (u, h) => h === 11 ? b3 : undefined);
};

P['p-eyes'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), dk = c(DARKER), wh = c(WHITE), gy = c(GREY);
  const inside = (u, h) => { const a = Math.max(0, Math.abs(u) - 22), b = Math.max(0, h - 24); return Math.abs(u) <= 28 && a * a + b * b <= 38; };
  face(v, x, y, z, -28, 28, 3, 31, -8, 6, (u, h, d) => inside(u, h) ? (h > 27 ? w3 : h < 6 ? w2 : u % 13 === 0 ? w2 : w1) : undefined);
  for (const u of [-23, 18]) v.box(x + u, y - 6, z, x + u + 5, y + 4, z + 2, c(BROWN2));
  face(v, x, y, z, -26, 6, 5, 30, 7, 8, (u, h, d) => {
    const r = Math.hypot(u + 10, h - 17.5); if (r > 13) return;
    if (r > 11) return d === 8 ? (h > 20 ? wh : gy) : dk;
    const lid = Math.abs(h - 17.5) - 8.2 * (1 - ((u + 10) / 11) ** 2);
    if (lid > 0) return (u + h) % 3 === 0 ? c(DGREY) : dk;
    const q = Math.hypot(u + 10, h - 17.5);
    return inE(u, h, -12, 20, 1.6, 1.6) ? wh : q < 3 ? c(INK) : q < 6.4 ? (h < 16 ? c(BLUE3) : c(BLUE)) : lid > -1.2 ? c(PINK) : wh;
  });
  face(v, x, y, z, 10, 25, 18, 27, 7, 7, (u, h) => u === 10 || u === 25 || h === 18 || h === 27 ? gy : u === 19 && h < 26 ? c(RED) : h < 23 && u % 3 === 0 ? c(BROWN) : c(YEL3));
  for (const u of [13, 22]) { v.disc(x + u, y + 7, y + 10, z + 11, 4, (X, Y, Z) => Z > z + 12 ? c(DGREY) : dk); v.box(x + u, y + 11, z + 11, x + u, y + 11, z + 14, wh); }
  path(v, x, y, z, [[20, -4, 31], [27, -4, 40]], 1.2, gy); v.ell(x + 27, y - 4, z + 40, 2, 2, 2, c(RED));
};

P['p-cocoa'] = (v, x, y, z, c) => {
  const s1 = c(ORANGE), s2 = c(ORANGE2), s3 = c(YEL2), s4 = c(YEL), wh = c(WHITE), fl2 = c('#f1d9ae'), b1 = c(BROWN), b2 = c(BROWN2), b3 = c(WOOD2);
  /* a whole pod standing behind: pointed at both ends, deep ribs */
  face(v, x, y, z, 1, 30, 0, 43, -13, 1, (u, h, d) => {
    const C = Math.cos(.3), S = Math.sin(.3), du = u - 14, dh = h - 22, U = du * C - dh * S, H = du * S + dh * C; if (Math.abs(H) > 21) return;
    const w = 12.5 * Math.pow(1 - (H / 21.3) ** 2, .8) + .6, rib = Math.abs((((Math.asin(Math.max(-1, Math.min(1, U / w))) / .62) % 1) + 1) % 1 - .5) > .36;
    if (Math.abs(U) > w * (rib ? .9 : 1) || Math.abs(d + 6) > 7 * Math.sqrt(Math.max(0, 1 - (U / w) ** 2))) return;
    return rib ? s2 : U < -w * .25 && H > 0 ? s4 : H < -10 || U > w * .5 ? s1 : s3;
  });
  path(v, x, y, z, [[20, -6, 41], [23, -6, 42]], 1.4, c(GREEN2));
  /* the split half, lying in front */
  const half = u => 12.5 * Math.pow(Math.max(0, 1 - Math.abs(u / 22) ** 2), .8);
  face(v, x, y, z, -29, 15, 0, 27, 1, 11, (u, h, d) => {
    const U = u + 7, w = half(U), o = h - 13; if (Math.abs(U) > 22 || Math.abs(o) > w + .5) return;
    const edge = w - Math.abs(o);
    if (edge < 2.8 || Math.abs(U) > 19) return o > 2 ? s3 : s1;
    if (d > 8) return;
    return edge < 4.4 ? wh : fl2;
  });
  for (const [u, h] of [[-19, 13], [-12, 17], [-12, 9], [-5, 14], [2, 17], [2, 9], [8, 13]]) v.ell(x + u, y + 10, z + h, 3.6, 2.6, 3.3, (X, Y, Z) => Z - z > h && X - x < u ? b3 : Z - z < h - 1 ? b2 : b1);
  for (const [u, d] of [[14, 12], [22, 11]]) v.ell(x + u, y + d, z + 3, 4.4, 3, 3, (X, Y, Z) => Z > z + 3 ? b1 : b2);
};

P['p-jogi'] = (v, x, y, z, c) => {
  const mask = (cu, ch, dy, tilt, m1, m2, m3, happy) => {
    const C = Math.cos(tilt), S = Math.sin(tilt), dk = c(INK), wh = c(WHITE);
    face(v, x, y, z, cu - 18, cu + 18, ch - 21, ch + 21, dy - 4, dy + 6, (u, h, d) => {
      const U = (u - cu) * C + (h - ch) * S, H = -(u - cu) * S + (h - ch) * C;
      const wid = H > 0 ? 14 * Math.sqrt(Math.max(0, 1 - (H / 19) ** 4)) : 14 * Math.sqrt(Math.max(0, 1 - (H / 18) ** 2));
      if (Math.abs(U) > wid || H > 16 || H < -18) return;
      const bulge = 6 * (1 - (U / 15) ** 2 * .7); if (d - dy > bulge || d - dy < bulge - 5) return;
      const au = Math.abs(U);
      if (happy) {
        if (au > 2.5 && au < 11 && H > 2 && H < 9 && H < 9 - (au - 6.5) ** 2 * .22 && H > 6 - (au - 6.5) ** 2 * .22) return dk;
        if (au < 10 && H < -4 && H > -14 + au * au * .07) return H > -6.5 ? wh : dk;
      } else {
        if (au > 2.5 && au < 11 && H > 1 && H < 7 + (6.5 - au) * .45) return dk;
        const arc = -6 - au * au * .09; if (au < 9.5 && H < arc && H > arc - 3.4 - (au < 4 ? 1.2 : 0)) return dk;
        if (au > 5.5 && au < 8.5 && H < 1 && H > -5) return c(BLUE3);
      }
      return H > 11 ? m3 : U > wid - 4 || H < -15 ? m2 : m1;
    });
  };
  mask(12, 18, -7, -.22, c(BLUE), c(BLUE2), c(BLUE3), false);
  mask(-12, 22, 4, .2, c(YEL), c(YEL2), c(YEL3), true);
  path(v, x, y, z, [[-24, 2, 26], [-28, 2, 14], [-24, 2, 6], [-27, 2, 1]], 1.4, c(RED));
  path(v, x, y, z, [[23, -6, 20], [27, -6, 11], [23, -6, 6], [25, -6, 1]], 1.4, c(RED));
};

P['p-dekh'] = (v, x, y, z, c) => {
  const r1 = c(RED), r2 = c(RED2), r3 = c(RED3), sk = c(PAPER), wh = c(WHITE), hoop = c(YEL), hoop2 = c(YEL2), rope = c(WHITE), w = c(WOOD3), w2 = c(WOOD2);
  const rad = u => 13 + 4 * (1 - (u / 22) ** 2);
  for (let u = -26; u <= 26; u++) for (let h = -19; h <= 19; h++) for (let d = -15; d <= 15; d++) {
    const au = Math.abs(u), R = au > 21 ? 15.4 : rad(u); if (d * d * 1.3 + h * h > R * R) continue;
    let k;
    if (au > 21) k = au > 24 ? (h > 4 ? wh : sk) : h > 3 ? hoop : hoop2;
    else {
      const out = d * d * 1.3 + h * h > (R - 2.4) ** 2 && d > 0, tri = Math.abs(((u + 21) / 14) % 1 - .5) * 2, zig = (tri - .5) * 1.6 * (R - 1);
      k = out && Math.abs(h - zig) < 1.7 ? rope : h > 8 ? r3 : h < -7 ? r2 : r1;
    }
    v.set(x + u, y + d, z + 17 + h, k);
  }
  line(v, x, y, z, [-18, 4, 34], [9, 4, 41], 1.5, w); line(v, x, y, z, [18, 8, 34], [-9, 8, 41], 1.5, w2);
  v.ell(x + 10, y + 4, z + 41, 2.4, 2.4, 2.2, w); v.ell(x - 10, y + 8, z + 41, 2.4, 2.4, 2.2, w2);
};

P['p-shahid'] = (v, x, y, z, c) => {
  const s1 = c(GREY), s3 = c(WHITE), s2 = c(DGREY), dk = c(DARK), dkk = c(DARKER);
  v.cyl(x, y, z, z + 2, 14, X => X < x - 4 ? c(DGREY) : dk); v.cyl(x, y, z + 3, z + 4, 9, X => X < x - 2 ? c(DGREY) : dk);
  v.cyl(x, y, z + 5, z + 15, 2.2, X => X < x ? s3 : s2);
  path(v, x, y, z, [[-13, 0, 26], [-12, 0, 18], [-5, 0, 15], [5, 0, 15], [12, 0, 18], [13, 0, 26]], 1.7, X => X < x ? s1 : s2);
  face(v, x, y, z, -11, 11, 16, 43, -7, 8, (u, h, d) => {
    const hh = h - 30, q = Math.abs(u / 10.6) ** 2.6 + Math.abs(hh / 13.6) ** 2.6; if (q > 1) return;
    const dep = 8 * Math.sqrt(1 - q * .8); if (Math.abs(d - .5) > dep) return;
    if (Math.abs(u) <= 1) return u < 0 ? s3 : s1;
    if (((h % 4) + 4) % 4 < 2 && Math.abs(u) < 9) return dkk;
    return u < -6 ? s3 : u > 5 ? s2 : s1;
  });
  for (const s of [-1, 1]) v.disc(x + s * 12, y - 1, y + 2, z + 26, 3, s < 0 ? s3 : s2);
};

P['p-teasers'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), bk = c(DARKER), gr = c(DARK), wh = c(WHITE), gy = c(GREY), red = c(RED), yel = c(YEL);
  tipped(v, x, y, z, -28, 28, 40, 6, 14, (u, s, t) => {
    if (t < 6) return s < 1 || u > 24 ? w2 : u < -24 ? w3 : w1;
    const r = Math.hypot(u + 7, s - 20);
    if (r <= 19) return r < 1.6 ? wh : r < 7 ? (s - 20 > 2 ? c(RED3) : red) : (Math.floor(r / 3) & 1) || (u + 7 < -7 && s - 20 > 6 && r < 16) ? gr : bk;
    if (r <= 20.5) return gy;
    return s > 38 ? w3 : u > 24 ? w2 : w1;
  });
  const C = Math.cos(.82), S = Math.sin(.82), at = (u, s, t) => [u, 14 - s * C + t * S, s * S + t * C];
  v.ell(x + 20, y + at(20, 32, 8)[1], z + at(20, 32, 8)[2], 4.6, 4.6, 4.6, (X) => X < x + 20 ? wh : gy);
  path(v, x, y, z, [at(20, 32, 11), at(20, 19, 10), at(12, 10, 9)], 1.5, wh);
  path(v, x, y, z, [at(12, 10, 9), at(8, 8, 8.5)], 2.2, yel);
  for (const u of [15, 22]) v.ell(x + u, y + at(u, 5, 7)[1], z + at(u, 5, 7)[2], 2.4, 2.4, 2.4, u === 15 ? c(TEAL) : red);
};

P['p-ggj-reels'] = (v, x, y, z, c) => {
  const p1 = c(PURPLE), p2 = c(PURPLE2), p3 = c(PURPLE3), dk = c(DARKER), wh = c(WHITE), gy = c(GREY);
  const in2 = (u, h) => inE(u, h, 0, 24, 21, 12.5) || inE(u, h, -18, 23, 12, 13.5) || inE(u, h, 18, 23, 12, 13.5) || [-1, 1].some(s => { const du = u - s * 21, dh = h - 13, a = du * .9 + s * dh * -.42, b = s * du * .42 + dh * .9; return (a / 8) ** 2 + (b / 14) ** 2 <= 1; });
  face(v, x, y, z, -29, 29, 0, 37, -5, 5, (u, h, d) => {
    if (!in2(u, h) || (inE(u, h, 0, 5, 12, 11))) return;
    if (Math.abs(d) > 4 && !(in2(u - 2, h) && in2(u + 2, h) && in2(u, h + 2) && in2(u, h - 2))) return;
    return h > 32 ? p3 : h < 9 || u > 24 ? p2 : p1;
  });
  face(v, x, y, z, -27, -9, 17, 35, 6, 7, (u, h) => (Math.abs(u + 18) <= 2.5 && Math.abs(h - 26) <= 8) || (Math.abs(u + 18) <= 8 && Math.abs(h - 26) <= 2.5) ? (h > 27 ? c(DARK) : dk) : undefined);
  for (const [u, h, k] of [[18, 32, YEL], [12, 26, BLUE3], [24, 26, RED], [18, 20, GREEN3]]) v.disc(x + u, y + 6, y + 8, z + h, 3, c(k));
  for (const u of [-8, 8]) { v.disc(x + u, y + 6, y + 7, z + 18, 5, c(DGREY)); v.disc(x + u, y + 7, y + 9, z + 18, 3.6, (X, Y, Z) => Z > z + 19 ? c(DARK) : dk); }
  face(v, x, y, z, -5, 5, 28, 30, 6, 6, (u) => Math.abs(u) > 1 ? wh : undefined);
  path(v, x, y, z, [[0, 0, 36], [0, 0, 39], [7, 0, 42]], 1.3, dk);
};

/* a bucket of popcorn: most of these reels end up on a big screen */
P['p-agd'] = (v, x, y, z, c) => {
  const r1 = c(RED), r2 = c(RED2), w1 = c(WHITE), w2 = c(PAPER), y1 = c(YEL3), y2 = c(YEL), y3 = c(WHITE);
  for (let h = 0; h <= 25; h++) { const r = 10.5 + h * .2; for (let X = -17; X <= 17; X++) for (let Y = -17; Y <= 17; Y++) { const q = Math.hypot(X, Y); if (q > r || (q < r - 3 && h > 2)) continue; const k = Math.floor((Math.atan2(Y, X) / (2 * Math.PI) + 1) * 14 + .25) % 2, dim = X > r * .45; v.set(x + X, y + Y, z + h, h > 23 ? (dim ? w2 : w1) : k ? (dim ? r2 : r1) : dim ? w2 : w1); } }
  const pop = [[0, 0, 28, 7], [-9, 2, 27, 5.5], [9, 1, 27, 5.5], [-4, 8, 27, 5], [5, 8, 27.5, 5], [0, -8, 27, 5.5], [-6, -4, 32, 5], [6, -3, 32, 5], [1, 3, 35, 5], [-12, -5, 26, 4], [12, -5, 26, 4]];
  for (const [u, d, h, r] of pop) ball(v, x + u, y + d, z + h, r, y3, y1, y2);
  for (const [u, d] of [[21, 9], [-20, 11], [25, 3]]) ball(v, x + u, y + d, z + 2, 2.6, y3, y1, y2);
};
/* the monster from the Game Design Exhibition poster: half statue, half alive, already holding the controller */
P['p-agd-posters'] = (v, x, y, z, c) => {
  const s1 = c(GREY), s2 = c(DGREY), s3 = c(PAPER), r1 = c(RED), r2 = c(RED2), r3 = c(RED3), wh = c(WHITE), pa = c(PAPER), dk = c(DARKER), y1 = c(YEL), y2 = c(YEL2), o = c(ORANGE);
  v.box(x - 19, y - 9, z, x + 19, y + 11, z + 3, (X, Y, Z) => Z === z + 3 ? wh : X < x - 14 ? wh : pa); v.box(x - 15, y - 7, z + 4, x + 15, y + 8, z + 7, (X, Y, Z) => Z === z + 7 ? wh : pa);
  const split = Z => [0, 3, 1, 4, 1, -2, 1, 3, 0][Math.floor((Z - z) / 4) % 9];
  const skin = (X, Y, Z) => { const left = X - x < split(Z), q = (-(X - x) * .5 + (Z - z - 23) * .8) / 14; return left ? ((X * 7 + Z * 13 + Y * 5) % 23 === 0 ? s2 : q > .5 ? s3 : q < -.35 ? s2 : s1) : q > .35 ? r3 : q < -.45 ? r2 : r1; };
  v.ell(x, y, z + 22, 17, 11, 15, skin);
  v.ell(x - 9, y + 2, z + 9, 6, 7, 3, () => s2); v.ell(x + 9, y + 2, z + 9, 6, 7, 3, () => r2);
  line(v, x, y, z, [-10, 0, 33], [-15, 0, 40], 3, s1); line(v, x, y, z, [-15, 0, 40], [-14, 0, 44], 1.7, s3); line(v, x, y, z, [10, 0, 33], [15, 0, 40], 3, y2); line(v, x, y, z, [15, 0, 40], [14, 0, 44], 1.7, y1);
  /* face: a stone eye that never opened, a wide awake one, one grin across both */
  const on = (u0, u1, h0, h1, fn) => { for (let u = u0; u <= u1; u++) for (let h = h0; h <= h1; h++) { const k = fn(u, h); if (k === undefined) continue; const q = 1 - (u / 17) ** 2 - ((h - 22) / 15) ** 2; if (q <= 0) continue; const d = Math.round(11 * Math.sqrt(q)); v.box(x + u, y + d - 1, z + h, x + u, y + d + 1, z + h, k); } };
  on(-13, -3, 22, 31, (u, h) => inE(u, h, -8, 26, 4.6, 4.2) ? (h > 26 ? s2 : s3) : undefined);
  on(1, 13, 20, 33, (u, h) => inE(u, h, 7, 27, 5.8, 5.8) ? (inE(u, h, 6.5, 26.5, 2.8, 2.8) ? (u === 5 && h === 28 ? wh : dk) : wh) : undefined);
  on(-12, 12, 11, 20, (u, h) => { const top = 18 + Math.abs(u) * .12, bot = 12 + (u / 5.2) ** 2; return h <= top && h >= bot ? (h > top - 3 && (Math.abs(u + 7) <= 1 || Math.abs(u - 6) <= 1) ? wh : dk) : undefined; });
  /* the red arm and its controller */
  path(v, x, y, z, [[15, 3, 24], [23, 9, 23], [24, 13, 16]], 3.4, r1);
  face(v, x, y, z, 5, 33, 5, 18, 13, 17, (u, h, d) => { const a = u - 19, b = h - 12; if (!(inE(a, b, 0, 1, 10, 5) || inE(a, b, -10, -1.5, 4, 5.5) || inE(a, b, 10, -1.5, 4, 5.5))) return;
    if (d === 17) { if ((Math.abs(a + 7) <= 1 && Math.abs(b - 1) <= 3) || (Math.abs(a + 7) <= 3 && Math.abs(b - 1) <= 1)) return dk; if (inE(a, b, 6, 3, 1.6, 1.6)) return o; if (inE(a, b, 9, 0, 1.6, 1.6)) return y1; } return b > 3 || d === 17 ? wh : pa; });
  for (const u of [21, 24, 27]) v.ell(x + u, y + 17, z + 17, 1.7, 2, 2.6, r3);
};
P['p-chaturbhuj'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), ck = c(KRAFT), ck2 = c(KRAFT2), wh = c(WHITE), red = c(RED);
  line(v, x, y, z, [-19, 5, 1], [-15, -1, 14], 1.7, w2); line(v, x, y, z, [19, 5, 1], [15, -1, 14], 1.7, w2); line(v, x, y, z, [0, -12, 1], [0, -3, 30], 1.7, w2);
  face(v, x, y, z, -28, 28, 9, 43, -2, 0, (u, h) => Math.abs(u) > 25 || h < 12 || h > 40 ? (h > 40 || u < -25 ? w3 : w1) : ((u >> 2) * 7 + (h >> 2) * 5) % 11 === 0 ? ck2 : ck);
  v.box(x - 27, y - 1, z + 8, x + 27, y + 3, z + 9, w3);
  const photo = (cu, ch, sky, land, sun) => face(v, x, y, z, cu - 7, cu + 7, ch - 8, ch + 6, 1, 2, (u, h) => {
    const a = u - cu, b = h - ch; if (Math.abs(a) > 5 || b < -5 || b > 4) return wh;
    return inE(a, b, 2, 1.5, 2, 2) ? sun : b < -1 - Math.abs(a + 2) * .6 + 2 ? land : sky;
  });
  photo(-16, 31, c(BLUE3), c(GREEN2), c(YEL)); photo(2, 21, c(ORANGE), c(PURPLE2), c(YEL3)); photo(17, 32, c(TEAL3), c(BROWN), c(WHITE));
  path(v, x, y, z, [[-16, 3, 37], [2, 3, 27], [17, 3, 38]], .9, red); path(v, x, y, z, [[-16, 3, 37], [-13, 3, 17], [2, 3, 27]], .9, red);
  for (const [u, h] of [[-16, 37], [2, 27], [17, 38], [-13, 17]]) v.ell(x + u, y + 3, z + h, 2, 2, 2, h > 30 ? c(RED3) : red);
};

P['p-health'] = (v, x, y, z, c) => {
  const r1 = c(RED), r2 = c(RED2), r3 = c(RED3), tube = c(DARK), t2 = c(DGREY), ch = c(GREY), wh = c(WHITE);
  face(v, x, y, z, -24, 24, 0, 40, -8, 7, (u, h, d) => {
    const X = u / 19, Y = (h - 18) / 18.5, q = (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y; if (q > 0) return;
    if (Math.abs(d + .5) > 4 + Math.min(3.5, Math.sqrt(-q) * 6)) return;
    return inE(u, h, -10, 27, 4.4, 3.4) ? r3 : h < 11 || u > 15 ? r2 : r1;
  });
  const T = X => X < x ? t2 : tube;
  path(v, x, y, z, [[-17, 9, 41], [-18, 9, 34], [-12, 9, 27]], 1.5, T); path(v, x, y, z, [[-4, 9, 41], [-4, 9, 34], [-12, 9, 27]], 1.5, T);
  path(v, x, y, z, [[-12, 9, 27], [-13, 9, 17], [-6, 9, 8], [6, 9, 6], [16, 9, 10], [20, 9, 18]], 1.8, T);
  for (const u of [-17, -4]) v.ell(x + u, y + 9, z + 41, 2.4, 2.4, 2, ch);
  v.disc(x + 20, y + 8, y + 11, z + 21, 8, (X, Y, Z) => Z - X > z + 21 - x - 20 + 3 ? wh : ch); v.disc(x + 20, y + 12, y + 12, z + 21, 4.5, t2); v.disc(x + 20, y + 13, y + 13, z + 21, 2, wh);
};

P['p-sound'] = (v, x, y, z, c) => {
  const s1 = c(GREY), s2 = c(DGREY), s3 = c(WHITE), l1 = c(BROWN), l2 = c(BROWN2), l3 = c(WOOD2), w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3);
  /* wooden stand */
  v.box(x - 15, y - 9, z, x + 15, y + 8, z + 3, (X, Y, Z) => Z === z + 3 ? w3 : w2);
  v.box(x - 2, y - 6, z + 4, x + 2, y - 4, z + 36, X => X < x ? w3 : w2);
  v.box(x - 7, y - 6, z + 35, x + 7, y + 3, z + 37, w1);
  /* padded band */
  face(v, x, y, z, -23, 23, 22, 43, -3, 3, (u, h) => { const r = Math.hypot(u / 1.12, h - 22); return r <= 21 && r >= 16 ? (r < 18.4 && Math.abs(u) < 17 ? (u < -6 ? l3 : l1) : u < -5 ? s3 : s1) : undefined; });
  for (const s of [-1, 1]) {
    face(v, x, y, z, s * 21 - 3, s * 21 + 3, 18, 27, -2, 2, () => s2);
    face(v, x, y, z, s * 22 - 9, s * 22 + 9, 3, 23, -8, 8, (u, h, d) => {
      const o = (u - s * 22) * s, hh = h - 13;
      if (o < 0) return Math.abs(o / 9) ** 3 + Math.abs(hh / 10.4) ** 3 <= 1 ? (o < -6 ? l2 : hh > 4 ? l3 : l1) : undefined;
      return Math.abs(o / 7.5) ** 3 + Math.abs(hh / 10) ** 3 <= 1 ? (inE(o, hh, 1, 0, 3.4, 5) && d > 6 ? s2 : hh > 5 ? s3 : hh < -6 ? s2 : s1) : undefined;
    });
  }
};

/* ---------------- 3d ---------------- */
P['p-ducks'] = (v, x, y, z, c) => {
  const y1 = c(YEL), y2 = c(YEL2), y3 = c(YEL3), o1 = c(ORANGE), o2 = c(ORANGE2), ink = c(INK), wh = c(WHITE);
  const body = (X, Y, Z) => { const h = Z - z; return h > 17 && X < x + 2 ? y3 : h < 7 ? y2 : y1; };
  v.ell(x - 4, y, z + 12, 22, 14, 12.5, body);
  for (let i = 0; i <= 10; i++) v.ell(x - 19 - i * .85, y, z + 15 + i * .9, 8 - i * .65, 9 - i * .7, 7 - i * .55, body);
  const head = (X, Y, Z) => { const h = Z - z; return h > 37 && X < x + 12 ? y3 : h < 24 ? y2 : y1; };
  v.ell(x + 9, y, z + 30, 13, 12, 12.6, head);
  v.ell(x + 22, y + 2, z + 28, 8, 8, 3.2, o1); v.ell(x + 21, y + 2, z + 24.5, 6, 7, 2, o2);
  v.disc(x + 13, y + 10, y + 13, z + 33, 3, ink); v.box(x + 11, y + 14, z + 34, x + 12, y + 14, z + 35, wh);
  face(v, x, y, z, -20, 6, 6, 20, 12, 15, (u, h) => { const q = ((u + 7) / 12.5) ** 2 + ((h - 13 - Math.max(0, -u - 9) * .35) / 6) ** 2; return q <= 1 ? (q > .62 && h < 13 ? o2 : h > 14 ? y1 : y2) : undefined; });
};

P['p-headphones'] = (v, x, y, z, c) => {
  const d1 = c(DARK), d2 = c(DARKER), d3 = c(DGREY), or = c(ORANGE), or2 = c(ORANGE2), gy = c(GREY);
  /* lying back on a slant: two round cups toward us, a slim band arching up behind */
  tipped(v, x, y, z - 3, -29, 29, 45, 5, 12, (u, s, t) => {
    for (const k of [-1, 1]) {
      const cu = k * 16, r = Math.hypot(u - cu, (s - 13 - (k > 0 ? 3 : 0)) * 1);
      if (r <= 13 && s >= 4) {
        if (t < 3) return r > 11.5 ? d2 : d1;
        return r > 12 ? (t < 4.5 ? d3 : undefined) : r > 8.6 ? (s - 13 > 4 ? or : or2) : r < 3.2 ? (t > 4 ? gy : d3) : u - cu < -2 && s > 15 ? d3 : d1;
      }
    }
    const R = Math.hypot(u / 1.05, (s - 21) * .98); if (s >= 16 && R <= 24 && R >= 19.5 && t >= 0 && t <= 3) return R > 22.5 ? (Math.abs(u) < 12 ? or : d3) : d1;
  }, .97);
};

P['p-balls'] = (v, x, y, z, c) => {
  const s1 = c(GREY), s2 = c(DGREY), s3 = c(WHITE), w1 = c(BROWN), w2 = c(BROWN2), w3 = c(WOOD2), dk = c(DARK), sky = c(BLUE3);
  v.box(x - 29, y - 10, z, x + 29, y + 9, z + 4, (X, Y, Z) => Z === z + 4 ? w3 : Y > y + 7 && Z === z + 3 ? w1 : w2);
  for (const u of [-28, 27]) v.box(x + u, y - 8, z + 5, x + u + 1, y - 7, z + 41, X => X <= x + u ? s3 : s1);
  v.box(x - 28, y - 8, z + 41, x + 28, y - 6, z + 43, (X, Y, Z) => Z === z + 43 ? s3 : s1);
  const hang = (u, h, top) => {
    line(v, x, y, z, [top, -7, 41], [u, 0, h + 5], 1.1, dk); v.ell(x + u, y, z + h + 7, 1.6, 1.6, 1.6, s1);
    v.ell(x + u, y, z + h, 6, 6, 6, (X, Y, Z) => { const a = X - x - u, b = Z - z - h; return inE(a, b, -2.2, 2.4, 1.7, 1.7) ? s3 : b > 1 ? (b > 3.6 ? s1 : sky) : b > -1 ? dk : b > -3.4 ? s2 : s1; });
  };
  hang(-22, 22, -10); hang(-9, 13, -9); hang(3, 13, 3); hang(15, 13, 15); hang(-18.5, 13, -18.5);
};

P['p-stills'] = (v, x, y, z, c) => {
  const w = c(BLUE), w2 = c(BLUE2), w3 = c(BLUE3), wh = c(WHITE), pa = c(PAPER), cf = c(BROWN), cf2 = c(WOOD2);
  const oval = (rx, ry, h, fn) => { for (let d = -ry; d <= ry; d++) for (let u = -rx; u <= rx; u++) if ((u / rx) ** 2 + (d / ry) ** 2 <= 1) v.set(x + u, y + d, z + h, fn(u, d)); };
  oval(17, 11, 0, () => wh); oval(19, 12, 1, () => wh); for (const h of [2, 3]) oval(25, 15, h, (u, d) => (u / 25) ** 2 + (d / 15) ** 2 > .66 ? w : wh);
  const R = h => 10.5 + 4.5 * Math.sqrt(Math.max(0, (h - 4) / 18));
  for (let h = 4; h <= 22; h++) v.cyl(x - 2, y, z + h, z + h, R(h), (X) => h > 20 ? wh : h > 8 && h < 13 ? wh : X < x - 10 ? w3 : X > x + 6 ? w2 : w);
  v.cyl(x - 2, y, z + 22, z + 22, 12.8, (X, Y) => (X - x + 6) ** 2 + (Y - y) ** 2 < 18 ? cf2 : cf);
  path(v, x, y, z, [[12, 0, 19], [20, 0, 18], [22, 0, 14], [18, 0, 9], [11, 0, 8]], 2.2, w);
  /* two soft wisps, fat in the middle, never crossing */
  for (const [u, low, top] of [[-9, 25, 41], [5, 27, 42]]) for (let h = low; h <= top; h += .4) { const t = (h - low) / (top - low), r = 1 + Math.sin(t * Math.PI) * .7; v.ell(x + u + Math.sin(t * 8.4) * 3.6, y, z + h, r, r, r, t > .5 ? wh : pa); }
};

P['p-props'] = (v, x, y, z, c) => {
  const r1 = c(DGREY), r2 = c(DARK), r3 = c(GREY), moss = c(GREEN), t1 = c(TEAL3), t2 = c(TEAL), wh = c(WHITE), dk = c(DARKER), gold = c(YEL), gold2 = c(YEL2), w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), br = c(BROWN);
  const rock = (cx, cy, cz, rx, ry, rz) => v.ell(x + cx, y + cy, z + cz, rx, ry, rz, (X, Y, Z) => { const u = X - x, h = Z - z; if (h < 0) return; return h > cz + rz * .45 && u < cx ? (u < cx - rx * .35 ? moss : r3) : h < cz - rz * .1 || u > cx + rx * .5 ? r2 : r1; });
  rock(-8, 0, 2, 18, 11, 10); rock(6, 2, 1, 12, 9, 8); rock(-21, 4, 1, 8, 7, 5);
  /* the blade, point down in the rock: a tapering tip, a dark edge and a bright spine */
  face(v, x, y, z, -13, -3, 10, 30, 1, 5, (u, h) => { const o = Math.abs(u + 8), w = h < 15 ? 2 + (h - 10) * .55 : 4.6; return o <= w ? (o < 1.5 ? wh : o > 3 ? t2 : t1) : undefined; });
  face(v, x, y, z, -20, 4, 31, 37, 0, 6, (u, h) => { const o = Math.abs(u + 8), lift = o > 6 ? (o - 6) * .7 : 0; return o <= 11 && h >= 31 + lift && h <= 33.5 + lift ? (h > 32.5 + lift ? gold : gold2) : undefined; });
  face(v, x, y, z, -10, -6, 34, 40, 1, 5, (u, h) => h % 3 === 0 ? br : dk);
  v.ell(x - 8, y + 3, z + 41, 3, 3, 2.4, gold);
  line(v, x, y, z, [27, 8, 1], [16, 0, 34], 1.8, (X, Y, Z) => ((Z - z) % 11 < 2 ? w3 : X - x < 20 ? w1 : w2));
  path(v, x, y, z, [[16, 0, 34], [11, 0, 38], [13, 0, 41]], 1.6, w2); path(v, x, y, z, [[16, 0, 34], [21, 0, 38], [19, 0, 41]], 1.6, w2);
  v.ell(x + 16, y, z + 38.5, 3.6, 3.6, 3.6, (X, Y, Z) => Z - z > 39 && X - x < 16 ? wh : c(PINK));
};

P['p-rig'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), j = c(BROWN);
  const wood = (cx) => X => X < x + cx - 1 ? w3 : X > x + cx + 1.5 ? w2 : w1;
  const limb = (a, b, r0, r1) => { const n = 30; for (let i = 3; i <= n - 3; i++) { const t = i / n, r = r0 + (r1 - r0) * t + Math.sin(t * Math.PI) * .5, cu = a[0] + (b[0] - a[0]) * t; v.ell(x + cu, y + a[1] + (b[1] - a[1]) * t, z + a[2] + (b[2] - a[2]) * t, r, r, r, wood(cu)); } };
  const joint = (p, r) => v.ell(x + p[0], y + p[1], z + p[2], r, r, r, (X, Y, Z) => X < x + p[0] && Z > z + p[2] ? w2 : j);
  v.cyl(x + 3, y, z, z + 1, 14, X => X < x ? w2 : j);
  const hipL = [-3, 0, 20], hipR = [5, 0, 20], kneeL = [-5, 2, 11], footL = [-6, 3, 3], kneeR = [13, 3, 16], footR = [13, 4, 6];
  limb(hipL, kneeL, 2.9, 2.2); limb(kneeL, footL, 2.5, 1.7); limb(hipR, kneeR, 2.9, 2.2); limb(kneeR, footR, 2.5, 1.7);
  for (const p of [hipL, hipR, kneeL, kneeR]) joint(p, 2.4);
  v.ell(x - 7, y + 4, z + 3, 4.4, 3, 1.8, w2); v.ell(x + 15, y + 5, z + 5, 4.4, 3, 1.8, w2);
  v.ell(x + 1, y, z + 21, 6.4, 4.4, 3.8, wood(1)); joint([1, 0, 25], 2.4); v.ell(x, y, z + 30.5, 7.6, 5, 6, wood(0)); v.ell(x, y, z + 27.5, 4.6, 4, 3, wood(0));
  joint([0, 0, 35.5], 1.7); v.ell(x + 1, y, z + 39, 4.3, 4.3, 4.4, wood(1));
  const shL = [-9, 0, 33], elL = [-19, 1, 32], haL = [-22, 2, 40], shR = [9, 0, 33], elR = [19, 1, 28], haR = [10, 3, 23];
  limb(shL, elL, 2.4, 2); limb(elL, haL, 2.2, 1.6); limb(shR, elR, 2.4, 2); limb(elR, haR, 2.2, 1.6);
  for (const p of [shL, shR, elL, elR]) joint(p, 2.2);
  v.ell(x - 23, y + 2, z + 40, 2.4, 2, 3, w1); v.ell(x + 9, y + 3, z + 23, 2.8, 2, 2.4, w1);
};

P['p-fundamentals'] = (v, x, y, z, c) => {
  const r1 = c(RED), r2 = c(RED2), r3 = c(RED3), wh = c(WHITE), sh = c(PAPER);
  const b = (cu, ch, ru, rh, a) => {
    const C = Math.cos(a), S = Math.sin(a);
    face(v, x, y, z, cu - 17, cu + 17, ch - 17, ch + 17, -8, 8, (u, h, d) => {
      const du = u - cu, dh = h - ch, U = du * C + dh * S, H = -du * S + dh * C; if ((U / ru) ** 2 + (H / rh) ** 2 + (d / Math.min(ru, rh)) ** 2 > 1 || h < 0) return;
      if (Math.abs(H) < rh * .22) return du > ru * .4 ? sh : wh;
      return inE(du, dh, -ru * .4, rh * .5, 2.4, 2.2) ? r3 : dh < -rh * .45 ? r2 : r1;
    });
  };
  /* the path first: two arcs of dots, down into the floor and up again */
  const dot = (u, h) => v.ell(x + u, y, z + h, 1.5, 1.5, 1.5, wh);
  for (const [u, h] of [[-28, 42], [-26, 40], [-23, 37], [-16, 17], [-14, 13], [-11, 10], [7, 12], [8, 17], [10, 22], [12, 26], [26, 42], [28, 38], [29, 33]]) dot(u, h);
  b(-20, 26, 6.8, 12.5, -.4); b(-1, 7.5, 13, 7.6, 0); b(19, 34, 9.4, 9.4, 0);
  v.box(x - 27, y - 4, z, x + 27, y + 4, z, sh);
};

/* ---------------- design ---------------- */
P['p-freshers'] = (v, x, y, z, c) => {
  const k1 = c(KRAFT), k2 = c(KRAFT2), k3 = c(KRAFT3), dk = c(DARK), wh = c(WHITE), pa = c(PAPER), p1 = c(PINK), p2 = c(PINK2), s1 = c(GREY), s2 = c(DGREY), s3 = c(WHITE);
  /* a cardboard poster tube with dark end caps, leaning */
  const a = [-22, -6, 3], b = [-12, -6, 39];
  for (let i = 0; i <= 90; i++) { const t = i / 90, cu = a[0] + (b[0] - a[0]) * t, h = a[2] + (b[2] - a[2]) * t, cap = t < .1 || t > .9; v.ell(x + cu, y + a[1], z + h, cap ? 5.6 : 4.6, cap ? 5.6 : 4.6, 2.6, X => cap ? (X - x < cu - 2 ? c(DGREY) : dk) : X - x < cu - 2 ? k3 : X - x > cu + 2 ? k2 : k1); }
  /* the poster, half unrolled: a sunset print with a curl top and bottom */
  face(v, x, y, z, -14, 8, 5, 34, 2, 4, (u, h) => {
    if (u < -12 || u > 6) return;
    if (h > 31 || h < 8) return wh;
    if (inE(u, h, -3, 23, 4.6, 4.6)) return c(YEL);
    if (h < 16 - Math.abs(u + 8) * .7 || h < 19 - Math.abs(u - 2) * .9) return c(PURPLE2);
    return h < 12 ? c(PURPLE2) : h < 21 ? c(ORANGE) : c(PINK);
  });
  for (const h of [5, 34]) face(v, x, y, z, -15, 9, h - 3, h + 3, 1, 8, (u, hh, d) => (hh - h) ** 2 + (d - 4.5) ** 2 <= 10 ? (u < -13 || u > 7 ? s1 : hh > h ? wh : pa) : undefined);
  /* paint pot with a brush */
  v.cyl(x + 19, y + 3, z, z + 17, 10, X => X < x + 14 ? s3 : X > x + 25 ? s2 : s1); v.cyl(x + 19, y + 3, z + 18, z + 19, 11, p1);
  v.cyl(x + 19, y + 3, z + 5, z + 12, 10.3, X => X < x + 14 ? p1 : p2);
  face(v, x, y, z, 9, 29, 8, 17, 12, 14, (u, h) => (Math.abs(u - 13) <= 2 && h >= 10) || (Math.abs(u - 22) <= 2 && h >= 13) || h >= 17 ? p1 : undefined);
  line(v, x, y, z, [17, 2, 20], [23, 2, 29], 2.2, p1); line(v, x, y, z, [21, 2, 27], [24, 2, 31], 2.2, s2); line(v, x, y, z, [24, 2, 31], [28, 2, 41], 1.6, c(WOOD));
};

P['p-ggj'] = (v, x, y, z, c) => {
  const wh = c(WHITE), pa = c(PAPER), o1 = c(ORANGE), o2 = c(ORANGE2), l1 = c(BLUE2), l2 = c(PURPLE2), s1 = c(GREY), s2 = c(DGREY), dk = c(DARK);
  v.box(x - 16, y - 5, z, x + 16, y + 5, z + 1, (X, Y, Z) => Z === z + 1 ? c(DGREY) : dk);
  face(v, x, y, z, -15, 15, 2, 24, -1, 2, (u, h) => {
    if (Math.abs(u) > 13 && (h > 22 || h < 4)) return;
    if (h > 18) return h === 19 ? o2 : o1;
    if (Math.abs(u) < 3 && h > 21) return dk;
    if (u < -1 && u > -12 && h > 5 && h < 17) return inE(u, h, -6.5, 13.5, 2.6, 2.6) || inE(u, h, -6.5, 6, 4.4, 4.6) ? dk : c(BLUE3);
    if (u > 1 && u < 12 && (h === 15 || h === 14 || h === 10 || h === 7)) return h > 12 ? dk : c(GREY);
    return u > 12 ? pa : wh;
  });
  face(v, x, y, z, -3, 3, 24, 29, -1, 3, (u, h) => Math.abs(u) <= (h > 27 ? 3 : 2) ? (u < 0 ? wh : s1) : undefined);
  /* the lanyard: one wide loop, up from the clip and over the top */
  face(v, x, y, z, -15, 15, 29, 43, -2, 0, (u, h) => { const outer = h <= 36 ? 3 + (h - 29) * 1.45 : 13.2 * Math.sqrt(Math.max(0, 1 - ((h - 36) / 7.4) ** 2)), au = Math.abs(u), inner = h < 32 ? -1 : outer - 4.2; if (au > outer || au < inner && h < 40) return; return h >= 40 || u < 0 ? (au > outer - 1.6 ? c(BLUE) : l1) : (au > outer - 1.6 ? c(PURPLE) : l2); });
};

P['p-wayfinding'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), wh = c(WHITE), gr = c(GREEN), gr2 = c(GREEN2), gr3 = c(GREEN3);
  v.ell(x, y, z, 13, 9, 4, (X, Y, Z) => Z < z ? undefined : X < x - 3 && Z > z + 1 ? gr3 : X > x + 6 ? gr2 : gr);
  v.cyl(x, y - 1, z, z + 41, 2.6, X => X < x ? w3 : w2); v.ell(x, y - 1, z + 42, 3.4, 3.4, 1.8, w1);
  const sign = (h, dir, from, to, main, hi, lo) => face(v, x, y, z, -29, 29, h - 6, h + 6, 1, 3, (u, hh) => {
    const a = u * dir, b = hh - h; if (a < from || a > to) return;
    const tip = a - (to - 8); if (tip > 0 ? Math.abs(b) > 6.5 * (1 - tip / 9) : Math.abs(b) > 4.6) return;
    if (Math.abs(b) <= 1 && a > from + 4 && a < to - 9) return wh;
    return b > 2.5 ? hi : b < -2.5 ? lo : main;
  });
  sign(35, 1, -10, 28, c(YEL2), c(YEL), c(ORANGE2)); sign(23, -1, -10, 28, c(TEAL), c(TEAL3), c(TEAL2)); sign(11, 1, -8, 24, c(RED), c(RED3), c(RED2));
};

P['p-kceil'] = (v, x, y, z, c) => {
  const w1 = c(WOOD), w2 = c(WOOD2), w3 = c(WOOD3), bk = c(DARKER), dk = c(DARK), gy = c(GREY), s2 = c(DGREY), red = c(RED), red2 = c(RED2), red3 = c(RED3), wh = c(WHITE);
  const wood = cx => (X) => X < x + cx - 3 ? w3 : X > x + cx + 3 ? w2 : w1;
  /* the stamp, resting on its own rubber */
  v.box(x - 27, y - 1, z, x - 3, y + 11, z + 2, red2); v.box(x - 28, y - 2, z + 3, x - 2, y + 12, z + 10, (X, Y, Z) => Z === z + 10 ? w3 : Z === z + 5 ? gy : X < x - 24 ? w1 : w2);
  v.cyl(x - 15, y + 5, z + 11, z + 14, 9, wood(-15), 5); v.cyl(x - 15, y + 5, z + 15, z + 23, 4.2, wood(-15));
  v.cyl(x - 15, y + 5, z + 24, z + 26, 6, c(YEL2)); v.ell(x - 15, y + 5, z + 34, 9, 9, 9, (X, Y, Z) => inE(X - x + 15, Z - z - 34, -3.5, 3.5, 2.6, 2.6) ? wh : wood(-15)(X));
  /* the ink pad: an open tin, lid standing up behind */
  v.box(x + 3, y - 6, z, x + 29, y + 12, z + 6, (X, Y, Z) => Z === z + 6 ? gy : X < x + 6 ? gy : Y === y + 12 && Z === z + 3 ? s2 : dk);
  v.box(x + 6, y - 3, z + 7, x + 26, y + 9, z + 8, (X, Y) => X < x + 13 && Y < y + 2 ? red3 : red);
  face(v, x, y, z, 3, 29, 7, 30, -9, -7, (u, h, d) => { const edge = u < 6 || u > 26 || h > 27; return edge ? (h > 27 || u < 6 ? gy : s2) : d > -8 ? (inE(u, h, 16, 17, 8, 8) && !inE(u, h, 16, 17, 5.6, 5.6) || (Math.abs(h - 17) <= 1 && Math.abs(u - 16) < 5) ? red : dk) : bk; });
};
})();
