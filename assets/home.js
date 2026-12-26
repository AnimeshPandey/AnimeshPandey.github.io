(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var t = function (key, n) { return window.AP_I18N.t(key, n); };
  var nf = function (n, o) { return new Intl.NumberFormat(window.AP_I18N.getLocale(), o).format(n); };
  var root = document.documentElement;

  /* Bars draw themselves once, the first time they are seen */
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -22% 0px' });
  document.querySelectorAll('#rows .row').forEach(function (r) { if (r.getBoundingClientRect().top > innerHeight) watch.observe(r); });

  /* Replays run at the real ratio, so the wait can be felt */
  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-replay]');
    if (!b || root.dataset.break) return;
    var row = b.closest('.row'), rate = +b.dataset.replay;
    row.classList.remove('in');
    row.scrollIntoView({ block: 'nearest' });
    [[0, +row.dataset.b], [1, +row.dataset.a]].forEach(function (x) {
      // Minutes, kilobytes at 1.6 Mbps, or seconds.
      var v = x[1], secs = row.id === 'proj-ci' ? v * 60 / rate : row.id === 'proj-bundle' ? v * 8 / 1600 : v / rate;
      var out = row.querySelectorAll('.v')[x[0]], bar = out.parentNode, end = out.dataset.end || out.textContent, t0 = performance.now(), me = (out.run = (out.run || 0) + 1);
      out.dataset.end = end;
      bar.classList.remove('run');
      void bar.offsetWidth;
      bar.style.setProperty('--d', secs + 's');
      bar.classList.add('run');
      (function tick() {
        if (out.run !== me || root.dataset.break) return;
        var f = Math.min(1, (performance.now() - t0) / 1000 / secs), places = v < 30 ? 1 : 0;
        out.textContent = f < 1 ? end.replace(/^\D*[\d.,]+/, nf(v * f, { minimumFractionDigits: places, maximumFractionDigits: places })) : end;
        if (f < 1) requestAnimationFrame(tick); else { bar.classList.remove('run'); delete out.dataset.end; }
      })();
    });
  });

  /* Casebook topics: the marks are in the page, and only redrawn when the live count has moved */
  var marks = $('marks'), cap = marks.nextElementSibling;
  function name(i) {
    [].forEach.call(marks.children, function (m) { m.classList.toggle('on', m === i); });
    cap.children[0].hidden = !!i;
    cap.children[1].hidden = !i;
    if (i) cap.children[1].textContent = i.style.getPropertyValue('--n') + ' on ' + i.dataset.t;
  }
  function pick(e) { var r = marks.getBoundingClientRect(); name(marks.children[Math.max(0, Math.min(marks.children.length - 1, Math.floor((e.clientX - r.left) / r.width * marks.children.length)))]); }
  ['pointermove', 'pointerdown'].forEach(function (n) { marks.addEventListener(n, pick); });
  marks.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') name(null); });
  function redraw(xml) {
    var n = {}, labels = {}, key = function (s) { return s.replace(/\W+/g, ''); };
    [].forEach.call(marks.children, function (m) { labels[key(m.dataset.t)] = m.dataset.t; });
    new DOMParser().parseFromString(xml, 'application/xml').querySelectorAll('item > category').forEach(function (c) { var s = c.textContent; n[s] = (n[s] || 0) + 1; });
    marks.replaceChildren.apply(marks, Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).map(function (s) {
      var i = document.createElement('i');
      i.style.setProperty('--n', n[s]);
      i.dataset.t = labels[key(s)] || s;
      return i;
    }));
  }
  new IntersectionObserver(function (es, io) {
    if (!es[es.length - 1].isIntersecting) return;
    io.disconnect();
    fetch('https://frontendcasebook.com/casebook-stats.json').then(function (r) { return r.json(); }).then(function (s) {
      if (!s.liveCases || String(s.liveCases) === $('case-count').textContent) return;
      $('case-count').textContent = s.liveCases;
      return fetch('https://frontendcasebook.com/feed.xml').then(function (r) { return r.text(); }).then(redraw);
    }).catch(function () {});
  }, { rootMargin: '200px' }).observe(marks);

  /* The book turns over */
  var flip = $('flip'), turn = flip.querySelector('.flip-btn');
  turn.addEventListener('click', function () {
    var open = flip.classList.toggle('flipped'), faces = flip.querySelectorAll('.face'), label = turn.firstElementChild;
    turn.setAttribute('aria-pressed', open);
    faces[0].inert = open;
    faces[1].inert = !open;
    label.dataset.i18n = open ? 'open.cover' : 'open.contents';
    label.textContent = t(label.dataset.i18n) || label.textContent;
  });

  document.querySelectorAll('[data-constellation]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (window.openConstellation) return window.openConstellation();
      var s = document.createElement('script');
      s.src = '/assets/constellation.js';
      s.onload = function () { window.openConstellation(); };
      document.head.appendChild(s);
    });
  });

  var pond = $('koi');
  if (pond && 'IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) {
      // Entries can arrive batched on a slow phone; the newest one is current.
      if (!es[es.length - 1].isIntersecting) return;
      near.disconnect();
      var s = document.createElement('script');
      s.src = '/assets/koi.js';
      document.head.appendChild(s);
    }, { rootMargin: '600px 0px' });
    near.observe(pond);
  }

  // The garden is decoration, so it waits for an idle moment after load.
  addEventListener('load', function () {
    (window.requestIdleCallback || setTimeout)(function () { var z = document.createElement('script'); z.src = '/assets/zen.js'; document.head.appendChild(z); }, { timeout: 2500 });
  });

  /* This visit, measured */
  // The seven-state test swaps the page on purpose, so stop counting once it starts.
  var ran = false;
  $('run').addEventListener('click', function () { ran = true; });
  var v = { cls: 0 }, can = (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [], timer;
  function show() {
    var out = [];
    if (v.lcp) out.push(t('live.lcp', nf(v.lcp / 1000, { maximumFractionDigits: 2 })));
    if (v.kb) out.push(t('live.kb', nf(v.kb)));
    if (v.inp) out.push(t('live.inp', nf(v.inp)));
    if (can.indexOf('layout-shift') > -1) out.push(t('live.cls', nf(v.cls, { maximumFractionDigits: 3 })));
    if (!out[0]) return;
    var el = $('vitals'), was = el.offsetHeight;
    el.textContent = out.join(' ');
    // A longer line up there must not push what is being read.
    if (el.getBoundingClientRect().bottom < 0) scrollBy({ top: el.offsetHeight - was, behavior: 'instant' });
  }
  function soon() { clearTimeout(timer); timer = setTimeout(show, 300); }
  function watchFor(type, each, o) { if (can.indexOf(type) > -1) new PerformanceObserver(function (l) { l.getEntries().forEach(each); soon(); }).observe(Object.assign({ type: type, buffered: true }, o)); }
  watchFor('largest-contentful-paint', function (e) { v.lcp = e.startTime; });
  watchFor('layout-shift', function (e) { if (!e.hadRecentInput && !ran) v.cls += e.value; });
  watchFor('event', function (e) { if (e.interactionId) v.inp = Math.max(v.inp || 0, Math.round(e.duration)); }, { durationThreshold: 16 });
  addEventListener('load', function () {
    setTimeout(function () {
      v.kb = Math.round(performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).reduce(function (a, r) { return a + (r.transferSize || 0); }, 0) / 1024);
      window.AP_I18N.ready.then(show);
    }, 0);
  });
  document.addEventListener('localechange', show);
})();
