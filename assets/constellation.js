// The skills as a globe you can turn. Loaded on request.
(function () {
  'use strict';
  var SKILLS = ['React', 'TypeScript', 'Next.js', 'Microfrontends', 'Module Federation', 'Design systems', 'Node.js', 'TanStack Query', 'D3.js', 'Playwright', 'Storybook', 'Webpack', 'Vite', 'GitHub Actions', 'Agent interfaces', 'Zod', 'Accessibility', 'Highcharts', 'Leaflet', 'TanStack Router', 'Redux', 'Zustand', 'Vitest', 'Web Vitals', 'SSR', 'Angular', 'JavaScript', 'LLM streaming'];
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pts = SKILLS.map(function (label, i) {
    var phi = Math.acos(1 - 2 * (i + 0.5) / SKILLS.length), theta = Math.PI * (1 + Math.sqrt(5)) * i;
    return { label: label, x: Math.sin(phi) * Math.cos(theta), y: Math.sin(phi) * Math.sin(theta), z: Math.cos(phi) };
  });
  var d = document.createElement('dialog'), x = document.createElement('button'), c = document.createElement('canvas'), ctx = c.getContext('2d');
  d.className = 'sheet globe';
  d.setAttribute('aria-label', 'Skills: ' + SKILLS.join(', '));
  x.type = 'button';
  x.className = 'btn';
  x.textContent = window.AP_I18N.t('a11y.close') || 'Close';
  x.addEventListener('click', function () { d.close(); });
  c.setAttribute('aria-hidden', 'true');
  d.append(x, c);
  document.body.appendChild(d);

  var rx = 0.3, ry = 0, vx = 0, vy = calm ? 0 : 0.003, from = null, W, H, ink;
  function draw() {
    if (!d.open) return;
    if (!from) { ry += vy; rx += vx; vx *= 0.96; vy += ((calm ? 0 : 0.003) - vy) * 0.04; }
    var R = Math.min(W, H) * 0.38, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    var at = pts.map(function (p) {
      var y = p.y * cx - p.z * sx, z = p.y * sx + p.z * cx, zz = -p.x * sy + z * cy, s = 2.8 / (2.8 + zz);
      return { label: p.label, x: W / 2 + (p.x * cy + z * sy) * R * s, y: H / 2 + y * R * s, near: (1 - zz) / 2 };
    }).sort(function (a, b) { return a.near - b.near; });
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ctx.strokeStyle = ink;
    at.forEach(function (p) {
      ctx.globalAlpha = 0.25 + p.near * 0.75;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2 + p.near * 4, 0, 7);
      ctx.fill();
      if (p.near < 0.45) return;
      ctx.font = '600 ' + Math.round(11 + p.near * 9) + 'px Anek, sans-serif';
      var w = ctx.measureText(p.label).width;
      ctx.fillText(p.label, Math.max(4, Math.min(W - w - 4, p.x + 10)), p.y + 5);
    });
    if (!calm || from || Math.abs(vx) + Math.abs(vy) > 1e-4) requestAnimationFrame(draw);
  }
  c.addEventListener('pointerdown', function (e) { c.setPointerCapture(e.pointerId); from = { x: e.clientX, y: e.clientY }; if (calm) draw(); });
  c.addEventListener('pointermove', function (e) {
    if (!from) return;
    vy = (from.x - e.clientX) * 0.006;
    vx = (from.y - e.clientY) * 0.006;
    ry += vy; rx += vx;
    from = { x: e.clientX, y: e.clientY };
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { from = null; }); });
  function size() {
    var r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio);
    W = r.width; H = r.height;
    c.width = W * k; c.height = H * k;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ink = getComputedStyle(d).color;
  }
  addEventListener('resize', function () { if (d.open) { size(); draw(); } });
  window.openConstellation = function () { d.showModal(); size(); requestAnimationFrame(draw); };
})();
