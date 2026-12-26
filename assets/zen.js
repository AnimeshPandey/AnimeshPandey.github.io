// Bamboo shade on the pond and the Buddha at the end of the path. Decoration only.
(function () {
  'use strict';
  var root = document.documentElement, TAU = Math.PI * 2;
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

  /* A · Dry garden: raked gravel and the Buddha where the path ends. */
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
    // Knee-width units, y down from the ushnisha: legs end at 1.25, plinth at 1.56.
    // [group, x, y, rx, ry, height, edge, dome share, tilt, rx at the bottom, power]
    var PARTS = [
      ['head', 0, .055, .08, .055, .144, .009, .5], ['head', 0, .17, .1375, .1, .16, .01, .6], ['head', 0, .29, .12, .118, .198, .012, .6, 0, .112, 2.5],
      ['earL', -.12, .3, .018, .1, .13, .005, .3, -.03, .032], ['earR', .12, .3, .018, .1, .13, .005, .3, .03, .032],
      ['body', -.16, .5, .17, .055, .17, .02, .4, -.36], ['body', .16, .5, .17, .055, .17, .02, .4, .36],
      ['body', -.32, .7, .07, .19, .18, .02, .4, .16, .09], ['body', .32, .7, .07, .19, .18, .02, .4, -.16, .09],
      ['body', 0, .74, .25, .32, .198, .02, .35, 0, .3, 2.4],
      ['fore', -.255, .95, .135, .045, .256, .015, .4, .38], ['fore', .255, .95, .135, .045, .256, .015, .4, -.38],
      ['fore', -.27, 1.005, .12, .05, .24, .015, .4, .3], ['fore', .27, 1.005, .12, .05, .24, .015, .4, -.3],
      ['hand', 0, 1.02, .13, .04, .272, .009, .4],
      ['legs', 0, 1.16, .5, .09, .288, .02, .35, 0, 0, 3], ['legs', -.415, 1.16, .085, .085, .32, .02, .5], ['legs', .415, 1.16, .085, .085, .32, .02, .5],
      ['plinth', 0, 1.485, .46, .075, .272, .02, .15, 0, 0, 6]], pk, th;
    for (pk = -3; pk <= 3; pk++) { th = pk * .4486; PARTS.push(['p' + (pk + 3), .53 * Math.sin(th), 1.3, .018, .075, .304 - .03 * (1 - Math.cos(th)), .01, .45, 0, .12 * Math.cos(th)]); }
    for (pk = 0; pk < 6; pk++) { th = (pk - 2.5) * .4486; PARTS.push(['q' + pk, .5 * Math.sin(th), 1.275, .016, .07, .27, .01, .45, 0, .1 * Math.cos(th)]); }
    for (pk = 0; pk < 11; pk++) PARTS.push(['kae', -.46 + pk * .092, 1.385, .047, .03, .288 - .02 * Math.pow((pk - 5) / 5, 2), .01, .4]);
    // Chisel cuts: [depth, long wall, points, inked in plain themes, fine size only].
    var CUTS = [[.012, .02, [[-.13, .45], [-.09, .6], [0, .69], [.09, .6], [.13, .45]], 1], [.006, .012, [[-.11, 1.025], [0, 1.032], [.11, 1.025]], 1],
      [.005, .008, [[-.034, .357], [0, .358], [.034, .357]], 0, 1], [.005, .01, [[-.06, .418], [0, .424], [.06, .418]], 0, 1]];
    for (pk = 0; pk < 4; pk++) CUTS.push([.01, .018, [[-.15 - pk * .025, .66 + pk * .045], [-.08 - pk * .012, .74 + pk * .045], [0, .765 + pk * .045], [.08 + pk * .012, .74 + pk * .045], [.15 + pk * .025, .66 + pk * .045]], pk < 2, pk > 1]);
    [-1, 1].forEach(function (s) {
      CUTS.push([.009, .016, [[s * .25, .56], [s * .265, .7], [s * .29, .84]], 0], [.007, .014, [[s * .34, .6], [s * .37, .7], [s * .39, .8]], 0, 1],
        [.009, .02, [[s * .36, 1.1], [s * .22, 1.15], [s * .08, 1.19]], 0], [.008, .018, [[s * .42, 1.12], [s * .27, 1.19], [s * .12, 1.225]], 0, 1],
        [.007, .014, [[s * .02, 1.07], [s * .06, 1.21]], 0], [.007, .014, [[s * .03, 1.07], [s * .12, 1.2]], 0, 1], [.006, .006, [[s * .128, .345], [s * .128, .38]], 0, 1]);
    });
    var LX = -.45, LY = -.55, LZ = .7, LD = Math.hypot(LX, LY), SX = LX / LD, SY = LY / LD, TE = LZ / LD;
    function rest(b) {
      var W = b.W, H = b.H, T = H * .43, kw = T / 1.56, cx = W * .62, yB = H * .86;
      b.s = 7.5; b.seed = 4;
      b.f = { F: kw, fh: T, cx: cx, top: yB - 1.56 * kw, yB: yB, yH: yB - 1.08 * kw };
      b.stones = [{ x: cx, y: yB - kw * .03, r: kw * .64, e: .3, a: 0, n: [0, 0, 0], hid: true }];
    }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function sstep(a, b, v) { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }
    function fig(t) {
      var f = t.f, d = t.d, F = f.F * d, ox = f.cx * d, oy = f.top * d, fine = F >= 150, j = Z.rng(9);
      f.P = PARTS.map(function (q) {
        var r = q[8] || 0, js = 1 + (j() - .5) * .04, jd = 1 + (j() - .5) * .06;
        return { g: q[0], x: ox + q[1] * F, y: oy + q[2] * F, rx: q[3] * F * js, ry: q[4] * F, D: q[5] * F * jd, w: Math.max(1.5, q[6] * F), dm: q[7], ca: Math.cos(r), sa: Math.sin(r), r: r, rb: (q[9] || 0) * F * js, p: q[10] || 2, m: Math.max(q[3], q[9] || 0, q[4]) * F * 1.15 };
      });
      f.C = CUTS.filter(function (c) { return fine || !c[4]; }).map(function (c) {
        var p = c[2].map(function (q) { return [ox + q[0] * F, oy + q[1] * F]; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, w = c[1] * F;
        p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
        return { p: p, k: c[2], d: Math.max(1, c[0] * F), w: w, ink: c[3], box: [x0 - w, y0 - w, x1 + w, y1 + w] };
      });
      f.ox = ox; f.oy = oy; f.Fd = F; f.fine = fine; f.cell = Math.max(.017 * F, 3);
      f.x0 = Math.floor(ox - .84 * F); f.y0 = Math.floor(oy - .01 * F); f.bw = Math.ceil(1.68 * F); f.bh = Math.ceil(1.63 * F);
      var n = f.bw * f.bh;
      f.h = new Float32Array(n); f.a = new Float32Array(n); f.m = new Uint8Array(n); f.gi = new Uint8Array(n); f.pit = new Float32Array(n);
      f.row = 0; f.dr = 0; f.sr = 0;
    }
    // A part's height: a slab with a worn edge and a slight crown, partly domed.
    function part(q, X, Y) {
      var u = X - q.x, v = Y - q.y, e;
      part.s = -9;
      if (Math.abs(u) > q.m || Math.abs(v) > q.m) return -1;
      if (q.r) { e = u * q.ca + v * q.sa; v = -u * q.sa + v * q.ca; u = e; }
      var rx = q.rb ? q.rx + (q.rb - q.rx) * clamp((v / q.ry + 1) / 2) : q.rx, au = Math.abs(u) / rx, av = Math.abs(v) / q.ry, r, g;
      if (au > 1.15 || av > 1.15) return -1;
      if (q.p === 2) { r = Math.sqrt(au * au + av * av); g = Math.sqrt(au * au / (rx * rx) + av * av / (q.ry * q.ry)) / (r || 1); }
      else { r = Math.pow(Math.pow(au, q.p) + Math.pow(av, q.p), 1 / q.p); g = 1 / Math.min(rx, q.ry); }
      var s = g > 1e-9 ? (1 - r) / g : Math.min(rx, q.ry);
      part.s = s;
      if (s <= 0) return -1;
      var tt = clamp(s / q.w), C = q.D * .15, slab = q.p > 4 ? (q.D - C) * tt : (q.D - C) * Math.sqrt(1 - (1 - tt) * (1 - tt));
      slab += C * (1 - Math.exp(-s / (.3 * Math.min(rx, q.ry))));
      return slab + (q.D * Math.sqrt(Math.max(0, 1 - r * r)) - slab) * q.dm;
    }
    // Groups join with a cut seam; parts inside a group flow together.
    function carve(f, X, Y, i) {
      var F = f.Fd, P = f.P, k, q, h, a = 0, gh = {}, nx = (X - f.ox) / F, ny = (Y - f.oy) / F, face = Math.abs(nx) < .13 && ny > .16 && ny < .41;
      var wa = F * .008 * (face ? .3 : 1), wx = X + 2 * wa * vnoise(nx * 2.2, ny * 2.2), wy = Y + 2 * wa * vnoise(nx * 2.2 + 5.2, ny * 2.2 + 1.3);
      for (k = 0; k < P.length; k++) {
        q = P[k];
        var rough = q.g === 'plinth' ? F * .004 * vnoise(nx * 9, ny * 9) : 0;
        h = part(q, wx + rough, wy + rough * .6);
        if (part.s > -.5) a = Math.max(a, clamp(part.s + .5));
        if (h < 0) continue;
        gh[q.g] = gh[q.g] === undefined ? h : smax(gh[q.g], h, F * (q.g === 'body' ? .08 : .025));
      }
      f.a[i] = a;
      if (!a) return 0;
      var h1 = 0, h2 = -1, g1 = '', g2 = '', G = Math.max(1, F * .0075), ks = Math.max(2, F * .015);
      for (k in gh) { h = gh[k]; if (h > h1) { h2 = h1; g2 = g1; h1 = h; g1 = k; } else if (h > h2) { h2 = h; g2 = k; } }
      if (h2 > 0 && !/ear/.test(g1 + g2)) h1 -= G * Math.pow(Math.max(0, 1 - (h1 - h2) / ks), 2);
      f.gi[i] = g1 === 'head' ? 1 : g1 === 'earL' || g1 === 'earR' ? 2 : g1 === 'hand' ? 3 : g1 === 'plinth' ? 5 : g1 === 'legs' || g1.length < 4 ? 6 : 7;
      f.m[i] = g1 === 'head' && face && ny > .16 + .09 * clamp((Math.abs(nx) - .085) / .045) ? 1 : 0;
      return h1;
    }
    function smax(a, b, k) { var m = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + m * m * m * k / 6; }
    // Worn tops soften, sheltered hollows keep their edges.
    function weather(f) {
      var w = f.bw, hh = f.bh, H = f.h, B = blur(H, w, hh, Math.max(1, Math.round(f.Fd * .012))), i, x, y;
      for (y = 1; y < hh - 1; y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x; if (!f.a[i] || f.m[i] === 2) continue;
        var up = clamp((H[i - w] - H[i + w]) * .5 + .3), ex = up * (1 - clamp((B[i] - H[i]) / (f.Fd * .006)));
        H[i] += (B[i] - H[i]) * .5 * ex * (f.m[i] === 1 ? .4 : 1);
      }
      f.wx = true;
    }
    function cut(c, X, Y) {
      if (X < c.box[0] || X > c.box[2] || Y < c.box[1] || Y > c.box[3]) return 0;
      var best = 1e9, sd = 0, j, a, b, vx, vy, tt, ex, ey, dd;
      for (j = 1; j < c.p.length; j++) {
        a = c.p[j - 1]; b = c.p[j]; vx = b[0] - a[0]; vy = b[1] - a[1];
        tt = clamp(((X - a[0]) * vx + (Y - a[1]) * vy) / (vx * vx + vy * vy)); ex = X - a[0] - vx * tt; ey = Y - a[1] - vy * tt; dd = ex * ex + ey * ey;
        if (dd < best) { best = dd; sd = (ex * -vy + ey * vx) * ((-vy * SX + vx * SY) > 0 ? 1 : -1); }
      }
      best = Math.sqrt(best);
      var w = sd > 0 ? 1.2 : c.w, u = best / w;
      if (u >= 1) return 0;
      a = c.p[0]; b = c.p[c.p.length - 1];
      return c.d * (1 - u * u * (3 - 2 * u)) * clamp(Math.min(Math.hypot(X - a[0], Y - a[1]), Math.hypot(X - b[0], Y - b[1])) / (c.w * 1.5));
    }
    // Face, curls, cuts and grain go in after the weathering so they stay crisp.
    function detail(f, row) {
      var w = f.bw, F = f.Fd, p1 = 1 / F, x, i, k;
      for (x = 0, i = row * w; x < w; x++, i++) {
        if (!f.a[i]) continue;
        var X = f.x0 + x + .5, Y = f.y0 + row + .5, nx = (X - f.ox) / F, ny = (Y - f.oy) / F, ax = Math.abs(nx), d = 0;
        if (f.m[i] === 1) {
          var yb = .203 + .02 * (ax / .102) * (ax / .102);
          if (ax < .108 && ny > yb - .004 && ny < .33) d -= .009 * clamp((ny - yb) / p1 * .5 + .5) * clamp((.33 - ny) / .06) * clamp((.108 - ax) / .01);
          if (ny > .205 && ny < .322) d += .026 * Math.max(0, 1 - ax / (.007 + .013 * (ny - .205) / .111)) * clamp((ny - .205) / .04) * clamp((.322 - ny) / .008);
          var u = (ax - .057) / .033;
          if (Math.abs(u) < 1) {
            var o = .0065 * (1 - u * u), lo = .256 + o, e = ny - lo;
            if (ny > .256 - o && ny < lo) d += .5 * p1 * (1 - Math.pow((ny - .256) / (o + 1e-6), 2));
            d -= 1.2 * p1 * Math.sqrt(1 - u * u) * (e > 0 ? clamp(1 - e / p1) : clamp(1 + e / .01));
          }
        } else if (f.gi[i] === 1) {
          var c = f.cell, gy = Y / (c * .866), rw = Math.floor(gy), of = rw & 1 ? .5 : 0, cx = (Math.floor(X / c - of) + .5 + of) * c, cy = (rw + .5) * c * .866;
          var dd = Math.hypot(X - cx, Y - cy) / (c * .45);
          d += .01 + (dd < 1 ? .25 * c * p1 * Math.sqrt(1 - dd * dd) * (.7 + .6 * hash(cx | 0, cy | 0)) : 0);
          f.m[i] = 3;
        }
        var hv = f.h[i] + d * F;
        for (k = 0; k < f.C.length; k++) hv -= cut(f.C[k], X, Y);
        f.h[i] = hv;
        f.pit[i] = .35 * (vnoise(X * .9, Y * .9) + .6 * (hash(X | 0, Y | 0) - .5));
      }
    }
    function blur(src, w, hh, R) {
      var T = new Float32Array(w * hh), B = new Float32Array(w * hh), n = 2 * R + 1, x, y, s;
      for (y = 0; y < hh; y++) { for (s = 0, x = -R; x <= R; x++) s += src[y * w + Math.min(w - 1, Math.max(0, x))]; for (x = 0; x < w; x++) { T[y * w + x] = s / n; s += src[y * w + Math.min(w - 1, x + R + 1)] - src[y * w + Math.max(0, x - R)]; } }
      for (x = 0; x < w; x++) { for (s = 0, y = -R; y <= R; y++) s += T[Math.min(hh - 1, Math.max(0, y)) * w + x]; for (y = 0; y < hh; y++) { B[y * w + x] = s / n; s += T[Math.min(hh - 1, y + R + 1) * w + x] - T[Math.max(0, y - R) * w + x]; } }
      return B;
    }
    // Occlusion at three radii, curvature, rain under ledges, lichen; then the theme's tones.
    function cavity(f) {
      var w = f.bw, hh = f.bh, H = f.h, F = f.Fd, x, y, i, r = Z.rng(31);
      f.R = [.007, .02, .06].map(function (k) { return Math.max(1, Math.round(F * k)); });
      f.B = f.R.map(function (R) { return blur(H, w, hh, R); });
      f.B0 = blur(H, w, hh, 1);
      var S = f.S = new Float32Array(w * hh);
      for (x = 0; x < w; x++) for (y = 1; y < hh; y++) { i = y * w + x; S[i] = f.a[i] ? S[i - w] * .975 + Math.max(0, H[i - w] - H[i] - F * .004) / F * 6 : 0; }
      f.L = [];
      for (i = 0; i < 600 && f.L.length < 10; i++) {
        x = r() * w | 0; y = r() * hh | 0; var j = y * w + x, g = f.gi[j];
        if (f.a[j] < 1 || f.m[j] === 1 || f.m[j] === 2 || g === 2 || g === 3 || (g !== 5 && g !== 6 && !(f.m[j] === 3 && f.L.length < 2))) continue;
        f.L.push([x, y, Math.max(1.5, F * (.006 + r() * .012)), r() * TAU]);
      }
      f.cv = document.createElement('canvas'); f.cv.width = w; f.cv.height = hh; f.img = f.cv.getContext('2d').createImageData(w, hh);
      var Lt = C.lit ? [255, 255, 255] : C.i, Dk = C.lit ? C.i : [0, 0, 0], st = Z.mix(C.g, C.i, C.lit ? .34 : .4), mo = Z.mix(K.moss, st, .3), sh = Z.mix(st, Dk, .34), lit = Z.mix(st, Lt, .26), cap = Z.mix(st, Lt, .3);
      f.K = { st: st, ct: Z.mix(st, Dk, .5), ml: Z.mix(mo, Lt, .1), md: Z.mix(mo, Dk, .42), li: Z.mix(Z.mix(st, Lt, .4), K.moss, .18), warm: Z.mix(st, [120, 92, 60], .16), rim: Z.mix(st, Lt, .5) };
      f.LUT = [];
      for (i = 0; i < 160; i++) {
        var t = i / 100;
        f.LUT.push(t <= .45 ? Z.mix(sh, Z.mix(sh, st, .12), t / .45) : t <= 1 ? Z.mix(sh, st, (t - .45) / .55) : t <= 1.25 ? Z.mix(st, lit, (t - 1) / .25) : Z.mix(lit, cap, clamp((t - 1.25) / .1)));
      }
    }
    // Model the lights, keep the shadows one family, and darken only where forms touch.
    function paintFig(t, y0, y1) {
      var f = t.f, w = f.bw, hh = f.bh, H = f.h, A = f.a, M = f.m, Gi = f.gi, F = f.Fd, d = t.d, p = f.img.data, k = f.K, x, y, i, o, j, B = f.B, R = f.R, B0 = f.B0;
      for (y = Math.max(1, y0); y < Math.min(hh - 1, y1); y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x; o = i * 4; if (!A[i]) continue;
        var e = Math.max(1, Math.round(d)), edge = A[i] > .5 && (A[i - e] < .5 || A[i + e] < .5 || A[i - e * w] < .5 || A[i + e * w] < .5);
        if (C.plain) {
          var jump = H[i] - Math.min(H[i + 1], H[i + w], H[i - 1], H[i - w]) > F * .015 && M[i] !== 2;
          var q = edge || jump ? C.i : C.g;
          p[o] = q[0]; p[o + 1] = q[1]; p[o + 2] = q[2]; p[o + 3] = (edge ? 1 : A[i]) * 255; continue;
        }
        var mz = M[i] === 2 ? F * .012 * vnoise(x * .5, y * .5) : 0;
        var hl = H[i - 1] + f.pit[i - 1], hr = H[i + 1] + f.pit[i + 1], hu = H[i - w] + f.pit[i - w], hd = H[i + w] + f.pit[i + w];
        var nx = hl - hr, ny = hu - hd, nl = Math.sqrt(nx * nx + ny * ny + 4), Nx = nx / nl, Ny = ny / nl, Nz = 2 / nl;
        if (mz) { Nx += mz * .02; Ny -= mz * .015; }
        var ndl = Nx * LX + Ny * LY + Nz * LZ, sh = 1, tt = 1, sx, sy, hs;
        for (j = 0; j < 24 && ndl > 0 && sh > 0; j++, tt *= 1.18) {
          sx = x + SX * tt; sy = y + SY * tt; if (sx < 0 || sy < 0 || sx >= w - 1 || sy >= hh - 1) break;
          hs = H[(sy | 0) * w + (sx | 0)]; sh = Math.min(sh, 8 * (H[i] + tt * TE - hs) / tt);
        }
        sh = clamp(sh); if (M[i] === 1) sh = .5 + .5 * sh;
        var ao = 1 - clamp(.5 * Math.max(0, B[0][i] - H[i]) / R[0] + .3 * Math.max(0, B[1][i] - H[i]) / R[1] + .2 * Math.max(0, B[2][i] - H[i]) / R[2]);
        var kap = (B0[i - 1] + B0[i + 1] + B0[i - w] + B0[i + w] - 4 * B0[i]) * .9, cc = sstep(.12, .5, kap), cv = sstep(.12, .5, -kap);
        var sun = Math.max(0, ndl) * sh, sky = (.55 + .45 * (-.6 * Ny + .8 * Nz)) * ao, tv = (.7 * sun + .45 * sky + .06 * clamp(Ny) * ao) / .9;
        tv *= 1 - .4 * cc;
        tv += cv * clamp((-Ny + .2) * 2) * (.07 * sun + .03) * 2;
        var c = f.LUT[Math.min(159, Math.max(0, tv * 100 | 0))];
        if (cc > .3 && ao < .75) c = Z.mix(c, k.ct, clamp((.75 - ao) * 2.5) * cc);
        var X = x / d, Y = (y + f.y0) / d, nyK = (y + f.y0 - f.oy) / F, m = 0;
        if (M[i] === 2) m = 1;
        else if (Gi[i] === 5) m = clamp((nyK - 1.5 + .035 * vnoise(X * .4, 3)) * 30);
        else if (Gi[i] === 6 && nyK > 1.36) m = clamp((nyK - 1.39) * 25) * clamp(vnoise(X * .3 + 7, Y * .3) * 4 + .5);
        if (m > .04) c = Z.mix(c, Z.mix(k.md, k.ml, clamp(.15 + 1.1 * sun * (.85 + .3 * vnoise(X * .9, Y * .9)))), m > .6 ? 1 : (m - .04) / .56);
        if (M[i] !== 2) {
          c = Z.mix(c, k.ct, clamp(f.S[i]) * .28 * clamp(vnoise(X * .6, 3) + .7));
          if (Gi[i] === 5) c = Z.mix(c, k.warm, clamp((nyK - 1.44) * 8) * .45);
          var fl = hash(x, y + f.y0); if (fl > .988) c = Z.mix(c, k.ct, .14); else if (fl < .01) c = Z.mix(c, k.rim, .16);
          if (M[i] !== 1 && Gi[i] !== 2 && Gi[i] !== 3) for (j = 0; j < f.L.length; j++) {
            var L = f.L[j], dx = x - L[0], dy = y - L[1], rr = Math.hypot(dx, dy), lr = L[2] * (1 + .25 * Math.sin(5 * Math.atan2(dy, dx) + L[3]));
            if (rr < lr) c = Z.mix(c, k.li, rr > lr - 1.2 ? .5 : .3);
          }
          if (!C.lit && edge && Gi[i] !== 1 && Gi[i] !== 2) c = Z.mix(c, k.rim, clamp(Math.pow(1 - Nz, 3) * 4 * Math.max(0, -(Nx * SX + Ny * SY))) * .6);
        }
        p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = A[i] * 255;
      }
    }
    // Plain themes add the carved lines over the silhouette and contours.
    function inkFig(t) {
      var g = t.g, f = t.f, F = f.F, ox = f.cx, oy = f.top, L = [];
      f.C.forEach(function (c) { if (c.ink) L.push(c.k); });
      [-1, 1].forEach(function (s) {
        var br = [], lid = [], u;
        for (u = .02; u <= .1021; u += .0205) br.push([s * u, .203 + .02 * (u / .102) * (u / .102) - .004]);
        for (u = -1; u <= 1.001; u += .25) lid.push([s * (.057 + .033 * u), .256 + .0065 * (1 - u * u)]);
        L.push(br, lid);
      });
      g.save(); g.strokeStyle = Z.css(C.i); g.lineWidth = Math.max(.8, 1 / t.d); g.lineCap = 'round'; g.lineJoin = 'round';
      L.forEach(function (pl) { g.beginPath(); pl.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](ox + q[0] * F, oy + q[1] * F); }); g.stroke(); });
      g.restore();
    }
    function seat(t) {
      var g = t.g, f = t.f, F = f.F;
      if (!C.plain) {
        g.save(); g.translate(f.cx + F * .08, f.yB + F * .01); g.scale(1, .12);
        var sh = g.createRadialGradient(0, 0, 0, 0, 0, F * .78); sh.addColorStop(0, Z.css(K.lo, .55)); sh.addColorStop(1, Z.css(K.lo, 0));
        g.fillStyle = sh; g.fillRect(-F * .8, -F * .8, F * 1.6, F * 1.6); g.restore();
      }
      g.setTransform(1, 0, 0, 1, 0, 0); f.cv.getContext('2d').putImageData(f.img, 0, 0); g.drawImage(f.cv, f.x0, f.y0); g.setTransform(t.d, 0, 0, t.d, 0, 0);
      if (C.plain) inkFig(t);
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
          if (!f.wx) weather(f);
          for (; f.dr < f.bh && performance.now() - t0 < 8; f.dr++) detail(f, f.dr);
          if (f.dr < f.bh) return setTimeout(step, 0);
          if (!f.B) cavity(f);
          for (; f.sr < f.bh && performance.now() - t0 < 8; f.sr += 8) paintFig(t, f.sr, Math.min(f.bh, f.sr + 8));
          if (f.sr < f.bh) return setTimeout(step, 0);
        }
        t.g.setTransform(d, 0, 0, d, 0, 0); grains(t); stones(t); if (f) seat(t); t.g.setTransform(1, 0, 0, 1, 0, 0);
        b.c.width = t.cw; b.c.height = t.ch;
        var g = b.c.getContext('2d', { willReadFrequently: true }); g.drawImage(oc, 0, 0);
        Object.assign(b, t, { g: g, done: true }); b.el.classList.add('on');
        done();
      })();
    }
    function want(b) { if (q.indexOf(b) < 0) q.push(b); if (!busy) pump(); }
    function pump() { var b = q[0]; busy = !!b; if (b) bake(b, function () { q.shift(); setTimeout(pump, 0); }); }
    return function () {
      tones();
      document.querySelectorAll('.bed.rest').forEach(function (el, i) {
        var c = el.appendChild(document.createElement('canvas')), b = { i: i, el: el, c: c, gen: 0, w: 0, rest: true };
        beds.push(b);
        seen(el, function () { b.live = true; want(b); }, '400px 0px');
        new ResizeObserver(function () { var w = el.clientWidth; if (w === b.w) return; b.w = w; if (b.live) want(b); }).observe(el);
      });
      onTheme(function () { tones(); beds.forEach(function (b) { if (b.live) want(b); }); });
    };
  })();

  /* B · Leaf shadow: bamboo leans over the pond; a breeze stirs it when you scroll, then it settles. */
  var B = (function () {
    var L = [], W = 0, H = 0, S = .5, box, br = [], wind = 0, sy = scrollY, last = 0, raf = 0, K = {};
    function tones() {
      K.sh = C.lit ? Z.mix(C.i, [24, 40, 64], .35) : Z.mix(C.g, [0, 0, 0], .6);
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
    function size() { W = box.clientWidth; H = box.clientHeight; L.forEach(function (c) { c.width = Math.ceil(W * S); c.height = Math.ceil(H * S); }); grow(); }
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
        g.fillStyle = Z.css(K.sh, K.a[depth]);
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
      var pd = document.querySelector('#pond .pond');
      if (!pd) return;
      box = document.createElement('div');
      box.className = 'komorebi'; box.setAttribute('aria-hidden', 'true');
      ['far', 'near'].forEach(function (n) { var c = document.createElement('canvas'); c.className = n; box.appendChild(c); L.push(c); });
      L.reverse();
      pd.insertBefore(box, pd.querySelector('.pond-bar'));
      tones(); size(); draw(0);
      new ResizeObserver(function () { if (box.clientWidth === W && Math.abs(box.clientHeight - H) < 120) return; size(); draw(0); }).observe(box);
      addEventListener('scroll', function () { var d = Math.abs(scrollY - sy); sy = scrollY; wind = Math.min(3, wind + d * .004); stir(); }, { passive: true });
      onTheme(function () { tones(); draw(0); });
    };
  })();

  colours();
  B(); A();
})();
