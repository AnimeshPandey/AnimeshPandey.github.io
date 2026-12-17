(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var t = function (key, fallback) { return (window.AP_I18N && window.AP_I18N.t(key)) || fallback; };
  var typing = function (el) { return el && el.matches && el.matches('input, textarea, select, [contenteditable]'); };

  function toast(msg) {
    var el = $('copyToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function initDrawer() {
    var btn = $('hamburger'), nav = $('mobile-nav'), overlay = $('nav-overlay');
    if (!btn || !nav) return;
    function open() {
      nav.inert = false;
      nav.classList.add('open');
      if (overlay) overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      btn.setAttribute('aria-expanded', 'true');
      $('mobile-nav-close').focus();
    }
    function close(keepFocus) {
      if (!nav.classList.contains('open')) return;
      nav.classList.remove('open');
      nav.inert = true;
      if (overlay) overlay.classList.remove('open');
      document.body.style.overflow = '';
      btn.setAttribute('aria-expanded', 'false');
      if (keepFocus !== true) btn.focus();
    }
    btn.addEventListener('click', open);
    $('mobile-nav-close').addEventListener('click', close);
    if (overlay) overlay.addEventListener('click', close);
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a[href], [data-brief]')) close(true);
    });
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      var items = [].filter.call(nav.querySelectorAll(FOCUSABLE), function (el) { return el.offsetParent !== null; });
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    var x0 = 0, y0 = 0, tracking = false;
    nav.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; tracking = true; }, { passive: true });
    nav.addEventListener('touchmove', function (e) {
      if (!tracking) return;
      var dx = e.touches[0].clientX - x0, dy = Math.abs(e.touches[0].clientY - y0);
      if (dx <= 0 || dy > dx) { tracking = false; nav.style.transform = ''; return; }
      nav.style.transition = 'none';
      nav.style.transform = 'translateX(' + dx + 'px)';
    }, { passive: true });
    nav.addEventListener('touchend', function (e) {
      nav.style.transition = '';
      nav.style.transform = '';
      if (tracking && e.changedTouches[0].clientX - x0 > 80) close();
      tracking = false;
    }, { passive: true });
    matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) close(true); });
  }

  function initSpy() {
    var links = [].slice.call(document.querySelectorAll('.nav a[href^="#"], .drawer-links a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
        place();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    var nav = document.querySelector('.nav');
    function place() {
      var a = nav && nav.querySelector('a[aria-current]');
      if (!nav) return;
      nav.style.setProperty('--ux', a ? a.offsetLeft + 'px' : '0px');
      nav.style.setProperty('--uw', a ? a.offsetWidth : 0);
    }
    addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
    ['hero', 'work', 'writing', 'about', 'contact'].forEach(function (id) { if ($(id)) io.observe($(id)); });
  }

  function initDialogs() {
    var last = null;
    function show(d) {
      last = document.activeElement;
      d.showModal();
    }
    document.querySelectorAll('dialog.sheet').forEach(function (d) {
      d.addEventListener('click', function (e) {
        if (e.target === d || e.target.closest('[data-close]')) d.close();
      });
      d.addEventListener('close', function () { if (last && last.focus) last.focus(); });
    });

    var resume = $('resume-preview');
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-resume]');
      if (!a || !resume || !resume.showModal) return;
      if (matchMedia('(pointer: coarse)').matches || navigator.pdfViewerEnabled === false) return;
      e.preventDefault();
      var frame = resume.querySelector('iframe');
      if (frame && !frame.src) frame.src = frame.dataset.src;
      show(resume);
    });

    var keys = $('shortcuts'), egg = $('constellation-btn');
    function openKeys() {
      if (!keys || keys.open) return;
      if (egg) egg.hidden = typeof window.__openConstellation !== 'function';
      show(keys);
    }
    document.addEventListener('click', function (e) { if (e.target.closest('[data-shortcuts]')) openKeys(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !typing(e.target) && !document.querySelector('dialog[open]')) { e.preventDefault(); openKeys(); }
    });
    if (egg) egg.addEventListener('click', function () { keys.close(); window.__openConstellation(); });
  }

  function initCopy() {
    var email = 'animeshpandey1909@gmail.com';
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      if (!navigator.clipboard) { btn.hidden = true; return; }
      var use = btn.querySelector('use'), label = btn.querySelector('span');
      function swap(icon, text) {
        if (use) use.setAttribute('href', icon);
        label.textContent = text;
        [use && use.parentNode, label].forEach(function (el) { if (!el) return; el.classList.remove('swap'); void el.getBoundingClientRect(); el.classList.add('swap'); });
      }
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(email).then(function () {
          var was = label.textContent;
          swap('#i-check', t('footer.copied', 'Copied'));
          toast(t('footer.emailCopied', 'Email copied'));
          setTimeout(function () { swap('#i-copy', was); }, 2000);
        }).catch(function () { location.href = 'mailto:' + email; });
      });
    });
  }

  function initFloat() {
    var fab = $('contactFab'), top = $('back-top');
    if (!fab && !top) return;
    var state = { contact: false, hero: true, typing: false, down: false, foot: false }, lastY = scrollY, stopT;
    function sync() {
      if (fab) fab.classList.toggle('is-off', state.hero || state.contact || state.typing || state.down || state.foot);
      if (top) top.classList.toggle('is-off', state.hero || state.typing || state.down || state.foot);
    }
    addEventListener('scroll', function () {
      var y = scrollY, down = y > lastY + 4 ? true : y < lastY - 4 ? false : state.down;
      lastY = y;
      if (down !== state.down) { state.down = down; sync(); }
      clearTimeout(stopT);
      stopT = setTimeout(function () { if (state.down) { state.down = false; sync(); } }, 600);
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { state.hero = en[0].isIntersecting; sync(); }).observe($('hero'));
      new IntersectionObserver(function (en) { state.contact = en[0].isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe($('contact'));
      var foot = document.querySelector('.site-footer');
      if (foot) new IntersectionObserver(function (en) { state.foot = en[0].isIntersecting; sync(); }).observe(foot);
    }
    document.addEventListener('focusin', function (e) { state.typing = typing(e.target) && e.target.type !== 'radio'; sync(); });
    document.addEventListener('focusout', function () { state.typing = false; sync(); });
    sync();
  }

  function initFolds() {
    document.querySelectorAll('[data-fold]').forEach(function (btn) {
      var box = $(btn.dataset.fold);
      if (!box) return;
      box.classList.add('is-folded');
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var open = !box.classList.toggle('is-folded');
        btn.setAttribute('aria-expanded', String(open));
        if (!open) btn.scrollIntoView({ block: 'nearest' });
      });
    });
  }

  function initBar() {
    var h = document.querySelector('.site-header'), lastY = scrollY;
    if (!h) return;
    addEventListener('scroll', function () {
      var y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      h.classList.toggle('is-tucked', y > lastY && y > 160 && !h.contains(document.activeElement));
      h.classList.toggle('is-scrolled', y > 64);
      lastY = y;
    }, { passive: true });
    h.addEventListener('focusin', function () { h.classList.remove('is-tucked'); });
    var hero = $('hero');
    if (hero && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { h.classList.toggle('is-past-hero', !en[0].isIntersecting); }, { rootMargin: '-56px 0px 0px' }).observe(hero);
    else h.classList.add('is-past-hero');
  }

  function initColophon() {
    var yr = $('yr');
    if (yr) yr.textContent = new Date().getFullYear();
    addEventListener('load', function () {
      setTimeout(function () {
        var nav = performance.getEntriesByType('navigation')[0];
        var bytes = (nav ? nav.transferSize : 0) + performance.getEntriesByType('resource').reduce(function (s, r) { return s + (r.transferSize || 0); }, 0);
        var out = document.querySelector('[data-page-weight]');
        if (!out || !bytes) return;
        out.textContent = Math.round(bytes / 1024);
        out.closest('.colophon-weight').hidden = false;
      }, 0);
    });
  }

  function boot() {
    initDrawer();
    initSpy();
    initDialogs();
    initCopy();
    initFloat();
    initFolds();
    initBar();
    initColophon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
