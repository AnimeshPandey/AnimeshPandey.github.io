(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var t = function (key, n) { return (window.AP_I18N && window.AP_I18N.t(key, n)) || ''; };
  var EMAIL = 'animeshpandey1909@gmail.com';

  window.toast = function (msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.toast.timer);
    window.toast.timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  };

  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-see-control] input')) return;
    var v = e.target.value, d = document.documentElement;
    if (v === 'typical') delete d.dataset.see; else d.dataset.see = v;
  });

  /* Dialogs */
  document.querySelectorAll('dialog').forEach(function (d) {
    var began = false;
    function outside(e) {
      var r = d.getBoundingClientRect();
      return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
    }
    d.addEventListener('pointerdown', function (e) { began = outside(e); });
    d.addEventListener('click', function (e) { if ((began && outside(e)) || e.target.closest('[data-close], a[href^="#"]')) d.close(); });
  });
  // Keyboard-opened sheets skip the entrance animation.
  function openDialog(id, kb) { var d = $(id); if (d && !document.querySelector('dialog[open]')) { d.classList.toggle('kb', !!kb); d.showModal(); } }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dialog]');
    // Safari never focuses a tapped button, so the dialog would hand focus back to the page.
    if (b) { b.focus({ preventScroll: true }); return openDialog(b.dataset.dialog, e.detail === 0); }
    var r = e.target.closest('[data-resume]'), box = $('resume-preview');
    if (!r || e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(pointer: coarse)').matches || navigator.pdfViewerEnabled === false) return;
    e.preventDefault();
    var frame = box.querySelector('iframe'), open = document.querySelector('dialog[open]');
    if (!frame.src) frame.src = frame.dataset.src;
    if (open) open.close();
    r.focus({ preventScroll: true });
    box.showModal();
  });
  if (/[?&](brief|recruiter)=1/.test(location.search)) openDialog('brief');

  /* Copying */
  function copy(text, done) {
    if (!navigator.clipboard) return Promise.reject();
    return navigator.clipboard.writeText(text).then(function () { window.toast(done); });
  }
  document.querySelectorAll('[data-copy-email]').forEach(function (b) {
    b.addEventListener('click', function () { copy(EMAIL, t('footer.emailCopied') || 'Email copied').catch(function () { location.href = 'mailto:' + EMAIL; }); });
  });
  if ($('copy-brief')) $('copy-brief').addEventListener('click', function () {
    var lines = ['Animesh Pandey, Senior Frontend Engineer'].concat([].map.call(document.querySelectorAll('#brief-text p'), function (p) { return p.textContent; }), [].map.call(document.querySelectorAll('#brief-text dl div'), function (d) { return d.children[0].textContent + ': ' + d.children[1].textContent; }), EMAIL, 'https://linkedin.com/in/pandeyanimesh', 'https://anmshpndy.com/');
    copy(lines.join('\n'), t('footer.copied') || 'Copied').catch(function () {});
  });

  /* A link to something folded opens it */
  function unfold() {
    var target = location.hash.length > 1 && $(decodeURIComponent(location.hash.slice(1)));
    if (target && target.tagName === 'DETAILS') target.open = true;
  }
  addEventListener('hashchange', unfold);
  unfold();
  // Printing shows everything, folded or not.
  addEventListener('beforeprint', function () { document.querySelectorAll('#page details').forEach(function (d) { d.open = true; }); });

  /* Single keys: one switch in the dialog turns them all off (WCAG 2.1.4) */
  var on = $('keys-on'), off = false, typed = '', wait;
  try { off = localStorage.getItem('keys') === 'off'; } catch (e) {}
  on.checked = !off;
  on.addEventListener('change', function () { off = !on.checked; try { off ? localStorage.setItem('keys', 'off') : localStorage.removeItem('keys'); } catch (e) {} });

  var lcp = 0, panel;
  try { new PerformanceObserver(function (l) { lcp = l.getEntries().pop().startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
  function stats() {
    if (panel) { panel.remove(); panel = null; return; }
    var nav = performance.getEntriesByType('navigation')[0] || {}, res = performance.getEntriesByType('resource');
    var js = res.filter(function (r) { return r.initiatorType === 'script'; }).reduce(function (a, r) { return a + (r.encodedBodySize || 0); }, 0);
    var sec = function (v) { return v ? (v / 1000).toFixed(2) + ' s' : 'not measured'; };
    panel = document.createElement('div');
    panel.className = 'perf';
    panel.setAttribute('role', 'status');
    [['Largest paint', sec(lcp)], ['First byte', sec(nav.responseStart)], ['Script', Math.round(js / 1024) + ' kB'], ['Requests', res.length + 1]].forEach(function (r) {
      var d = document.createElement('div');
      r.forEach(function (x) { d.appendChild(document.createElement('span')).textContent = x; });
      panel.appendChild(d);
    });
    document.body.appendChild(panel);
  }
  function jump(dir) {
    var all = [].slice.call(document.querySelectorAll('main > section')), at = 0;
    if (!all.length) return false;
    all.forEach(function (s, i) { if (s.getBoundingClientRect().top <= innerHeight * 0.4) at = i; });
    all[Math.max(0, Math.min(all.length - 1, at + dir))].scrollIntoView({ behavior: 'instant' });
    return true;
  }
  // Easter eggs load on first use.
  function egg(name) {
    if (name === 'koi' || name === 'gold') {
      if (!$('pond')) return;
      window.koiEgg = name === 'koi' ? 'gather' : 'gold';
      $('pond').scrollIntoView({ block: 'center' });
      return document.dispatchEvent(new Event('koiegg'));
    }
    if (window.APEggs) return window.APEggs[name]();
    var s = document.createElement('script');
    s.src = '/assets/eggs.js';
    s.onload = function () { window.APEggs[name](); };
    document.head.appendChild(s);
  }
  window.apEgg = egg;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-egg]');
    if (!b) return;
    if (b.closest('dialog')) b.closest('dialog').close();
    egg(b.dataset.egg);
  });
  var KONAMI = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a', kon = [];
  document.addEventListener('keydown', function (e) {
    if (off || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input, textarea, select, [role="slider"], [contenteditable]') || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && panel) return stats();
    if (e.key === 'Escape' && document.documentElement.classList.contains('xray')) return egg('xray');
    kon = kon.concat(e.key.toLowerCase()).slice(-10);
    if (kon.join(' ') === KONAMI) { kon = []; egg('xray'); }
    if (e.key === '?') { e.preventDefault(); return openDialog('shortcuts', true); }
    if (e.shiftKey && e.key === 'P') { e.preventDefault(); return stats(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (jump(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault(); return; }
    if (e.key.length !== 1) return;
    if (/[1-8]/.test(e.key)) document.dispatchEvent(new CustomEvent('barkey', { detail: +e.key - 1 }));
    clearTimeout(wait);
    wait = setTimeout(function () { typed = ''; }, 2000);
    typed = (typed + e.key.toLowerCase()).slice(-8);
    // A space would scroll the page away from the test it is about to start.
    if (e.key === ' ' && /npm $/.test(typed)) e.preventDefault();
    if (typed === 'npm test' && $('run')) { typed = ''; $('run').scrollIntoView({ block: 'center' }); $('run').click(); }
    if (/koi$/.test(typed) && $('pond')) { typed = ''; egg('koi'); }
    if (/hire$/.test(typed) && $('fname')) { typed = ''; e.preventDefault(); $('contact').scrollIntoView(); $('fname').focus({ preventScroll: true }); }
    if (/casey$/.test(typed)) { typed = ''; egg('casey'); }
    if (/xray$/.test(typed)) { typed = ''; egg('xray'); }
  });

  var away = '';
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { away = document.title; document.title = t('eggs.away') || 'The koi miss you'; }
    else if (away) { document.title = away; away = ''; }
  });
  (window.requestIdleCallback || setTimeout)(function () {
    console.log('%c  /\\_/\\\n ( o.o )  Hi, I am Casey.\n  > ^ <   Press ? on the page for the shortcuts and the easter eggs.\n\nSource: https://github.com/AnimeshPandey/AnimeshPandey.github.io', 'font-family: monospace');
  });
  var cf = $('cf-beacon');
  // Automated browsers (our own test runs) are not counted.
  if (cf && !navigator.webdriver) {
    var cfs = document.createElement('script');
    cfs.defer = true;
    cfs.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cfs.dataset.cfBeacon = JSON.stringify({ token: cf.dataset.token });
    document.body.appendChild(cfs);
  }

  // Feed the koi: the hero's pair eat first, then the pond gets a pinch.
  var cue = document.querySelector('.to-pond');
  if (cue && $('pond')) cue.addEventListener('click', function (e) {
    e.preventDefault();
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, key = !e.detail, wait = still ? 0 : 700;
    cue.classList.remove('fed'); void cue.offsetWidth; cue.classList.add('fed');
    clearTimeout(cue.t); cue.t = setTimeout(function () { cue.classList.remove('fed'); }, 1800);
    var io = new IntersectionObserver(function (en) {
      if (!en[en.length - 1].isIntersecting) return;
      io.disconnect(); window.koiEgg = 'feed'; document.dispatchEvent(new Event('koiegg'));
      var k = $('koi');
      if (key && k) { if (!k.hasAttribute('tabindex')) k.tabIndex = -1; k.focus({ preventScroll: true }); }
    }, { threshold: .6 });
    setTimeout(function () { $('pond').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); io.observe($('pond')); }, wait);
  });
})();
