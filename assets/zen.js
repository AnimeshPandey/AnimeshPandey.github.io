// Bamboo shade on the pond and the Tian Tan Buddha at the end of the path. Decoration only.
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
  new MutationObserver(recolour).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-break'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
  forced.addEventListener('change', recolour);
  function seen(el, cb, margin) {
    var io = new IntersectionObserver(function (en) { if (!en[en.length - 1].isIntersecting) return; io.disconnect(); cb(); }, { rootMargin: margin });
    io.observe(el);
  }

  /* A · Dry garden: raked gravel and the Buddha where the path ends. */
  /* A · The Tian Tan Buddha on its altar, above raked gravel, mist and far ridges. */
  var A = (function () {
    var bands = [], q = [], busy = false, art = null, artP = null, V = {};
    // Drawn in lightness (0 dark, 1 light), then mapped to the theme's colours, or through its picture filter.
    function palette() {
      var pic = (getComputedStyle(root).getPropertyValue('--pic').match(/#(pic-[\w-]+)/) || [])[1], f = pic && document.getElementById(pic), k, v;
      var tab = f && ['R', 'G', 'B'].map(function (ch) { var e = f.querySelector('feFunc' + ch); return { d: e.getAttribute('type') === 'discrete', t: e.getAttribute('tableValues').trim().split(/\s+/).map(Number) }; });
      V.dark = !C.lit; V.px = pic === 'pic-pocket' ? 3 : 0; V.lut = []; V.ink = forced.matches || pic === 'pic-blueprint' || (!tab && C.plain);
      for (k = 0; k < 256; k++) {
        v = k / 255; if (tab && tab[0].d && v < .995) v *= .84;
        V.lut.push(tab ? tab.map(function (c) { var n = c.t.length, p = v * (n - 1), i = Math.min(n - 2, p | 0); return Math.round(255 * (c.d ? c.t[Math.min(n - 1, v * n | 0)] : c.t[i] + (c.t[i + 1] - c.t[i]) * (p - i))); }) : V.dark ? Z.mix(C.g, C.i, v) : Z.mix(C.i, C.g, v));
      }
      V.paper = V.dark ? 0 : 1;
    }
    function tone(v) { return V.lut[Math.max(0, Math.min(255, v * 255 | 0))]; }
    function css(v, a) { return V.ink ? Z.css(v < .5 === !V.dark ? C.i : C.g, a) : Z.css(tone(v), a); }
    function hash(x, y) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
    function vnoise(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - .5;
    }
    function prof(t) { return Math.pow(Math.sin(Math.PI * (t - Math.floor(t))), .7); }
    function lit(day, night) { return V.dark ? night : day; }
    function load() {
      return artP || (artP = fetch('/assets/tiantan.webp').then(function (r) { return r.blob(); }).then(function (bl) {
        return createImageBitmap(bl, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      }).then(function (im) {
        var W = im.width, w = W / 4, h = im.height, c = document.createElement('canvas'), g, d, ch = [], k, i;
        c.width = W; c.height = h; g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); d = g.getImageData(0, 0, W, h).data;
        for (k = 0; k < 4; k++) { ch.push(new Uint8Array(w * h)); for (i = 0; i < w * h; i++) ch[k][i] = d[((i / w | 0) * W + k * w + i % w) * 4]; }
        art = { w: w, h: h, cov: ch[0], sun: ch[1], sky: ch[2], edge: ch[3] };
      }).catch(function () {}));
    }
    // Phones centre it; wider bands set it right of centre. Sizes in CSS px.
    function plan(t) {
      var W = t.W, H = t.H, aw = art ? art.w / art.h : .95, base = H * .87, th = [H * .065, H * .07, H * .08], fh = (base - H * .06 - th[0] - th[1] - th[2]) / .96, fw = fh * aw;
      var k = Math.min(1, W * .94 / (fw * 2.3)), cx = W < 560 ? W / 2 : W * .62, y = base, tiers = [];
      [2.3, 1.75, 1.3].forEach(function (m, i) { var h = th[2 - i], w = fw * m * (i ? Math.max(k, .8) : k); tiers.unshift({ x0: cx - w / 2, x1: cx + w / 2, y0: y - h, y1: y }); y -= h; });
      t.rs = W < 560 ? 16 : 22; t.f = { cx: cx, base: base, fw: fw, fh: fh, top: y - fh * .96, tiers: tiers, yG: H * .74, sh: Math.min(fw * .16, tiers[2].x1 - cx - 4) };
      t.ridges = [[H * .52, H * .3, .0022, 3], [H * .62, H * .22, .0034, 11], [H * .71, H * .13, .0055, 23]].map(function (r, i) { return { base: r[0], amp: r[1], f: r[2] * Math.max(1, 900 / W), seed: r[3], v: lit([.93, .88, .82][i], [.07, .1, .14][i]) }; });
    }
    function ridgeY(L, x) {
      var u = x * L.f + L.seed, h = 0, a = 1, k;
      for (k = 0; k < 4; k++) { h += a * Math.pow(1 - Math.abs(vnoise(u, k * 7.1) * 2), 2); u *= 2.1; a *= .42; }
      return L.base - L.amp * h / 1.6;
    }
    function back(t) {
      var g = t.bg, W = t.W, H = t.H;
      g.fillStyle = css(V.paper); g.fillRect(0, 0, W, H);
      t.ridges.forEach(function (L) {
        g.beginPath(); g.moveTo(0, H);
        for (var x = 0; x <= W + 4; x += 4) g.lineTo(x, ridgeY(L, x));
        g.lineTo(W, H); g.closePath();
        if (V.ink) { g.fillStyle = Z.css(C.g); g.fill(); g.strokeStyle = Z.css(C.i); g.lineWidth = t.lw; g.stroke(); } else { g.fillStyle = css(L.v); g.fill(); }
      });
    }
    // Rake rows recede to the horizon; the stair cuts through them.
    function height(t, x, y) {
      var f = t.f, dy = y - f.yG, D = t.H - f.yG + 6, u = D * D / (t.rs * (dy + 6)), k = Math.min(1, dy / (D * .4));
      return k * (prof(u) + .16 * vnoise(x * .85, y * .85)) + .1 * vnoise(x * .2 + 9, y * .6);
    }
    function onStair(f, x, y) { return y > f.base - 1 && Math.abs(x - f.cx) < f.sh * (1 + .9 * (y - f.base) / (f.fh * .4)); }
    function gravel(t, y0, y1) {
      var d = t.d, w = t.cw, img = t.fg.getImageData(0, y0, w, y1 - y0), p = img.data, Hf = t.h, x, y, i, o = 0, s, v, c;
      for (y = y0; y < y1; y++) for (x = 0; x < w; x++, o += 4) {
        i = y * w + x; if (Hf[i] < -1) continue;
        var nx = (Hf[i - (x > 0)] - Hf[i + (x < w - 1)]) * 1.35 * d, ny = (Hf[i - (y > 0) * w] - Hf[i + (y < t.ch - 1) * w]) * 1.35 * d;
        s = .6 + (nx * -.56 + ny * -.66) * .42 - t.sh[i] * .22;
        if (V.ink) c = Hf[i] < .3 && s < .62 && y > t.inkY ? C.i : C.g; else { v = lit(.9, .15) + (s - .6) * lit(.32, .22); c = tone(v); }
        p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = 255;
      }
      t.fg.putImageData(img, 0, y0);
    }
    function altar(t) {
      var g = t.fg, f = t.f, lw = t.lw;
      // The stair rises from the viewer to the lowest door.
      var sb = f.tiers[2].y1, n = 7, k, y, ya, yb, hw;
      for (k = 0; k < n; k++) {
        ya = sb + (t.H - sb) * Math.pow(k / n, 1.4); yb = sb + (t.H - sb) * Math.pow((k + 1) / n, 1.4); hw = f.sh * (1 + .9 * (yb - f.base) / (f.fh * .4));
        g.fillStyle = css(lit(.8, .2)); g.fillRect(f.cx - hw, ya, hw * 2, yb - ya);
        g.fillStyle = css(lit(.68, .13)); g.fillRect(f.cx - hw, ya, hw * 2, (yb - ya) * .45);
        if (V.ink) { g.strokeStyle = Z.css(C.i); g.lineWidth = lw; g.strokeRect(f.cx - hw, ya, hw * 2, yb - ya); }
      }
      f.tiers.slice().reverse().forEach(function (r, i) {
        var w = r.x1 - r.x0, h = r.y1 - r.y0, sag = Math.min(h * .45, w * .02), P = new Path2D(), x, j;
        P.moveTo(r.x0, r.y1); P.quadraticCurveTo(f.cx, r.y1 - sag * 2, r.x1, r.y1); P.lineTo(r.x1, r.y0); P.quadraticCurveTo(f.cx, r.y0 - sag * 2, r.x0, r.y0); P.closePath();
        if (V.ink) { g.fillStyle = Z.css(C.g); g.fill(P); g.strokeStyle = Z.css(C.i); g.lineWidth = lw; g.stroke(P); }
        else {
          var gr = g.createLinearGradient(r.x0, 0, r.x1, 0);
          [[0, .55], [.18, 1], [.55, .92], [.85, .7], [1, .5]].forEach(function (s) { gr.addColorStop(s[0], css(lit(.62 + .24 * s[1], .08 + .16 * s[1]))); });
          g.fillStyle = gr; g.fill(P);
          g.save(); g.clip(P); g.fillStyle = css(lit(.45, .04), .35); g.fillRect(r.x0, r.y0 - sag, w, h * .2 + sag); g.restore();
        }
        // Coping, rail and balusters with lotus-bud posts.
        g.strokeStyle = V.ink ? Z.css(C.i) : css(lit(.42, .3)); g.lineWidth = Math.max(lw, h * .05);
        g.beginPath(); g.moveTo(r.x0, r.y0 + h * .14); g.quadraticCurveTo(f.cx, r.y0 + h * .14 - sag * 2, r.x1, r.y0 + h * .14); g.stroke();
        for (j = 1, n = Math.max(6, Math.round(w / Math.max(9, h * .55))); j < n; j++) {
          x = r.x0 + w * j / n; var yt = r.y0 - sag * 2 * (1 - Math.pow(2 * j / n - 1, 2)), big = j % 4 === 0;
          g.lineWidth = Math.max(lw, h * (big ? .07 : .035)); g.beginPath(); g.moveTo(x, yt - (big ? h * .1 : 0)); g.lineTo(x, yt + h * .38); g.stroke();
        }
        if (i === 0) {
          var dw = h * .34, dh = h * .62, dx = f.cx - dw / 2, dy = r.y1 - dh - sag * 1.6, D = new Path2D();
          D.moveTo(dx, dy + dh); D.lineTo(dx, dy + dw / 2); D.arc(f.cx, dy + dw / 2, dw / 2, Math.PI, 0); D.lineTo(dx + dw, dy + dh); D.closePath();
          if (V.ink) { g.lineWidth = lw; g.stroke(D); } else { g.fillStyle = css(lit(.3, .05)); g.fill(D); }
        }
      });
    }
    // Trees on the hill beside the altar, a far tree line, and grass at the stair.
    function nature(t) {
      var g = t.fg, f = t.f, W = t.W, H = t.H, r = Z.rng(5), lw = t.lw, bt = f.tiers[2], x, k;
      function crown(cx, cy, R, base) {
        var c = [], i;
        for (i = 0; i < 14; i++) { var a = r() * TAU, d = R * .62 * Math.sqrt(r()); c.push([cx + Math.cos(a) * d * 1.45, cy + Math.sin(a) * d * .7, R * (.26 + r() * .26)]); }
        c.sort(function (p, q) { return q[1] - p[1]; });
        if (V.ink) {
          g.fillStyle = Z.css(C.i); c.forEach(function (o) { g.beginPath(); g.arc(o[0], o[1], o[2] + lw, 0, TAU); g.fill(); });
          g.fillStyle = Z.css(C.g); c.forEach(function (o) { g.beginPath(); g.arc(o[0], o[1], o[2], 0, TAU); g.fill(); });
          return;
        }
        c.forEach(function (o) { g.fillStyle = css(base + lit(.1, .06) * Math.max(-1, Math.min(1, ((cx - o[0]) * .6 + (cy - o[1]) * 1.4) / R))); g.beginPath(); g.arc(o[0], o[1], o[2], 0, TAU); g.fill(); });
      }
      for (x = 3; x < W; x += 6 + r() * 5) {
        if (Math.abs(x - f.cx) < (bt.x1 - bt.x0) / 2 + 6) continue;
        var rr = 3 + r() * 4;
        g.beginPath(); g.arc(x, f.yG + 1 - rr * .4, rr, Math.PI, 0); if (V.ink) { g.strokeStyle = Z.css(C.i); g.lineWidth = lw; g.stroke(); } else { g.fillStyle = css(lit(.8, .12)); g.fill(); }
      }
      if (V.ink) { g.strokeStyle = Z.css(C.i); g.lineWidth = lw; g.beginPath(); g.moveTo(0, f.yG + 1); g.lineTo(W, f.yG + 1); g.stroke(); }
      [-1, 1].forEach(function (sd) {
        var x0 = sd < 0 ? bt.x0 : bt.x1, R = H * .075;
        [[-1.3, .7], [1.2, .62], [0, 1]].forEach(function (o) {
          var tx = x0 + o[0] * R * sd * -1, ty = bt.y1 - 1, s2 = R * o[1];
          g.strokeStyle = css(lit(.35, .07)); g.lineWidth = Math.max(lw, s2 * .09); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + sd * s2 * .04, ty - s2 * .5); g.stroke();
          crown(tx, ty - s2 * .82, s2, lit(.56, .2));
        });
      });
      g.strokeStyle = css(lit(.42, .32)); g.lineWidth = lw; g.lineCap = 'round';
      for (k = 0; k < 16; k++) {
        var sd2 = k % 2 ? 1 : -1, yy = f.base + (H - f.base) * (k / 16), hw = f.sh * (1 + .9 * (yy - f.base) / (f.fh * .4)), gx = f.cx + sd2 * (hw + 2 + r() * 3), gh = 3 + r() * 4 * (yy - f.yG) / (H - f.yG);
        for (var bl = 0; bl < 4; bl++) { var lean = (r() - .5) * gh * .9; g.beginPath(); g.moveTo(gx + bl * .8 - 1.2, yy); g.quadraticCurveTo(gx + bl * .8 - 1.2, yy - gh * .6, gx + bl * .8 - 1.2 + lean, yy - gh); g.stroke(); }
      }
      g.lineCap = 'butt';
    }
    function statue(t) {
      var a = art, n = a.w * a.h, c = document.createElement('canvas'), g, img, p, i, o, v, col, al, s, e, x, y;
      c.width = a.w; c.height = a.h; g = c.getContext('2d'); img = g.createImageData(a.w, a.h); p = img.data;
      for (i = 0; i < n; i++) {
        al = a.cov[i]; if (!al) continue; o = i * 4; x = i % a.w; y = i / a.w | 0; var full = al > 250 && a.cov[i - 1] && a.cov[i + 1] && a.cov[i - a.w] && a.cov[i + a.w]; e = full ? Math.max(-.5, Math.min(.5, (a.edge[i] - 128) / 128)) : 0;
        if (V.ink) {
          col = !full || Math.abs(a.edge[i] - 128) > 52 ? C.i : C.g;
        } else {
          s = a.sun[i] / 255;
          v = lit(.17 + .4 * s + .22 * a.sky[i] / 255, .12 + .58 * s + .2 * a.sky[i] / 255) + .14 * e + .035 * vnoise(x * .4, y * .03);
          col = tone(v);
        }
        p[o] = col[0]; p[o + 1] = col[1]; p[o + 2] = col[2]; p[o + 3] = al;
      }
      g.putImageData(img, 0, 0);
      var f = t.f; t.fg.imageSmoothingQuality = 'high'; t.fg.drawImage(c, f.cx - f.fw / 2, f.top, f.fw, f.fh);
    }
    // Mist tiles repeat every band width, so sliding half the strip loops without a seam.
    function mist(t, el, yc, hh, amp, seed) {
      var r = .25, W = t.W, cw = Math.ceil(W * 2 * r), chh = Math.ceil(hh * r), g, img, p, x, y, a, col = tone(V.paper), o;
      el.width = cw; el.height = chh; el.style.top = (yc - hh / 2) + 'px'; el.style.height = hh + 'px';
      if (V.ink) return;
      g = el.getContext('2d'); img = g.createImageData(cw, chh); p = img.data;
      for (y = 0, o = 0; y < chh; y++) for (x = 0; x < cw; x++, o += 4) {
        var u = x / r / W * TAU * Math.max(1, Math.round(W / 700)), top = .5 + .08 * Math.sin(u * 2 + seed) + .05 * Math.sin(u * 3 + seed * 2), yy = y / chh;
        a = Math.max(0, .55 + .3 * Math.sin(u + seed) + .15 * Math.sin(u * 3 + seed * 3)) * Math.exp(-Math.pow((yy - top) / .22, 2) * 1.4);
        p[o] = col[0]; p[o + 1] = col[1]; p[o + 2] = col[2]; p[o + 3] = Math.min(255, a * amp * 255);
      }
      g.putImageData(img, 0, 0);
    }
    // Baked in slices of about 8 ms so nothing blocks the page.
    function bake(b, done) {
      var r = b.el.getBoundingClientRect(), id = ++b.gen;
      var t = { W: Math.round(r.width), H: Math.round(r.height) };
      if (!t.W || !t.H) return done();
      t.d = V.px ? 1 / V.px : Z.dpr(); t.lw = Math.max(.8, 1 / t.d);
      plan(t);
      t.cw = Math.ceil(t.W * t.d); t.ch = Math.ceil(t.H * t.d);
      var fc = document.createElement('canvas'); fc.width = t.cw; fc.height = t.ch;
      t.inkY = (t.f.yG + (t.H - t.f.yG) * .3) * t.d; t.fg = fc.getContext('2d', { willReadFrequently: true }); t.h = new Float32Array(t.cw * t.ch); t.sh = new Float32Array(t.cw * t.ch);
      var y = Math.floor(t.f.yG * t.d), y2 = y, f = t.f, bw = (f.tiers[2].x1 - f.tiers[2].x0) / 2;
      (function step() {
        if (id !== b.gen) return done();
        var t0 = performance.now(), x, i, X, Y;
        for (; y < t.ch && performance.now() - t0 < 8; y++) for (x = 0, i = y * t.cw; x < t.cw; x++, i++) {
          X = x / t.d; Y = y / t.d;
          if (onStair(f, X, Y) || (Y < f.base && Math.abs(X - f.cx) < bw)) { t.h[i] = -2; continue; }
          t.h[i] = height(t, X, Y); var dx = (X - f.cx) / (bw * 1.1), dy = (Y - f.base - 2) / 10; t.sh[i] = Math.exp(-dx * dx * dx * dx - dy * dy) * (Y > f.base - 4);
        }
        for (; y >= t.ch && y2 < t.ch && performance.now() - t0 < 8; y2 = Math.min(t.ch, y2 + 24)) gravel(t, y2, Math.min(t.ch, y2 + 24));
        if (y2 < t.ch) return setTimeout(step, 0);
        t.fg.setTransform(t.d, 0, 0, t.d, 0, 0); altar(t); nature(t); if (art) statue(t); t.fg.setTransform(1, 0, 0, 1, 0, 0);
        [b.back, b.front].forEach(function (c) { c.width = t.cw; c.height = t.ch; });
        t.bg = b.back.getContext('2d'); t.bg.setTransform(t.d, 0, 0, t.d, 0, 0); back(t);
        b.front.getContext('2d').drawImage(fc, 0, 0);
        mist(t, b.m1, f.yG - t.H * .16, t.H * .34, lit(.85, .5), 1); mist(t, b.m2, f.yG + t.H * .02, t.H * .14, lit(.7, .4), 4);
        b.kite.style.offsetPath = 'path("M ' + [f.cx - t.W * .3, t.H * .16, 'A', t.W * .3, t.H * .05, 0, 1, 1, f.cx + t.W * .3, t.H * .16, 'A', t.W * .3, t.H * .05, 0, 1, 1, f.cx - t.W * .3, t.H * .16].join(' ') + '")';
        b.kite.style.color = css(lit(.32, .7));
        [0, 1, 2].forEach(function (k) { var p = b['p' + k], x0 = t.W * (.08 + .3 * k), w = t.W * .22; p.style.color = css(lit(.5, .62)); p.style.offsetPath = 'path("M ' + [x0, -12, 'C', x0 + w * .6, t.H * .3, x0 - w * .2, t.H * .6, x0 + w, t.H + 12].join(' ') + '")'; }); b.el.classList.toggle('px', !!V.px); b.el.classList.toggle('ink', V.ink); b.el.classList.add('on');
        done();
      })();
    }
    function want(b) { if (q.indexOf(b) < 0) q.push(b); if (!busy) pump(); }
    function pump() { var b = q[0]; busy = !!b; if (b) bake(b, function () { q.shift(); setTimeout(pump, 0); }); }
    return function () {
      palette();
      document.querySelectorAll('.bed.rest').forEach(function (el) {
        var b = { el: el, gen: 0, w: 0 }, ns = 'http://www.w3.org/2000/svg';
        ['back', 'm1', 'kite', 'front', 'm2', 'p0', 'p1', 'p2'].forEach(function (n) {
          var c = n === 'kite' || n[0] === 'p' ? document.createElementNS(ns, 'svg') : document.createElement('canvas');
          c.setAttribute('class', n === 'm1' || n === 'm2' ? 'mist ' + n : n[0] === 'p' ? 'petal ' + n : n); b[n] = el.appendChild(c);
          if (n[0] === 'p') { c.setAttribute('viewBox', '-3 -5 6 10'); c.innerHTML = '<path fill="currentColor" d="M0 4.6C-1.6 3-2.8.6-2.6-1.6-2.4-3.6-1-4.6 0-3.6 1-4.6 2.4-3.6 2.6-1.6 2.8.6 1.6 3 0 4.6Z"/>'; }
        });
        b.kite.setAttribute('viewBox', '-12 -4 24 9');
        b.kite.innerHTML = '<path fill="currentColor" d="M0-3.2C.7-3.2 1-2.4 1.1-1.7 2.6-1.6 4.6-2 6.6-2.9L11.6-2.4 8.4-.9 4.8.3 1.3 1.1 1.8 4.3 0 3.4-1.8 4.3-1.3 1.1-4.8.3-8.4-.9-11.6-2.4-6.6-2.9C-4.6-2-2.6-1.6-1.1-1.7-1-2.4-.7-3.2 0-3.2Z"/>';
        bands.push(b);
        seen(el, function () { b.live = true; load().then(function () { want(b); }); }, '400px 0px');
        new IntersectionObserver(function (en) { el.classList.toggle('go', en[en.length - 1].isIntersecting); }).observe(el);
        new ResizeObserver(function () { var w = el.clientWidth; if (w === b.w) return; b.w = w; if (b.live) want(b); }).observe(el);
      });
      onTheme(function () { palette(); bands.forEach(function (b) { if (b.live) want(b); }); });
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
