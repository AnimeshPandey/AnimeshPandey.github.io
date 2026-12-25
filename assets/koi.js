(function () {
  var cv = document.getElementById('koi'), btn = document.getElementById('koi-pause');
  if (!cv || !cv.getContext || window.koiPond) return;
  window.koiPond = true;
  var box = cv.parentNode, cx = cv.getContext('2d'), root = document.documentElement, feed = box.classList.contains('pond');
  var rm = matchMedia('(prefers-reduced-motion: reduce)');
  var N = 9, PROF = [.125, .15, .155, .148, .132, .11, .084, .058, .036], BEND = .3, TAU = 6.283, PI = 3.1416;
  var W = 0, H = 0, fish = [], rings = [], food = [], bubbles = [], C = {}, want = !rm.matches, seen = false, raf = 0, last = 0, ema = 1 / 60, slow = 0, down = false, lastRing = 0;
  var t = function (k, d) { return (window.AP_I18N && window.AP_I18N.t(k)) || d; };
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  var px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  function lum(c) {
    px.fillStyle = '#808080'; px.fillStyle = c || '#808080'; px.fillRect(0, 0, 1, 1);
    var d = px.getImageData(0, 0, 1, 1).data;
    return d[0] * .299 + d[1] * .587 + d[2] * .114;
  }

  function colours() {
    var s = getComputedStyle(box), g = function (k) { return s.getPropertyValue(k).trim(); };
    C.g = g('--bg'); C.i = g('--ink');
    var a = g('--koi') || C.i, light = lum(C.g) >= lum(C.i), pale = light || !feed;
    // Pond koi are white; behind 404 text bodies stay ground to keep 4.5:1.
    C.body = pale ? C.g : C.i; C.line = pale ? C.i : C.g; C.shade = light;
    C.a = feed && Math.abs(lum(a) - lum(C.body)) < 48 ? C.line : a;
  }

  // Spots ride the spine as [along, across, size, colour]; overlapping ones merge into patches.
  var KINDS = [
    [[.1, 0, .95, 'a'], [.34, .2, 1.05, 'a'], [.42, -.22, .85, 'a'], [.66, .05, .8, 'a']],
    [[.03, 0, .62, 'a']],
    [[.16, .1, .9, 'a'], [.46, -.2, 1, 'a'], [.32, .5, .32, 'i'], [.6, .32, .3, 'i'], [.76, -.25, .26, 'i']],
    [[.14, -.32, .75, 'i'], [.3, .22, .95, 'a'], [.52, -.12, .95, 'i'], [.7, .32, .6, 'a']],
    [],
    [[.22, -.15, 1, 'a'], [.5, .2, .9, 'a'], [.55, -.3, .5, 'a']]
  ];

  function make(i) {
    var L = Math.max(72, Math.min(130, W * .17)) * (.85 + rnd() * .3), a = rnd() * TAU, s = L / N, x = W * (.15 + rnd() * .7), y = H * (.15 + rnd() * .7), j = [];
    for (var k = 0; k < N; k++) j.push([x - Math.cos(a) * s * k, y - Math.sin(a) * s * k]);
    return { j: j, s: s, L: L, a: a, v: 0, cruise: 16 + rnd() * 12, w: rnd() * 100, spots: KINDS[i % KINDS.length], look: 0, lx: 0, ly: 0,
      mode: 0, mt: rnd() * 4, tp: rnd() * TAU, fp: rnd() * TAU, joy: 0, full: 0, nib: 0, bub: 0, near: false };
  }

  function nose(f) { var n = PROF[0] * f.L * .9; return [f.j[0][0] + Math.cos(f.a) * n, f.j[0][1] + Math.sin(f.a) * n]; }

  function step(dt, now) {
    var m = Math.min(W, H) * .2;
    fish.forEach(function (f) {
      var h = f.j[0], dx = Math.cos(f.a), dy = Math.sin(f.a), k, tx = 0, ty = 0, go = false;
      if (h[0] < m) dx += (m - h[0]) / m * 2; else if (h[0] > W - m) dx -= (h[0] - W + m) / m * 2;
      if (h[1] < m) dy += (m - h[1]) / m * 2; else if (h[1] > H - m) dy -= (h[1] - H + m) / m * 2;
      // ponytail: O(n²) over at most nine fish; bin into a grid past fifty.
      f.full -= dt; f.joy -= dt; f.look -= dt;
      if (f.full <= 0) food.forEach(function (p) {
        if (!go || Math.hypot(p.x - h[0], p.y - h[1]) < Math.hypot(tx - h[0], ty - h[1])) { tx = p.x; ty = p.y; go = true; }
      });
      var eat = go;
      if (!go && f.look > 0) { tx = f.lx; ty = f.ly; go = true; }
      fish.forEach(function (o) {
        if (o === f) return;
        var ox = h[0] - o.j[0][0], oy = h[1] - o.j[0][1], d = Math.hypot(ox, oy) || 1, r = (f.L + o.L) * (eat ? .3 : .6);
        if (d < r) { dx += ox / d * (r - d) / r * 3; dy += oy / d * (r - d) / r * 3; }
      });
      var gx = tx - h[0], gy = ty - h[1], gd = Math.hypot(gx, gy) || 1;
      if (go && gd > f.L * (eat ? .05 : .3)) { dx += gx / gd * (eat ? 5 : 2.5); dy += gy / gd * (eat ? 5 : 2.5); }
      f.near = go && gd < f.L * .5;
      if ((f.mt -= dt) <= 0) { var r = rnd(); f.mode = r < .3 ? 1 : r < .42 ? 2 : 0; f.mt = f.mode === 2 ? .6 : f.mode === 1 ? 1.5 + rnd() * 2 : 3 + rnd() * 4; }
      var goal = go ? Math.max(eat ? .6 : .2, Math.min(2, gd / f.L)) : f.mode === 1 ? .18 : f.mode === 2 ? 2.2 : 1;
      f.w += dt;
      var turn = wrap(Math.atan2(dy, dx) - f.a), max = 1.7 * dt;
      f.a = wrap(f.a + Math.max(-max, Math.min(max, turn)) + Math.sin(f.w * .9 + f.L) * .35 * dt);
      f.v += (goal * f.cruise - f.v) * Math.min(1, dt * (f.mode === 2 ? 3 : 1.2));
      h[0] += Math.cos(f.a) * f.v * dt; h[1] += Math.sin(f.a) * f.v * dt;
      var prev = f.a;
      for (k = 1; k < N; k++) {
        var p = f.j[k - 1], q = f.j[k], ang = Math.atan2(p[1] - q[1], p[0] - q[0]), d2 = wrap(ang - prev);
        if (Math.abs(d2) > BEND) ang = prev + Math.sign(d2) * BEND;
        q[0] = p[0] - Math.cos(ang) * f.s; q[1] = p[1] - Math.sin(ang) * f.s; prev = ang;
      }
      var sp = Math.min(1.6, f.v / f.cruise);
      f.tp += dt * (2 + 5 * sp) * (f.joy > 0 ? 1.8 : 1);
      f.fp += dt * (3.4 - 1.6 * Math.min(1, sp / 2));
      if (f.near) {
        f.nib += dt;
        if (f.nib - f.bub > .55 && bubbles.length < 30) { f.bub = f.nib; var n = nose(f); bubbles.push({ x: n[0], y: n[1], t: now }); }
      }
      if (f.full <= 0) for (k = food.length - 1; k >= 0; k--) {
        if (Math.hypot(food[k].x - h[0], food[k].y - h[1]) < f.L * .24) {
          bubbles.push({ x: food[k].x, y: food[k].y, t: now }); food.splice(k, 1); f.full = 3; f.joy = .9; cv.dataset.fed = (+cv.dataset.fed || 0) + 1; break;
        }
      }
    });
  }

  // The drawn spine adds a swimming wave that grows toward the tail.
  function pose(f) {
    var j = f.j, Q = [], k, amp = f.L * (.016 + .022 * Math.min(1, f.v / f.cruise)) * (f.joy > 0 ? 2 : 1);
    for (k = 0; k < N; k++) {
      var n = j[Math.min(k + 1, N - 1)], b = j[Math.max(k - 1, 0)], g = Math.atan2(b[1] - n[1], b[0] - n[0]), o = Math.sin(f.tp - k * .75) * amp * Math.pow(k / (N - 1), 1.6);
      Q.push([j[k][0] - Math.sin(g) * o, j[k][1] + Math.cos(g) * o, g]);
    }
    for (k = 0; k < N; k++) { var n2 = Q[Math.min(k + 1, N - 1)], b2 = Q[Math.max(k - 1, 0)]; Q[k][2] = Math.atan2(b2[1] - n2[1], b2[0] - n2[0]); }
    return Q;
  }

  function at(Q, L, u, c) {
    var s = Math.max(0, Math.min(N - 1.001, u * (N - 1))), i = Math.floor(s), v = s - i, a = Q[i], b = Q[i + 1];
    var g = a[2] + wrap(b[2] - a[2]) * v, w = (PROF[i] + (PROF[i + 1] - PROF[i]) * v) * L * c;
    return [a[0] + (b[0] - a[0]) * v - Math.sin(g) * w, a[1] + (b[1] - a[1]) * v + Math.cos(g) * w, g];
  }

  function outline(f, Q) {
    var L = f.L, l = [], r = [], k, h = Q[0], ca = Math.cos(h[2]), sa = Math.sin(h[2]), hw = PROF[0] * L, nl = hw * .9;
    for (k = 0; k < N; k++) {
      var w = PROF[k] * L, q = Q[k], s = Math.sin(q[2]), c = Math.cos(q[2]);
      l.push([q[0] - s * w, q[1] + c * w]); r.push([q[0] + s * w, q[1] - c * w]);
    }
    var nx = h[0] + ca * nl, ny = h[1] + sa * nl, b = new Path2D();
    // Left open at the tail, so the stroke draws no seam where the tail joins.
    b.moveTo(r[N - 1][0], r[N - 1][1]);
    for (k = N - 1; k > 0; k--) b.quadraticCurveTo(r[k][0], r[k][1], (r[k][0] + r[k - 1][0]) / 2, (r[k][1] + r[k - 1][1]) / 2);
    b.lineTo(r[0][0], r[0][1]);
    b.bezierCurveTo(r[0][0] + ca * nl * .55, r[0][1] + sa * nl * .55, nx + sa * hw * .55, ny - ca * hw * .55, nx, ny);
    b.bezierCurveTo(nx - sa * hw * .55, ny + ca * hw * .55, l[0][0] + ca * nl * .55, l[0][1] + sa * nl * .55, l[0][0], l[0][1]);
    for (k = 1; k < N; k++) b.quadraticCurveTo(l[k - 1][0], l[k - 1][1], (l[k - 1][0] + l[k][0]) / 2, (l[k - 1][1] + l[k][1]) / 2);
    b.lineTo(l[N - 1][0], l[N - 1][1]);
    return b;
  }

  function fin(x, y, ang, fl, fw) {
    cx.save(); cx.translate(x, y); cx.rotate(ang);
    cx.beginPath(); cx.ellipse(fl * .5, 0, fl * .5, fw * .5, 0, 0, TAU);
    cx.globalAlpha = .72; cx.fillStyle = C.body; cx.fill();
    cx.globalAlpha = .5; cx.strokeStyle = C.i; cx.stroke();
    cx.globalAlpha = .3; cx.strokeStyle = C.line; cx.beginPath();
    for (var r = -1; r <= 1; r++) { cx.moveTo(fl * .08, 0); cx.lineTo(fl * .82, r * fw * .3); }
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
  }

  function tail(f, Q) {
    var e = Q[N - 1], tl = f.L * .3, w0 = PROF[N - 1] * f.L, sw = Math.sin(f.tp - N * .75) * (.22 + .18 * Math.min(1, f.v / f.cruise)) * (f.joy > 0 ? 1.6 : 1);
    cx.save(); cx.translate(e[0], e[1]); cx.rotate(e[2] + PI + sw * .6); cx.transform(1, sw * .6, 0, 1, 0, 0);
    cx.beginPath(); cx.moveTo(0, -w0);
    cx.bezierCurveTo(tl * .35, -w0 * 1.3, tl * .7, -tl * .55, tl, -tl * .5);
    cx.quadraticCurveTo(tl * 1.1, -tl * .36, tl * .95, -tl * .24);
    cx.quadraticCurveTo(tl * .66, -tl * .08, tl * .56, 0);
    cx.quadraticCurveTo(tl * .66, tl * .08, tl * .95, tl * .24);
    cx.quadraticCurveTo(tl * 1.1, tl * .36, tl, tl * .5);
    cx.bezierCurveTo(tl * .7, tl * .55, tl * .35, w0 * 1.3, 0, w0);
    cx.closePath();
    cx.globalAlpha = .78; cx.fillStyle = C.body; cx.fill();
    cx.globalAlpha = .55; cx.strokeStyle = C.i; cx.stroke();
    cx.globalAlpha = .28; cx.strokeStyle = C.line; cx.beginPath();
    [[.92, -.42], [.85, -.2], [.85, .2], [.92, .42]].forEach(function (q) { cx.moveTo(tl * .06, 0); cx.lineTo(tl * q[0], tl * q[1]); });
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
  }

  function koi(f) {
    var Q = f.Q, b = f.B, L = f.L, k, sp = Math.min(1, f.v / (2 * f.cruise)), base = 1.05 - .55 * sp, amp = .4 - .26 * sp;
    cx.lineWidth = .9;
    [1, -1].forEach(function (sg) {
      var p = at(Q, L, .53, .8 * sg);
      fin(p[0], p[1], p[2] + PI - sg * (.75 + .12 * Math.sin(f.fp * .8 + sg)), L * .1, L * .06);
      p = at(Q, L, .17, .86 * sg);
      fin(p[0], p[1], p[2] + PI - sg * (base + amp * Math.sin(f.fp + (sg > 0 ? 0 : .9))), L * .21, L * .13);
    });
    tail(f, Q);
    cx.fillStyle = C.body; cx.fill(b);
    cx.save(); cx.clip(b);
    f.spots.forEach(function (s) {
      var p = at(Q, L, s[0], s[1]), w = PROF[Math.round(s[0] * (N - 1))] * L;
      cx.fillStyle = s[3] === 'a' ? C.a : C.line;
      cx.beginPath(); cx.ellipse(p[0], p[1], w * s[2] * 1.25, w * s[2], p[2], 0, TAU); cx.fill();
    });
    cx.globalAlpha = .22; cx.strokeStyle = C.line; cx.lineWidth = 1.1; cx.beginPath();
    for (k = 0; k <= 6; k++) { var d = at(Q, L, .26 + k * .06, 0); if (k) cx.lineTo(d[0], d[1]); else cx.moveTo(d[0], d[1]); }
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
    cx.strokeStyle = C.line; cx.lineWidth = 1.1; cx.stroke(b);
    var h = Q[0], ca = Math.cos(h[2]), sa = Math.sin(h[2]), hw = PROF[0] * L, nl = hw * .9, er = Math.max(1.5, L * .03);
    [1, -1].forEach(function (sg) {
      var ex = h[0] + ca * nl * .2 - sa * hw * .74 * sg, ey = h[1] + sa * nl * .2 + ca * hw * .74 * sg;
      cx.fillStyle = C.line; cx.beginPath(); cx.arc(ex, ey, er, 0, TAU); cx.fill();
      cx.fillStyle = C.body; cx.beginPath(); cx.arc(ex - er * .35, ey - er * .38, er * .4, 0, TAU); cx.fill();
      var mx = h[0] + ca * nl * .82 - sa * hw * .34 * sg, my = h[1] + sa * nl * .82 + ca * hw * .34 * sg, reach = L * .085 + Math.sin(f.tp * .7 + sg) * L * .012;
      cx.globalAlpha = .75; cx.strokeStyle = C.i; cx.lineWidth = .9; cx.beginPath(); cx.moveTo(mx, my);
      cx.quadraticCurveTo(mx + ca * L * .06 - sa * L * .02 * sg, my + sa * L * .06 + ca * L * .02 * sg, mx + ca * L * .04 - sa * reach * sg, my + sa * L * .04 + ca * reach * sg);
      cx.stroke(); cx.globalAlpha = 1;
    });
    if (f.near) {
      cx.strokeStyle = C.line; cx.lineWidth = .9; cx.beginPath();
      cx.arc(h[0] + ca * nl * .86, h[1] + sa * nl * .86, L * .018 * (.45 + .55 * Math.abs(Math.sin(f.nib * 9))), 0, TAU); cx.stroke();
    }
  }

  function draw(now) {
    cx.clearRect(0, 0, W, H);
    cx.lineJoin = cx.lineCap = 'round';
    fish.forEach(function (f) { f.Q = pose(f); f.B = outline(f, f.Q); });
    if (C.shade) {
      cx.fillStyle = C.line; cx.globalAlpha = .08;
      fish.forEach(function (f) { cx.save(); cx.translate(f.L * .05, f.L * .08); cx.fill(f.B); cx.restore(); });
      cx.globalAlpha = 1;
    }
    fish.forEach(koi);
    food = food.filter(function (p) { return now - p.t < 9000; });
    cx.fillStyle = C.i;
    food.forEach(function (p) {
      cx.globalAlpha = Math.min(1, (9000 - (now - p.t)) / 1500) * .85;
      cx.beginPath(); cx.arc(p.x, p.y + Math.sin(now / 400 + p.x) * .6, 2.4, 0, TAU); cx.fill();
    });
    bubbles = bubbles.filter(function (b) { return now - b.t < 1100; });
    cx.strokeStyle = C.i; cx.lineWidth = 1;
    bubbles.forEach(function (b) {
      var p = (now - b.t) / 1100;
      cx.globalAlpha = (1 - p) * .7;
      cx.beginPath(); cx.arc(b.x + Math.sin(p * 6 + b.x) * 1.5, b.y - p * 6, 1.5 + p * 3, 0, TAU); cx.stroke();
    });
    rings = rings.filter(function (r) { return now - r.t < 1800; });
    cx.lineWidth = 1.25;
    rings.forEach(function (r) {
      var p = (now - r.t) / 1800;
      cx.globalAlpha = (1 - p) * .55;
      cx.beginPath(); cx.arc(r.x, r.y, 6 + p * 70, 0, TAU); cx.stroke();
      if (p > .12) { cx.beginPath(); cx.arc(r.x, r.y, 6 + (p - .12) * 46, 0, TAU); cx.stroke(); }
    });
    cx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    ema += (dt - ema) * .05;
    if (ema > .028 && fish.length > 4) { if (++slow > 90) { fish.pop(); slow = 0; } } else slow = 0;
    step(dt, now); draw(now);
    tick();
  }

  function tick() {
    var go = want && seen && !document.hidden;
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function label() {
    var own = want ? btn.dataset.pause : btn.dataset.play;
    if (own) return void (btn.textContent = own);
    btn.dataset.i18n = want ? 'pond.pause' : 'pond.play'; btn.textContent = t(btn.dataset.i18n, want ? 'Pause' : 'Play');
  }

  function size() {
    var r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!r.width) return;
    var fresh = !W;
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fresh) {
      var n = +cv.dataset.fish || Math.max(6, Math.min(9, Math.round(W * H / 40000)));
      for (var i = 0; i < n; i++) fish.push(make(i));
      for (i = 0; i < 120; i++) step(1 / 30, 0);
    }
    fish.forEach(function (f) { f.j.forEach(function (p) { p[0] = Math.max(0, Math.min(W, p[0])); p[1] = Math.max(0, Math.min(H, p[1])); }); });
    draw(performance.now());
  }

  function spot(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  function poke(e) {
    var p = spot(e), x = p[0], y = p[1], now = performance.now();
    if (now - lastRing < 120) return;
    lastRing = now;
    rings.push({ x: x, y: y, t: now });
    fish.slice().sort(function (a, b) { return Math.hypot(a.j[0][0] - x, a.j[0][1] - y) - Math.hypot(b.j[0][0] - x, b.j[0][1] - y); }).slice(0, 3).forEach(function (f) { f.look = 1.4; f.lx = x; f.ly = y; });
    if (!raf) draw(now);
  }

  cv.addEventListener('pointerdown', function (e) { down = true; lastRing = 0; poke(e); });
  cv.addEventListener('pointermove', function (e) { if (down) poke(e); });
  // A tap (not a drag or a scroll) drops a pellet for the nearest koi.
  cv.addEventListener('click', function (e) {
    if (!feed) return;
    var p = spot(e);
    food.push({ x: p[0], y: p[1], t: performance.now() });
    if (food.length > 6) food.shift();
    if (!raf) draw(performance.now());
  });
  addEventListener('pointerup', function () { down = false; });
  btn.addEventListener('click', function () { want = !want; label(); tick(); });
  document.addEventListener('localechange', label);
  document.addEventListener('visibilitychange', tick);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }).observe(box);
  new ResizeObserver(size).observe(box);
  new MutationObserver(function () { colours(); if (!raf) draw(performance.now()); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-break', 'class'] });
  colours(); label();
  btn.classList.add('ready');
})();
