(function () {
  'use strict';
  var desk = document.getElementById('desk');
  if (!desk) return;
  var MAX = 5, REAL = ['timer', 'stale', 'label'];
  var status = document.getElementById('desk-status'), show = document.getElementById('desk-show');
  var lines = [].slice.call(desk.querySelectorAll('.diff li:not(.blank)'));

  lines.forEach(function (li) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ln';
    b.setAttribute('aria-pressed', 'false');
    b.append(li.querySelector('.n'), li.querySelector('code'));
    li.prepend(b);
  });

  var pressed = function (li) { return li.firstChild.getAttribute('aria-pressed') === 'true'; };
  var flagged = function () { return lines.filter(pressed); };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var count = function () {
    var n = flagged().length;
    return n ? plural(n, 'line') + ' flagged, of five.' : 'No lines flagged yet.';
  };
  var tag = function (li, text) {
    var s = document.createElement('span');
    s.className = 'tag';
    s.textContent = text;
    li.firstChild.after(s);
  };

  desk.addEventListener('click', function (e) {
    var b = e.target.closest('.ln');
    if (!b || desk.classList.contains('done')) return;
    var on = b.getAttribute('aria-pressed') === 'true';
    if (!on && flagged().length >= MAX) { status.textContent = 'Five lines at most. Unflag one first.'; return; }
    b.setAttribute('aria-pressed', String(!on));
    status.textContent = count();
  });

  // The home page's contact form restores its message from this key.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-about]');
    if (!a) return;
    try {
      var prev = sessionStorage.getItem('cf_fmsg') || '';
      sessionStorage.setItem('cf_fmsg', (prev ? prev + '\n\n' : '') + 'About the review desk, ' + a.dataset.about + ': ');
    } catch (err) {}
  });

  show.addEventListener('click', function () {
    if (!desk.classList.toggle('done')) {
      desk.querySelectorAll('.tag').forEach(function (t) { t.remove(); });
      lines.forEach(function (li) { li.firstChild.setAttribute('aria-pressed', 'false'); li.firstChild.removeAttribute('aria-disabled'); });
      show.textContent = 'Show my review';
      status.textContent = count();
      return;
    }
    var picked = flagged(), found = {}, alarms = 0;
    picked.forEach(function (li) {
      var real = REAL.indexOf(li.dataset.p) > -1;
      if (real) found[li.dataset.p] = true; else alarms++;
      tag(li, real ? 'Found' : 'False alarm');
    });
    lines.forEach(function (li) {
      li.firstChild.setAttribute('aria-disabled', 'true');
      if (li.querySelector('.note-c[data-k="block"]') && !found[li.dataset.p]) tag(li, 'Missed');
    });
    var f = Object.keys(found).length;
    status.textContent = picked.length
      ? 'You found ' + f + ' of 3 problems, with ' + (alarms ? plural(alarms, 'false alarm') : 'no false alarms') + '.'
      : 'You flagged nothing, so here is my review on its own.';
    show.textContent = 'Start again';
  });
})();
