(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var mq = function (q) { return matchMedia(q).matches; };
  var typing = function (el) { return el && el.matches && el.matches('input, textarea, select, [contenteditable]'); };
  var conn = navigator.connection || {};
  var caps = {
    reducedMotion: mq('(prefers-reduced-motion: reduce)'),
    finePointer: mq('(pointer: fine)'),
    coarsePointer: mq('(pointer: coarse)'),
    saveData: !!(conn.saveData || /^(2g|slow-2g)$/.test(conn.effectiveType)),
    canvas2d: true,
    iob: 'IntersectionObserver' in window
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    return new Promise(function (resolve) {
      if (document.querySelector('link[href="' + href + '"]')) return resolve();
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = resolve;
      document.head.appendChild(l);
    });
  }
  function announce(msg) {
    var a = $('shortcut-announce');
    if (!a) return;
    a.textContent = msg;
    setTimeout(function () { a.textContent = ''; }, 2500);
  }

  function initShowMore() {
    var btn = $('projects-show-more');
    var extras = document.querySelectorAll('.pc--extra');
    if (!btn) return;
    if (!extras.length) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      extras.forEach(function (c) { c.hidden = false; });
      btn.setAttribute('aria-expanded', 'true');
      btn.hidden = true;
      var first = extras[0].querySelector('h4');
      if (first) { first.tabIndex = -1; first.focus(); }
    });
  }

  function initSpines() {
    var row = $('cb-spines');
    if (!row) return;
    var cap = row.parentNode.querySelector('.spine-t');
    function group(c) { return /access|ux|psych/i.test(c) ? 'b' : /perf|build|network/i.test(c) ? 'a' : /\bai\b|agent/i.test(c) ? 'c' : 'd'; }
    function show(el) {
      var on = row.querySelector('.is-on');
      if (on) on.classList.remove('is-on');
      if (el) el.classList.add('is-on');
      cap.textContent = el ? el.dataset.t : '';
    }
    row.addEventListener('mouseover', function (e) { show(e.target.closest('.spine')); });
    row.addEventListener('mouseleave', function () { show(null); });
    row.addEventListener('click', function (e) { var s = e.target.closest('.spine'); if (s) location.href = s.dataset.href; });
    (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () {
      fetch('https://frontendcasebook.com/feed.xml').then(function (r) { return r.text(); }).then(function (xml) {
        // ponytail: cap at 48; past that bars get too thin
        var items = [].slice.call(new DOMParser().parseFromString(xml, 'application/xml').querySelectorAll('item'), 0, 48);
        items.forEach(function (it) {
          var t = it.querySelector('title').textContent, c = (it.querySelector('category') || {}).textContent || '';
          var s = document.createElement('span');
          s.className = 'spine spine--' + group(c);
          s.style.setProperty('--sh', (40 + (t.length * 7) % 25) + 'px');
          s.dataset.t = c + ' · ' + t;
          s.dataset.href = it.querySelector('link').textContent;
          row.appendChild(s);
        });
      }).catch(function () {});
    });
  }

  function initFlip() {
    document.querySelectorAll('[data-flip]').forEach(function (el) {
      var btn = el.querySelector('.flip-btn'), front = el.querySelector('.flip-front'), back = el.querySelector('.flip-back');
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(open));
        el.classList.toggle('is-flipped', open);
        front.inert = open; back.inert = !open;
      });
    });
  }

  function initFoldTarget() {
    function open() {
      var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      var d = t && t.querySelector('details.fold');
      if (d) d.open = true;
    }
    window.addEventListener('hashchange', open);
    open();
  }

  function initCaseCount() {
    fetch('https://frontendcasebook.com/casebook-stats.json')
      .then(function (r) { return r.json(); })
      .then(function (s) { if (s && s.liveCases && $('hc-case-count')) $('hc-case-count').textContent = s.liveCases; })
      .catch(function () {});
  }

  function initCareerBar() {
    var bar = $('careerBar');
    if (!bar) return;
    var now = new Date();
    var d = function (s) { return s === 'present' ? now : new Date(s + '-01'); };
    bar.querySelectorAll('.career-seg').forEach(function (seg) {
      var a = d(seg.dataset.from), b = d(seg.dataset.to);
      var m = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth());
      seg.style.flexGrow = m;
      seg.title = seg.dataset.company + ', ' + m + ' months';
    });
  }

  function initKeys() {
    var sections = [].slice.call(document.querySelectorAll('main > section[id]'));
    var buf = '', bufTimer, perf = null, metrics = {};
    try {
      new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (e.name === 'first-contentful-paint') metrics.FCP = (e.startTime / 1000).toFixed(2) + ' s'; }); }).observe({ type: 'paint', buffered: true });
      new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { metrics.LCP = (e.startTime / 1000).toFixed(2) + ' s'; }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (e) {}

    function togglePerf() {
      if (perf) { perf.remove(); perf = null; return; }
      var nav = performance.getEntriesByType('navigation')[0] || {};
      var res = performance.getEntriesByType('resource');
      var js = res.filter(function (r) { return r.initiatorType === 'script'; }).reduce(function (a, r) { return a + (r.encodedBodySize || 0); }, 0);
      var rows = [['LCP', metrics.LCP], ['FCP', metrics.FCP], ['TTFB', nav.responseStart ? (nav.responseStart / 1000).toFixed(2) + ' s' : null], ['JS', js ? Math.round(js / 1024) + ' KB' : null], ['Requests', res.length]];
      perf = document.createElement('div');
      perf.className = 'perf-panel';
      perf.setAttribute('role', 'dialog');
      perf.setAttribute('aria-label', 'Page stats');
      perf.innerHTML = '<div class="perf-panel-inner"><p class="perf-panel-label">' + location.pathname + '</p>' +
        rows.map(function (r) { return '<div class="perf-row"><span>' + r[0] + '</span><strong>' + (r[1] || '–') + '</strong></div>'; }).join('') +
        '<p class="perf-panel-hint">Esc to close</p></div>';
      perf.addEventListener('click', togglePerf);
      document.body.appendChild(perf);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && perf) return togglePerf();
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open], #rm-panel:not([hidden])')) { buf = ''; return; }
      if (e.shiftKey && e.key === 'P') { e.preventDefault(); return togglePerf(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var cur = 0;
        sections.forEach(function (s, i) { if (s.getBoundingClientRect().top <= innerHeight * 0.4) cur = i; });
        var next = sections[Math.max(0, Math.min(sections.length - 1, cur + (e.key === 'ArrowRight' ? 1 : -1)))];
        e.preventDefault();
        next.scrollIntoView({ behavior: caps.reducedMotion ? 'auto' : 'smooth' });
        var h = next.querySelector('h1, h2');
        announce(h ? h.textContent.trim() : next.id);
        return;
      }
      if (e.key.length !== 1) return;
      clearTimeout(bufTimer);
      buf = (buf + e.key.toLowerCase()).slice(-4);
      bufTimer = setTimeout(function () { buf = ''; }, 2000);
      if (buf === 'hire') {
        buf = '';
        $('contact').scrollIntoView({ behavior: caps.reducedMotion ? 'auto' : 'smooth' });
        setTimeout(function () { $('fname').focus({ preventScroll: true }); }, caps.reducedMotion ? 0 : 600);
        announce('Jumped to the contact form');
      }
    });
  }

  function tier() {
    if (mq('(max-width: 639px)') || (caps.coarsePointer && !mq('(min-width: 1024px)'))) return 'mobile';
    if (mq('(min-width: 1024px)') && caps.finePointer && mq('(hover: hover)')) return 'desktop';
    return 'tablet';
  }

  function initEggs() {
    var t = tier();
    loadCss('/assets/eggs.css')
      .then(function () { return loadScript('/assets/eggs-data.js'); })
      .then(function () { return loadScript('/assets/eggs-' + t + '.js'); })
      .then(function () { if (window.Eggs && window.Eggs.boot) window.Eggs.boot(t, caps); })
      .catch(function () {});
  }

  function initBrief() {
    var loading = null;
    function load() {
      if (window.RecruiterBriefing) return Promise.resolve(window.RecruiterBriefing);
      return loading || (loading = loadCss('/assets/recruiter.css')
        .then(function () { return loadScript('/assets/profile-facts.js'); })
        .then(function () { return loadScript('/assets/recruiter-data.js'); })
        .then(function () { return loadScript('/assets/recruiter.js'); })
        .then(function () { return window.RecruiterBriefing || {}; })
        .catch(function () { loading = null; return {}; }));
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-brief]');
      if (b) load().then(function (m) { if (m.toggle) m.toggle(b); });
      var mail = e.target.closest('#rm-panel a[href^="mailto"]');
      if (!mail) return;
      e.preventDefault();
      if (window.RecruiterBriefing) window.RecruiterBriefing.close();
      $('contact').scrollIntoView({ behavior: caps.reducedMotion ? 'auto' : 'smooth' });
      var msg = $('fmsg');
      if (msg && !msg.value) { msg.value = 'Hi Animesh, I read your brief and wanted to reach out. '; msg.dispatchEvent(new Event('input')); }
      setTimeout(function () { $('fname').focus({ preventScroll: true }); }, caps.reducedMotion ? 0 : 600);
    });
    var qs = new URLSearchParams(location.search);
    if (qs.get('brief') === '1' || qs.get('recruiter') === '1') load().then(function (m) { if (m.open) m.open($('header-rm-toggle')); });
    if ('requestIdleCallback' in window && !caps.saveData) requestIdleCallback(function () { loadCss('/assets/recruiter.css'); });
  }

  function boot() {
    if (window.__VISUALS_DISABLED) return;
    initShowMore();
    initCaseCount();
    initFoldTarget();
    initSpines();
    initFlip();
    initCareerBar();
    initKeys();
    initEggs();
    initBrief();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
