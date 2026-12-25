(function () {
  var cv = document.getElementById('koi'), btn = document.getElementById('koi-pause');
  if (!cv || !cv.getContext || window.koiPond) return;
  var api = window.koiPond = {};
  var box = cv.parentNode, cx = cv.getContext('2d'), root = document.documentElement, feed = box.classList.contains('pond');
  var sh = document.createElement('canvas'), sx = sh.getContext('2d'), SQ = .25;
  var rm = matchMedia('(prefers-reduced-motion: reduce)');
  var N = 10, PROF = [.1, .127, .137, .136, .127, .112, .094, .073, .053, .038], BEND = .32, TAU = 6.2832, PI = 3.1416;
  var W = 0, H = 0, fish = [], pads = [], sky = [], rings = [], food = [], bubbles = [], C = {}, want = !rm.matches, seen = false, raf = 0, last = 0, ema = 1 / 60, slow = 0;
  var down = false, lastRing = 0, lastLook = 0, pp = null, lastGold = 0, form = null, clock = 0;
  var boats = [], bt = 0, nextB = 9 + Math.random() * 6, fly = null, ft = 0, nextF = 16 + Math.random() * 10, ct = 0, nextC = 28 + Math.random() * 10, casey = null;
  var t = function (k, d) { return (window.AP_I18N && window.AP_I18N.t(k)) || d; };
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  var px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  function rgb(c) {
    px.fillStyle = '#808080'; px.fillStyle = c || '#808080'; px.fillRect(0, 0, 1, 1);
    var d = px.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }
  function lum(v) { return v[0] * .299 + v[1] * .587 + v[2] * .114; }
  function css(v, a) { return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + (a == null ? 1 : a) + ')'; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k | 0, a[1] + (b[1] - a[1]) * k | 0, a[2] + (b[2] - a[2]) * k | 0]; }
  function far(a, b, d) { return Math.abs(lum(a) - lum(b)) >= d; }

  function colours() {
    var s = getComputedStyle(box), g = function (k) { return rgb(s.getPropertyValue(k).trim()); };
    var G = g('--bg'), I = g('--ink'), A = g('--koi'), P = g('--pad'), F = g('--bloom'), Y = g('--stamen'), light = lum(G) >= lum(I);
    // Pond koi take the lighter tone; behind 404 text they stay the ground, for 4.5:1.
    C.g = G; C.i = I; C.b = feed && !light ? I : G; C.e = feed && !light ? G : I;
    C.a = far(A, C.b, 48) ? A : C.e;
    C.p = far(P, G, 40) ? P : null;
    C.f = far(F, C.p || G, 30) ? F : C.b;
    C.y = far(Y, C.f, 30) ? Y : C.e;
    C.food = far(Y, G, 70) ? Y : I;
    C.shade = feed && light && lum(G) > 90;
    C.gold = far(Y, G, 60) ? mix(Y, A, .2) : far(mix(Y, A, .45), G, 40) ? mix(Y, A, .45) : C.b;
    var Fy = g('--fly'); C.fly = far(Fy, G, 50) ? Fy : I;
    fish.forEach(tint);
  }

  // Deeper koi sink into the ground colour.
  function tint(f) {
    var k = f.z * .5;
    var b = f.gold ? C.gold : C.b;
    f.cb = css(mix(b, C.g, k)); f.ca = f.gold ? f.cb : css(mix(C.a, C.g, k)); f.ce = css(mix(C.e, C.g, k)); f.cf = C.shade || f.gold ? css(mix(mix(b, C.e, .16), C.g, k)) : f.cb;
  }

  // Patches ride the spine as [along, across, size, colour], in real koi varieties.
  var KINDS = [
    [[.12, 0, 1.05, 'a'], [.38, .18, 1.1, 'a'], [.62, -.12, .9, 'a']],
    [[.04, 0, .62, 'a']],
    [[.15, .05, .95, 'a'], [.45, -.15, 1, 'a'], [.33, .55, .34, 'e'], [.58, .42, .3, 'e'], [.72, -.32, .26, 'e']],
    [[.12, -.3, .72, 'e'], [.3, .2, .95, 'a'], [.5, -.15, .95, 'e'], [.7, .3, .6, 'a']],
    [],
    [[.2, -.1, 1, 'a'], [.5, .22, .9, 'a'], [.56, -.36, .5, 'a']]
  ];

  function make(i, n) {
    var z = i < 2 ? rnd() * .2 : rnd() * .9, base = Math.max(58, Math.min(120, Math.min(W, H * 1.5) * .19));
    var L = base * (.85 + rnd() * .3) * (1 - .3 * z), a = rnd() * TAU, s = L / N, x = W * (.15 + rnd() * .7), y = H * (.15 + rnd() * (feed ? .55 : .7)), j = [];
    for (var k = 0; k < N; k++) j.push([x - Math.cos(a) * s * k, y - Math.sin(a) * s * k]);
    var f = { j: j, s: s, L: L, z: z, a: a, ta: a, tv: 0, v: 0, cruise: (16 + rnd() * 12) * L / 90, w: rnd() * 100, spots: KINDS[i % KINDS.length],
      look: 0, lx: 0, ly: 0, flee: 0, fx: 0, fy: 0, mode: 0, mt: rnd() * 4, tp: rnd() * TAU, fp: rnd() * TAU, joy: 0, full: 0, nib: 0, bub: 0, near: false, kiss: 3 + rnd() * 9 };
    if (C.g) tint(f);
    return f;
  }

  function makePads() {
    var n = W < 600 ? 2 : W < 1100 ? 3 : 4;
    pads = []; sky = [];
    for (var g = 0; g < 3; g++) sky.push({ x: rnd() * W, y: H * (.2 + rnd() * .6), r: Math.max(W, H) * (.18 + rnd() * .14), v: 3 + rnd() * 4 });
    for (var i = 0; i < n; i++) {
      var r = Math.max(20, Math.min(46, Math.min(W, H) * .08)) * (.8 + rnd() * .45);
      pads.push({ x: W * (i + .3 + rnd() * .4) / n, y: H * (.2 + rnd() * .45), r: r, rot: rnd() * TAU, spin: (rnd() - .5) * .04,
        vx: (rnd() - .5) * 5, vy: (rnd() - .5) * 3, b: 0, bv: 0, bloom: i === 1 });
    }
  }

  function nose(f) { var n = PROF[0] * f.L * .9; return [f.j[0][0] + Math.cos(f.a) * n, f.j[0][1] + Math.sin(f.a) * n]; }

  function ring(x, y, r, life, t0) { rings.push({ x: x, y: y, r: r, life: life, t: t0, pr: 0 }); if (rings.length > 40) rings.shift(); }

  function step(dt, now) {
    var mx = Math.min(W, H) * .14, my = H * .13, mb = feed ? H * .3 : my;
    if (form) formStep(dt);
    if (feed) {
      bt += dt; ft += dt; ct += dt;
      if (bt > nextB && now) { launch(); nextB = bt + 120 + Math.random() * 90; }
      if (ft > nextF && now && !fly) { buzz(); nextF = ft + 70 + Math.random() * 40; }
      if (ct > nextC && now) { peek(); nextC = ct + 55 + Math.random() * 15; }
      sail(dt, now); flyStep(dt, now);
    }
    fish.forEach(function (f) {
      if (f.T) return;
      var h = f.j[0], dx = Math.cos(f.a), dy = Math.sin(f.a), k, tx = 0, ty = 0, go = false;
      if (f.sp) { f.sp += (f.s - f.sp) * Math.min(1, dt * 3); if (Math.abs(f.sp - f.s) < .05) f.sp = 0; }
      if (f.Lr) { f.L += (f.Lr - f.L) * Math.min(1, dt * 2); if (Math.abs(f.L - f.Lr) < .3) { f.L = f.Lr; f.Lr = 0; } }
      if (h[0] < mx) dx += (mx - h[0]) / mx * 2; else if (h[0] > W - mx) dx -= (h[0] - W + mx) / mx * 2;
      if (h[1] < my) dy += (my - h[1]) / my * 2; else if (h[1] > H - mb) dy -= (h[1] - H + mb) / mb * 2;
      f.full -= dt; f.joy -= dt; f.look -= dt; f.flee -= dt;
      if (f.full <= 0) food.forEach(function (p) {
        if (!go || Math.hypot(p.x - h[0], p.y - h[1]) < Math.hypot(tx - h[0], ty - h[1])) { tx = p.x; ty = p.y; go = true; }
      });
      var eat = go;
      if (!go && f.look > 0) { tx = f.lx; ty = f.ly; go = true; }
      // ponytail: O(n²) over at most ten fish; bin into a grid past fifty.
      fish.forEach(function (o) {
        if (o === f) return;
        var ox = h[0] - o.j[0][0], oy = h[1] - o.j[0][1], d = Math.hypot(ox, oy) || 1, r = (f.L + o.L) * (eat ? .3 : .6), wz = Math.max(0, 1 - Math.abs(f.z - o.z) * 2);
        if (d < r) { dx += ox / d * (r - d) / r * 3 * wz; dy += oy / d * (r - d) / r * 3 * wz; }
      });
      var gx = tx - h[0], gy = ty - h[1], gd = Math.hypot(gx, gy) || 1, goal;
      if (go && gd > f.L * (eat ? .05 : .3)) { dx += gx / gd * (eat ? 5 : 2.5); dy += gy / gd * (eat ? 5 : 2.5); }
      if (f.flee > 0) {
        var ex = h[0] - f.fx, ey = h[1] - f.fy, ed = Math.hypot(ex, ey) || 1;
        dx += ex / ed * 6; dy += ey / ed * 6;
      }
      f.near = eat && gd < f.L * .5;
      if ((f.mt -= dt) <= 0) { var q = rnd(); f.mode = q < .3 ? 1 : q < .42 ? 2 : 0; f.mt = f.mode === 2 ? .6 : f.mode === 1 ? 1.5 + rnd() * 2 : 3 + rnd() * 4; }
      goal = f.flee > 0 ? 3.4 : go ? Math.max(eat ? .8 : .2, Math.min(eat ? 6 : 2, gd / f.L * (eat ? 2 : 1))) : f.mode === 1 ? .18 : f.mode === 2 ? 2.2 : 1;
      f.w += dt;
      var turn = wrap(Math.atan2(dy, dx) - f.a), max = (f.flee > 0 || eat ? 3.4 : 1.7) * dt;
      f.a = wrap(f.a + Math.max(-max, Math.min(max, turn)) + Math.sin(f.w * .9 + f.L) * .35 * dt);
      f.v += (goal * f.cruise - f.v) * Math.min(1, dt * (f.mode === 2 || f.flee > 0 || eat ? 3 : 1.2));
      h[0] += Math.cos(f.a) * f.v * dt; h[1] += Math.sin(f.a) * f.v * dt;
      var prev = f.a;
      for (k = 1; k < N; k++) {
        var p = f.j[k - 1], c = f.j[k], ang = Math.atan2(p[1] - c[1], p[0] - c[0]), d2 = wrap(ang - prev);
        if (Math.abs(d2) > BEND) ang = prev + Math.sign(d2) * BEND;
        c[0] = p[0] - Math.cos(ang) * (f.sp || f.s); c[1] = p[1] - Math.sin(ang) * (f.sp || f.s); prev = ang;
      }
      // The tail fin trails the body on a spring, so it lags and overshoots.
      f.tv += (wrap(prev - f.ta) * 38 - f.tv * 8) * dt; f.ta = wrap(f.ta + f.tv * dt);
      var sp = Math.min(1.6, f.v / f.cruise);
      f.tp += dt * (2 + 5 * sp) * (f.joy > 0 ? 1.8 : 1);
      f.fp += dt * (3.4 - 1.6 * Math.min(1, sp / 2));
      if (f.near) {
        f.nib += dt;
        if (f.nib - f.bub > .55 && bubbles.length < 30) { f.bub = f.nib; var n0 = nose(f); bubbles.push({ x: n0[0], y: n0[1], t: now }); }
      }
      if (feed && f.z < .3 && (f.kiss -= dt) <= 0) { var n1 = nose(f); ring(n1[0], n1[1], f.L * .22, 1400, now); f.kiss = 7 + rnd() * 11; }
      if (f.full <= 0) for (k = food.length - 1; k >= 0; k--) {
        if (Math.hypot(food[k].x - h[0], food[k].y - h[1]) < f.L * .24) {
          ring(food[k].x, food[k].y, f.L * .25, 1100, now);
          bubbles.push({ x: food[k].x, y: food[k].y, t: now }); food.splice(k, 1); f.full = 3; f.joy = .9; cv.dataset.fed = (+cv.dataset.fed || 0) + 1; break;
        }
      }
    });
    sky.forEach(function (g) { g.x += g.v * dt; if (g.x - g.r > W) g.x = -g.r; });
    pads.forEach(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      if (p.x < p.r || p.x > W - p.r) p.vx = Math.abs(p.vx) * (p.x < p.r ? 1 : -1);
      if (p.y < H * .15 + p.r || p.y > H * .7 - p.r) p.vy = Math.abs(p.vy) * (p.y < H * .15 + p.r ? 1 : -1);
      rings.forEach(function (r) {
        var age = now - r.t, rad = age > 0 ? ripple(r, age) : 0, d = Math.hypot(p.x - r.x, p.y - r.y);
        if (r.pr < d && d <= rad) p.bv += 3 * (1 - age / r.life) * Math.min(1, r.r / 60);
      });
      p.bv += (-p.b * 26 - p.bv * 3.5) * dt; p.b += p.bv * dt;
    });
    rings.forEach(function (r) { var age = now - r.t; r.pr = age > 0 ? ripple(r, age) : 0; });
  }

  // Strokes of the letters AP, from tail to head, in units of the letter height.
  var AP = [[[0, 1], [.36, 0]], [[.72, 1], [.36, 0]], [[.98, 1], [.98, 0]], [[.98, 0], [1.13, .02], [1.23, .1], [1.25, .26], [1.2, .42], [1.1, .5], [.98, .52]], [[.15, .6], [.57, .6]]];

  function along(P, n) {
    var d = [0], k, i, out = [];
    for (k = 1; k < P.length; k++) d.push(d[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    for (i = 0; i < n; i++) {
      var at = d[d.length - 1] * (1 - i / (n - 1)), j = 1;
      while (j < d.length - 1 && d[j] < at) j++;
      var u = (at - d[j - 1]) / (d[j] - d[j - 1] || 1);
      out.push([P[j - 1][0] + (P[j][0] - P[j - 1][0]) * u, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * u]);
    }
    out.len = d[d.length - 1];
    return out;
  }

  // The koi glide into the letters AP, hold, then scatter.
  function gather() {
    if (!fish.length || form) return;
    var by = fish.slice().sort(function (a, b) { return b.L - a.L; }), ls = by.map(function (f) { return f.L; }).sort(function (a, b) { return a - b; });
    var h = Math.min(ls[ls.length >> 1] * .95, H * .5, W * .6), x0 = W / 2 - h * .63, y0 = H * .42 - h / 2, used = by.slice(0, Math.min(5, by.length));
    used.forEach(function (f, i) {
      f.T = along(AP[i].map(function (q) { return [x0 + q[0] * h, y0 + q[1] * h]; }), N);
      f.F = f.j.map(function (q) { return q.slice(); }); f.z0 = f.z; f.z = Math.min(f.z, .12); f.L0 = f.Lr || f.L; f.Lt = f.T.len / .9; tint(f);
    });
    fish.forEach(function (f) { if (!f.T) { f.flee = 1.4; f.fx = W / 2; f.fy = H * .42; } });
    if (raf) return void (form = { t: 0, used: used, cx: W / 2, cy: H * .42 });
    // Still pond: show the letters for two seconds, then put the koi back.
    used.forEach(function (f) { f.j = f.T.map(function (q) { return q.slice(); }); f.L = f.Lt; });
    redraw();
    setTimeout(function () { used.forEach(function (f) { f.j = f.F; done(f); f.L = f.L0; f.Lr = 0; }); redraw(); }, 2000);
  }

  function done(f) { f.T = f.F = null; f.z = f.z0; f.Lr = f.L0; tint(f); }

  function formStep(dt) {
    form.t += dt;
    var t = form.t, e = Math.min(1, t / 1.4), k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    form.used.forEach(function (f) {
      f.j.forEach(function (q, i) { q[0] = f.F[i][0] + (f.T[i][0] - f.F[i][0]) * k; q[1] = f.F[i][1] + (f.T[i][1] - f.F[i][1]) * k; });
      f.a = f.ta = Math.atan2(f.j[0][1] - f.j[1][1], f.j[0][0] - f.j[1][0]); f.v = 0; f.tp += dt * 2; f.L = f.L0 + (f.Lt - f.L0) * k;
    });
    if (t < 3.4) return true;
    form.used.forEach(function (f) {
      f.sp = Math.hypot(f.j[0][0] - f.j[1][0], f.j[0][1] - f.j[1][1]); done(f);
      f.flee = 1; f.fx = form.cx; f.fy = form.cy; f.v = f.cruise * 2;
    });
    form = null;
    return false;
  }

  function launch() {
    var z = Math.max(20, Math.min(30, W * .04)), d = Math.random() < .5 ? 1 : -1;
    boats.push({ x: d > 0 ? -z * 2 : W + z * 2, y: H * (.22 + Math.random() * .34), s: z, d: d, w: Math.random() * TAU, vx: 0, vy: 0, c: Math.random() * 3 | 0 });
  }

  // Paper boats drift across; koi come up to nose them.
  function sail(dt, now) {
    var v = (W + 200) / 34;
    boats.forEach(function (b) {
      b.w += dt; b.vx -= b.vx * Math.min(1, dt); b.vy -= b.vy * Math.min(1, dt);
      b.x += (b.d * v + b.vx) * dt; b.y += b.vy * dt;
      fish.forEach(function (f) {
        var dx = b.x - f.j[0][0], dy = b.y + b.s * .3 - f.j[0][1], d = Math.hypot(dx, dy) || 1;
        if (d < f.L * 2 && f.look <= 0 && f.flee <= 0 && Math.random() < dt * .2) { f.look = 1.8; f.lx = b.x; f.ly = b.y + b.s * .4; }
        if (d < b.s) { b.vx += dx / d * 120 * dt; b.vy += dy / d * 60 * dt; }
      });
    });
    boats = boats.filter(function (b) { return b.d > 0 ? b.x - b.s * 2 < W : b.x + b.s * 2 > 0; });
  }

  // An origami boat in pastel paper, side on, with its reflection and a soft wake.
  function boat(b) {
    var s = b.s, mono = !C.p, P = mono ? C.b : mix([C.f, C.y, C.fly][b.c], [255, 255, 255], .5), dk = [30, 28, 40];
    var tone = function (k) { return css(k < 0 ? mix(P, [255, 255, 255], -k) : mix(P, dk, k)); }, wl = s * .38, back = -b.d, g;
    cx.save(); cx.translate(b.x, b.y);
    cx.lineCap = 'round';
    [-1, 1].forEach(function (sg) {
      g = cx.createLinearGradient(back * s * .6, 0, back * s * 2.8, 0);
      g.addColorStop(0, css(C.i, C.shade ? .16 : .22)); g.addColorStop(1, css(C.i, 0));
      cx.strokeStyle = g; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(back * s * .6, wl);
      cx.quadraticCurveTo(back * s * 1.6, wl + sg * s * .06, back * s * 2.8, wl + sg * s * .26); cx.stroke();
    });
    cx.save(); cx.translate(0, wl); cx.scale(1, -.5); cx.translate(0, -wl);
    cx.fillStyle = css(C.i, C.shade ? .07 : .1); cx.beginPath();
    cx.moveTo(-s, 0); cx.lineTo(-s * .56, 0); cx.lineTo(0, -s * .95); cx.lineTo(s * .56, 0); cx.lineTo(s, 0); cx.lineTo(s * .62, wl); cx.lineTo(-s * .62, wl); cx.closePath(); cx.fill();
    cx.restore();
    cx.rotate(Math.sin(b.w * 1.6) * .05);
    cx.lineJoin = 'round'; cx.strokeStyle = css(mix(P, dk, .62)); cx.lineWidth = Math.max(1, s * .045);
    g = cx.createLinearGradient(0, -s * .95, 0, 0); g.addColorStop(0, tone(-.35)); g.addColorStop(1, tone(.02));
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(-s * .56, 0); cx.lineTo(0, -s * .95); cx.lineTo(0, 0); cx.closePath(); cx.fill(); cx.stroke();
    g = cx.createLinearGradient(0, -s * .95, 0, 0); g.addColorStop(0, tone(.1)); g.addColorStop(1, tone(.22));
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -s * .95); cx.lineTo(s * .56, 0); cx.closePath(); cx.fill(); cx.stroke();
    g = cx.createLinearGradient(0, 0, 0, wl); g.addColorStop(0, tone(-.15)); g.addColorStop(1, tone(.16));
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(-s, 0); cx.lineTo(s, 0); cx.lineTo(s * .62, wl); cx.lineTo(-s * .62, wl); cx.closePath(); cx.fill(); cx.stroke();
    cx.globalAlpha = .4; cx.lineWidth = .8; cx.beginPath();
    cx.moveTo(-s * .78, s * .1); cx.lineTo(s * .78, s * .1); cx.moveTo(-s, 0); cx.lineTo(-s * .3, wl); cx.moveTo(s, 0); cx.lineTo(s * .3, wl); cx.stroke();
    cx.restore(); cx.globalAlpha = 1;
  }

  // A dragonfly: in, a few hovers, a rest on a pad, and off when a finger comes near.
  function buzz() {
    var side = Math.random() < .5;
    fly = { x: side ? -30 : W + 30, y: H * (.15 + Math.random() * .4), a: side ? 0 : PI, st: 0, t: 0, hops: 2 + (Math.random() * 2 | 0), pad: null, wing: 0, landing: false };
    hop(fly);
  }

  function hop(d) {
    if (d.hops-- > 0 || !pads.length) { d.st = 0; d.tx = W * (.15 + Math.random() * .7); d.ty = H * (.15 + Math.random() * .5); return; }
    var p = pads[Math.random() * pads.length | 0];
    d.pad = p; d.ox = (Math.random() - .5) * p.r * .7; d.oy = (Math.random() - .5) * p.r * .7; d.st = 0; d.landing = true;
  }

  function leave(d) { var a = Math.random() * TAU; d.st = 3; d.pad = null; d.landing = false; d.tx = W / 2 + Math.cos(a) * W; d.ty = H / 2 + Math.sin(a) * H; }

  function flyStep(dt, now) {
    var d = fly;
    if (!d) return;
    d.wing += dt;
    if (d.pad && (d.landing || d.st === 2)) { d.tx = d.pad.x + d.ox; d.ty = d.pad.y + d.oy; }
    if (d.st === 2) { d.x = d.tx; d.y = d.ty; if ((d.t -= dt) <= 0) leave(d); return; }
    if (d.st === 1) { d.x += Math.sin(now / 90) * .2; d.y += Math.cos(now / 130) * .2; if ((d.t -= dt) <= 0) hop(d); return; }
    var dx = d.tx - d.x, dy = d.ty - d.y, dist = Math.hypot(dx, dy), aim = Math.atan2(dy, dx);
    d.a = dist < 40 ? aim : d.a + wrap(aim - d.a) * Math.min(1, dt * 9);
    var sp = d.st === 3 ? 520 : Math.min(420, 60 + dist * 3.2), stepLen = Math.min(dist, sp * dt);
    d.x += Math.cos(d.a) * stepLen; d.y += Math.sin(d.a) * stepLen;
    if (d.st === 3) { if (d.x < -80 || d.x > W + 80 || d.y < -80 || d.y > H + 80) fly = null; return; }
    if (dist < 2) { if (d.landing) { d.st = 2; d.landing = false; d.t = 16 + Math.random() * 14; } else { d.st = 1; d.t = .5 + Math.random() * 1.1; } }
  }

  function dragonfly(d) {
    var s = Math.max(24, Math.min(34, W * .034)), rest = d.st === 2, col = C.fly, k, f;
    if (C.shade) { cx.fillStyle = css(C.i, .1); cx.beginPath(); cx.ellipse(d.x + (rest ? 3 : 18), d.y + (rest ? 5 : 30), s * .7, s * .16, d.a, 0, TAU); cx.fill(); }
    cx.save(); cx.translate(d.x, d.y); cx.rotate(d.a);
    cx.fillStyle = css(mix(C.b, col, .2)); cx.strokeStyle = css(C.e, .3); cx.lineWidth = .5;
    for (k = 0; k < 4; k++) {
      var sg = k % 2 ? 1 : -1, fore = k < 2, flap = rest ? 0 : Math.sin(d.wing * 70 + (fore ? 0 : 1.6)) * .35;
      for (f = 0; f < (rest ? 1 : 2); f++) {
        cx.save(); cx.translate(fore ? s * .16 : s * .02, 0); cx.rotate(sg * (PI / 2 + (fore ? -.12 : .18) + flap * (f ? -1 : 1)));
        cx.globalAlpha = rest ? .5 : .22; cx.beginPath(); cx.ellipse(s * .46, 0, s * .48, s * (fore ? .09 : .11), 0, 0, TAU); cx.fill(); cx.stroke();
        cx.restore();
      }
    }
    cx.globalAlpha = 1; cx.strokeStyle = css(col); cx.lineCap = 'round';
    for (k = 0; k < 6; k++) { cx.lineWidth = s * (.11 - k * .01); cx.beginPath(); cx.moveTo(-s * .04 - k * s * .18, 0); cx.lineTo(-s * .2 - k * s * .18, 0); cx.stroke(); }
    cx.fillStyle = css(col); cx.beginPath(); cx.ellipse(s * .1, 0, s * .15, s * .09, 0, 0, TAU); cx.fill();
    cx.fillStyle = css(mix(col, C.e, .35));
    [1, -1].forEach(function (sg) { cx.beginPath(); cx.arc(s * .3, sg * s * .065, s * .075, 0, TAU); cx.fill(); });
    cx.fillStyle = css([255, 255, 255], .9);
    [1, -1].forEach(function (sg) { cx.beginPath(); cx.arc(s * .32, sg * s * .075, s * .025, 0, TAU); cx.fill(); });
    cx.restore();
  }

  var swat = 0;
  // Casey leans in from a side, swats at the water, and the koi scatter.
  function peek() {
    if (!casey) {
      casey = document.createElement('a'); casey.className = 'casey-fish'; casey.href = 'https://frontendcasebook.com/';
      casey.tabIndex = -1; casey.setAttribute('aria-hidden', 'true');
      casey.innerHTML = '<img src="/assets/casey-peek.webp" alt="" width="224" height="224" decoding="async">';
      casey.addEventListener('animationend', function (e) { if (e.target === casey) casey.classList.remove('go'); });
      box.insertBefore(casey, cv.nextSibling);
    }
    var img = casey.firstChild;
    if (!img.complete) return void (img.onload = peek);
    img.onload = null;
    casey.classList.toggle('left', Math.random() < .5); casey.style.top = (14 + Math.random() * 30) + '%';
    casey.classList.remove('go'); void casey.offsetWidth; casey.classList.add('go');
    clearTimeout(swat); swat = setTimeout(swipe, 1900);
  }

  function swipe() {
    if (!casey.classList.contains('go')) return;
    var r = casey.getBoundingClientRect(), b = box.getBoundingClientRect(), left = casey.classList.contains('left');
    var x = (left ? r.right - r.width * .12 : r.left + r.width * .12) - b.left, y = r.top + r.height * .8 - b.top;
    ring(x, y, 64, 1800, performance.now());
    fish.forEach(function (f) { if (Math.hypot(f.j[0][0] - x, f.j[0][1] - y) < Math.max(W, H) * .45) { f.flee = 1.3; f.fx = x; f.fy = y; } });
  }

  function gold() {
    var f = fish.filter(function (q) { return q.z < .3; })[0] || fish[0];
    if (!f || f.gold) return;
    fish.forEach(function (q) { if (q.gold) { q.gold = false; tint(q); } });
    f.gold = true; f.spots = []; tint(f); redraw();
  }

  function found(f, x, y) {
    var now = performance.now();
    if (now - lastGold < 4000) return;
    lastGold = now; f.joy = 1.4; ring(x, y, 90, 2000, now);
    if (window.toast) window.toast(t('pond.gold', 'You found the golden koi. It swims here on about one visit in 30.'));
  }

  function ripple(r, age) { return 2 + r.r * (1 - Math.pow(1 - Math.min(1, age / r.life), 2.4)); }

  // The drawn spine adds a swimming wave that grows toward the tail.
  function pose(f) {
    var j = f.j, Q = [], k, amp = f.L * (.016 + .022 * Math.min(1, f.v / f.cruise)) * (f.joy > 0 ? 2 : 1) * (f.T ? .25 : 1);
    for (k = 0; k < N; k++) {
      var n = j[Math.min(k + 1, N - 1)], b = j[Math.max(k - 1, 0)], g = Math.atan2(b[1] - n[1], b[0] - n[0]), o = Math.sin(f.tp - k * .75) * amp * Math.pow(k / (N - 1), 1.6);
      Q.push([j[k][0] - Math.sin(g) * o, j[k][1] + Math.cos(g) * o, g]);
    }
    for (k = 0; k < N; k++) { var n2 = Q[Math.min(k + 1, N - 1)], b2 = Q[Math.max(k - 1, 0)]; Q[k][2] = Math.atan2(b2[1] - n2[1], b2[0] - n2[0]); }
    return Q;
  }

  function at(Q, L, u, c) {
    var s = Math.max(0, Math.min(N - 1.001, u * (N - 1))), i = Math.floor(s), v = s - i, a = Q[i], b = Q[i + 1];
    var g = a[2] + wrap(b[2] - a[2]) * v, w = (PROF[i] + (PROF[i + 1] - PROF[i]) * v) * L, h = w * c;
    return [a[0] + (b[0] - a[0]) * v - Math.sin(g) * h, a[1] + (b[1] - a[1]) * v + Math.cos(g) * h, g, w];
  }

  function outline(f, Q) {
    var L = f.L, l = [], r = [], k, h = Q[0], ca = Math.cos(h[2]), sa = Math.sin(h[2]), hw = PROF[0] * L, nl = hw * .95;
    for (k = 0; k < N; k++) {
      var w = PROF[k] * L, q = Q[k], s = Math.sin(q[2]), c = Math.cos(q[2]);
      l.push([q[0] - s * w, q[1] + c * w]); r.push([q[0] + s * w, q[1] - c * w]);
    }
    var nx = h[0] + ca * nl, ny = h[1] + sa * nl, b = new Path2D(), e = Q[N - 1];
    b.moveTo(r[N - 1][0], r[N - 1][1]);
    for (k = N - 1; k > 0; k--) b.quadraticCurveTo(r[k][0], r[k][1], (r[k][0] + r[k - 1][0]) / 2, (r[k][1] + r[k - 1][1]) / 2);
    b.lineTo(r[0][0], r[0][1]);
    b.bezierCurveTo(r[0][0] + ca * nl * .6, r[0][1] + sa * nl * .6, nx + sa * hw * .6, ny - ca * hw * .6, nx, ny);
    b.bezierCurveTo(nx - sa * hw * .6, ny + ca * hw * .6, l[0][0] + ca * nl * .6, l[0][1] + sa * nl * .6, l[0][0], l[0][1]);
    for (k = 1; k < N; k++) b.quadraticCurveTo(l[k - 1][0], l[k - 1][1], (l[k - 1][0] + l[k][0]) / 2, (l[k - 1][1] + l[k][1]) / 2);
    b.lineTo(l[N - 1][0], l[N - 1][1]);
    b.quadraticCurveTo(e[0] - Math.cos(e[2]) * PROF[N - 1] * L, e[1] - Math.sin(e[2]) * PROF[N - 1] * L, r[N - 1][0], r[N - 1][1]);
    return b;
  }

  // A pectoral or pelvic fin: a translucent paddle with rays.
  function fin(f, x, y, ang, fl, fw) {
    cx.save(); cx.translate(x, y); cx.rotate(ang);
    cx.beginPath(); cx.moveTo(0, -fw * .14);
    cx.bezierCurveTo(fl * .3, -fw * .2, fl * .55, -fw * .62, fl * .82, -fw * .52);
    cx.bezierCurveTo(fl * 1.06, -fw * .42, fl * 1.06, fw * .42, fl * .82, fw * .52);
    cx.bezierCurveTo(fl * .55, fw * .62, fl * .3, fw * .2, 0, fw * .14);
    cx.closePath();
    cx.globalAlpha = C.shade ? .75 : .42; cx.fillStyle = f.cf; cx.fill();
    ray(f); cx.beginPath();
    for (var r = -2; r <= 2; r++) { cx.moveTo(fl * .04, 0); cx.quadraticCurveTo(fl * .5, r * fw * .12, fl * .97, r * fw * .2); }
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
  }

  // Light water needs a fin edge; dark water reads the fill alone.
  function ray(f) {
    if (C.shade) { cx.globalAlpha = .22; cx.strokeStyle = f.ce; cx.lineWidth = .7; cx.stroke(); }
    cx.lineWidth = .6; cx.strokeStyle = C.shade ? f.ce : f.cb; cx.globalAlpha = C.shade ? .1 : .5;
  }

  // A long butterfly tail with two lobes, bent by the spring and the swimming wave.
  function tail(f) {
    var e = f.Q[N - 1], L = f.L, tl = L * .46, w0 = PROF[N - 1] * L, sw = Math.sin(f.tp - N * .75) * (.16 + .16 * Math.min(1, f.v / f.cruise)) * (f.joy > 0 ? 1.6 : 1);
    var bend = Math.max(-.9, Math.min(.9, wrap(f.ta - e[2]) * 1.4 + sw));
    cx.save(); cx.translate(e[0], e[1]); cx.rotate(e[2] + PI); cx.transform(1, -bend * .6, 0, 1, 0, 0);
    cx.beginPath(); cx.moveTo(-w0 * .6, -w0 * .9);
    cx.bezierCurveTo(tl * .3, -w0 * 1.8, tl * .62, -tl * .46, tl * .9, -tl * .5);
    cx.quadraticCurveTo(tl * 1.08, -tl * .5, tl * 1.02, -tl * .34);
    cx.bezierCurveTo(tl * .9, -tl * .18, tl * .72, -tl * .06, tl * .7, 0);
    cx.bezierCurveTo(tl * .72, tl * .06, tl * .9, tl * .18, tl * 1.02, tl * .34);
    cx.quadraticCurveTo(tl * 1.08, tl * .5, tl * .9, tl * .5);
    cx.bezierCurveTo(tl * .62, tl * .46, tl * .3, w0 * 1.8, -w0 * .6, w0 * .9);
    cx.closePath();
    var gr = cx.createLinearGradient(0, 0, tl, 0);
    gr.addColorStop(0, f.cb); gr.addColorStop(.35, f.cf.replace(/[\d.]+\)$/, '.6)')); gr.addColorStop(1, f.cf.replace(/[\d.]+\)$/, '.3)'));
    cx.globalAlpha = .9; cx.fillStyle = gr; cx.fill();
    ray(f); cx.beginPath();
    for (var k = -3; k <= 3; k++) { var y = k / 3, x = 1.02 - .4 * (1 - Math.abs(y)); cx.moveTo(0, k * w0 * .2); cx.quadraticCurveTo(tl * x * .5, y * tl * .2, tl * x, y * tl * .5); }
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
  }

  function koi(f) {
    var Q = f.Q, b = f.B, L = f.L, sp = Math.min(1, f.v / (2 * f.cruise)), base = 1.1 - .55 * sp, amp = .38 - .26 * sp, k;
    [1, -1].forEach(function (sg) {
      var p = at(Q, L, .55, .85 * sg);
      fin(f, p[0], p[1], p[2] + PI - sg * (.7 + .1 * Math.sin(f.fp * .8 + sg)), L * .13, L * .07);
      p = at(Q, L, .2, .9 * sg);
      fin(f, p[0], p[1], p[2] + PI - sg * (base + amp * Math.sin(f.fp + (sg > 0 ? 0 : .9))), L * .26, L * .16);
    });
    tail(f);
    cx.fillStyle = f.cb; cx.fill(b);
    cx.save(); cx.clip(b);
    f.spots.forEach(function (s) {
      var p = at(Q, L, s[0], s[1]), r = p[3] * s[2] * 1.15, col = s[3] === 'a' ? f.ca : f.ce;
      cx.save(); cx.translate(p[0], p[1]); cx.rotate(p[2]); cx.scale(1.5, 1);
      var gr = cx.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, col); gr.addColorStop(.68, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
      cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fill(); cx.restore();
    });
    // Darker flanks and a sheen down the back make the body read as round.
    cx.strokeStyle = f.ce; cx.globalAlpha = .1; cx.lineWidth = L * .12; cx.stroke(b);
    cx.globalAlpha = .14; cx.lineWidth = L * .05; cx.stroke(b);
    cx.globalAlpha = .2; cx.strokeStyle = f.cb; cx.lineWidth = L * .035; cx.beginPath();
    for (k = 0; k <= 8; k++) { var d = at(Q, L, .06 + k * .08, 0); if (k) cx.lineTo(d[0], d[1]); else cx.moveTo(d[0], d[1]); }
    cx.stroke(); cx.restore(); cx.globalAlpha = 1;
    if (C.shade) { cx.globalAlpha = .3; cx.strokeStyle = f.ce; cx.lineWidth = .8; cx.stroke(b); }
    if (f.gold) for (k = 0; k < 3; k++) {
      var g0 = at(Q, L, .15 + k * .24, (k - 1) * .4), sz = L * .035 * (.5 + .5 * Math.sin(clock / 260 + k * 2.1));
      cx.globalAlpha = .95; cx.fillStyle = css(mix(C.gold, [255, 255, 255], .85)); cx.strokeStyle = f.ce; cx.lineWidth = .5;
      cx.beginPath(); cx.moveTo(g0[0], g0[1] - sz * 2); cx.lineTo(g0[0] + sz * .5, g0[1]); cx.lineTo(g0[0], g0[1] + sz * 2); cx.lineTo(g0[0] - sz * .5, g0[1]); cx.closePath();
      cx.moveTo(g0[0] - sz * 2, g0[1]); cx.lineTo(g0[0], g0[1] + sz * .5); cx.lineTo(g0[0] + sz * 2, g0[1]); cx.lineTo(g0[0], g0[1] - sz * .5); cx.closePath(); cx.fill(); cx.stroke();
    }
    cx.globalAlpha = 1;
    cx.globalAlpha = .22; cx.strokeStyle = f.ce; cx.lineWidth = Math.max(1, L * .018); cx.beginPath();
    for (k = 0; k <= 5; k++) { var dd = at(Q, L, .3 + k * .065, 0); if (k) cx.lineTo(dd[0], dd[1]); else cx.moveTo(dd[0], dd[1]); }
    cx.stroke(); cx.globalAlpha = 1;
    var h = Q[0], ca = Math.cos(h[2]), sa = Math.sin(h[2]), hw = PROF[0] * L, nl = hw * .95, er = Math.max(1.1, L * .02);
    [1, -1].forEach(function (sg) {
      var ex = h[0] + ca * nl * .15 - sa * hw * .7 * sg, ey = h[1] + sa * nl * .15 + ca * hw * .7 * sg;
      cx.fillStyle = f.ce; cx.beginPath(); cx.arc(ex, ey, er, 0, TAU); cx.fill();
      var mx = h[0] + ca * nl * .85 - sa * hw * .3 * sg, my = h[1] + sa * nl * .85 + ca * hw * .3 * sg, reach = L * .06 + Math.sin(f.tp * .7 + sg) * L * .01;
      cx.globalAlpha = .45; cx.strokeStyle = f.ce; cx.lineWidth = .7; cx.beginPath(); cx.moveTo(mx, my);
      cx.quadraticCurveTo(mx + ca * L * .04 - sa * L * .015 * sg, my + sa * L * .04 + ca * L * .015 * sg, mx + ca * L * .025 - sa * reach * sg, my + sa * L * .025 + ca * reach * sg);
      cx.stroke(); cx.globalAlpha = 1;
    });
    if (f.near) {
      cx.strokeStyle = f.ce; cx.lineWidth = .9; cx.beginPath();
      cx.arc(h[0] + ca * nl * .9, h[1] + sa * nl * .9, L * .016 * (.45 + .55 * Math.abs(Math.sin(f.nib * 9))), 0, TAU); cx.stroke();
    }
  }

  function padPath(p) {
    var s = 1 + p.b * .04, r = p.r * s, a = p.rot + p.b * .04, P = new Path2D();
    P.moveTo(p.x, p.y); P.arc(p.x, p.y, r, a + .13, a + TAU - .13); P.closePath();
    return P;
  }

  function pad(p) {
    var P = p.P, a = p.rot + p.b * .04, r = p.r * (1 + p.b * .04), k;
    var fill = C.p ? mix(C.p, C.g, C.shade ? .1 : .3) : C.g, rim = C.p ? mix(C.p, C.e, .4) : C.i;
    var gr = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    gr.addColorStop(0, css(mix(fill, C.b, .12))); gr.addColorStop(.7, css(fill)); gr.addColorStop(1, css(mix(fill, C.e, .18)));
    cx.fillStyle = C.p ? gr : css(fill); cx.fill(P);
    cx.strokeStyle = css(rim); cx.globalAlpha = C.p ? .55 : .7; cx.lineWidth = 1.2; cx.stroke(P);
    cx.strokeStyle = css(C.p ? mix(fill, C.e, .25) : C.i); cx.globalAlpha = C.p ? .5 : .35; cx.lineWidth = .7; cx.beginPath();
    for (k = 1; k < 12; k++) { var q = a + .13 + k * (TAU - .26) / 12; cx.moveTo(p.x, p.y); cx.lineTo(p.x + Math.cos(q) * r * .9, p.y + Math.sin(q) * r * .9); }
    cx.stroke(); cx.globalAlpha = 1;
    if (!p.bloom) return;
    cx.save(); cx.translate(p.x - Math.cos(a) * r * .2, p.y - Math.sin(a) * r * .2); cx.rotate(a);
    [[8, .5, 1], [6, .34, .75]].forEach(function (L, n) {
      cx.fillStyle = css(n ? mix(C.f, C.b, .35) : C.f);
      for (k = 0; k < L[0]; k++) {
        cx.rotate(TAU / L[0]); cx.beginPath(); cx.ellipse(r * L[1] * .5, 0, r * L[1] * .5, r * .11 * L[2], 0, 0, TAU); cx.fill();
      }
      cx.rotate(TAU / 16);
    });
    cx.globalAlpha = .9; cx.fillStyle = css(C.y); cx.beginPath(); cx.arc(0, 0, r * .08, 0, TAU); cx.fill();
    cx.restore(); cx.globalAlpha = 1;
  }

  function shadows() {
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sh.width, sh.height); sx.fillStyle = css(C.i);
    fish.forEach(function (f) { var o = 5 + 14 * (1 - f.z); sx.setTransform(SQ, 0, 0, SQ, o * .5 * SQ, o * SQ); sx.fill(f.B); });
    pads.forEach(function (p) { sx.setTransform(SQ, 0, 0, SQ, 9 * SQ, 16 * SQ); sx.fill(p.P); });
    cx.globalAlpha = .13; cx.drawImage(sh, 0, 0, W, H); cx.globalAlpha = 1;
  }

  function draw(now) {
    clock = now;
    cx.clearRect(0, 0, W, H);
    cx.lineJoin = cx.lineCap = 'round';
    fish.forEach(function (f) { f.Q = pose(f); f.B = outline(f, f.Q); });
    pads.forEach(function (p) { p.P = padPath(p); });
    if (C.shade) shadows();
    fish.slice().sort(function (a, b) { return b.z - a.z; }).forEach(koi);
    // Faint sky on dark water says surface; light grounds get floor shadows instead.
    if (!C.shade) sky.forEach(function (g) {
      cx.save(); cx.translate(g.x, g.y); cx.scale(1, .32);
      var gr = cx.createRadialGradient(0, 0, 0, 0, 0, g.r);
      gr.addColorStop(0, css(C.i, .04)); gr.addColorStop(1, css(C.i, 0));
      cx.fillStyle = gr; cx.fillRect(-g.r, -g.r, g.r * 2, g.r * 2); cx.restore();
    });
    pads.forEach(pad);
    boats.forEach(boat);
    if (fly) dragonfly(fly);
    food = food.filter(function (p) { return now - p.t < 12000; });
    cx.fillStyle = css(C.food);
    food.forEach(function (p) {
      cx.globalAlpha = Math.min(1, (12000 - (now - p.t)) / 1500) * .9;
      cx.beginPath(); cx.arc(p.x, p.y + Math.sin(now / 400 + p.x) * .6, 2.4, 0, TAU); cx.fill();
    });
    bubbles = bubbles.filter(function (b) { return now - b.t < 1100; });
    cx.strokeStyle = css(C.i); cx.lineWidth = 1;
    bubbles.forEach(function (b) {
      var p = (now - b.t) / 1100;
      cx.globalAlpha = (1 - p) * .6;
      cx.beginPath(); cx.arc(b.x + Math.sin(p * 6 + b.x) * 1.5, b.y - p * 6, 1.2 + p * 2.6, 0, TAU); cx.stroke();
    });
    rings = rings.filter(function (r) { return now - r.t < r.life; });
    // Ripples are soft bands of shade, not drawn circles.
    rings.forEach(function (r) {
      var age = now - r.t;
      if (age < 0) return;
      var p = age / r.life, rad = ripple(r, age), a = Math.pow(1 - p, 2) * Math.min(1, r.r / 60) * (C.shade ? .14 : .18), w = 2 + rad * .12;
      if (rad < 4 || a < .005) return;
      var g = cx.createRadialGradient(r.x, r.y, rad - w, r.x, r.y, rad + w * .5);
      g.addColorStop(0, css(C.i, 0)); g.addColorStop(.6, css(C.i, a * .45)); g.addColorStop(.8, css(C.i, a)); g.addColorStop(1, css(C.i, 0));
      cx.fillStyle = g; cx.beginPath(); cx.arc(r.x, r.y, rad + w * .5, 0, TAU); cx.arc(r.x, r.y, rad - w, 0, TAU, true); cx.fill();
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
    if (!go && casey) { casey.classList.remove('go'); clearTimeout(swat); }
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
    sh.width = Math.ceil(W * SQ); sh.height = Math.ceil(H * SQ);
    if (fresh) {
      var n = +cv.dataset.fish || Math.max(5, Math.min(10, Math.round(W * H / 60000)));
      for (var i = 0; i < n; i++) fish.push(make(i, n));
      if (feed) makePads();
      for (i = 0; i < 120; i++) step(1 / 30, 0);
      rings = []; boats = []; fly = null;
      if (feed && Math.random() < 1 / 30) gold();
      if (feed && !want) {
        launch(); boats[0].x = W * .62;
        buzz(); fly.pad = pads[0]; fly.ox = fly.oy = 0; fly.st = 2; fly.x = pads[0].x; fly.y = pads[0].y; fly.a = -.6;
      }
      setTimeout(egg);
    }
    fish.forEach(function (f) { f.j.forEach(function (p) { p[0] = Math.max(0, Math.min(W, p[0])); p[1] = Math.max(0, Math.min(H, p[1])); }); });
    pads.forEach(function (p) { p.x = Math.max(p.r, Math.min(W - p.r, p.x)); p.y = Math.max(p.r, Math.min(H - p.r, p.y)); });
    draw(performance.now());
  }

  function spot(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  function nearest(x, y, n) {
    return fish.slice().sort(function (a, b) { return Math.hypot(a.j[0][0] - x, a.j[0][1] - y) - Math.hypot(b.j[0][0] - x, b.j[0][1] - y); }).slice(0, n);
  }

  function redraw() { if (!raf) draw(performance.now()); }

  cv.addEventListener('pointerdown', function (e) {
    var p = spot(e), now = performance.now();
    down = true; pp = [p[0], p[1], now];
    fish.forEach(function (f) { if (f.gold && f.j.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < f.L * .18; })) found(f, p[0], p[1]); });
    for (var k = 0; k < 2; k++) ring(p[0], p[1], 64 - k * 24, 1900, now + k * 220);
    nearest(p[0], p[1], 3).forEach(function (f) { f.look = 1.4; f.lx = p[0]; f.ly = p[1]; });
    if (fly && fly.st !== 3 && Math.hypot(fly.x - p[0], fly.y - p[1]) < 120) leave(fly);
    redraw();
  });
  cv.addEventListener('pointermove', function (e) {
    var p = spot(e), now = performance.now();
    if (!down) {
      if (e.pointerType !== 'mouse' || now - lastLook < 500) return;
      lastLook = now;
      nearest(p[0], p[1], 1).forEach(function (f) { if (Math.hypot(f.j[0][0] - p[0], f.j[0][1] - p[1]) < f.L * 2.5) { f.look = 1; f.lx = p[0]; f.ly = p[1]; } });
      return;
    }
    if (pp && now - pp[2] > 16) {
      var v = Math.hypot(p[0] - pp[0], p[1] - pp[1]) / (now - pp[2]);
      // A fast swipe startles the koi near it.
      if (v > 1.1) fish.forEach(function (f) { if (Math.hypot(f.j[0][0] - p[0], f.j[0][1] - p[1]) < f.L * 1.8) { f.flee = 1.1; f.fx = p[0]; f.fy = p[1]; } });
      pp = [p[0], p[1], now];
    }
    if (now - lastRing > 160) { lastRing = now; ring(p[0], p[1], 20, 800, now); redraw(); }
  });
  // A tap (not a drag or a scroll) drops a pellet for the nearest koi.
  cv.addEventListener('click', function (e) {
    if (!feed) return;
    var p = spot(e);
    drop(p[0], p[1]);
  });
  function drop(x, y) {
    food.push({ x: x, y: y, t: performance.now() });
    if (food.length > 6) food.shift();
    redraw();
  }
  // Keyboard: Enter, Space or F drops food somewhere in open water.
  if (feed) cv.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !/^(Enter| |f|F)$/.test(e.key)) return;
    e.preventDefault();
    var x = W * (.25 + Math.random() * .5), y = H * (.25 + Math.random() * .35);
    ring(x, y, 60, 1800, performance.now()); drop(x, y);
  });
  function egg() {
    var e = window.koiEgg;
    if (!e || !fish.length || !feed || (e === 'gather' && !seen)) return;
    window.koiEgg = null;
    if (e === 'gather') gather(); else if (e === 'gold') gold();
  }
  document.addEventListener('koiegg', egg);
  api.gather = function () { window.koiEgg = 'gather'; egg(); };
  api.gold = function () { window.koiEgg = 'gold'; egg(); };
  function up() { down = false; pp = null; }
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  btn.addEventListener('click', function () { want = !want; label(); tick(); });
  document.addEventListener('localechange', label);
  document.addEventListener('visibilitychange', tick);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); egg(); }).observe(box);
  new ResizeObserver(size).observe(box);
  new MutationObserver(function () { colours(); redraw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-break', 'class'] });
  if (feed) {
    cv.tabIndex = 0; cv.setAttribute('role', 'button');
    if (document.getElementById('koi-keys')) cv.setAttribute('aria-describedby', 'koi-keys');
  }
  colours(); label();
  btn.classList.add('ready');
})();
