// kernel.js is Hairline by Lucas Marques, MIT (LICENSE.txt), unchanged.
window.hairline = function (f) {
  var stage = document.getElementById('drawers'), out = document.querySelector('#drawers-read code');
  if (!stage) return;
  HL.inject(document);
  var svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
  f.mount({ stage: stage, svg: svg, read: { set textContent(v) { out.textContent = v === 'rest' ? 'Pull a drawer' : v; } } }, f.range[1]);
};
(() => {
  const {
    Cam, fillet, fit, hull, open, poly, prism, proj, facing, put, ringAt, rings, rrect, run, solid,
    tdone, tset, tval, tween, disposer, mk, place, pointer, register,
  } = HL;

  const COLS = 3, ROWS = 3, DW = 34, DH = 22, GP = 4, M = 5, BASE = 8, D = 52, T = 1.6, FAR = 36;
  const W = COLS * DW + (COLS - 1) * GP + 2 * M, H = ROWS * DH + (ROWS - 1) * GP + 2 * M;
  // Rest offsets by r * COLS + c, row 0 at the bottom.
  const REST = [0, 4, 0, 11, 0, 0, 0, 6, 2], LIT = 3, STEP = 45, NEAR = 0.3;

  const cell = (i) => {
    const c = i % COLS, r = Math.floor(i / COLS), x0 = M + c * (DW + GP), z0 = BASE + M + r * (DH + GP);
    return { c, r, x0, x1: x0 + DW, z0, z1: z0 + DH, mx: x0 + DW / 2 };
  };
  const box = (u0, v0, u1, v1, rad) => fillet([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [rad, rad, rad, rad]);

  function pose(P, front, d, s) {
    const y = D + T + s, on = (yy) => (q) => P(q[0], yy, q[1]);
    const plate = box(d.x0, d.z0, d.x1, d.z1, 2.2);
    const q = {
      back: poly(plate.map(on(D + s))),
      face: poly(plate.map(on(y))),
      pull: poly(box(d.mx - 6, d.z0 + 6.5, d.mx + 6, d.z0 + 10, 1.6).map(on(y))),
      label: poly(box(d.mx - 7.5, d.z0 + 13, d.mx + 7.5, d.z0 + 18.5, 0.8).map(on(y))),
      knob: P(d.mx, y, d.z0 + 3.6),
      sil: "", rim: "", floor: "",
    };
    if (s > 0.6) {
      const zb = d.z0 + 1, zt = d.z1 - 5, ring = rrect(d.x0 + 1.6, D, d.x1 - 1.6, D + s, 1.4, 4);
      q.sil = poly(hull(ringAt(P, ring, zb).concat(ringAt(P, ring, zt))));
      if (s > 5) {
        const inner = rrect(d.x0 + 1.6 + T, D, d.x1 - 1.6 - T, D + s - T, 1, 4);
        q.rim = poly(ringAt(P, inner, zt));
        q.floor = open(ringAt(P, run(inner, (p) => !front(p)), zb + 1.4));
      }
    }
    return q;
  }

  function mount({ stage, svg, read }, value) {
    const bag = disposer();
    let travel = value, act = -1;

    const C = Cam(45, 0.5, 1.6);
    fit(C, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D + T + FAR, BASE + H - M], [0, D + T + FAR, BASE + M], [0, 0, BASE + H], [W, D + T + FAR, BASE + M]], 200, 166);
    const P = proj(C), front = facing(C);

    const g = mk("g", {}, svg);
    const [pr, pi] = rings(3, 3, W - 3, D - 3, 2, 1);
    put(solid(g), prism(P, front, pr, pi, 0, BASE));
    const [cr, ci] = rings(0, 0, W, D, 3, 1.4);
    put(solid(g), prism(P, front, cr, ci, BASE, BASE + H));

    const cells = [];
    for (let i = 0; i < COLS * ROWS; i++) {
      const d = cell(i);
      mk("path", { class: "nf lo", d: poly(box(d.x0, d.z0, d.x1, d.z1, 2.2).map((p) => P(p[0], D, p[1]))) }, g);
      cells.push(d);
    }
    const drawers = cells.map((d, i) => {
      const grp = mk("g", {}, g), el = {};
      for (const [k, cls] of [["sil", "sil"], ["floor", "nf lo"], ["rim", "nf lo"], ["back", "lo"], ["face", "sil"], ["pull", "nf"], ["label", "nf lo"]]) el[k] = mk("path", { class: cls }, grp);
      el.knob = mk("circle", { r: 1.1, class: "dot off" }, grp);
      return { d, el, tw: tween(REST[i]), last: NaN };
    });

    function draw(dr, s) {
      if (s === dr.last) return;
      dr.last = s;
      const q = pose(P, front, dr.d, s);
      for (const k of ["sil", "floor", "rim", "back", "face", "pull", "label"]) dr.el[k].setAttribute("d", q[k]);
      place(dr.el.knob, q.knob);
    }

    const B = register(stage, (_dt, now) => {
      let moving = false;
      for (const dr of drawers) { draw(dr, tval(dr.tw, now)); if (!tdone(dr.tw, now)) moving = true; }
      return moving;
    });
    bag.add(B.unregister);

    // Hit test on the fixed rest face (rule 01).
    const o = P(cells[0].mx, D, (cells[0].z0 + cells[0].z1) / 2);
    const ax = P(cells[1].mx, D, (cells[0].z0 + cells[0].z1) / 2), az = P(cells[0].mx, D, (cells[COLS].z0 + cells[COLS].z1) / 2);
    const ex = [ax[0] - o[0], ax[1] - o[1]], ez = [az[0] - o[0], az[1] - o[1]], det = ex[0] * ez[1] - ex[1] * ez[0];
    function hit([x, y]) {
      const qx = x - o[0], qy = y - o[1], a = (qx * ez[1] - qy * ez[0]) / det, b = (ex[0] * qy - ex[1] * qx) / det;
      if (a < -0.6 || a > COLS - 0.4 || b < -0.65 || b > ROWS - 0.35) return -1;
      return Math.round(b) * COLS + Math.round(a);
    }

    function aim(now) {
      const from = act >= 0 ? act : LIT;
      drawers.forEach((dr, i) => {
        const dc = Math.abs(dr.d.c - cells[from].c), dz = Math.abs(dr.d.r - cells[from].r), far = Math.max(dc, dz);
        const to = act < 0 ? REST[i] : i === act ? travel : far === 1 ? travel * NEAR : 0;
        tset(dr.tw, to, now, far * STEP);
        dr.el.face.classList.toggle("hi", i === (act < 0 ? LIT : act));
      });
      B.wake();
    }

    function setActive(a) {
      if (a === act) return;
      act = a;
      read.textContent = a < 0 ? "rest" : "drawer " + (cells[a].c + 1) + "·" + (ROWS - cells[a].r) + " · empty";
      aim(performance.now());
    }

    drawers[LIT].el.face.classList.add("hi");
    bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
    bag.add(() => svg.replaceChildren());

    return {
      set: (v) => { travel = v; if (act >= 0) aim(performance.now()); },
      destroy: bag.dispose,
    };
  }

  hairline({
    name: "catalogue",
    means: "A card catalogue for this address: pull any drawer and it slides out empty, its neighbours following a little.",
    rules: [1, 2, 5, 9],
    range: [16, 26, 36],
    tour: [[192, 138], [149, 188], [235, 195], null],
    mount,
  });
})();
