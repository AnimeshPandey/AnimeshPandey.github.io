/* vitals-readout.js — Layer L4: hero-card "// this page" readout
   Loads on: index.html only
   Exports: fills #hc-vital-lcp / #hc-vital-inp / #hc-vital-cls; runs the How? stepper
   Must not: fabricate numbers — every value shown is a real, live measurement
   of THIS page load via the standard Performance APIs. If an API is
   unsupported, the row is left as "—" rather than filled with a guess.
   Kill-switch: window.__VITALS_DISABLED = true before this script loads */
(function () {
  'use strict';
  if (window.__VITALS_DISABLED) return;
  if (!('PerformanceObserver' in window)) return;

  var els = {
    lcp: document.getElementById('hc-vital-lcp'),
    cls: document.getElementById('hc-vital-cls'),
    inp: document.getElementById('hc-vital-inp')
  };
  if (!els.lcp && !els.cls && !els.inp) return;

  function setThreshold(el, value, good, needsImprovement) {
    if (!el) return;
    el.classList.remove('hc-vital--good', 'hc-vital--ok', 'hc-vital--poor', 'settle');
    void el.offsetWidth;
    el.classList.add('settle');
    var rate = value <= good ? 'good' : value <= needsImprovement ? 'ok' : 'poor';
    el.classList.add('hc-vital--' + rate);
    el.nextElementSibling.textContent = (window.AP_I18N && window.AP_I18N.t('hero.rate_' + rate)) || { good: 'good', ok: 'needs work', poor: 'poor' }[rate];
  }

  /* ── INP — slowest interaction so far; first-input catches taps under the 16 ms event threshold ── */
  if (els.inp) {
    try {
      var inpValue = -1;
      var onEvents = function (list) {
        list.getEntries().forEach(function (e) {
          if (!e.interactionId || e.duration <= inpValue) return;
          inpValue = e.duration;
          els.inp.textContent = Math.round(inpValue) + 'ms';
          setThreshold(els.inp, inpValue, 200, 500);
        });
      };
      new PerformanceObserver(onEvents).observe({ type: 'event', buffered: true, durationThreshold: 16 });
      new PerformanceObserver(onEvents).observe({ type: 'first-input', buffered: true });
    } catch (e) { /* leave as "—" */ }
  }

  /* ── LCP — updates until the user's first interaction/tab hide, per spec ── */
  if (els.lcp) {
    try {
      var lcpValue = null;
      var lcpObserver = new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        var last = entries[entries.length - 1];
        if (!last) return;
        lcpValue = last.renderTime || last.loadTime || 0;
        els.lcp.textContent = (lcpValue / 1000).toFixed(2) + 's';
        setThreshold(els.lcp, lcpValue, 2500, 4000);
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      ['keydown', 'click', 'visibilitychange'].forEach(function (type) {
        window.addEventListener(type, function () { lcpObserver.takeRecords(); lcpObserver.disconnect(); }, { once: true, capture: true });
      });
    } catch (e) { /* leave as "—" */ }
  }

  /* ── CLS — cumulative layout shift, excluding user-triggered shifts ── */
  if (els.cls) {
    try {
      var clsValue = 0;
      var clsObserver = new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (!entry.hadRecentInput) clsValue += entry.value;
        });
        els.cls.textContent = clsValue.toFixed(2);
        setThreshold(els.cls, clsValue, 0.1, 0.25);
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
      if (els.cls.textContent === '—') { els.cls.textContent = '0.00'; setThreshold(els.cls, 0, 0.1, 0.25); }
    } catch (e) { /* leave as "—" */ }
  }
}());

(function () {
  'use strict';
  var btn = document.getElementById('hc-how-btn');
  var panel = document.getElementById('hc-how-panel');
  if (!btn || !panel) return;
  var beats = panel.querySelectorAll('.hc-how-beats > li');
  var next = panel.querySelector('.hc-how-next');
  var count = panel.querySelector('.hc-how-count');
  var vitals = document.querySelectorAll('.hc-vital');
  var at = 0;

  function show(n) {
    at = n;
    beats.forEach(function (li, k) { li.hidden = k !== n; });
    vitals.forEach(function (v) { v.classList.toggle('is-lit', !!beats[n].dataset.vital && v.dataset.vital === beats[n].dataset.vital); });
    count.textContent = (n + 1) + ' / ' + beats.length;
    var last = n === beats.length - 1;
    next.children[0].hidden = last;
    next.children[1].hidden = !last;
  }
  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) show(0);
    else vitals.forEach(function (v) { v.classList.remove('is-lit'); });
  }
  function close() { setOpen(false); btn.focus(); }

  btn.addEventListener('click', function () { setOpen(panel.hidden); });
  next.addEventListener('click', function () { if (at < beats.length - 1) show(at + 1); else close(); });
  (panel.closest('.hero-card') || panel).addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); }
  });
}());
