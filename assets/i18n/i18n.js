/* === assets/i18n/i18n.js === */
(function () {
  'use strict';

  var LOCALES = ['en', 'hi', 'es'];
  var RTL_LOCALES = [];
  var DEFAULT_LOCALE = 'en';

  var announcer = null;
  function announce(msg) {
    if (!announcer) {
      announcer = document.createElement('div');
      announcer.setAttribute('role', 'status');
      announcer.setAttribute('aria-live', 'polite');
      announcer.className = 'visually-hidden';
      document.body.appendChild(announcer);
    }
    announcer.textContent = msg;
  }

  function detectLocale() {
    var m = location.pathname.match(/^\/(es|hi)\//);
    if (m) return m[1];
    try {
      var stored = localStorage.getItem('locale');
      if (stored && LOCALES.indexOf(stored) !== -1) return stored;
    } catch (e) {}
    var nav = (navigator.language || '').toLowerCase();
    for (var i = 0; i < LOCALES.length; i++) {
      if (LOCALES[i].toLowerCase() === nav) return LOCALES[i];
    }
    var prefix = nav.split('-')[0];
    for (var j = 0; j < LOCALES.length; j++) {
      if (LOCALES[j].toLowerCase().split('-')[0] === prefix) return LOCALES[j];
    }
    return DEFAULT_LOCALE;
  }

  function t(dict, key) {
    if (!dict || !key) return null;
    var parts = key.split('.');
    var val = dict;
    for (var i = 0; i < parts.length; i++) {
      if (val == null || typeof val !== 'object') return null;
      val = val[parts[i]];
    }
    return (typeof val === 'string') ? val : null;
  }

  function applyTranslations(dict, doc) {
    doc = doc || document;
    doc.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(dict, key);
      if (val == null) return;
      var attr = el.getAttribute('data-i18n-attr');
      if (attr) el.setAttribute(attr, val);
      else el.textContent = val;
    });

    doc.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      var val = t(dict, key);
      if (val != null) el.innerHTML = val;
    });

    applyListTemplates(dict, doc);
    applyFaqList(dict, doc);
  }

  function applyFaqList(dict, doc) {
    var items = dict && dict.faq && dict.faq.items;
    if (!Array.isArray(items)) return;
    var list = doc.querySelector('.faq-list[data-i18n-faq]');
    if (!list) return;
    var tpl = list.querySelector('[data-i18n-faq-item]');
    if (!tpl) return;
    var parent = tpl.parentNode;
    parent.querySelectorAll('[data-i18n-faq-item]').forEach(function (n) { n.remove(); });
    items.forEach(function (item) {
      var node = tpl.cloneNode(true);
      node.removeAttribute('data-i18n-faq-item');
      var q = node.querySelector('[data-i18n-field="q"]');
      var a = node.querySelector('[data-i18n-field="a"]');
      var aHtml = node.querySelector('[data-i18n-field="aHtml"]');
      if (q) q.textContent = item.q || '';
      if (aHtml && item.aHtml != null) aHtml.innerHTML = item.aHtml;
      else if (a) a.textContent = item.a || '';
      parent.appendChild(node);
    });
  }

  function applyListTemplates(dict, doc) {
    doc.querySelectorAll('[data-i18n-list]').forEach(function (container) {
      var path = container.getAttribute('data-i18n-list');
      var parts = path.split('.');
      var arr = dict;
      for (var i = 0; i < parts.length; i++) {
        if (!arr) return;
        arr = arr[parts[i]];
      }
      if (!Array.isArray(arr)) return;
      var tpl = container.querySelector('[data-i18n-item]');
      if (!tpl) return;
      var parent = tpl.parentNode;
      parent.querySelectorAll('[data-i18n-item]').forEach(function (n) { n.remove(); });
      arr.forEach(function (item, idx) {
        var node = tpl.cloneNode(true);
        node.removeAttribute('data-i18n-item');
        node.querySelectorAll('[data-i18n-field]').forEach(function (field) {
          var f = field.getAttribute('data-i18n-field');
          if (item[f] != null) {
            if (field.tagName === 'UL' || field.classList.contains('i18n-bullets')) {
              field.innerHTML = (item[f] || []).map(function (b) {
                return '<li>' + b + '</li>';
              }).join('');
            } else {
              field.textContent = item[f];
            }
          }
        });
        parent.appendChild(node);
      });
    });
  }

  function applyLangMeta(locale, doc) {
    doc = doc || document;
    doc.documentElement.lang = locale === 'hi' ? 'hi' : (locale === 'es' ? 'es' : 'en');
    doc.documentElement.dir = RTL_LOCALES.indexOf(locale) !== -1 ? 'rtl' : 'ltr';
  }

  function applyMeta(dict, doc) {
    doc = doc || document;
    if (!dict || !dict.meta) return;
    if (dict.meta.title) doc.title = dict.meta.title;
    var desc = doc.querySelector('meta[name="description"]');
    if (desc && dict.meta.description) desc.setAttribute('content', dict.meta.description);
  }

  function syncPicker(locale, doc) {
    (doc || document).querySelectorAll('[data-lang-control] input').forEach(function (r) { r.checked = r.value === locale; });
  }

  if (typeof window === 'undefined') {
    module.exports = { applyTranslations: applyTranslations, applyLangMeta: applyLangMeta, applyMeta: applyMeta, syncPicker: syncPicker };
    return;
  }

  var currentLocale = DEFAULT_LOCALE;
  var dictCache = {};

  function setLocale(locale, silent, anchor) {
    if (LOCALES.indexOf(locale) === -1) locale = DEFAULT_LOCALE;

    function finish(dict) {
      dictCache[locale] = dict;
      var pin = anchor && !anchor.closest('#mobile-nav') ? anchor.getBoundingClientRect().top : null;
      function apply() {
        currentLocale = locale;
        applyTranslations(dict);
        applyLangMeta(locale);
        applyMeta(dict);
        syncPicker(locale);
        if (!silent && /^\/(?:(?:es|hi)\/)?$/.test(location.pathname)) {
          history.replaceState(history.state, '', (locale === 'en' ? '/' : '/' + locale + '/') + location.search + location.hash);
        }
        // Copy length differs per language; keep the pressed control where the finger is.
        if (pin !== null) {
          var root = document.documentElement, sb = root.style.scrollBehavior;
          root.style.scrollBehavior = 'auto';
          document.body.style.paddingBottom = '';
          window.scrollBy(0, anchor.getBoundingClientRect().top - pin);
          // At the page end a shorter page clamps the scroll; give the lost height back below.
          var left = anchor.getBoundingClientRect().top - pin;
          if (left > 1) { document.body.style.paddingBottom = Math.ceil(left) + 'px'; window.scrollBy(0, left); }
          root.style.scrollBehavior = sb;
        }
      }
      var root = document.documentElement;
      if (!silent && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('vt-fade');
        document.startViewTransition(apply).finished.finally(function () { root.classList.remove('vt-fade'); });
      } else apply();
      try { localStorage.setItem('locale', locale); } catch (e) {}
      if (!silent) announce('Language changed to ' + locale);
    }

    if (dictCache[locale]) {
      finish(dictCache[locale]);
      return;
    }

    fetch('/assets/i18n/locales/' + locale + '.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(finish)
      .catch(function () {
        if (locale !== DEFAULT_LOCALE) setLocale(DEFAULT_LOCALE, true);
        else announce('Could not load language');
      });
  }

  document.addEventListener('change', function (e) {
    if (e.target.matches && e.target.matches('[data-lang-control] input')) setLocale(e.target.value, false, e.target.closest('[data-lang-control]'));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setLocale(detectLocale(), true); });
  } else {
    setLocale(detectLocale(), true);
  }

  window.AP_I18N = {
    setLocale: setLocale,
    getLocale: function () { return currentLocale; },
    t: function (key) { return t(dictCache[currentLocale] || {}, key); }
  };
})();
