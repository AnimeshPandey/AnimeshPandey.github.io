(function () {
  'use strict';
  var KEY = 'YOUR_WEB3FORMS_ACCESS_KEY'; // the deploy fills this in
  var MAIL = 'animeshpandey1909@gmail.com';
  var form = document.getElementById('contactForm');
  if (!form) return;
  var fields = ['fname', 'femail', 'fmsg'].map(function (id) { return document.getElementById(id); });
  var button = form.querySelector('.form-btn'), label = button.firstElementChild, out = document.getElementById('formSuccess');
  var t = function (k, d) { return (window.AP_I18N && window.AP_I18N.t('contact.' + k)) || d; };
  var value = function (i) { return fields[i].value.trim(); };
  var meta = document.querySelector('meta[name="web3forms-access-key"]');
  var key = [meta && meta.content, KEY].filter(function (k) { return k && k.indexOf('YOUR_WEB3' + 'FORMS') === -1; })[0];

  /* What was typed survives a reload */
  var store = { get: function (id) { try { return sessionStorage.getItem('cf_' + id); } catch (e) { return null; } }, set: function (id, v) { try { v ? sessionStorage.setItem('cf_' + id, v) : sessionStorage.removeItem('cf_' + id); } catch (e) {} } };
  fields.forEach(function (f) {
    f.value = f.value || store.get(f.id) || '';
    f.addEventListener('input', function () { store.set(f.id, f.value); if (f.getAttribute('aria-invalid') === 'true') check(f); });
  });

  function check(f) {
    var ok = f.value.trim().length > 0 && f.validity.valid;
    f.setAttribute('aria-invalid', String(!ok));
    document.getElementById(f.id + '-err').classList.toggle('visible', !ok);
    return ok;
  }
  function result(text, failed) {
    out.textContent = text + ' ';
    if (!failed) out.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12l5 5 9-10"/></svg>');
    if (failed) {
      var a = document.createElement('a');
      a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Hello from ' + value(0)) + '&body=' + encodeURIComponent(value(2) + '\n\n' + value(0) + '\n' + value(1));
      a.textContent = t('emailDirect', 'Email me directly');
      out.appendChild(a);
    }
    out.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    out.textContent = '';
    var bad = fields.filter(function (f) { return !check(f); });
    if (bad.length) return bad[0].focus();
    if (form.botcheck.checked) return;
    if (!key) return result(t('failed', 'Something went wrong') + '.', true);
    button.disabled = true;
    label.textContent = t('sending', 'Sending…');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, name: value(0), email: value(1), message: value(2), subject: 'Portfolio contact - anmshpndy.com', from_name: 'Portfolio Contact Form', botcheck: '' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.success) return result(t('failed', 'Something went wrong') + '.', true);
      form.reset();
      fields.forEach(function (f) { store.set(f.id, ''); });
      result(t('sent', 'Message sent! I’ll get back to you soon.'));
    }).catch(function () { result(t('offline', 'Couldn’t connect.'), true); }).then(function () {
      button.disabled = false;
      label.textContent = t('submit', 'Send message');
    });
  });
})();
