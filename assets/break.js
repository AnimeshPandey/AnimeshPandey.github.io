// Seven kinds of awkward data, applied to the page that is already there, with and without the fixes.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement, page = $('page'), h1 = $('h1'), dock = $('dock'), list = $('rows'), alt = $('alt'), keys = $('keys');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var KEYS = ['real', 'long', 'missing', 'arabic', 'huge', 'rows', 'slow', 'empty'];
  var CASES = {
    long: ['horizontal-scroll-one-pixel', 'The One Pixel That Broke the Layout'],
    missing: ['optional-chaining-null-ui', 'Optional Chaining in UI Trees'],
    arabic: ['i18n-rtl-regression', 'RTL Layout Regressions Nobody Caught in CI'],
    rows: ['virtualize-or-paginate', 'Virtualize vs Paginate Dense Tables'],
    slow: ['skeleton-screens-perceived-speed', "Why Skeleton Screens Beat Spinners"],
    empty: ['empty-state-action', 'Empty States With One Clear Action']
  };
  var TAIL = 'Donaudampf­schifffahrts­elektrizitäten­hauptbetriebs­werk';
  var ARABIC = 'أبني واجهات للبيانات التي لم يخطط لها أحد';
  // One entry per [data-odd] element, in page order.
  var LONG = [
    'Animesh Wolfe\u00ADschlegel\u00ADstein\u00ADhausen\u00ADberger\u00ADdorff Pandey',
    'Checks on every pull request opened by Wolfe­schlegel­stein­hausen­berger­dorff at 4:59 pm on the last Friday before a long weekend',
    'Donau­dampf­schifffahrts­elektrizitäten­haupt­betriebswerk­bau­unter­beamten­gesellschaft',
    'Layout shift on the worst phone page, in landscape, on hotel wifi, with the keyboard open',
    'The Frontend Casebook of Every Bug Anybody Ever Hit at Work, Including the Ones Nobody Admits To',
    'Frontend Design Mastery, Third Edition, Revised, Expanded, Re-revised and Re-expanded',
    'Open Source Tools, Plugins, Packages, Linters, Explainers and Audits for Every Fault in the Casebook',
    'Lifesight, formerly a name that did not fit in this column either',
    'Tekion­automobil­handels­software­entwicklungs­gesellschaft',
    'Vassar Labs IT Solutions Private Limited, Hyderabad, Telangana, India',
    'Re: Fwd: Re: Re: Fwd: the thing we discussed (updated) (new) (use this)',
    'Llanfair­pwllgwyngyll­gogery­chwyrn­drobwll­llan­tysilio­gogo­goch',
    'Rindfleisch­etikettierungs­überwachungs­aufgaben­übertragungs­gesetz',
    'Taumata­whakatangi­hanga­koauau­otamatea­turi­pukaka­piki­maunga­horo­nuku­pokai­whenua­kitana­tahu',
    'Krung Thep Mahanakhon Amon Rattanakosin Mahinthara Ayuthaya Mahadilok Phop Noppharat Ratchathani Burirom',
    'A report about the reports that report on the reporting of reports, exported twice',
    'https://example.com/r/​7f3a9c2e-41d8-4b0e-​9a77-c1d2e3f4a5b6/​deleted/​and/​still/​shared/​by/​everyone',
    'Q4_errors_FINAL_final_v2_​USE_THIS_ONE_​really_final (copy) (copy).xlsx',
    'Date pickers, time pickers, date and time pickers, and one picker that nobody will admit to',
    'Pneumono­ultra­microscopic­silico­volcano­coniosis',
    'Button, BigButton, BigButton2, BigButtonNew, BigButtonNewFinal and 15 other components',
    'Kerala Water Resources Information System, State Data Centre, Government of Kerala, India'
  ];
  var AR = ['أنيميش باندي', 'فحوصات كل طلب دمج', 'الشيفرة المرسلة قبل أول شاشة', 'اهتزاز أسوأ صفحة على الهاتف', 'دفتر قضايا الواجهات', 'إتقان تصميم الواجهات', 'أدوات مفتوحة المصدر', 'لايف سايت', 'تيكيون', 'فاسار لابز',
    'تقدم صادق لمهام تستغرق دقائق', 'صفحات تظهر أسرع بثانية', 'شاشات تقول ما الذي تعطل', 'ألسنة مفتوحة تلاحظ الإصدار الجديد', 'رسم سبب ونتيجة يُقرأ بالترتيب', 'وحدة استيراد البيانات والتقارير', 'الجلسات والتعافي', 'معالجة الأخطاء', 'أجزاء مشتركة', 'واجهات مصغرة مستقلة', 'مكتبة مكونات مشتركة', 'منصة معلومات المياه في كيرالا'];
  var AR_VALUES = [['25 دقيقة', 'حوالي 8 دقائق'], ['540 كيلوبايت', '287 كيلوبايت'], ['0.136', '0.004']];

  var t = function (key, n) { return window.AP_I18N.t(key, n) || ''; };
  var nf = function (n, o) { return new Intl.NumberFormat(window.AP_I18N.getLocale(), o).format(n); };
  var kind = 'real', fixed = true, own = '', turn = 0, offline = false, busy = false, snap = null;

  /* Each state's key and cut line carry its own dash, so colour is never the only signal. */
  var DASH = { long: [6, 2], missing: [1, 2], arabic: [4, 1.5, 1, 1.5], huge: [2, 1.5, 2, 1.5, 2, 4], rows: [2, 1.5], slow: [9, 2], empty: [1, 1.5, 1, 4] };
  var dash = function (k, s) { return (DASH[k] || []).map(function (x) { return x * s; }).join(' '); };
  var piece = $('piece'), seam = piece.firstElementChild, grade = $('grade');
  [].forEach.call(keys.children, function (b) {
    var d = dash(b.dataset.key, 3);
    b.insertAdjacentHTML('afterbegin', '<svg class="dash" aria-hidden="true"><line class="v" x1="1.5" y1="0" x2="1.5" y2="100%" stroke-dasharray="' + d + '"/><line class="h" x1="0" y1="1.5" x2="100%" y2="1.5" stroke-dasharray="' + d + '"/></svg>');
  });
  function cut() {
    var cs = getComputedStyle(piece), s = parseFloat(cs.getPropertyValue('--s')), gap = parseFloat(cs.getPropertyValue('--gap')), fan = parseFloat(cs.getPropertyValue('--fan'));
    var w = seam.offsetWidth, h = seam.offsetHeight;
    grade.setAttribute('width', w + fan); grade.setAttribute('height', h + fan);
    // The seam is cut 1, so real data draws no line of its own.
    grade.innerHTML = KEYS.map(function (k, i) {
      var o = 1 + gap + s / 2 + (i - 1) * (s + gap);
      return '<path class="cut' + (k === kind ? ' on' : '') + '"' + (i ? ' d="M0 ' + (h + o) + 'H' + (w + o) + 'V0" stroke-width="' + s + '" stroke-dasharray="' + dash(k, s) + '"' : '') + '/>';
    }).join('');
  }
  new ResizeObserver(cut).observe(seam);

  /* The page as it was, so every state starts from the real one */
  function save() {
    if (snap) return snap;
    return (snap = {
      title: h1.innerHTML,
      odd: [].map.call(document.querySelectorAll('#page [data-odd]'), function (el) { return { el: el, html: el.innerHTML, text: el.textContent }; }),
      rows: [].map.call(list.children, function (r) {
        var v = r.querySelectorAll('.v');
        return { el: r, was: v[0], now: v[1], before: v[0].textContent, after: v[1].textContent, p: v[1].parentNode.style.getPropertyValue('--p'), b: +r.dataset.b, a: +r.dataset.a };
      })
    });
  }
  function restore() {
    snap.odd.forEach(function (o) { if (o.dirty) { o.el.innerHTML = o.html; o.el.className = o.el.className.replace(/ ?oops/, ''); o.dirty = false; } });
    if (snap.dirty) snap.rows.forEach(function (r) { value(r.was, r.before, 1); value(r.now, r.after, r.p); });
    snap.dirty = false;
    list.hidden = false;
    list.classList.remove('sk');
    alt.hidden = true;
    alt.textContent = '';
    $('work-note').hidden = false;
  }
  function odd(o, text, marked, broken) {
    o.dirty = true;
    o.el.textContent = marked ? '' : text;
    if (marked) o.el.appendChild(document.createElement('mark')).textContent = text;
    if (broken) o.el.classList.add('oops');
  }
  function value(el, text, p, cls, exact) {
    el.textContent = '';
    if (cls === 'mark') el.appendChild(document.createElement('mark')).textContent = text; else el.textContent = text;
    el.classList.toggle('oops', cls === 'oops');
    if (exact) el.title = exact; else el.removeAttribute('title');
    el.parentNode.style.setProperty('--p', p);
  }
  var scaled = function (text, n, o) { return text.replace(/[\d.,]+/, o ? nf(n, o) : String(n)); };

  var FILL = {
    long: function (s) { s.odd.forEach(function (o, i) { odd(o, LONG[i]); }); },
    missing: function (s) {
      odd(s.odd[0], fixed ? t('odd.name') : 'undefined undefined', fixed, !fixed);
      s.odd.forEach(function (o, i) { if (i % 4 === 2) odd(o, fixed ? t('odd.title') : 'null', fixed, !fixed); });
      s.rows.forEach(function (r, i) {
        if (i % 2) return;
        if (fixed) return value(r.was, t('odd.value'), 0, 'mark');
        value(r.was, scaled(r.before, 'undefined'), 0, 'oops');
        value(r.now, scaled(r.after, 'NaN'), 0, 'oops');
      });
    },
    arabic: function (s) {
      s.odd.forEach(function (o, i) { odd(o, AR[i]); });
      s.rows.forEach(function (r, i) { value(r.was, AR_VALUES[i][0], 1); value(r.now, AR_VALUES[i][1], r.p); });
    },
    huge: function (s) {
      var k = 1e9, short = { notation: 'compact', maximumFractionDigits: 1 };
      s.rows.forEach(function (r) {
        if (fixed) { value(r.was, scaled(r.before, r.b * k, short), 1, '', scaled(r.before, r.b * k, {})); value(r.now, scaled(r.after, r.a * k, short), r.p, '', scaled(r.after, r.a * k, {})); return; }
        value(r.was, scaled(r.before, r.b * k * 1000003), 1, 'oops');
        value(r.now, scaled(r.after, r.a * k * 1000003), r.p, 'oops');
      });
    }
  };

  /* The headline */
  function words(k) {
    if (k === 'arabic') return ['', ARABIC, ''];
    var cut = t('hero.pattern').split('{x}');
    return [cut[0], k === 'long' ? TAIL : k === 'own' ? own : t('hero.' + k), cut[1] || ''];
  }
  function plainHeadline(parts, k) {
    h1.dir = 'ltr';
    h1.textContent = '';
    var z = h1.parentNode.clientWidth < 700 ? 54 : 132;
    var tail = k === 'missing' ? 'undefined' : k === 'huge' ? scaled(parts[1].replace(/[\d.,]+/, '1'), '9007199254740992') : k === 'empty' ? '' : parts[1];
    [parts[0], tail.replace(/­/g, '') + parts[2]].forEach(function (text, i) {
      var s = document.createElement('span');
      s.className = 'line' + (i && /^(long|missing|huge)$/.test(k) ? ' oops' : '');
      s.textContent = text || ' ';
      s.style.cssText = 'font-size:' + z + 'px;line-height:1';
      h1.appendChild(s);
    });
  }
  function title(k, animate) {
    if (k === 'real' && fixed) { h1.innerHTML = save().title; h1.removeAttribute('aria-label'); h1.dir = 'ltr'; return; }
    var parts = words(k), full = parts.join('');
    h1.setAttribute('aria-label', full.replace(/­/g, ''));
    if (!fixed) return plainHeadline(parts, k);
    if (!animate || calm.matches || !parts[0]) return window.fitInto(h1, full);
    // Typed in, so the letters can be seen giving way.
    var me = turn, t0 = performance.now(), n = parts[1].length, ms = Math.min(700, 240 + n * 12);
    (function step() {
      if (me !== turn) return;
      var p = Math.min(1, (performance.now() - t0) / ms), cut = Math.max(1, Math.ceil(n * (1 - Math.pow(1 - p, 2))));
      if (parts[1][cut - 1] === '­') cut--;
      window.fitInto(h1, parts[0] + parts[1].slice(0, cut) + parts[2]);
      if (p < 1) requestAnimationFrame(step);
    })();
  }

  /* Other fillings of the results list */
  function tenThousand() {
    var H = 52, n = 1e4, s = save();
    var box = document.createElement('div'), tall = document.createElement('p');
    box.className = 'list';
    box.tabIndex = 0;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', t('bars.rows'));
    tall.style.height = n * H + 'px';
    box.appendChild(tall);
    alt.appendChild(box);
    function draw() {
      var first = Math.max(0, Math.floor(box.scrollTop / H) - 3), end = Math.min(n, first + Math.ceil(box.clientHeight / H) + 6);
      box.querySelectorAll('div').forEach(function (d) { d.remove(); });
      for (var i = first; i < end; i++) {
        var r = s.rows[i % s.rows.length], d = document.createElement('div');
        d.style.top = i * H + 'px';
        [['span', nf(i + 1)], ['span', s.odd[i % 6 + 1].text], ['b', r.after]].forEach(function (x) { d.appendChild(document.createElement(x[0])).textContent = x[1]; });
        box.appendChild(d);
      }
      return end - first;
    }
    box.addEventListener('scroll', draw);
    return draw();
  }
  function empty() {
    var b = document.createElement('div');
    b.className = 'none';
    [['p', 'odd.none'], ['p', 'odd.noneWhy'], ['button', 'odd.back']].forEach(function (x) { b.appendChild(document.createElement(x[0])).textContent = t(x[1]); });
    b.firstChild.className = 'lead';
    b.lastChild.type = 'button';
    b.lastChild.className = 'btn';
    b.lastChild.addEventListener('click', function () { go('real', keys.children[0]); list.querySelector('summary').focus({ preventScroll: true }); });
    alt.appendChild(b);
  }

  function say(text) { $('out').textContent = text; }
  var HOLDS = ['[data-odd]', '[data-break="long"]:not(.naive) .brand'];
  function holding() {
    return [].concat.apply([], [].map.call(document.styleSheets, function (sheet) { return [].slice.call(sheet.cssRules); }))
      .filter(function (r) { return HOLDS.indexOf(r.selectorText) > -1; })
      .map(function (r) {
        var lines = ['overflow-wrap', 'white-space', 'flex', 'font-stretch'].map(function (p) { var v = r.style.getPropertyValue(p); return v && '  ' + p + ': ' + v + ';\n'; }).join('');
        return r.selectorText + ' {\n' + lines + '}';
      }).join('\n\n');
  }
  $('code').addEventListener('click', function () { $('code-lines').textContent = holding(); });
  function wide() { return Math.max(0, page.scrollWidth - page.clientWidth); }

  function apply(k, animate) {
    var me = ++turn, s = save(), off = fixed ? '' : 'Off';
    kind = k;
    restore();
    if (k === 'real') delete root.dataset.break; else root.dataset.break = k;
    root.classList.toggle('naive', !fixed);
    page.dir = k === 'arabic' && fixed ? 'rtl' : 'ltr';
    dock.classList.toggle('on', k !== 'real' || !fixed);
    [].forEach.call(keys.children, function (b) { b.setAttribute('aria-pressed', b.dataset.key === k); });
    cut();
    $('why').hidden = !CASES[k];
    $('code').hidden = k !== 'long';
    if (CASES[k]) { $('why').href = 'https://frontendcasebook.com/' + CASES[k][0] + '/'; $('why').setAttribute('aria-label', t('bars.why') + ' ' + CASES[k][1]); }
    if (FILL[k]) { FILL[k](s); s.dirty = true; }
    if (k === 'rows' || k === 'empty') { list.hidden = true; alt.hidden = false; $('work-note').hidden = k === 'empty'; }
    title(k, animate);
    window.tintBar();

    if (k === 'rows' && fixed) say(t('say.rows', tenThousand()));
    else if (k === 'rows') {
      var html = list.innerHTML.replace(/ id="[^"]*"/g, '');
      alt.innerHTML = Array(334).fill(html).join('');
      say(t('say.rowsOff', nf(Math.round(alt.offsetHeight / innerHeight))));
    } else if (k === 'empty') { if (fixed) empty(); say(t('say.empty' + off)); }
    else if (k === 'slow') {
      if (fixed) list.classList.add('sk'); else list.hidden = true;
      list.setAttribute('aria-busy', 'true');
      say(t(offline ? 'say.offline' : 'say.wait'));
      var top = function () { return $('open').getBoundingClientRect().top + scrollY; }, from = top();
      setTimeout(function () {
        list.removeAttribute('aria-busy');
        if (me !== turn) return;
        list.classList.remove('sk');
        list.hidden = false;
        if (!offline) say(t('say.slow' + off, nf(Math.round(top() - from))));
      }, 2200);
    } else if (k === 'real') say(fixed ? t('bars.cut') : t('say.off'));
    else say(t('say.' + k + off) || t('say.wide', nf(wide())));
  }

  var urlTimer;
  function remember() {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      var u = new URL(location.href);
      if (kind === 'real' || kind === 'own') u.searchParams.delete('break'); else u.searchParams.set('break', kind);
      if (u.href !== location.href) history.replaceState(history.state, '', u);
    }, 400);
  }
  // Whatever is being read stays where it is when the list above it changes height.
  function steady(change) {
    var el = scrollY > 0 && document.elementFromPoint(page.clientWidth / 2, innerHeight / 3);
    if (!el || !page.contains(el) || $('rows').contains(el) || alt.contains(el)) return change();
    var top = el.getBoundingClientRect().top;
    change();
    var by = el.getBoundingClientRect().top - top;
    if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: 'instant' });
  }
  function go(k, from) {
    if (busy) return;
    if (k !== 'own') { own = ''; $('own').value = ''; }
    if (k !== 'slow') offline = false;
    window.AP_I18N.ready.then(function () {
      var change = function () { steady(function () { apply(k, true); }); };
      if (from) window.flood(change, from); else change();
      remember();
    });
  }

  /* Pressing, dragging across, and number keys */
  var drag = null;
  var under = function (e) { var r = keys.getBoundingClientRect(), el = document.elementFromPoint(e.clientX, r.top + 10); return el && el.closest('#keys button'); };
  function scrub(b) {
    if (!b || b === drag.last) return;
    drag.last = b;
    drag.moved = true;
    drag.t = performance.now();
    if (navigator.vibrate) navigator.vibrate(8);
    go(b.dataset.key);
  }
  keys.addEventListener('pointerdown', function (e) { if (e.button === 0) drag = { last: e.target.closest('button'), t: 0 }; });
  keys.addEventListener('pointermove', function (e) {
    // 170 ms keeps a fast finger under three flashes a second (WCAG 2.3.1).
    if (drag && performance.now() - drag.t > 170) scrub(under(e));
  });
  addEventListener('pointerup', function (e) { if (drag && drag.moved) { scrub(under(e)); drag = { done: performance.now() }; } else drag = null; });
  addEventListener('pointercancel', function () { drag = null; });
  keys.addEventListener('click', function (e) {
    var b = e.target.closest('button'), dragged = drag && drag.done && performance.now() - drag.done < 80;
    drag = null;
    if (b && !dragged) go(b.dataset.key === kind ? 'real' : b.dataset.key, b);
  });
  document.addEventListener('barkey', function (e) { go(KEYS[e.detail], keys.children[e.detail]); });
  $('sw').addEventListener('click', function () { fixed = !fixed; this.setAttribute('aria-checked', fixed); if (own) apply('own'); else go(kind, this); });
  $('own').addEventListener('input', function () { own = this.value.trim(); if (own) window.AP_I18N.ready.then(function () { if (own) apply('own'); }); else go('real'); });
  $('own').addEventListener('keydown', function (e) { if (e.key === 'Enter') this.blur(); });

  addEventListener('offline', function () { if (kind === 'real') { offline = true; window.AP_I18N.ready.then(function () { if (offline) apply('slow', true); }); } });
  addEventListener('online', function () { if (offline) go('real'); });
  document.addEventListener('beforelocale', function () { if (snap) { restore(); h1.innerHTML = snap.title; snap = null; } });
  document.addEventListener('localechange', function () { if (kind !== 'real' || !fixed) apply(kind); });

  /* Try all seven, and report what was measured here */
  function audit() {
    var edge = page.getBoundingClientRect(), over = 0, cut = 0;
    page.querySelectorAll('*').forEach(function (el) {
      if (el.closest('.list, .dock, .vh, .ruler, .back, .defs, .bed')) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      over = Math.max(over, r.right - edge.right, edge.left - r.left);
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth && /hidden|clip/.test(getComputedStyle(el).overflowX)) cut++;
    });
    return { over: Math.round(over), cut: cut };
  }
  window.breakAudit = audit;
  $('run').addEventListener('click', function () {
    var btn = this, out = $('tests'), good = true, i = 1;
    if (busy) return;
    window.AP_I18N.ready.then(function () {
      busy = true;
      fixed = true;
      $('sw').setAttribute('aria-checked', 'true');
      btn.disabled = true;
      out.textContent = '';
      $('verdict').textContent = '';
      (function next() {
        if (i === KEYS.length) {
          steady(function () { apply('real'); });
          $('verdict').textContent = t(good ? 'live.pass' : 'live.fail', nf(page.clientWidth));
          btn.disabled = false;
          busy = false;
          return;
        }
        var k = KEYS[i++], t0 = performance.now(), ms, r;
        steady(function () { apply(k); void page.offsetHeight; ms = performance.now() - t0; });
        say(t('say.running'));
        r = audit();
        good = good && r.over <= 0 && !r.cut;
        var li = out.appendChild(document.createElement('li'));
        li.appendChild(document.createElement('span')).textContent = t('bars.' + k);
        li.appendChild(document.createElement('b')).textContent = t('live.row').replace('{w}', nf(Math.max(0, r.over))).replace('{c}', nf(r.cut)).replace('{ms}', nf(Math.round(ms)));
        setTimeout(next, 520);
      })();
    });
  });

  /* Page width handle */
  var grip = $('grip');
  function width(w) {
    w = Math.max(280, Math.min(innerWidth, w));
    var on = w < innerWidth - 8;
    root.classList.toggle('sized', on);
    if (on) root.style.setProperty('--pw', w + 'px'); else root.style.removeProperty('--pw');
    $('px').textContent = Math.round(w) + ' px';
    grip.setAttribute('aria-valuenow', Math.round(w));
    grip.setAttribute('aria-valuemax', innerWidth);
  }
  grip.addEventListener('pointerdown', function (e) { grip.setPointerCapture(e.pointerId); grip.onpointermove = function (m) { width(m.clientX + 10); }; });
  ['pointerup', 'pointercancel'].forEach(function (n) { grip.addEventListener(n, function () { grip.onpointermove = null; }); });
  grip.addEventListener('dblclick', function () { width(innerWidth); });
  grip.addEventListener('keydown', function (e) {
    var to = { ArrowLeft: page.clientWidth - 40, ArrowRight: page.clientWidth + 40, Home: 280, End: innerWidth }[e.key];
    if (to) { e.preventDefault(); width(to); }
  });
  var lastInner = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== lastInner) { lastInner = innerWidth; width(innerWidth); } });

  /* Out of the way while reading or writing */
  new IntersectionObserver(function (es) { dock.classList.toggle('thin', !es[es.length - 1].isIntersecting); }, { rootMargin: '-60px 0px 0px' }).observe(h1);
  new IntersectionObserver(function (es) { dock.classList.toggle('away', es[es.length - 1].isIntersecting); }, { rootMargin: '0px 0px -20% 0px' }).observe($('contactForm'));

  var shape = function () { var w = h1.parentNode.clientWidth; return w < 448 ? 0 : w < 768 && !window.fit.short.matches ? 1 : 2; }, last = shape();
  var reshape = function () { if (shape() !== last) { last = shape(); if (kind !== 'real' || !fixed) { turn++; title(kind); } } };
  new ResizeObserver(reshape).observe(h1.parentNode);
  window.fit.short.addEventListener('change', reshape);

  var start = new URLSearchParams(location.search).get('break');
  Promise.all([document.fonts.load('640 100px Anek'), window.AP_I18N.ready]).then(function () {
    if (KEYS.indexOf(start) > 0) apply(start);
    // The first Arabic measurement loads a system font; do it before anyone asks.
    (window.requestIdleCallback || setTimeout)(function () { window.fit(ARABIC, 1000, 720, h1); });
  });
})();
