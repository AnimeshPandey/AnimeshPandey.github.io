(function () {
  'use strict';
  var E = window.APEggs = {};
  var still = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var t = function (key, d) { return (window.AP_I18N && window.AP_I18N.t(key)) || d; };
  var src = function (p) { return '/assets/casey/' + p + '.webp'; };

  var walk = null;
  E.casey = function () {
    if (walk) return;
    var rm = still(), box = document.createElement('div'), img = new Image(), at = [];
    ['walk', 'sit', 'wave'].forEach(function (p) { new Image().src = src(p); });
    box.className = 'walk' + (rm ? ' still' : '');
    box.setAttribute('aria-hidden', 'true');
    img.alt = ''; img.width = img.height = 176; img.decoding = 'async';
    img.src = src(rm ? 'sit' : 'walk');
    box.appendChild(img);
    document.body.appendChild(box);
    walk = box;
    var done = function () { at.forEach(clearTimeout); box.remove(); walk = null; };
    var then = function (ms, fn) { at.push(setTimeout(fn, ms)); };
    if (rm) { then(2400, function () { box.classList.add('out'); }); then(3000, done); return; }
    then(2600, function () { img.src = src('sit'); box.classList.add('sat'); });
    then(4200, function () { img.src = src('wave'); });
    then(5000, function () { img.src = src('walk'); box.classList.remove('sat'); box.classList.add('out'); });
    then(6000, done);
  };

  var tags = [], grid = null;
  function clear() {
    tags.forEach(function (n) { n.remove(); });
    tags = [];
    if (grid) { grid.remove(); grid = null; }
  }
  function draw() {
    clear();
    grid = document.body.appendChild(document.createElement('div'));
    grid.className = 'xray-grid';
    grid.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 12; i++) grid.appendChild(document.createElement('i'));
    document.querySelectorAll('header, main > *, footer, nav, .dock, dialog[open]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var tag = document.body.appendChild(document.createElement('span'));
      tag.className = 'xray-tag';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' ' + Math.round(r.width) + ' × ' + Math.round(r.height);
      var fixed = getComputedStyle(el).position === 'fixed';
      if (fixed) tag.style.position = 'fixed';
      tag.style.top = Math.round(r.top + (fixed ? 0 : scrollY)) + 'px';
      tag.style.left = Math.round(r.left + (fixed ? 0 : scrollX)) + 'px';
      tags.push(tag);
    });
  }
  E.xray = function () {
    var on = document.documentElement.classList.toggle('xray');
    removeEventListener('resize', draw);
    if (!on) return clear();
    draw();
    addEventListener('resize', draw);
    if (window.toast) window.toast(t('eggs.xray', 'X-ray on. Press Esc or type xray to leave.'));
  };
})();
