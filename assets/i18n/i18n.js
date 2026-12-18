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
      announcer.className = 'vh';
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

  }

  function applyLangMeta(locale, doc) {
    doc = doc || document;
    doc.documentElement.lang = locale === 'hi' ? 'hi' : (locale === 'es' ? 'es' : 'en');
    doc.documentElement.dir = RTL_LOCALES.indexOf(locale) !== -1 ? 'rtl' : 'ltr';
  }

  function applyMeta(dict, doc) {
    doc = doc || document;
    if (!dict || !dict.meta || !doc.getElementById('hero')) return;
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
  var dictCache = {}, dict = null;

  function load(locale) {
    return dictCache[locale] || (dictCache[locale] = fetch('/assets/i18n/locales/' + locale + '.json', { priority: 'low' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).catch(function (e) { delete dictCache[locale]; throw e; }));
  }

  function setLocale(locale, anchor) {
    // Without its font the new text is laid out twice, and the second time moves the page.
    var font = locale === 'hi' && document.fonts && document.fonts.load('1em "Anek Hindi"', 'अ').catch(function () {});
    return Promise.all([load(locale), font]).then(function (got) {
      var next = got[0];
      var pin = anchor && anchor.getBoundingClientRect().top;
      function apply() {
        document.dispatchEvent(new Event('beforelocale'));
        dict = next;
        currentLocale = locale;
        applyTranslations(dict);
        applyLangMeta(locale);
        applyMeta(dict);
        syncPicker(locale);
        document.dispatchEvent(new Event('localechange'));
        if (!anchor) return;
        if (/^\/(?:(?:es|hi)\/)?$/.test(location.pathname)) history.replaceState(history.state, '', (locale === 'en' ? '/' : '/' + locale + '/') + location.search + location.hash);
        // Copy length differs per language; keep the pressed control where the finger is.
        window.scrollBy({ top: anchor.getBoundingClientRect().top - pin, behavior: 'instant' });
      }
      if (anchor && window.flood) window.flood(apply, anchor.querySelector(':checked + .name') || anchor); else apply();
      if (!anchor) return;
      try { localStorage.setItem('locale', locale); } catch (e) {}
      announce(new Intl.DisplayNames(locale, { type: 'language' }).of(locale));
    }).catch(function () {
      syncPicker(currentLocale);
      if (anchor) announce('Could not load that language. Check your connection and try again.');
    });
  }

  document.addEventListener('change', function (e) {
    if (e.target.matches && e.target.matches('[data-lang-control] input')) setLocale(e.target.value, e.target.closest('[data-lang-control]'));
  });

  // The page already arrives in its own language; only load the words the scripts need.
  var want = detectLocale(), ready;
  if (want === document.documentElement.lang) {
    currentLocale = want;
    syncPicker(want);
    ready = load(want).then(function (d) { dict = d; }).catch(function () {});
  } else ready = setLocale(want);

  window.AP_I18N = {
    ready: ready,
    setLocale: setLocale,
    getLocale: function () { return currentLocale; },
    t: function (key, n) { var v = t(dict, key); return v && n != null ? v.replace('{n}', n) : v; }
  };
})();
