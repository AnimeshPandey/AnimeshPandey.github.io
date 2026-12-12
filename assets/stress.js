(function () {
  'use strict';
  var card = document.getElementById('stress');
  if (!card) return;
  var frame = document.getElementById('st-frame'), body = document.getElementById('st-body');
  var status = document.getElementById('st-status'), caseEl = document.getElementById('st-case');
  var table = frame.querySelector('table');
  var ROW = 44, BIG = 10000;
  var t = function (k, f) { return (window.AP_I18N && window.AP_I18N.t('st.' + k)) || f; };

  var BASE = [
    ['Juniper & Co', 'Juniper & Company Home Goods International (Asia-Pacific) Private Limited', 'جونيبر وشركاه', 12400, 182, 'جونيبر وشركاه للسلع المنزلية الدولية (آسيا والمحيط الهادئ) المحدودة'],
    ['Kestrel Labs', 'Kestrel Laboratories for Applied Robotics and Embedded Systems Research', 'مختبرات كيستريل', 9800, 96, 'مختبرات كيستريل للروبوتات التطبيقية وأبحاث الأنظمة المدمجة'],
    ['Halcyon', 'Halcyon Hospitality Group, Resorts, Spas and Boutique Hotels Division', 'هالسيون', 5600, 41, 'مجموعة هالسيون للضيافة والمنتجعات والفنادق البوتيكية'],
    ['Brightwater', 'Brightwater Municipal Utilities Cooperative of the Greater Northern Region', 'برايت ووتر', 4300, 233, 'تعاونية برايت ووتر للمرافق البلدية في المنطقة الشمالية الكبرى'],
    ['Orchard Co-op', 'Orchard Farmers Cooperative Society for Organic Produce and Dairy', 'تعاونية البستان', 1200, 18, 'جمعية البستان التعاونية للمزارعين والمنتجات العضوية والألبان']
  ];
  var CASES = {
    long: ['horizontal-scroll-one-pixel', 'The One Pixel That Broke the Layout'],
    slow: ['skeleton-screens-perceived-speed', 'Why Skeleton Screens Beat Spinners'],
    missing: ['optional-chaining-null-ui', 'Optional Chaining in UI Trees'],
    rows: ['event-delegation-one-listener', 'One Listener, Thousand Rows'],
    rtl: ['i18n-rtl-regression', 'RTL Layout Regressions Nobody Caught in CI'],
    empty: ['empty-state-action', 'Empty States With One Clear Action']
  };
  var on = {}, slowTimer = null, loading = false, lastCase = null, lastNote = null;
  var NOTES = { long: 'noteLong', missing: 'missingNote', slow: 'noteSlow', rows: 'noteRows', huge: 'noteHuge', rtl: 'noteRtl', empty: 'emptyStatus' };
  var reset = document.getElementById('st-reset');
  var M = { rows: 'st-m-rows', dom: 'st-m-dom', ms: 'st-m-ms', cases: 'st-m-cases' };
  Object.keys(M).forEach(function (k) { M[k] = document.getElementById(M[k]); });
  function meter(k, v) {
    var el = M[k];
    if (!el || el.textContent === v) return;
    el.textContent = v;
    el.parentNode.classList.remove('bump');
    el.classList.remove('settle');
    void el.offsetWidth;
    el.parentNode.classList.add('bump');
    el.classList.add('settle');
  }

  function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }

  function row(i) {
    var b = BASE[i % 5], n = Math.floor(i / 5);
    var name = on.rtl ? b[on.long ? 5 : 2] : b[on.long ? 1 : 0];
    if (n) name += ' ' + (n + 1);
    if (on.missing && i % 5 === 3) name = null;
    var revenue = n ? Math.round(b[3] * (0.4 + rnd(i, 1) * 1.2)) : b[3];
    var orders = n ? Math.max(1, Math.round(b[4] * (0.6 + rnd(i, 2) * 0.8))) : b[4];
    if (on.huge) { revenue *= 98765; orders *= 98765; }
    if (on.missing && i % 3 === 1) revenue = null;
    if (on.missing && i % 4 === 2) orders = null;
    return { name: name, revenue: revenue, orders: orders, trend: [0, 1, 2, 3, 4, 5, 6].map(function (k) { return b[4] * (0.8 + rnd(i, k + 3) * 0.4); }) };
  }

  var count0 = function (v) {
    return new Intl.NumberFormat(on.rtl ? 'ar' : 'en-US', on.huge ? { notation: 'compact', maximumFractionDigits: 1 } : {}).format(v);
  };
  var money = function (v) {
    return new Intl.NumberFormat(on.rtl ? 'ar' : 'en-US', on.huge ? { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', notation: 'compact', maximumFractionDigits: 1 } : { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(v).replace('US$', 'US$\u200e');
  };
  function spark(v) {
    var lo = Math.min.apply(null, v), span = (Math.max.apply(null, v) - lo) || 1;
    return v.map(function (x, k) { return (k * 56 / 6).toFixed(1) + ',' + (14 - (x - lo) / span * 12).toFixed(1); }).join(' ');
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var DASH = '<span aria-hidden="true">—</span><span class="visually-hidden">' + t('notReported', 'not reported') + '</span>';

  function tr(i) {
    var r = row(i);
    var name = r.name == null ? (on.rtl ? 'بلا اسم' : t('unnamed', 'No name')) + ' · \u2066#' + (4821 + i) + '\u2069' : r.name;
    return '<tr><th scope="row"><span class="st-name' + (r.name == null ? ' is-missing' : '') + '" title="' + esc(name) + '">' + esc(name) + '</span></th>' +
      '<td class="num' + (r.revenue == null ? ' is-missing' : '') + '">' + (r.revenue == null ? DASH : money(r.revenue)) + '</td>' +
      '<td class="num' + (r.orders == null ? ' is-missing' : '') + '">' + (r.orders == null ? DASH : count0(r.orders)) + '</td>' +
      '<td class="trend">' + (r.orders == null ? '' : '<svg viewBox="0 0 56 16" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + spark(r.trend) + '"/></svg>') + '</td></tr>';
  }
  function pad(h) { return h > 0 ? '<tr class="st-pad" aria-hidden="true"><td colspan="4" style="height:' + h + 'px"></td></tr>' : ''; }

  function count() { return on.rows ? BIG : 5; }
  function win() {
    var n = count();
    if (n <= 20) return [0, n, n];
    var first = Math.max(0, Math.floor(frame.scrollTop / ROW) - 2);
    return [first, Math.min(n, first + Math.ceil(frame.clientHeight / ROW) + 5), n];
  }
  function rows(fn, w) {
    var html = pad(w[0] * ROW);
    for (var i = w[0]; i < w[1]; i++) html += fn(i);
    return html + pad((w[2] - w[1]) * ROW);
  }
  function paintRows() { var w = win(); body.innerHTML = rows(tr, w); return w[1] - w[0]; }

  var cmp = document.getElementById('st-cmp'), nbody = document.getElementById('st-naive-body'), split = document.getElementById('st-split');
  function ntr(i) {
    var r = row(i);
    return '<tr><th>' + esc(r.name) + '</th><td class="num">$' + Number(r.revenue).toLocaleString('en-US') + '</td><td class="num">' + parseInt(r.orders, 10) +
      '</td><td><svg viewBox="0 0 56 16" preserveAspectRatio="none"><polyline points="' + spark(r.trend) + '"/></svg></td></tr>';
  }
  function paintNaive() {
    var c = active().length > 0;
    cmp.classList.toggle('is-cmp', c);
    if (c) nbody.innerHTML = on.empty ? '' : on.slow && loading ? '<tr><td colspan="4">Loading...</td></tr>' : rows(ntr, win());
  }
  function setSplit(v) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    cmp.style.setProperty('--split', v + '%');
    split.setAttribute('aria-valuenow', v);
    split.setAttribute('aria-valuetext', t('cmpValue', '{n}% typical table').replace('{n}', v));
  }
  split.addEventListener('pointerdown', function (e) {
    var r = cmp.getBoundingClientRect();
    function move(ev) { setSplit((ev.clientX - r.left) / r.width * 100); }
    split.setPointerCapture(e.pointerId);
    move(e);
    split.addEventListener('pointermove', move);
    split.addEventListener('lostpointercapture', function () { split.removeEventListener('pointermove', move); }, { once: true });
  });
  split.addEventListener('keydown', function (e) {
    var v = +split.getAttribute('aria-valuenow');
    var k = { ArrowLeft: v - 5, ArrowDown: v - 5, ArrowRight: v + 5, ArrowUp: v + 5, PageDown: v - 20, PageUp: v + 20, Home: 0, End: 100 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    setSplit(k);
  });

  function active() { return Object.keys(on).filter(function (x) { return on[x]; }); }
  function say(sr) {
    var note = lastNote ? t(NOTES[lastNote], '') : t('idle', '5 customers. Press a chip to break it.');
    var html = esc(note) + (sr ? ' <span class="visually-hidden">' + esc(sr) + '</span>' : '');
    status.classList.toggle('is-loading', !!(on.slow && loading && !on.empty));
    if (status.innerHTML === html) return meter('cases', active().length + '/7');
    status.innerHTML = html;
    status.classList.remove('swap');
    void status.offsetWidth;
    status.classList.add('swap');
    meter('cases', active().length + '/7');
  }
  function syncCols() {
    var a = table.tHead && table.tHead.rows[0], b = cmp && cmp.querySelector('.st-naive thead tr');
    if (!a || !b || !cmp.classList.contains('is-cmp')) return;
    for (var i = 1; i < b.cells.length; i++) b.cells[i].style.width = a.cells[i].offsetWidth + 'px';
  }
  function render() { draw(); paintNaive(); syncCols(); }
  function draw() {
    var old = card.querySelector('.st-empty');
    if (old) old.remove();
    frame.dir = on.rtl ? 'rtl' : 'ltr';
    table.lang = on.rtl ? 'ar' : '';
    if (on.empty) {
      body.innerHTML = '';
      var e = document.createElement('div');
      e.className = 'st-empty';
      e.innerHTML = '<p>' + t('emptyMsg', 'No orders this week yet.') + '</p><button type="button" class="btn btn-secondary btn-sm">' + t('lastWeek', 'Show last week') + '</button>';
      e.querySelector('button').addEventListener('click', function () { toggle(card.querySelector('[data-break="empty"]')); });
      frame.appendChild(e);
      meter('rows', '0'); meter('dom', '0'); meter('ms', '—');
      return say();
    }
    if (on.slow && loading) {
      body.dataset.skel = '1';
      body.innerHTML = Array.from({ length: 5 }, function () { return '<tr aria-hidden="true">' + '<td><span class="st-skel"></span></td>'.repeat(4) + '</tr>'; }).join('');
      meter('rows', '…'); meter('dom', '5'); meter('ms', '—');
      return say(t('loading', 'Loading on a slow connection…'));
    }
    var t0 = performance.now();
    var painted = paintRows();
    if (body.dataset.skel) {
      delete body.dataset.skel;
      body.classList.add('st-reveal');
      setTimeout(function () { body.classList.remove('st-reveal'); }, 400);
    }
    void frame.offsetHeight;
    var ms = Math.max(0.1, performance.now() - t0);
    ms = ms < 10 ? ms.toFixed(1) : String(Math.round(ms));
    meter('rows', count().toLocaleString('en-US')); meter('dom', String(painted)); meter('ms', ms + ' ms');
    var msg = t('rendered', '{n} rows rendered in {ms} ms').replace('{n}', count().toLocaleString('en-US')).replace('{ms}', ms);
    if (count() > painted) msg += ' ' + t('virtual', '({p} in the page at once)').replace('{p}', painted);
    say(msg + '.');
  }

  function toggle(btn) {
    var k = btn.dataset.break, next = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(next));
    on[k] = next;
    if (k === 'rows') frame.scrollTop = 0;
    if (k === 'slow') {
      clearTimeout(slowTimer);
      loading = next;
      if (next) slowTimer = setTimeout(function () { loading = false; render(); }, 1200);
    }
    if (next) lastNote = k;
    else if (lastNote === k) lastNote = active()[0] || null;
    reset.hidden = !active().length;
    if (next && CASES[k]) lastCase = k;
    if (!next && lastCase === k) lastCase = Object.keys(CASES).filter(function (c) { return on[c]; })[0] || null;
    caseEl.innerHTML = lastCase ? t('why', 'How this holds:') + ' <a href="https://frontendcasebook.com/' + CASES[lastCase][0] + '/" title="' + CASES[lastCase][1] + '">' + CASES[lastCase][1] + '</a>' : '';
    render();
  }

  reset.addEventListener('click', function () {
    active().forEach(function (k) { toggle(card.querySelector('[data-break="' + k + '"]')); });
    card.querySelector('.chip').focus();
  });
  (window.requestIdleCallback || setTimeout)(render);
  card.addEventListener('click', function (e) {
    var b = e.target.closest('.chip[data-break]');
    if (b) toggle(b);
  });
  var ticking = false;
  frame.addEventListener('scroll', function () {
    if (!on.rows || on.empty || loading || ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; paintRows(); paintNaive(); });
  }, { passive: true });
})();
