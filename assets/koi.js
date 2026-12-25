(function () {
  var cv = document.getElementById('koi'), btn = document.getElementById('koi-pause');
  if (!cv || !cv.getContext || window.koiPond) return;
  window.koiPond = true;
  var box = cv.parentNode, cx = cv.getContext('2d'), root = document.documentElement;
  var rm = matchMedia('(prefers-reduced-motion: reduce)');
  var N = 9, PROF = [.07, .1, .112, .108, .096, .08, .062, .044, .03], BEND = .3;
  var W = 0, H = 0, fish = [], rings = [], C = {}, want = !rm.matches, seen = false, raf = 0, last = 0, ema = 1 / 60, slow = 0, down = false, lastRing = 0;
  var t = function (k, d) { return (window.AP_I18N && window.AP_I18N.t(k)) || d; };
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };

  function colours() {
    var s = getComputedStyle(box), g = function (k) { return s.getPropertyValue(k).trim(); };
    C.g = g('--bg'); C.i = g('--ink'); C.a = g('--koi') || C.i;
  }

  // Spots ride the spine as [along, across, size, colour], so no texture has to bend.
  var KINDS = [
    [[.18, -.2, .9, 'a'], [.45, .25, 1, 'a'], [.7, -.1, .8, 'a']],
    [[.08, 0, .75, 'a']],
    [[.25, .1, 1, 'a'], [.55, -.3, .9, 'a'], [.4, .5, .4, 'i'], [.68, .2, .35, 'i']],
    [[.2, -.3, .8, 'i'], [.35, .3, .9, 'a'], [.6, -.1, 1, 'i'], [.15, .4, .5, 'a']],
    []
  ];

  function make(i) {
    var L = Math.max(72, Math.min(130, W * .17)) * (.85 + rnd() * .3), a = rnd() * 6.283, s = L / N, x = W * (.15 + rnd() * .7), y = H * (.15 + rnd() * .7), j = [];
    for (var k = 0; k < N; k++) j.push([x - Math.cos(a) * s * k, y - Math.sin(a) * s * k]);
    return { j: j, s: s, L: L, a: a, v: 0, cruise: 16 + rnd() * 12, w: rnd() * 100, spots: KINDS[i % KINDS.length], look: 0, lx: 0, ly: 0 };
  }

  function step(dt) {
    var m = Math.min(W, H) * .2;
    fish.forEach(function (f) {
      var h = f.j[0], dx = Math.cos(f.a), dy = Math.sin(f.a), k;
      if (h[0] < m) dx += (m - h[0]) / m * 2; else if (h[0] > W - m) dx -= (h[0] - W + m) / m * 2;
      if (h[1] < m) dy += (m - h[1]) / m * 2; else if (h[1] > H - m) dy -= (h[1] - H + m) / m * 2;
      // ponytail: O(n²) over at most nine fish; bin into a grid past fifty.
      fish.forEach(function (o) {
        if (o === f) return;
        var ox = h[0] - o.j[0][0], oy = h[1] - o.j[0][1], d = Math.hypot(ox, oy) || 1, r = (f.L + o.L) * .6;
        if (d < r) { dx += ox / d * (r - d) / r * 3; dy += oy / d * (r - d) / r * 3; }
      });
      if (f.look > 0) {
        f.look -= dt;
        var lx = f.lx - h[0], ly = f.ly - h[1], ld = Math.hypot(lx, ly) || 1;
        if (ld > f.L * .5) { dx += lx / ld * 2.5; dy += ly / ld * 2.5; }
      }
      f.w += dt;
      var turn = wrap(Math.atan2(dy, dx) - f.a), max = 1.7 * dt;
      f.a = wrap(f.a + Math.max(-max, Math.min(max, turn)) + Math.sin(f.w * .9 + f.L) * .35 * dt);
      f.v += ((f.look > 0 ? 2 : 1) * f.cruise - f.v) * Math.min(1, dt * 1.2);
      h[0] += Math.cos(f.a) * f.v * dt; h[1] += Math.sin(f.a) * f.v * dt;
      var prev = f.a;
      for (k = 1; k < N; k++) {
        var p = f.j[k - 1], q = f.j[k], ang = Math.atan2(p[1] - q[1], p[0] - q[0]), d2 = wrap(ang - prev);
        if (Math.abs(d2) > BEND) ang = prev + Math.sign(d2) * BEND;
        q[0] = p[0] - Math.cos(ang) * f.s; q[1] = p[1] - Math.sin(ang) * f.s; prev = ang;
      }
    });
  }

  function side(f, k, sgn) {
    var p = f.j[k], n = f.j[Math.min(k + 1, N - 1)], b = f.j[Math.max(k - 1, 0)], ang = Math.atan2(b[1] - n[1], b[0] - n[0]), w = PROF[k] * f.L * sgn;
    return [p[0] - Math.sin(ang) * w, p[1] + Math.cos(ang) * w, ang];
  }

  function fin(x, y, ang, rx, ry) {
    cx.beginPath(); cx.ellipse(x, y, rx, ry, ang, 0, 6.283); cx.fill(); cx.stroke();
  }

  function draw(now) {
    cx.clearRect(0, 0, W, H);
    cx.lineJoin = cx.lineCap = 'round';
    rings = rings.filter(function (r) { return now - r.t < 1800; });
    rings.forEach(function (r) {
      var p = (now - r.t) / 1800;
      cx.globalAlpha = (1 - p) * .7; cx.strokeStyle = C.i; cx.lineWidth = 1.25;
      cx.beginPath(); cx.arc(r.x, r.y, 6 + p * 70, 0, 6.283); cx.stroke();
      if (p > .12) { cx.beginPath(); cx.arc(r.x, r.y, 6 + (p - .12) * 46, 0, 6.283); cx.stroke(); }
    });
    cx.globalAlpha = 1;
    fish.forEach(function (f) {
      var k, l = [], r = [], j = f.j, L = f.L, e = j[N - 1], tb = Math.atan2(j[N - 2][1] - e[1], j[N - 2][0] - e[0]);
      for (k = 0; k < N; k++) { l.push(side(f, k, 1)); r.push(side(f, k, -1)); }
      cx.fillStyle = C.g; cx.strokeStyle = C.i; cx.lineWidth = 1.2;
      var p1 = l[2], p2 = r[2], bend = wrap(f.a - tb);
      fin(p1[0], p1[1], p1[2] + 2.2 + bend * .3, L * .1, L * .04);
      fin(p2[0], p2[1], p2[2] - 2.2 + bend * .3, L * .1, L * .04);
      var ta = tb + bend * .6, sp = .45;
      cx.beginPath(); cx.moveTo(e[0], e[1]);
      cx.quadraticCurveTo(e[0] - Math.cos(ta - sp * .4) * L * .16, e[1] - Math.sin(ta - sp * .4) * L * .16, e[0] - Math.cos(ta - sp) * L * .26, e[1] - Math.sin(ta - sp) * L * .26);
      cx.lineTo(e[0] - Math.cos(ta) * L * .17, e[1] - Math.sin(ta) * L * .17);
      cx.lineTo(e[0] - Math.cos(ta + sp) * L * .26, e[1] - Math.sin(ta + sp) * L * .26);
      cx.quadraticCurveTo(e[0] - Math.cos(ta + sp * .4) * L * .16, e[1] - Math.sin(ta + sp * .4) * L * .16, e[0], e[1]);
      cx.fill(); cx.stroke();
      var b = new Path2D(), nose = [j[0][0] + Math.cos(f.a) * PROF[0] * L * 1.4, j[0][1] + Math.sin(f.a) * PROF[0] * L * 1.4];
      b.moveTo(nose[0], nose[1]);
      b.quadraticCurveTo(l[0][0] + Math.cos(f.a) * PROF[0] * L, l[0][1] + Math.sin(f.a) * PROF[0] * L, l[0][0], l[0][1]);
      for (k = 1; k < N; k++) b.quadraticCurveTo(l[k - 1][0], l[k - 1][1], (l[k - 1][0] + l[k][0]) / 2, (l[k - 1][1] + l[k][1]) / 2);
      b.lineTo(r[N - 1][0], r[N - 1][1]);
      for (k = N - 1; k > 0; k--) b.quadraticCurveTo(r[k][0], r[k][1], (r[k][0] + r[k - 1][0]) / 2, (r[k][1] + r[k - 1][1]) / 2);
      b.lineTo(r[0][0], r[0][1]);
      b.quadraticCurveTo(r[0][0] + Math.cos(f.a) * PROF[0] * L, r[0][1] + Math.sin(f.a) * PROF[0] * L, nose[0], nose[1]);
      b.closePath(); cx.fill(b);
      cx.save(); cx.clip(b);
      f.spots.forEach(function (s) {
        var at = s[0] * (N - 1), i0 = Math.floor(at), i1 = Math.min(i0 + 1, N - 1), u = at - i0, a = l[i0], b = r[i0], c = l[i1], d = r[i1];
        var x = (a[0] + b[0]) / 2 * (1 - u) + (c[0] + d[0]) / 2 * u, y = (a[1] + b[1]) / 2 * (1 - u) + (c[1] + d[1]) / 2 * u, w = PROF[i0] * L;
        x += -Math.sin(a[2]) * w * s[1]; y += Math.cos(a[2]) * w * s[1];
        cx.fillStyle = s[3] === 'a' ? C.a : C.i;
        cx.beginPath(); cx.ellipse(x, y, w * s[2] * 1.3, w * s[2], a[2], 0, 6.283); cx.fill();
      });
      cx.restore(); cx.stroke(b);
      cx.fillStyle = C.i;
      [l[0], r[0]].forEach(function (p) { cx.beginPath(); cx.arc((p[0] * 2 + j[0][0]) / 3, (p[1] * 2 + j[0][1]) / 3, Math.max(1, L * .012), 0, 6.283); cx.fill(); });
    });
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    ema += (dt - ema) * .05;
    if (ema > .028 && fish.length > 4) { if (++slow > 90) { fish.pop(); slow = 0; } } else slow = 0;
    step(dt); draw(now);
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
      for (i = 0; i < 120; i++) step(1 / 30);
    }
    fish.forEach(function (f) { f.j.forEach(function (p) { p[0] = Math.max(0, Math.min(W, p[0])); p[1] = Math.max(0, Math.min(H, p[1])); }); });
    draw(performance.now());
  }

  function poke(e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    if (now - lastRing < 120) return;
    lastRing = now;
    rings.push({ x: x, y: y, t: now });
    fish.slice().sort(function (a, b) { return Math.hypot(a.j[0][0] - x, a.j[0][1] - y) - Math.hypot(b.j[0][0] - x, b.j[0][1] - y); }).slice(0, 3).forEach(function (f) { f.look = 1.4; f.lx = x; f.ly = y; });
    if (!raf) draw(now);
  }

  cv.addEventListener('pointerdown', function (e) { down = true; lastRing = 0; poke(e); });
  cv.addEventListener('pointermove', function (e) { if (down) poke(e); });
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
