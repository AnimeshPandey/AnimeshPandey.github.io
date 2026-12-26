// The garden around the pond: raked gravel, bamboo leaf shadow and sumi ink. Decoration only.
(function () {
  'use strict';
  var root = document.documentElement, page = document.getElementById('page') || document.body, TAU = Math.PI * 2;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  var Z = {
    rgb: function (c) { px.fillStyle = '#808080'; px.fillStyle = c || '#808080'; px.fillRect(0, 0, 1, 1); var d = px.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; },
    tok: function (n) { return Z.rgb(getComputedStyle(root).getPropertyValue(n).trim()); },
    lum: function (v) { return v[0] * .299 + v[1] * .587 + v[2] * .114; },
    mix: function (a, b, k) { return [a[0] + (b[0] - a[0]) * k | 0, a[1] + (b[1] - a[1]) * k | 0, a[2] + (b[2] - a[2]) * k | 0]; },
    css: function (v, a) { return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + (a == null ? 1 : a) + ')'; },
    rng: function (s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
    dpr: function () { return Math.min(2, devicePixelRatio || 1); }
  };
  var C = {}, forced = matchMedia('(forced-colors: active)');
  // Canvas pixels ignore forced colours, so everything redraws as ink line in the system colours.
  function colours() {
    var fc = forced.matches, g = fc ? Z.rgb('Canvas') : Z.tok('--bg'), i = fc ? Z.rgb('CanvasText') : Z.tok('--ink'), p = Z.tok('--arabic'), lit = Z.lum(g) >= Z.lum(i);
    C = { g: g, i: i, p: p, lit: lit, plain: fc || Math.abs(Z.lum(p) - Z.lum(g)) < 40 };
  }
  var themed = [];
  function onTheme(cb) { themed.push(cb); }
  function recolour() { colours(); themed.forEach(function (f) { f(); }); }
  new MutationObserver(recolour).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
  forced.addEventListener('change', recolour);
  function seen(el, cb, margin) {
    var io = new IntersectionObserver(function (en) { if (!en[en.length - 1].isIntersecting) return; io.disconnect(); cb(); }, { rootMargin: margin });
    io.observe(el);
  }

  /* A · Dry garden: a bed of raked gravel opens each section; a mouse can rake it. */
  var A = (function () {
    var LX = -.56, LY = -.66, beds = [], q = [], busy = false, K = {};
    function tones() {
      var g = C.g, i = C.i, lit = C.lit;
      K.sand = lit ? Z.mix(g, i, .09) : Z.mix(g, i, .13);
      K.hi = lit ? Z.mix(K.sand, [255, 255, 255], .75) : Z.mix(K.sand, i, .3);
      K.lo = lit ? Z.mix(K.sand, i, .3) : Z.mix(K.sand, [0, 0, 0], .55);
      K.st = Z.mix(g, i, lit ? .34 : .4);
      K.moss = C.plain ? K.st : Z.mix(Z.mix(C.p, K.st, .62), lit ? i : g, .25);
    }
    function hash(x, y) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
    function vnoise(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - .5;
    }
    function prof(t) { return Math.pow(Math.sin(Math.PI * (t - Math.floor(t))), .7); }
    function layout(b) {
      if (b.rest) return rest(b);
      var r = Z.rng(b.i * 7919 + 3), W = b.W, H = b.H, side = b.i % 2 ? .2 : .8, n = [3, 1, 2, 3, 2, 1, 3][b.i % 7];
      var R = Math.min(H * .34, 30), x0 = W * (side + (r() - .5) * .08), y0 = H * .5, dir = side > .5 ? -1 : 1;
      var spots = [[0, 0, 1], [dir * 1.55, .28, .56], [-dir * 1.25, .42, .38]];
      b.s = H < 70 ? 6 : 7.5; b.seed = r() * 100;
      b.stones = spots.slice(0, n).map(function (s) { return { x: x0 + s[0] * R, y: y0 + s[1] * R, r: R * s[2], e: .66 + r() * .16, a: (r() - .5) * .5, n: [r() * TAU, r() * TAU, r() * TAU] }; });
    }
    // The last bed: the Buddha sits in meditation on a lotus and plinth where the path ends.
    // Units are the knee width K; y runs down from the top of the ushnisha (legs end at 1.25, plinth at 1.515).
    // Part: [group, x, y, rx, ry, slab, crown, bevel, tilt, roundness, rx at the bottom, blend]
    var BODY = [
      ['head', 0, .075, .085, .07, .018, .05, .03, 0, 2, 0, .04], ['head', 0, .235, .13, .15, .04, .05, .045, 0, 2, .115, .04], ['head', 0, .41, .085, .05, .05, .02, .03, 0, 2, 0, .04],
      ['ear', -.14, .285, .022, .1, .03, .012, .012, -.05, 2, .032], ['ear', .14, .285, .022, .1, .03, .012, .012, .05, 2, .032],
      ['body', 0, .5, .35, .09, .05, .03, .04, 0, 2, 0, .05], ['body', 0, .76, .31, .3, .055, .035, .03, 0, 2.6, .36, .05],
      ['armL', -.3, .74, .07, .24, .07, .02, .03, .1], ['armL', -.22, 1, .13, .05, .085, .015, .025, .18],
      ['armR', .3, .74, .07, .24, .07, .02, .03, -.1], ['armR', .22, 1, .13, .05, .085, .015, .025, -.18],
      ['hand', 0, 1.025, .15, .052, .1, .015, .02],
      ['leg', 0, 1.155, .5, .095, .07, .02, .03, 0, 2.8], ['leg', -.4, 1.16, .12, .085, .075, .02, .03], ['leg', .4, 1.16, .12, .085, .075, .02, .03],
      ['plinth', 0, 1.44, .55, .075, .045, .006, .02, 0, 5],
      ['moss', 0, 1.515, .74, .05, .012, .006, .03]];
    var pk; for (pk = 0; pk < 6; pk++) BODY.push(['back' + pk, -.375 + pk * .15, 1.29, .02, .055, .035, .008, .012, 0, 2, .07]);
    for (pk = 0; pk < 7; pk++) BODY.push(['petal' + pk, -.45 + pk * .15, 1.31, .02, .065, .05, .012, .014, (pk - 3) * .04, 2, .085]);
    // Chisel cuts as [depth, width, points] in K: a steep wall toward the light, a long one away from it.
    var CUTS = [[.006, .018, [[-.1, .198], [-.06, .188], [-.025, .195]]], [.006, .018, [[.025, .195], [.06, .188], [.1, .198]]],
      [.006, .01, [[-.092, .232], [-.06, .24], [-.028, .233]]], [.006, .01, [[.028, .233], [.06, .24], [.092, .233]]],
      [.004, .01, [[-.028, .318], [0, .321], [.028, .318]]], [.004, .012, [[-.07, .395], [0, .402], [.07, .395]]],
      [.012, .022, [[-.14, .44], [-.11, .55], [0, .615], [.11, .55], [.14, .44]]]];
    for (pk = 0; pk < 4; pk++) CUTS.push([.009, .026, [[-.21 - pk * .015, .6 + pk * .075], [-.1, .68 + pk * .08], [0, .7 + pk * .08], [.1, .68 + pk * .08], [.21 + pk * .015, .6 + pk * .075]]]);
    for (pk = 0; pk < 3; pk++) CUTS.push([.008, .022, [[-.44, 1.11 + pk * .035], [-.18, 1.16 + pk * .03], [.18, 1.16 + pk * .03], [.44, 1.11 + pk * .035]]]);
    var loop = []; for (pk = 0; pk <= 12; pk++) loop.push([Math.cos(pk / 12 * TAU) * .045, .99 + Math.sin(pk / 12 * TAU) * .016]);
    CUTS.push([.006, .012, loop], [.005, .012, [[-.12, 1.038], [0, 1.045], [.12, 1.038]]]);
    [-1, 1].forEach(function (s) {
      CUTS.push([.008, .02, [[s * .3, .62], [s * .36, .72]]], [.008, .02, [[s * .3, .72], [s * .37, .83]]], [.007, .018, [[s * .18, .98], [s * .3, 1.0]]]);
    });
    var LX = -.45, LY = -.55, LZ = .7, LD = Math.hypot(LX, LY), SX = LX / LD, SY = LY / LD, RISE = LZ / LD * .85;
    function rest(b) {
      var W = b.W, H = b.H, T = H * .43, K = T / 1.53, cx = W * .62, yB = H * .86, k;
      b.s = 7.5; b.seed = 4;
      b.f = { F: K, fh: T, cx: cx, top: yB - 1.515 * K, yB: yB, yH: yB - .78 * K };
      b.stones = [{ x: cx, y: yB - K * .03, r: K * .64, e: .3, a: 0, n: [0, 0, 0], hid: true }];
      // Stepping stones come in from the left and stop a stone short of the plinth.
      for (k = 0; k < 4; k++) b.stones.push({ x: cx - K * (1.12 + k * .5), y: yB + K * (.07 + k * .035), r: K * (.16 - k * .01), e: .36, a: (k % 2 ? .12 : -.1), n: [k, k * 2 + 1, 3 - k], flat: true });
    }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function smax(a, b, k) { var m = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + m * m * m * k / 6; }
    function fig(t) {
      var f = t.f, d = t.d, F = f.F * d, ox = f.cx * d, oy = f.top * d;
      f.P = BODY.map(function (q) {
        var r = q[8] || 0;
        return { g: q[0], x: ox + q[1] * F, y: oy + q[2] * F, rx: q[3] * F, ry: q[4] * F, s: q[5] * F, c: q[6] * F, b: q[7] * F, ca: Math.cos(r), sa: Math.sin(r), r: r, p: q[9] || 2, rb: (q[10] || 0) * F, k: (q[11] || .02) * F, m: Math.max(q[3], q[10] || 0, q[4]) * F * 1.05 };
      });
      f.C = CUTS.map(function (c) {
        var p = c[2].map(function (q) { return [ox + q[0] * F, oy + q[1] * F]; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, w = c[1] * F;
        p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
        return { p: p, d: c[0] * F, w: w, box: [x0 - w, y0 - w, x1 + w, y1 + w] };
      });
      f.ox = ox; f.oy = oy; f.Fd = F;
      f.x0 = Math.floor(ox - .78 * F); f.y0 = Math.floor(oy - .01 * F); f.bw = Math.ceil(1.56 * F); f.bh = Math.ceil(1.6 * F);
      var n = f.bw * f.bh;
      f.h = new Float32Array(n); f.a = new Float32Array(n); f.m = new Uint8Array(n); f.row = 0; f.sr = 0;
    }
    // One part's height: a slab with a weathered bevel, crowned a little; returns -1 outside.
    function part(q, X, Y) {
      var u = X - q.x, v = Y - q.y, e;
      part.t = -9;
      if (Math.abs(u) > q.m || Math.abs(v) > q.m) return -1;
      if (q.r) { e = u * q.ca + v * q.sa; v = -u * q.sa + v * q.ca; u = e; }
      var rx = q.rb ? q.rx + (q.rb - q.rx) * clamp((v / q.ry + 1) / 2) : q.rx, au = Math.abs(u) / rx, av = Math.abs(v) / q.ry, r, g;
      if (au > 1.1 || av > 1.1) return -1;
      if (q.p === 2) { r = Math.sqrt(au * au + av * av); g = Math.sqrt(au * au / (rx * rx) + av * av / (q.ry * q.ry)) / (r || 1); }
      else { r = Math.pow(Math.pow(au, q.p) + Math.pow(av, q.p), 1 / q.p); g = 1 / Math.min(rx, q.ry); }
      var t = g > 1e-9 ? (1 - r) / g : Math.min(rx, q.ry);
      part.t = t;
      if (t <= 0) return -1;
      var s = t >= q.b ? 1 : 1 - (1 - t / q.b) * (1 - t / q.b);
      return q.s * s + q.c * Math.max(0, 1 - r * r);
    }
    function cut(c, X, Y) {
      if (X < c.box[0] || X > c.box[2] || Y < c.box[1] || Y > c.box[3]) return 0;
      var best = 1e9, sd = 0, j, a, b, vx, vy, tt, ex, ey, dd, end = 1e9;
      for (j = 1; j < c.p.length; j++) {
        a = c.p[j - 1]; b = c.p[j]; vx = b[0] - a[0]; vy = b[1] - a[1];
        tt = clamp(((X - a[0]) * vx + (Y - a[1]) * vy) / (vx * vx + vy * vy)); ex = X - a[0] - vx * tt; ey = Y - a[1] - vy * tt; dd = ex * ex + ey * ey;
        if (dd < best) { best = dd; sd = (ex * -vy + ey * vx) * ((-vy * SX + vx * SY) > 0 ? 1 : -1); }
      }
      best = Math.sqrt(best);
      var w = sd > 0 ? 1.3 : c.w;
      if (best >= w) return 0;
      a = c.p[0]; b = c.p[c.p.length - 1];
      end = Math.min(Math.hypot(X - a[0], Y - a[1]), Math.hypot(X - b[0], Y - b[1]));
      return c.d * (1 - best / w) * (1 - best / w) * clamp(end / (c.w * 1.5));
    }
    // Plain max between groups with a seam where two surfaces meet; smooth joins inside a group.
    function carve(f, X, Y, i) {
      var F = f.Fd, P = f.P, k, q, h, a = 0, gh = {}, nx = (X - f.ox) / F, ny = (Y - f.oy) / F, face = Math.abs(nx) < .13 && ny > .14 && ny < .39;
      var wa = F * .006 * (face ? .3 : 1), wx = X + wa * vnoise(nx * 7, ny * 7), wy = Y + wa * vnoise(nx * 7 + 19, ny * 7 + 4);
      for (k = 0; k < P.length; k++) {
        q = P[k];
        var rough = q.g === 'plinth' ? F * .012 * vnoise(nx * 22, ny * 22) : q.g === 'moss' ? F * .02 * vnoise(nx * 30, ny * 30) : 0;
        h = part(q, wx + rough, wy + rough * .6);
        if (part.t > -.5) a = Math.max(a, clamp(part.t + .5));
        if (h < 0) continue;
        gh[q.g] = gh[q.g] === undefined ? h : smax(gh[q.g], h, q.k);
      }
      f.a[i] = a;
      if (!a) return 0;
      var h1 = 0, h2 = -1, g1 = '';
      for (k in gh) { h = gh[k]; if (h > h1) { h2 = h1; h1 = h; g1 = k; } else if (h > h2) h2 = h; }
      f.m[i] = g1 === 'moss' ? 2 : face ? 1 : 0;
      if (h2 > 0) h1 -= F * .01 * Math.exp(-(h1 - h2) * (h1 - h2) / (F * F * .00002));
      if (g1 === 'head' && ny < .155 + .9 * nx * nx) {
        var cs = Math.max(3, F * .018), gx = X / cs, gy = Y / (cs * .866), row = Math.floor(gy), off = row & 1 ? .5 : 0, cx = (Math.floor(gx - off) + .5 + off) * cs, cy = (row + .5) * cs * .866;
        var dd = Math.hypot(X - cx, Y - cy) / (cs * .5);
        h1 += F * .004 + (dd < 1 ? F * .0045 * (1 - dd * dd) * (.8 + .4 * hash(cx | 0, cy | 0)) : 0);
        f.m[i] = 3;
      }
      if (face) {
        var nr = ny > .2 && ny < .292 ? F * .014 * clamp(1 - Math.abs(nx) / (.006 + (ny - .2) * .3)) * clamp((.292 - ny) / .02 + .3) : 0;
        h1 += nr - F * .006 * Math.exp(-(Math.pow((Math.abs(nx) - .06) / .035, 2) + Math.pow((ny - .225) / .02, 2)));
      }
      for (k = 0; k < f.C.length; k++) h1 -= cut(f.C[k], X, Y);
      return h1 + F * .003 * (vnoise(nx * 60, ny * 60) + .5 * vnoise(nx * 140 + 7, ny * 140)) * (face ? .4 : 1);
    }
    function blur(src, w, hh, R) {
      var T = new Float32Array(w * hh), B = new Float32Array(w * hh), n = 2 * R + 1, x, y, s;
      for (y = 0; y < hh; y++) { for (s = 0, x = -R; x <= R; x++) s += src[y * w + Math.min(w - 1, Math.max(0, x))]; for (x = 0; x < w; x++) { T[y * w + x] = s / n; s += src[y * w + Math.min(w - 1, x + R + 1)] - src[y * w + Math.max(0, x - R)]; } }
      for (x = 0; x < w; x++) { for (s = 0, y = -R; y <= R; y++) s += T[Math.min(hh - 1, Math.max(0, y)) * w + x]; for (y = 0; y < hh; y++) { B[y * w + x] = s / n; s += T[Math.min(hh - 1, y + R + 1) * w + x] - T[Math.max(0, y - R) * w + x]; } }
      return B;
    }
    // Theme-free channels: occlusion at three radii, rain stains under ledges, lichen spots.
    function cavity(f) {
      var w = f.bw, hh = f.bh, H = f.h, F = f.Fd, x, y, i, r = Z.rng(31);
      f.B1 = blur(blur(H, w, hh, Math.max(1, Math.round(F * .008))), w, hh, Math.max(1, Math.round(F * .008)));
      f.B2 = blur(H, w, hh, Math.max(2, Math.round(F * .025)));
      f.B3 = blur(H, w, hh, Math.max(4, Math.round(F * .075)));
      var S = f.S = new Float32Array(w * hh);
      for (x = 0; x < w; x++) for (y = 1; y < hh; y++) { i = y * w + x; S[i] = f.a[i] ? S[i - w] * .975 + Math.max(0, H[i - w] - H[i] - F * .004) / F * 6 : 0; }
      f.L = [];
      for (i = 0; i < 400 && f.L.length < 9; i++) {
        x = r() * w | 0; y = r() * hh | 0; var j = y * w + x;
        if (f.a[j] < 1 || f.m[j] === 1 || f.m[j] === 2 || y < 2 || H[j] - H[j - 2 * w] < F * .002) continue;
        f.L.push([x, y, Math.max(1.5, F * (.006 + r() * .012)), r() * TAU]);
      }
      f.cv = document.createElement('canvas'); f.cv.width = w; f.cv.height = hh; f.img = f.cv.getContext('2d').createImageData(w, hh);
      var Lt = C.lit ? [255, 255, 255] : C.i, Dk = C.lit ? C.i : [0, 0, 0], st = C.lit ? Z.mix(C.g, C.i, .4) : Z.mix(C.g, C.i, .42), mo = Z.mix(K.moss, st, .3);
      f.K = { sd: Z.mix(st, Dk, .42), ht: Z.mix(st, Dk, .14), st: st, lt: Z.mix(st, Lt, .2), ac: Z.mix(st, Dk, .62), ml: Z.mix(mo, Lt, .12), md: Z.mix(mo, Dk, .45), li: Z.mix(Z.mix(st, Lt, .45), K.moss, .2), warm: Z.mix(st, [120, 92, 60], .18), rim: Z.mix(st, Lt, .55) };
    }
    // Lights are modelled, shadows stay one flat family; creases carry the darkest accents.
    function paintFig(t, y0, y1) {
      var f = t.f, w = f.bw, hh = f.bh, H = f.h, A = f.a, M = f.m, F = f.Fd, d = t.d, p = f.img.data, k = f.K, x, y, i, o, j;
      for (y = y0; y < y1; y++) for (x = 0; x < w; x++) {
        i = y * w + x; o = i * 4; if (!A[i]) continue;
        var c1 = (f.B1[i] - H[i]) / (F * .006), c2 = (f.B2[i] - H[i]) / (F * .02), c3 = (f.B3[i] - H[i]) / (F * .05);
        var e = Math.max(1, Math.round(d)), edge = A[i] > .5 && (A[i - e] < .5 || A[i + e] < .5 || A[i - e * w] < .5 || A[i + e * w] < .5);
        if (C.plain) {
          var q = edge ? C.i : Z.mix(C.g, C.i, clamp((c1 - .5) * 1.2) * (M[i] === 3 ? .35 : 1));
          p[o] = q[0]; p[o + 1] = q[1]; p[o + 2] = q[2]; p[o + 3] = (edge ? 1 : A[i]) * 255; continue;
        }
        var nx = H[i - (x > 0)] - H[i + (x < w - 1)], ny = H[i - (y > 0) * w] - H[i + (y < hh - 1) * w], l = Math.sqrt(nx * nx + ny * ny + 4);
        var lam = Math.max(0, (LX * nx + LY * ny + 2 * LZ) / l), sh = 1, sx = x, sy = y, hr = H[i];
        for (j = 1; j <= 20 && lam > 0; j++) {
          sx += SX * 1.6; sy += SY * 1.6; hr += RISE * 1.6;
          if (sx < 0 || sy < 0 || sx >= w - 1 || sy >= hh - 1) break;
          var hs = H[(sy | 0) * w + (sx | 0)];
          if (hs > hr) sh = Math.min(sh, clamp(1 - (hs - hr) / (F * .012)));
        }
        var ao = clamp(1 - .45 * clamp(c1) - .3 * clamp(c2) - .25 * clamp(c3)), key = lam * sh, sky = (.55 + .45 * 2 / l) * ao;
        var c = key < .22 ? Z.mix(k.ac, k.sd, clamp(sky * 1.25)) : Z.mix(k.sd, k.st, clamp((key - .22) / .53) * (.75 + .25 * ao));
        if (key > .75) c = Z.mix(k.st, k.lt, clamp((key - .75) / .25) * ao);
        if (c1 < -.6 && -ny / l > .1 && !edge) c = Z.mix(c, k.lt, clamp(-c1 - .6) * .3);
        var X = x / d, Y = y / d, up = -ny / l, m = 0;
        if (M[i] === 2) m = 1;
        else if (M[i] !== 1) m = clamp((up - .25) * 2.5 + clamp(c2) * .8) * clamp(vnoise(X * .11 + 7, Y * .11) * 3 + .35) * (M[i] === 3 ? .35 : .85);
        if (m > .04) {
          var mt = clamp(.35 + .9 * key * (.8 + .2 * vnoise(X * .9, Y * .9))), mc = Z.mix(k.md, k.ml, mt);
          c = Z.mix(c, mc, m > .55 ? 1 : (m - .04) / .51);
        }
        if (M[i] !== 2) {
          c = Z.mix(c, k.ac, clamp(f.S[i]) * .35 * clamp(vnoise(X * .6, 3) + .7));
          var lo = (y + f.y0) / F - (f.oy / F + 1.22);
          if (lo > 0) c = Z.mix(c, k.warm, clamp(lo * 3) * .5);
          var fl = hash(x, y + f.y0); if (fl > .985) c = Z.mix(c, k.ac, .18); else if (fl < .012) c = Z.mix(c, k.lt, .22);
          if (M[i] !== 1) for (j = 0; j < f.L.length; j++) {
            var L = f.L[j], dx = x - L[0], dy = y - L[1], rr = Math.hypot(dx, dy), lr = L[2] * (1 + .25 * Math.sin(5 * Math.atan2(dy, dx) + L[3]));
            if (rr < lr) c = Z.mix(c, k.li, (rr > lr - 1.2 ? .55 : .35));
          }
          if (!C.lit && edge && nx < 0 && ny < 0) c = Z.mix(c, k.rim, .5);
        }
        p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = A[i] * 255;
      }
    }
    function seat(t) {
      var g = t.g, f = t.f, F = f.F;
      if (!C.plain) {
        g.save(); g.translate(f.cx + F * .08, f.yB + F * .01); g.scale(1, .12);
        var sh = g.createRadialGradient(0, 0, 0, 0, 0, F * .78); sh.addColorStop(0, Z.css(K.lo, .55)); sh.addColorStop(1, Z.css(K.lo, 0));
        g.fillStyle = sh; g.fillRect(-F * .8, -F * .8, F * 1.6, F * 1.6); g.restore();
      }
      g.setTransform(1, 0, 0, 1, 0, 0); f.cv.getContext('2d').putImageData(f.img, 0, 0); g.drawImage(f.cv, f.x0, f.y0); g.setTransform(t.d, 0, 0, t.d, 0, 0);
      koro(t);
    }
    // The gravel plane recedes behind the figure and gives way to empty paper above its shoulders.
    function horizon(t) {
      var g = t.g, f = t.f, gr = g.createLinearGradient(0, f.yH - f.fh * .22, 0, f.yH + f.fh * .08);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
      g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, t.W, t.H); g.restore();
    }
    // A small stone incense burner at the plinth's front left, with one stick.
    function koro(t) {
      var g = t.g, f = t.f, F = f.F, x = f.cx - .66 * F, y = f.yB + .13 * F, w = .085 * F, h = .085 * F, P = new Path2D();
      var Lt = C.lit ? [255, 255, 255] : C.i, Dk = C.lit ? C.i : [0, 0, 0], st = C.plain ? C.g : K.st, gr;
      P.moveTo(x - w, y - h); P.lineTo(x + w, y - h); P.bezierCurveTo(x + w, y - h * .25, x + w * .55, y, x, y); P.bezierCurveTo(x - w * .55, y, x - w, y - h * .25, x - w, y - h); P.closePath();
      if (!C.plain) {
        g.save(); g.translate(x + w * .5, y); g.scale(1, .3); gr = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.6); gr.addColorStop(0, Z.css(K.lo, .5)); gr.addColorStop(1, Z.css(K.lo, 0)); g.fillStyle = gr; g.fillRect(-w * 2, -w * 2, w * 4, w * 4); g.restore();
        gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, Z.css(Z.mix(st, Lt, .3))); gr.addColorStop(.45, Z.css(st)); gr.addColorStop(1, Z.css(Z.mix(st, Dk, .45)));
        g.fillStyle = gr; g.fill(P);
      } else { g.fillStyle = Z.css(C.g); g.fill(P); g.strokeStyle = Z.css(C.i); g.lineWidth = 1.2; g.stroke(P); }
      g.beginPath(); g.ellipse(x, y - h, w, w * .3, 0, 0, TAU);
      g.fillStyle = Z.css(C.plain ? C.g : Z.mix(st, Lt, .45)); g.fill(); g.lineWidth = C.plain ? 1.2 : .8; g.strokeStyle = Z.css(C.plain ? C.i : Z.mix(st, Dk, .3)); g.stroke();
      var sx = x + w * .15, sy = y - h - w * .05, tx = x + w * .24, ty = sy - .2 * F;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(tx, ty); g.lineWidth = Math.max(.8, F * .008); g.lineCap = 'round'; g.strokeStyle = Z.css(C.plain ? C.i : Z.mix(st, Dk, .55)); g.stroke();
      g.beginPath(); g.arc(tx, ty, Math.max(.9, F * .007), 0, TAU); g.fillStyle = C.plain ? Z.css(C.i) : Z.css(Z.mix([214, 96, 38], st, C.lit ? .25 : .1)); g.fill();
      f.tip = [tx, ty];
    }
    // Incense smoke: one wisp drifting left, away from the face; the scroll breeze stirs it, then it stands still.
    function smoke(b) {
      var f = b.f, F = f.F, Hs = Math.max(20, f.tip[1] - (f.top + .3 * F)), L = f.tip[0] - .5 * F, T = f.tip[1] - Hs - 6;
      var c = b.sm || b.el.appendChild(document.createElement('canvas')), g = c.getContext('2d'), d = b.d, ph = 1.3, wind = 0, last = 0, raf = 0;
      c.className = 'smoke'; c.style.left = L + 'px'; c.style.top = T + 'px'; c.style.width = .75 * F + 'px'; c.style.height = Hs + 12 + 'px';
      c.width = Math.ceil(.75 * F * d); c.height = Math.ceil((Hs + 12) * d);
      var col = C.plain ? C.i : Z.mix(C.g, C.i, .5), top = C.plain ? .5 : C.lit ? .22 : .26;
      function draw() {
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, c.width, c.height); g.lineCap = 'round';
        [[0, 1], [.9, .55]].forEach(function (sd) {
          var px = f.tip[0] - L, py = f.tip[1] - T, k, u, x, y;
          for (k = 1; k <= 48; k++) {
            u = k / 48; if (sd[0] && u < .35) { px = f.tip[0] - L - Math.pow(u, 2) * .3 * F; py = f.tip[1] - T - u * Hs; continue; }
            y = f.tip[1] - T - u * Hs;
            x = f.tip[0] - L - u * u * .32 * F + (.025 + .06 * u) * F * (1 + wind * .4) * Math.sin(u * 6.5 + ph + sd[0]) * u + .012 * F * Math.sin(u * 15 + ph * 1.7 + sd[0] * 2);
            g.globalAlpha = (C.plain ? 1 : sd[1]) * top * Math.pow(1 - u, 1.3); g.lineWidth = C.plain ? .9 : .7 + u * 2.4; g.strokeStyle = Z.css(col);
            g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
          }
        });
        g.globalAlpha = 1;
      }
      function stir(dd) { wind = Math.min(2.5, wind + dd * .004); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      function frame(now) {
        if (b.stir !== stir) return;
        var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
        wind *= Math.exp(-dt * 1.1); ph += dt * (.5 + wind * .9); draw();
        raf = wind > .02 ? requestAnimationFrame(frame) : 0;
      }
      draw(); b.stir = stir;
      if (!b.sm) { var sy = scrollY; addEventListener('scroll', function () { var dd = Math.abs(scrollY - sy); sy = scrollY; if (!C.plain && !still) b.stir(dd); }, { passive: true }); }
      b.sm = c;
    }
    function ringD(b, x, y) {
      var best = 1e9, k, s, dx, dy, ca, sa, u, v;
      for (k = 0; k < b.stones.length; k++) {
        s = b.stones[k]; if (s.flat) continue; dx = x - s.x; dy = y - s.y; ca = Math.cos(s.a); sa = Math.sin(s.a);
        u = dx * ca + dy * sa; v = (-dx * sa + dy * ca) / s.e;
        best = Math.min(best, Math.sqrt(u * u + v * v) - s.r * 1.18);
      }
      return best;
    }
    function shadowAt(b, x, y) {
      var f = 0, k, s, dx, dy;
      for (k = 0; k < b.stones.length; k++) {
        s = b.stones[k]; dx = (x - s.x - s.r * .28) / (s.r * 1.12); dy = (y - s.y - s.r * .4) / (s.r * s.e * 1.12);
        f = Math.max(f, Math.exp(-Math.pow(Math.max(0, Math.sqrt(dx * dx + dy * dy) - .55), 2) * 6));
      }
      return f;
    }
    function height(b, x, y) {
      var D = ringD(b, x, y), t = D < 4 * b.s ? D / b.s : (y + Math.sin(x * .004 + b.seed) * 2.4) / b.s;
      return prof(t) + .14 * vnoise(x * .85, y * .85) + .08 * vnoise(x * .23 + b.seed, y * .23);
    }
    function shade(b, x0, y0, x1, y1) {
      var d = b.d, w = b.cw, h = b.ch, img = b.g.getImageData(x0, y0, x1 - x0, y1 - y0), p = img.data, Hf = b.h, x, y, i, o = 0;
      for (y = y0; y < y1; y++) for (x = x0; x < x1; x++, o += 4) {
        i = y * w + x;
        var nx = (Hf[i - (x > 0)] - Hf[i + (x < w - 1)]) * 1.35 * d, ny = (Hf[i - (y > 0) * w] - Hf[i + (y < h - 1) * w]) * 1.35 * d;
        var s = .6 + (nx * LX + ny * LY) * .42, c, k;
        if (C.plain) { c = Hf[i] < .3 && s < .62 ? C.i : C.g; } else {
          s -= b.sh[i] * .2;
          if (s < .6) { k = Math.max(0, s / .6); c = Z.mix(K.lo, K.sand, k); } else { k = Math.min(1, (s - .6) / .4); c = Z.mix(K.sand, K.hi, k); }
        }
        p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = 255;
      }
      b.g.putImageData(img, x0, y0);
    }
    function rockPath(k, x, y) {
      var P = new Path2D(), i, a, r, ca = Math.cos(k.a), sa = Math.sin(k.a), u, v;
      for (i = 0; i <= 48; i++) {
        a = i * TAU / 48; r = k.r * (1 + .07 * Math.sin(2 * a + k.n[0]) + .06 * Math.sin(3 * a + k.n[1]) + .035 * Math.sin(4 * a + k.n[2]) + .015 * Math.sin(7 * a + k.n[0]));
        u = Math.cos(a) * r; v = Math.sin(a) * r * k.e; P[i ? 'lineTo' : 'moveTo'](x + u * ca - v * sa, y + u * sa + v * ca);
      }
      P.closePath(); return P;
    }
    function blob(cx, x, y, r, col, a) {
      var g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Z.css(col, a)); g.addColorStop(1, Z.css(col, 0));
      cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function stones(b) {
      var cx = b.g, Lt = C.lit ? [255, 255, 255] : C.i, Dk = C.lit ? C.i : [0, 0, 0], st = K.st, hl = Z.mix(st, Lt, .26), dk = Z.mix(st, Dk, .34), rr = Z.rng(b.i * 31 + 7);
      b.stones.slice().sort(function (p, s) { return p.y - s.y; }).forEach(function (k) {
        if (k.hid) return;
        var x = k.x, y = k.y, r = k.r, P = rockPath(k, x, y), i, g;
        cx.save(); cx.shadowColor = Z.css(K.lo, C.lit ? .55 : .7); cx.shadowBlur = 3 * b.d; cx.shadowOffsetX = b.d; cx.shadowOffsetY = 1.6 * b.d;
        cx.fillStyle = Z.css(C.plain ? C.g : st); cx.fill(P); cx.restore();
        if (C.plain) { cx.strokeStyle = Z.css(C.i); cx.lineWidth = 1.2; cx.stroke(P); return; }
        cx.save(); cx.clip(P);
        g = cx.createRadialGradient(x - r * .35, y - r * .4 * k.e, r * .05, x + r * .1, y + r * .1, r * 1.2);
        g.addColorStop(0, Z.css(hl)); g.addColorStop(.55, Z.css(st)); g.addColorStop(1, Z.css(dk)); cx.fillStyle = g; cx.fill(P);
        if (r > 14) { var cy0 = y - r * .1 * k.e, cr = new Path2D(); cr.moveTo(x - r * .95, cy0 + r * .2 * k.e); cr.bezierCurveTo(x - r * .3, cy0 - r * .05, x + r * .2, cy0 + r * .3 * k.e, x + r, cy0 + r * .05); cx.lineWidth = .9; cx.strokeStyle = Z.css(dk, .5); cx.stroke(cr); cx.translate(0, 1); cx.strokeStyle = Z.css(hl, .35); cx.lineWidth = .6; cx.stroke(cr); cx.translate(0, -1); }
        for (i = 0; i < 9; i++) blob(cx, x + (rr() - .5) * r * 1.4, y + (rr() - .5) * r * k.e * 1.4, r * (.25 + rr() * .3), rr() < .5 ? hl : dk, .16);
        blob(cx, x + r * .55, y + r * .5 * k.e, r * .55, Lt, C.lit ? .18 : .07);
        for (i = 0; i < r * 1.4; i++) { var a = rr() * TAU, dd = Math.sqrt(rr()) * r * .9; cx.fillStyle = Z.css(rr() < .5 ? dk : hl, .25); cx.fillRect(x + Math.cos(a) * dd, y + Math.sin(a) * dd * k.e, .8, .8); }
        if (r > 14) {
          var cap = new Path2D(P); cap.addPath(rockPath(k, x - r * .06, y + r * .3 * k.e)); cx.clip(cap, 'evenodd');
          g = cx.createLinearGradient(x, y - r * k.e, x, y - r * .35 * k.e);
          g.addColorStop(0, Z.css(Z.mix(K.moss, Lt, .1), .32)); g.addColorStop(1, Z.css(K.moss, .12)); cx.fillStyle = g; cx.fill(P);
          for (i = 0; i < r * 3; i++) { var ma = rr() * TAU, md = r * (.6 + rr() * .45); cx.fillStyle = Z.css(rr() < .5 ? Z.mix(K.moss, Lt, .3) : Z.mix(K.moss, Dk, .3), .3); cx.beginPath(); cx.arc(x + Math.cos(ma) * md, y + Math.sin(ma) * md * k.e, .5 + rr() * .9, 0, TAU); cx.fill(); }
        }
        cx.restore();
        cx.save(); cx.clip(P); blob(cx, x - r * .38, y - r * .44 * k.e, r * .3, Lt, C.lit ? .18 : .08); cx.restore();
        cx.strokeStyle = Z.css(dk, .45); cx.lineWidth = .7; cx.stroke(P);
      });
    }
    function grains(b) {
      if (C.plain) return;
      var cx = b.g, r = Z.rng(b.i * 13 + 1), n = b.W * b.H / 20 | 0, i, x, y, z, t;
      for (i = 0; i < n; i++) {
        x = r() * b.W; y = r() * b.H; if (ringD(b, x, y) < -b.s * .1) continue;
        z = .45 + r() * r() * 1.1; t = r();
        cx.fillStyle = Z.css(K.lo, .35); cx.beginPath(); cx.arc(x + z * .35, y + z * .45, z, 0, TAU); cx.fill();
        cx.fillStyle = Z.css(t < .5 ? Z.mix(K.sand, K.hi, .6) : t < .85 ? K.sand : Z.mix(K.sand, K.lo, .5)); cx.beginPath(); cx.arc(x, y, z, 0, TAU); cx.fill();
      }
    }
    // Baked in slices of about 8 ms, one bed at a time, so nothing blocks the page.
    function bake(b, done) {
      var r = b.el.getBoundingClientRect(), d = Z.dpr(), id = ++b.gen;
      var t = { i: b.i, W: Math.round(r.width), H: Math.round(r.height), d: d, rest: b.rest };
      if (!t.W || !t.H) return done();
      layout(t);
      t.cw = Math.round(t.W * d); t.ch = Math.round(t.H * d);
      var oc = document.createElement('canvas'); oc.width = t.cw; oc.height = t.ch;
      t.g = oc.getContext('2d', { willReadFrequently: true }); t.h = new Float32Array(t.cw * t.ch); t.sh = new Float32Array(t.cw * t.ch);
      var y = 0, y2 = 0;
      (function step() {
        if (id !== b.gen) return done();
        var t0 = performance.now(), x, i;
        for (; y < t.ch && performance.now() - t0 < 8; y++) for (x = 0, i = y * t.cw; x < t.cw; x++, i++) { t.h[i] = height(t, x / d, y / d); t.sh[i] = shadowAt(t, x / d, y / d); }
        for (; y >= t.ch && y2 < t.ch && performance.now() - t0 < 8; y2 = Math.min(t.ch, y2 + 24)) shade(t, 0, y2, t.cw, Math.min(t.ch, y2 + 24));
        if (y2 < t.ch) return setTimeout(step, 0);
        var f = t.f;
        if (f) {
          if (!f.P) fig(t);
          for (; f.row < f.bh && performance.now() - t0 < 8; f.row++) for (x = 0, i = f.row * f.bw; x < f.bw; x++, i++) f.h[i] = carve(f, f.x0 + x + .5, f.y0 + f.row + .5, i);
          if (f.row < f.bh) return setTimeout(step, 0);
          if (!f.B1) cavity(f);
          for (; f.sr < f.bh && performance.now() - t0 < 8; f.sr += 8) paintFig(t, f.sr, Math.min(f.bh, f.sr + 8));
          if (f.sr < f.bh) return setTimeout(step, 0);
        }
        t.g.setTransform(d, 0, 0, d, 0, 0); grains(t); stones(t); if (f) { horizon(t); seat(t); } t.g.setTransform(1, 0, 0, 1, 0, 0);
        b.c.width = t.cw; b.c.height = t.ch;
        var g = b.c.getContext('2d', { willReadFrequently: true }); g.drawImage(oc, 0, 0);
        Object.assign(b, t, { g: g, done: true }); b.el.classList.add('on');
        if (f) smoke(b);
        done();
      })();
    }
    function want(b) { if (q.indexOf(b) < 0) q.push(b); if (!busy) pump(); }
    function pump() { var b = q[0]; busy = !!b; if (b) bake(b, function () { q.shift(); setTimeout(pump, 0); }); }
    function rake(b, p, s) {
      var d = b.d, w = b.s, R = w * 1.6, x0 = Math.max(0, Math.floor((Math.min(p[0], s[0]) - R) * d)), y0 = Math.max(0, Math.floor((Math.min(p[1], s[1]) - R) * d));
      var x1 = Math.min(b.cw, Math.ceil((Math.max(p[0], s[0]) + R) * d)), y1 = Math.min(b.ch, Math.ceil((Math.max(p[1], s[1]) + R) * d));
      var vx = s[0] - p[0], vy = s[1] - p[1], L = Math.hypot(vx, vy) || 1, nx = -vy / L, ny = vx / L, x, y;
      if (x1 <= x0 || y1 <= y0) return;
      for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
        var X = x / d, Y = y / d, t = Math.max(0, Math.min(1, ((X - p[0]) * vx + (Y - p[1]) * vy) / (L * L))), ex = X - p[0] - vx * t, ey = Y - p[1] - vy * t;
        var k = Math.min(1, Math.max(0, (R - Math.hypot(ex, ey)) / (w * .4)));
        if (!k || ringD(b, X, Y) < 0) continue;
        var i = y * b.cw + x;
        b.h[i] += (prof((ex * nx + ey * ny) / w + .5) + .1 * vnoise(X * .85, Y * .85) - b.h[i]) * k;
      }
      var m = Math.ceil(2 * d);
      shade(b, Math.max(0, x0 - m), Math.max(0, y0 - m), Math.min(b.cw, x1 + m), Math.min(b.ch, y1 + m));
      b.g.setTransform(d, 0, 0, d, 0, 0); stones(b); b.g.setTransform(1, 0, 0, 1, 0, 0);
    }
    return function () {
      tones();
      document.querySelectorAll('.bed').forEach(function (el, i) {
        var c = el.appendChild(document.createElement('canvas')), b = { i: i, el: el, c: c, gen: 0, last: null, w: 0, rest: el.classList.contains('rest') };
        beds.push(b);
        if (!b.rest) c.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || !b.done) return; c.setPointerCapture(e.pointerId); b.last = pt(e); e.preventDefault(); });
        c.addEventListener('pointermove', function (e) { if (!b.last) return; var p = pt(e); if (Math.hypot(p[0] - b.last[0], p[1] - b.last[1]) < 2) return; rake(b, b.last, p); b.last = p; });
        ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { b.last = null; }); });
        function pt(e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
        seen(el, function () { b.live = true; want(b); }, '400px 0px');
        new ResizeObserver(function () { var w = el.clientWidth; if (w === b.w) return; b.w = w; if (b.live) want(b); }).observe(el);
      });
      onTheme(function () { tones(); beds.forEach(function (b) { if (b.live) want(b); }); });
    };
  })();

  /* B · Leaf shadow: bamboo outside an unseen window; a breeze stirs it when you scroll, then it settles. */
  var B = (function () {
    var L = [], W = 0, H = 0, S = .5, br = [], wind = 0, sy = scrollY, last = 0, raf = 0, K = {};
    function tones() {
      K.sh = C.lit ? Z.mix(C.i, [24, 40, 64], .35) : Z.mix(C.g, [0, 0, 0], .6);
      K.moon = C.lit ? null : Z.mix(C.i, [190, 210, 255], .25);
      K.a = C.lit ? [.17, .1] : [.1, .07];
      root.classList.toggle('kb-off', C.plain);
    }
    function leaf(r, len) { return { len: len, w: len * (.12 + r() * .04), ph: r() * TAU, f: 1.4 + r() * 1.6 }; }
    function fan(r, k) {
      var n = 3 + (r() * 4 | 0), lv = [], j, sc = W < 700 ? .72 : 1;
      for (j = 0; j < n; j++) { var l = leaf(r, (40 + r() * 38) * sc); l.a = (j / (n - 1 || 1) - .5) * (1.3 + r() * .5) + (r() - .5) * .2; lv.push(l); }
      return { len: (16 + r() * 34) * sc * k, a: (r() < .5 ? -1 : 1) * (.5 + r() * .5), leaves: lv };
    }
    function grow() {
      var r = Z.rng(11), n, k, b, base = Math.max(W, H * .9);
      br = [];
      [[.7, 0, .6], [.95, 1, .8], [1.05, 0, .5], [.82, 1, .42], [.6, 1, .3]].forEach(function (s) {
        b = { x: W * s[0], y: -14, len: base * s[2] * (W < 700 ? .85 : 1), a: .45 + r() * .3 + (s[0] > .9 ? .25 : 0), depth: s[1], ph: r() * TAU, nodes: [] };
        n = Math.max(4, Math.round(b.len / 46));
        for (k = 1; k <= n; k++) b.nodes.push({ t: k / n, kink: (r() - .5) * .2, twig: k / n > .25 && (k % 2 || r() < .3) ? fan(r, 1) : null });
        b.nodes[n - 1].twig = fan(r, .2);
        br.push(b);
      });
    }
    function size() { W = innerWidth; H = innerHeight; L.forEach(function (c) { c.width = Math.ceil(W * S); c.height = Math.ceil(H * S); }); grow(); }
    function leafPath(g, x, y, ang, l) {
      var c = Math.cos(ang), s = Math.sin(ang), len = l.len, w = l.w;
      function P(u, v) { return [x + c * u - s * v, y + s * u + c * v]; }
      var a = P(0, 0), b = P(len * .28, w * .55), d = P(len * .62, w * .42), e = P(len, 0), f = P(len * .62, -w * .38), h = P(len * .28, -w * .5);
      g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], (b[0] + d[0]) / 2, (b[1] + d[1]) / 2); g.quadraticCurveTo(d[0], d[1], e[0], e[1]);
      g.quadraticCurveTo(f[0], f[1], (f[0] + h[0]) / 2, (f[1] + h[1]) / 2); g.quadraticCurveTo(h[0], h[1], a[0], a[1]);
    }
    function draw(t) {
      L.forEach(function (c, depth) {
        var g = c.getContext('2d');
        g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H);
        // Moonlight: a soft wash with the far leaves cut out; near leaves are drawn in the ground colour over it.
        if (K.moon && depth) {
          var rg = g.createRadialGradient(W * .92, -H * .05, 0, W * .92, -H * .05, Math.max(W, H) * .95);
          rg.addColorStop(0, Z.css(K.moon, K.a[0])); rg.addColorStop(.6, Z.css(K.moon, K.a[0] * .45)); rg.addColorStop(1, Z.css(K.moon, 0)); g.fillStyle = rg; g.fillRect(0, 0, W, H);
          g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
        } else g.fillStyle = K.moon ? Z.css(C.g, .92) : Z.css(K.sh, K.a[depth]);
        g.beginPath();
        br.forEach(function (b) {
          if (b.depth !== depth) return;
          var sway = wind * (.03 * Math.sin(t * 2.2 + b.ph) + .012 * Math.sin(t * 3.7 + b.ph * 2));
          var x = b.x, y = b.y, a = b.a + sway + Math.PI / 2, step = b.len / b.nodes.length, px0, py0;
          b.nodes.forEach(function (nd) {
            a += nd.kink * .4 + sway * .5; px0 = x; py0 = y;
            x += Math.cos(a) * step; y += Math.sin(a) * step;
            var tw = Math.max(.6, 2.6 * (1 - nd.t)), nx = -Math.sin(a) * tw, ny = Math.cos(a) * tw;
            g.moveTo(px0 + nx, py0 + ny); g.lineTo(x + nx * .7, y + ny * .7); g.lineTo(x - nx * .7, y - ny * .7); g.lineTo(px0 - nx, py0 - ny); g.closePath();
            var tg = nd.twig;
            if (!tg) return;
            var ta = a + tg.a + sway * 1.5, tx = x + Math.cos(ta) * tg.len, ty = y + Math.sin(ta) * tg.len;
            g.moveTo(x, y); g.lineTo(tx, ty); g.lineTo(tx + .9, ty + .9); g.lineTo(x + 1.2, y + 1.2); g.closePath();
            tg.leaves.forEach(function (l) {
              var la = ta + l.a + Math.sin(t * l.f + l.ph) * wind * .22;
              leafPath(g, tx, ty, la + (Math.PI / 2 - la) * .32, l);
            });
          });
        });
        g.fill();
        // The window is up and to the right: the light, and its shadows, fade away from it.
        g.globalCompositeOperation = 'destination-in';
        var fo = g.createRadialGradient(W * 1.02, -H * .08, 0, W * 1.02, -H * .08, Math.hypot(W, H) * (W < 700 ? 1.05 : .82));
        fo.addColorStop(0, '#000'); fo.addColorStop(.45, 'rgba(0,0,0,.85)'); fo.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fo; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
      });
    }
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      wind *= Math.exp(-dt * 1.2);
      draw(now / 1000);
      raf = wind > .02 ? requestAnimationFrame(frame) : 0;
    }
    function stir() { if (C.plain || still || raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    return function () {
      var box = document.createElement('div');
      box.className = 'komorebi'; box.setAttribute('aria-hidden', 'true');
      ['far', 'near'].forEach(function (n) { var c = document.createElement('canvas'); c.className = n; box.appendChild(c); L.push(c); });
      L.reverse();
      page.insertBefore(box, page.firstChild);
      tones(); size(); draw(0);
      var w = innerWidth;
      addEventListener('resize', function () { if (innerWidth === w && Math.abs(innerHeight - H) < 120) return; w = innerWidth; size(); draw(0); });
      addEventListener('scroll', function () { var d = Math.abs(scrollY - sy); sy = scrollY; wind = Math.min(3, wind + d * .004); stir(); }, { passive: true });
      onTheme(function () { tones(); draw(0); });
    };
  })();

  /* C · Sumi ink: a brush signs each heading, an ensō rings the pond cue, bamboo is painted by the footer. */
  var I = (function () {
    var works = [], fib = null, tc = null;
    function bez(P, t) {
      var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
    }
    function samples(P, pf) {
      var L = 0, q = bez(P, 0), i, t, n, out = [];
      for (i = 1; i <= 40; i++) { t = bez(P, i / 40); L += Math.hypot(t[0] - q[0], t[1] - q[1]); q = t; }
      n = Math.max(8, Math.round(L / .8));
      for (i = 0; i <= n; i++) { t = bez(P, i / n); out.push({ x: t[0], y: t[1], p: pf(i / n) }); }
      for (i = 0; i <= n; i++) {
        var a = out[Math.max(0, i - 2)], b = out[Math.min(n, i + 2)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
        out[i].nx = -dy / l; out[i].ny = dx / l;
      }
      return out;
    }
    // A brush of bristles that each carry their own ink and run dry at their own rate.
    function stroke(P, pf, o) {
      var r = Z.rng(o.seed || 1), N = Math.max(10, Math.min(40, Math.round(o.w * 1.6))), br = [], k;
      for (k = 0; k < N; k++) br.push({ o: (k / (N - 1) * 2 - 1) * (.9 + r() * .1) + (r() - .5) * .08, L: .8 + r() * .2, dep: .55 + r() * .9, wd: .7 + r() * .7, ph: r() * 9 });
      return { s: samples(P, pf), br: br, w: o.w, dry: o.dry == null ? .8 : o.dry, tone: o.tone || 1, k: 0, dur: o.dur || 500 };
    }
    // One solid body of ink with ragged edges; bristles that run dry erase streaks along their track.
    function paint(st, k1) {
      var s = st.s, k0 = st.k, N = st.br.length, o = st.off, j, m;
      if (k1 <= k0) return;
      o.fillStyle = '#000'; o.beginPath();
      var a = Math.max(0, k0 - 1), L = [], R = [];
      for (j = a; j <= k1; j++) { var q = s[j], hw = st.w * q.p / 2 * (1 + .06 * Math.sin(j * .7 + st.br[0].ph) * Math.sin(j * .23)); L.push([q.x + q.nx * hw, q.y + q.ny * hw]); R.push([q.x - q.nx * hw, q.y - q.ny * hw]); }
      o.moveTo(L[0][0], L[0][1]); L.forEach(function (p) { o.lineTo(p[0], p[1]); }); for (m = R.length - 1; m >= 0; m--) o.lineTo(R[m][0], R[m][1]); o.closePath(); o.fill();
      if (k0 === 0) { o.beginPath(); o.arc(s[0].x, s[0].y, st.w * s[0].p / 2, 0, TAU); o.fill(); }
      if (k1 === s.length - 1) { var z = s[k1]; o.beginPath(); o.arc(z.x, z.y, Math.max(.3, st.w * z.p / 2), 0, TAU); o.fill(); }
      o.save(); o.globalCompositeOperation = 'destination-out'; o.lineCap = 'butt'; o.lineJoin = 'round';
      st.br.forEach(function (b) {
        for (j = Math.max(1, a); j <= k1; j += 10) {
          var e = Math.min(k1, j + 10), u = j / (s.length - 1), q = s[j];
          var load = b.L - b.dep * st.dry * Math.pow(u, 1.6) * (1 + .5 * Math.sin(b.ph + u * 14)) - (q.p < .35 ? (.35 - q.p) * 1.5 : 0);
          var gone = load < .5 ? Math.min(1, (.5 - load) * 2.4) : (b.wd > 1.3 ? .07 : 0);
          if (!gone) continue;
          o.globalAlpha = gone; o.lineWidth = Math.max(.5, st.w * q.p / N * 1.5 * b.wd);
          o.beginPath();
          for (m = j - 1; m <= e; m++) { var Q = s[m], hw = st.w * Q.p / 2; o[m === j - 1 ? 'moveTo' : 'lineTo'](Q.x + Q.nx * b.o * hw, Q.y + Q.ny * b.o * hw); }
          o.stroke();
        }
      });
      o.restore();
      st.k = k1;
    }
    function tint(src) {
      tc = tc || document.createElement('canvas');
      if (tc.width !== src.width || tc.height !== src.height) { tc.width = src.width; tc.height = src.height; }
      var t = tc.getContext('2d'); t.globalCompositeOperation = 'copy'; t.drawImage(src, 0, 0);
      t.globalCompositeOperation = 'source-in'; t.fillStyle = Z.css(C.i); t.fillRect(0, 0, tc.width, tc.height); t.globalCompositeOperation = 'source-over';
      return tc;
    }
    function inkIn(g, src, tone) {
      var t = tint(src);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (!C.plain) { g.shadowColor = Z.css(C.i, .35 * tone); g.shadowBlur = 2.5; }
      g.globalAlpha = C.plain ? 1 : tone * .94; g.drawImage(t, 0, 0); g.restore();
    }
    function show(job, st) {
      var g = job.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.drawImage(job.done, 0, 0);
      if (st) inkIn(g, st.off.canvas, st.tone);
    }
    // Washi: the fibres of the paper break the ink a little.
    function fibres() {
      if (fib) return fib;
      var c = document.createElement('canvas'), g = c.getContext('2d'), r = Z.rng(5), i;
      c.width = c.height = 256; g.strokeStyle = '#000'; g.lineCap = 'round';
      for (i = 0; i < 260; i++) {
        var x = r() * 256, y = r() * 256, a = r() * TAU, l = 6 + r() * 26;
        g.globalAlpha = .25 + r() * .5; g.lineWidth = .4 + r() * .7;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      return (fib = c);
    }
    function grain(job) {
      if (!C.plain) { var g = job.dg; g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .13; g.fillStyle = g.createPattern(fibres(), 'repeat'); g.fillRect(0, 0, job.done.width, job.done.height); g.restore(); }
      show(job, null);
    }
    function canvasFor(el, W, H) {
      var c = el.querySelector('canvas') || el.appendChild(document.createElement('canvas')), d = Z.dpr();
      c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.width = W + 'px'; c.style.height = H + 'px';
      return c.getContext('2d');
    }
    function prep(job) {
      var c = job.g.canvas, d = c.width / job.W;
      job.done = document.createElement('canvas'); job.done.width = c.width; job.done.height = c.height; job.dg = job.done.getContext('2d');
      job.list.forEach(function (st) { var oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; st.off = oc.getContext('2d'); st.off.setTransform(d, 0, 0, d, 0, 0); });
    }
    function finish(job, st) { st.k = 0; paint(st, st.s.length - 1); inkIn(job.dg, st.off.canvas, st.tone); }
    function play(job) {
      var i = 0, t0 = null, id = job.id;
      prep(job);
      if (still) { job.list.forEach(function (st) { finish(job, st); }); return grain(job); }
      requestAnimationFrame(function tick(now) {
        if (id !== job.id) return;
        var st = job.list[i];
        if (!st) return grain(job);
        if (t0 == null) t0 = now;
        var f = Math.max(0, Math.min(1, (now - t0) / st.dur));
        paint(st, Math.round((1 - Math.pow(1 - f, 2.2)) * (st.s.length - 1)));
        if (f >= 1) { inkIn(job.dg, st.off.canvas, st.tone); show(job, null); i++; t0 = null; } else show(job, st);
        requestAnimationFrame(tick);
      });
    }
    function heading(el) {
      var h = el.previousElementSibling, rg = document.createRange(); rg.selectNodeContents(h);
      var tw = rg.getBoundingClientRect().width, H = el.clientHeight, W = Math.min(el.clientWidth, Math.max(120, tw * 1.06));
      var g = canvasFor(el, W, H), w = Math.max(7, Math.min(20, H * .52)), y = H * .52, seed = el.dataset.i * 17 + 3;
      var P = [[w * .7, y + 1.5], [W * .3, y - 2.5], [W * .7, y + 1], [W - w * .4, y - 1.5]];
      var pf = function (u) { return u < .05 ? .55 + u / .05 * .45 : u < .82 ? .86 + .08 * Math.sin(u * 7) : Math.max(.18, .9 - (u - .82) * 4.2); };
      var entry = stroke([[w * 1.25, y - w * .35], [w * .9, y - w * .3], [w * .55, y], [w * .8, y + 1.5]], function (u) { return .45 + u * .4; }, { w: w, seed: seed, dur: 90, dry: 0 });
      return { g: g, W: W, H: H, list: [entry, stroke(P, pf, { w: w, seed: seed + 1, dur: 520, dry: .95 })] };
    }
    function enso(el) {
      var S = el.parentElement.offsetWidth + 18, g = canvasFor(el, S, S), c = S / 2, R = S / 2 - 9, a0 = -1.9, sw = 5.55, n = 4, out = [], k;
      for (k = 0; k < n; k++) {
        var t0 = a0 + sw * k / n, t1 = a0 + sw * (k + 1) / n, h = 4 / 3 * Math.tan((t1 - t0) / 4) * R, r0 = R * (1 + .025 * Math.sin(k * 1.7)), r1 = R * (1 + .025 * Math.sin((k + 1) * 1.7));
        var p0 = [c + Math.cos(t0) * r0, c + Math.sin(t0) * r0], p3 = [c + Math.cos(t1) * r1, c + Math.sin(t1) * r1];
        out.push(stroke([p0, [p0[0] - Math.sin(t0) * h, p0[1] + Math.cos(t0) * h], [p3[0] + Math.sin(t1) * h, p3[1] - Math.cos(t1) * h], p3], (function (i) {
          return function (u) { var U = (i + u) / n; return U < .04 ? .6 + U / .04 * .4 : U < .7 ? .95 - U * .25 : Math.max(.1, .78 - (U - .7) * 2.2); };
        })(k), { w: Math.max(4.5, S * .058), seed: 40 + k, dur: 260, dry: k === n - 1 ? 1.1 : .25 + k * .15 }));
      }
      return { g: g, W: S, H: S, list: out };
    }
    // Sumi-e bamboo, painted in the classic order: culm, nodes, branches, leaves.
    function bamboo(el) {
      var W = el.clientWidth, H = el.clientHeight, g = canvasFor(el, W, H), r = Z.rng(77), out = [], x = W * .5, y = H + 4, seg, k, nodes = [], tips = [];
      var cw = Math.max(10, W * .085), lean = -.05, sc = Math.min(1, W / 190);
      for (k = 0; k < 4; k++) {
        seg = H * (.29 + k * .01) + r() * 6;
        var y1 = y - seg, x1 = x + lean * seg;
        out.push(stroke([[x, y - 2], [x + (x1 - x) * .33, y - seg * .33], [x + (x1 - x) * .66, y - seg * .66], [x1, y1 + 3]], function (u) { return u < .06 ? .8 + u * 3 : u > .94 ? .8 + (1 - u) * 3 : .9; }, { w: cw, seed: 100 + k, dur: 240, dry: .35, tone: .5 }));
        nodes.push([x1, y1]); x = x1; y = y1 - 4;
      }
      nodes.forEach(function (n, i) {
        out.push(stroke([[n[0] - cw * .55, n[1] + 1], [n[0] - cw * .2, n[1] - 1.5], [n[0] + cw * .2, n[1] + 1.5], [n[0] + cw * .6, n[1]]], function (u) { return u < .2 ? .5 + u * 2.5 : 1 - u * .5; }, { w: 3.2, seed: 200 + i, dur: 90, dry: .3 }));
      });
      [[0, -1, .9], [1, 1, 1.1], [1, -1, .8], [2, 1, .9]].forEach(function (s, i) {
        var n = nodes[s[0]], a = -Math.PI / 2 + s[1] * (.75 + r() * .2), L = (40 + r() * 30) * s[2] * sc, tx = n[0] + Math.cos(a) * L, ty = n[1] + Math.sin(a) * L;
        out.push(stroke([[n[0], n[1]], [n[0] + Math.cos(a) * L * .35, n[1] + Math.sin(a) * L * .35 - 4], [tx - Math.cos(a) * L * .25, ty - Math.sin(a) * L * .25], [tx, ty]], function (u) { return .7 - u * .35; }, { w: 2.6, seed: 300 + i, dur: 160, dry: .4, tone: .8 }));
        tips.push([tx, ty, a]);
      });
      tips.forEach(function (t, i) {
        var n = 3 + (i % 2), j, side = Math.cos(t[2]) > 0 ? 1 : -1;
        for (j = 0; j < n; j++) {
          var a = Math.PI / 2 - side * (.25 + j / (n - 1 || 1) * 1.05) + (r() - .5) * .25, L = (50 + r() * 34) * sc, ex = t[0] + Math.cos(a) * L, ey = t[1] + Math.sin(a) * L, bend = side * (6 + r() * 8);
          out.push(stroke([[t[0], t[1]], [t[0] + Math.cos(a) * L * .3 - bend, t[1] + Math.sin(a) * L * .3], [t[0] + Math.cos(a) * L * .7 + bend, t[1] + Math.sin(a) * L * .7 + L * .12], [ex, ey]],
            function (u) { return u < .22 ? .25 + u / .22 * .75 : Math.max(0, 1 - (u - .22) / .78 * 1.05); }, { w: 10.5 * sc, seed: 400 + i * 9 + j, dur: 170, dry: .2, tone: i === 3 ? .55 : .95 }));
        }
      });
      return { g: g, W: W, H: H, list: out };
    }
    function add(el, build) {
      var job = { el: el, build: build, id: 0 };
      works.push(job);
      seen(el, function () { job.id++; Object.assign(job, build(el)); play(job); }, '0px 0px -18% 0px');
    }
    function redo() {
      works.forEach(function (j) {
        if (!j.id) return;
        j.id++; Object.assign(j, j.build(j.el)); prep(j); j.list.forEach(function (st) { finish(j, st); }); grain(j);
      });
    }
    return function () {
      document.querySelectorAll('.sumi').forEach(function (el, i) { el.dataset.i = i; add(el, heading); });
      var pu = document.querySelector('.to-pond .puddle');
      if (pu) { var e = document.createElement('span'); e.className = 'enso'; e.setAttribute('aria-hidden', 'true'); pu.appendChild(e); add(e, enso); }
      var ft = document.querySelector('.site-footer');
      if (ft) { var b = document.createElement('div'); b.className = 'take'; b.setAttribute('aria-hidden', 'true'); ft.appendChild(b); add(b, bamboo); }
      var w = innerWidth, pend = 0;
      function soon() { clearTimeout(pend); pend = setTimeout(redo, 120); }
      addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; soon(); });
      new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['data-break', 'class'] });
      new MutationObserver(soon).observe(page, { attributes: true, attributeFilter: ['dir'] });
      onTheme(redo);
    };
  })();

  colours();
  B(); A(); I();
})();
