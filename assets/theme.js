(function () {
  'use strict';
  var root = document.documentElement;
  var THEMES = ['light', 'dark', 'pocket', 'blueprint', 'thermal', 'high-contrast'];
  var mqDark = matchMedia('(prefers-color-scheme: dark)');
  var mqMore = matchMedia('(prefers-contrast: more)');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  function stored() { try { var t = localStorage.getItem('theme'); return THEMES.indexOf(t) > -1 ? t : null; } catch (e) { return null; } }
  function system() { return mqMore.matches ? 'high-contrast' : mqDark.matches ? 'dark' : 'light'; }

  window.tintBar = function () {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  };

  // Fills the screen with the next look, rising from the control that was pressed.
  window.flood = function (apply, from) {
    if (!from || !document.startViewTransition || calm.matches) return apply();
    var r = from.getBoundingClientRect();
    root.style.setProperty('--l', r.left + 'px');
    root.style.setProperty('--r', innerWidth - r.right + 'px');
    document.startViewTransition(apply).ready.catch(function () {});
  };

  function paint(id, first) {
    root.dataset.theme = id;
    // Reading a colour before the first frame forces an early style pass.
    if (first) requestAnimationFrame(function () { setTimeout(window.tintBar); }); else window.tintBar();
    var choice = stored() || 'auto';
    document.querySelectorAll('[data-theme-control] input').forEach(function (r) { r.checked = r.value === choice; });
  }

  var quick = [], wink = 0, WINKS = ['Please pick a lane.', 'Light, dark, light, dark. Ok.', 'Both look great. Commit to one?', 'Achievement unlocked: indecisive.'];
  function set(choice, from) {
    var now = Date.now();
    quick = quick.filter(function (t) { return now - t < 3000; }).concat(now);
    if (quick.length > 4 && window.toast) { quick = []; window.toast(WINKS[wink++ % WINKS.length]); }
    try { choice === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', choice); } catch (e) {}
    window.flood(function () { paint(choice === 'auto' ? system() : choice); }, from);
  }

  function onSystem() { if (!stored()) paint(system()); }
  mqDark.addEventListener('change', onSystem);
  mqMore.addEventListener('change', onSystem);
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-theme-control] input')) set(e.target.value, e.target.closest('label'));
  });
  window.applyTheme = set;
  paint(stored() || system(), true);
})();
