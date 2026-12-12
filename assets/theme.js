(function () {
  'use strict';
  var root = document.documentElement;
  var THEMES = ['light', 'dark', 'sage', 'slate', 'dusk', 'high-contrast'];
  var DARK = { dark: 1, slate: 1, dusk: 1, 'high-contrast': 1 };
  var EGGS = ['sage', 'slate', 'dusk'];
  var mqDark = matchMedia('(prefers-color-scheme: dark)');
  var mqMore = matchMedia('(prefers-contrast: more)');

  function stored() { try { var t = localStorage.getItem('theme'); return THEMES.indexOf(t) > -1 ? t : null; } catch (e) { return null; } }
  function system() { return mqMore.matches ? 'high-contrast' : mqDark.matches ? 'dark' : 'light'; }

  function paint(id) {
    root.dataset.theme = id;
    var meta = document.querySelector('meta[name="theme-color"]');
    var v = getComputedStyle(root).getPropertyValue('--theme-color-val').trim();
    if (meta && v) meta.content = v;
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-pressed', DARK[id] ? 'true' : 'false');
    var choice = stored() || 'auto';
    document.querySelectorAll('[data-theme-control] input').forEach(function (r) { r.checked = r.value === choice; });
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: id } }));
  }

  function wave(x, y, fn) {
    if (!document.startViewTransition || x == null || matchMedia('(prefers-reduced-motion: reduce)').matches) return fn();
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var st = root.style;
    st.setProperty('--vt-x', x + 'px');
    st.setProperty('--vt-y', y + 'px');
    st.setProperty('--vt-max', Math.ceil(r + 48) + 'px');
    st.setProperty('--vt-dur', Math.round(Math.min(1100, Math.max(700, r * .65))) + 'ms');
    var id = ++wave.id;
    root.classList.add('vt-wave');
    document.startViewTransition(fn).finished.finally(function () { if (id === wave.id) root.classList.remove('vt-wave'); });
  }

  wave.id = 0;

  var quick = [], eggIdx = 0;
  function set(choice, x, y) {
    var now = Date.now();
    quick = quick.filter(function (t) { return now - t < 3000; });
    quick.push(now);
    if (quick.length >= 5) {
      quick = [];
      choice = EGGS[eggIdx++ % EGGS.length];
      var toast = document.getElementById('copyToast');
      var winks = (window.__EGG_DATA && window.__EGG_DATA.themeWinks) || ['Found the hidden themes. This one is ' + choice + '.'];
      if (toast) {
        toast.textContent = winks[(eggIdx - 1) % winks.length] + ' (' + choice + ')';
        toast.classList.add('show');
        setTimeout(function () { toast.classList.remove('show'); }, 2800);
      }
    }
    try { choice === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', choice); } catch (e) {}
    wave(x, y, function () { paint(choice === 'auto' ? system() : choice); });
  }

  function onSystem() { if (!stored()) paint(system()); }
  mqDark.addEventListener('change', onSystem);
  mqMore.addEventListener('change', onSystem);

  function boot() {
    paint(stored() || system());
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', function () {
      var r = btn.getBoundingClientRect();
      set(DARK[root.dataset.theme] ? 'light' : 'dark', r.left + r.width / 2, r.top + r.height / 2);
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t.matches || !t.matches('[data-theme-control] input')) return;
      var r = t.closest('label').getBoundingClientRect();
      set(t.value, r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  window.applyTheme = set;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
