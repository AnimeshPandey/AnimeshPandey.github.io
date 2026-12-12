/**
 * recruiter.js — Recruiter Briefing Panel orchestrator.
 * Lazy-loaded on first recruiter mode activation.
 *
 * Exports: window.RecruiterBriefing = { open, close, toggle, isOpen, isActive }
 *
 * How to test:
 *   - Direct URL: https://anmshpndy.com/?recruiter=1
 *   - Click header "Recruiter" — toggles briefing panel open/closed
 */
(function () {
  'use strict';

  var d = document;
  var brief = window.__RECRUITER_BRIEF || {};
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── State ── */
  var _isOpen      = false;
  var _isActive    = false;          // mirrors panel open (_isOpen)
  var _lastToggle  = null;           // element to restore focus to
  var _sessionId   = 0;              // incremented on each open() to cancel stale animations
  var _lastRenderMs = 0;             // R9: timestamp of last completed render (for cache TTL)

  /* ── DOM refs ── */
  var panel    = d.getElementById('rm-panel');
  var backdrop = panel && panel.querySelector('.rm-panel-backdrop');
  var sheet    = panel && panel.querySelector('.rm-panel-sheet');
  var bodyEl   = d.getElementById('rm-body');
  var closeBtn = d.getElementById('rm-panel-close');
  var minBtn   = d.getElementById('rm-panel-minimize');
  var copyBtn  = d.getElementById('rm-copy-brief');

  if (!panel || !bodyEl) return;

  /* ════════════════════════════════════════════════
     OPEN / CLOSE
  ════════════════════════════════════════════════ */
  function open(fromToggle) {
    if (_isOpen) return;
    _isOpen     = true;
    _isActive   = true;
    _sessionId += 1;
    if (fromToggle) _lastToggle = fromToggle;

    // Activate recruiter mode page effects
    d.body.classList.add('recruiter-mode');
    try { localStorage.setItem('recruiter', '1'); } catch (e) {}
    syncToggles(true);

    // Show panel
    panel.removeAttribute('hidden');
    panel.setAttribute('aria-hidden', 'false');
    d.body.classList.add('rm-panel-open');

    requestAnimationFrame(function () {
      panel.classList.add('rm-panel-visible');
    });

    // Update URL
    if (history.pushState) {
      var url = new URL(location.href);
      url.searchParams.delete('recruiter');
      url.searchParams.set('brief', '1');
      history.replaceState(null, '', url.toString());
    }

    // R9: Reuse in-memory cached render if panel was closed within 2 minutes
    var CACHE_TTL_MS = 120000; // 2 min
    var canUseCached = _lastRenderMs > 0 &&
                       (Date.now() - _lastRenderMs) < CACHE_TTL_MS &&
                       bodyEl && bodyEl.children.length > 0;

    if (canUseCached) {
      // Content still live in DOM — scroll to top and show instantly
      if (bodyEl) bodyEl.scrollTop = 0;
    } else {
      // Full clear + re-render
      if (bodyEl) { bodyEl.scrollTop = 0; bodyEl.innerHTML = ''; }
      renderAllImmediate();
    }

    // Close any open egg overlays before showing panel (avoid stacked modals)
    if (window.Eggs && window.Eggs.closeAll) window.Eggs.closeAll();

    // Trap focus
    trapFocus();
  }

  function deactivatePanelChrome() {
    _isActive = false;
    d.body.classList.remove('recruiter-mode', 'rm-panel-open');
    try { localStorage.removeItem('recruiter'); } catch (e) {}
    syncToggles(false);
  }

  function close() {
    if (!_isOpen) return;
    _isOpen     = false;
    _sessionId += 1; // cancel in-flight animations

    panel.classList.remove('rm-panel-visible');
    deactivatePanelChrome();

    // Clean URL
    if (history.replaceState) {
      var url = new URL(location.href);
      url.searchParams.delete('recruiter');
      url.searchParams.delete('brief');
      history.replaceState(null, '', url.toString());
    }

    var back = _lastToggle && _lastToggle.closest('[inert]') ? d.getElementById('hamburger') : _lastToggle;

    // Wait for slide animation, then hide
    setTimeout(function () {
      if (!_isOpen) {
        panel.setAttribute('hidden', '');
        panel.setAttribute('aria-hidden', 'true');
        // macOS WebKit drops focus to body as the slide-out ends
        if (back && d.activeElement === d.body) back.focus();
      }
    }, 380);

    releaseFocus();

    if (back && back.focus) {
      setTimeout(function () { back.focus(); }, 50);
    }
  }

  function toggle(fromToggle) {
    if (_isOpen) close(); else open(fromToggle);
  }

  /* ════════════════════════════════════════════════
     THREE-PHASE ANIMATION
  ════════════════════════════════════════════════ */
  /* ════════════════════════════════════════════════
     SECTION BUILDERS
     Each returns an array of animatable elements.
  ════════════════════════════════════════════════ */

  function buildAtAGlance() {
    var items = brief.atAGlance || [];
    var section = mkSection('at-a-glance', 'At a glance');
    var grid = d.createElement('div');
    grid.className = 'rm-glance-grid';

    var elems = items.map(function (item) {
      var el = d.createElement('div');
      el.className = 'rm-glance-item';
      el.innerHTML =
        '<span class="rm-glance-label">' + esc(item.label) + '</span>' +
        '<span class="rm-glance-value">' + esc(item.value) + '</span>';
      grid.appendChild(el);
      return el;
    });
    section.querySelector('.rm-section-body').appendChild(grid);
    bodyEl.appendChild(section);
    return elems;
  }

  function buildHighlights() {
    var items = brief.highlights || [];
    var section = mkSection('experience', 'Experience highlights');
    var cards = d.createElement('div');
    cards.className = 'rm-cards';

    var elems = items.map(function (h) {
      var el = d.createElement('button');
      el.className = 'rm-card';
      el.innerHTML =
        '<div class="rm-card-head">' +
          '<span class="rm-card-label">' + esc(h.label) + '</span>' +
          '<span class="rm-card-period">' + esc(h.period) + '</span>' +
        '</div>' +
        '<div class="rm-card-detail">' + esc(h.detail) + '</div>';
      el.addEventListener('click', function () { jumpTo(h.anchor); });
      cards.appendChild(el);
      return el;
    });
    section.querySelector('.rm-section-body').appendChild(cards);
    bodyEl.appendChild(section);
    return elems;
  }

  function buildAvailability() {
    var meta = brief.meta || {};
    var section = mkSection('availability', 'Contact');
    var wrap = section.querySelector('.rm-section-body');

    var rows = [
      { label: 'status',   val: meta.status       },
      { label: 'location', val: meta.location      }
    ];

    var avDiv = d.createElement('div');
    avDiv.className = 'rm-avail-row';
    rows.forEach(function (r) {
      if (!r.val) return;
      var row = d.createElement('div');
      row.className = 'rm-avail-item';
      row.innerHTML =
        '<span class="rm-avail-dot" aria-hidden="true"></span>' +
        '<span class="rm-avail-label">' + esc(r.label) + '</span>' +
        '<span class="rm-avail-val">' + esc(r.val) + '</span>';
      avDiv.appendChild(row);
    });
    wrap.appendChild(avDiv);
    bodyEl.appendChild(section);
    return [avDiv];
  }

  /* ════════════════════════════════════════════════
     IMMEDIATE RENDER (prefers-reduced-motion)
  ════════════════════════════════════════════════ */
  function renderAllImmediate() {
    _lastRenderMs = Date.now(); // R9: mark cache valid
    bodyEl.innerHTML = '';

    buildAtAGlance();
    buildHighlights();
    buildAvailability();

    // Add summary at top of body
    var sentences = brief.executiveSummary || [];
    var section = mkSection('executive-summary', 'In short');
    var div = d.createElement('div');
    div.className = 'rm-summary';
    sentences.forEach(function (text) {
      var p = d.createElement('p');
      p.className = 'rm-sentence rm-in';
      p.textContent = text;
      div.appendChild(p);
    });
    section.querySelector('.rm-section-body').appendChild(div);
    bodyEl.insertBefore(section, bodyEl.firstChild);

    // Make all animatable items immediately visible
    bodyEl.querySelectorAll(
      '.rm-glance-item, .rm-signal, .rm-card, .rm-skills-tier, .rm-explore-link, .rm-avail-row'
    ).forEach(function (el) { el.classList.add('rm-in'); });
  }

  /* ════════════════════════════════════════════════
     SECTION JUMP
  ════════════════════════════════════════════════ */
  function jumpTo(anchor) {
    close();
    setTimeout(function () {
      var target = d.querySelector(anchor);
      if (!target) return;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.classList.add('recruiter-flash');
      setTimeout(function () { target.classList.remove('recruiter-flash'); }, 1400);
    }, 380);
  }

  /* ════════════════════════════════════════════════
     COPY BRIEF
  ════════════════════════════════════════════════ */
  function copyBrief() {
    var meta      = brief.meta || {};
    var sentences = brief.executiveSummary || [];
    var glance    = brief.atAGlance || [];
    var signals   = brief.fitSignals || [];
    var skills    = brief.skillsTier || {};

    var lines = [
      '== QUICK BRIEF: ' + (meta.candidate || '') + ' ==',
      meta.title || '',
      meta.location || '',
      meta.status || '',
      '',
      '-- SUMMARY --',
      sentences.join(' '),
      '',
      '-- AT A GLANCE --',
      glance.map(function (i) { return i.label + ': ' + i.value; }).join('\n'),
      '',
      '-- STRENGTHS --',
      signals.map(function (s) { return '✓ ' + s; }).join('\n'),
      '',
      '-- SKILLS --',
      'Primary: '   + (skills.primary   || []).join(', '),
      'Secondary: ' + (skills.secondary || []).join(', '),
      'Also: '      + (skills.also      || []).join(', '),
      '',
      '-- CONTACT --',
      'Email: '    + (meta.email    || ''),
      'LinkedIn: ' + (meta.linkedin || ''),
      'Resume: '   + (meta.resume   || ''),
      '',
      'Generated from: https://anmshpndy.com/?brief=1'
    ];

    var text = lines.join('\n');

    /* R7: reuse sitewide #copyToast instead of a separate .rm-toast element */
    function showToast(msg) {
      var toast = d.getElementById('copyToast');
      if (toast) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(function () { toast.classList.remove('show'); }, 2400);
      }
      /* Also announce via existing live region */
      var announce = d.getElementById('shortcut-announce');
      if (announce) { announce.textContent = ''; announce.textContent = msg; }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Brief copied');
        var lbl = copyBtn.textContent;
        copyBtn.textContent = (window.AP_I18N && window.AP_I18N.t('recruiter.copied')) || 'Copied';
        setTimeout(function () { copyBtn.textContent = lbl; }, 2000);
      }).catch(function () {
        fallbackCopy(text, showToast);
      });
    } else {
      fallbackCopy(text, showToast);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = d.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    d.body.appendChild(ta);
    ta.focus(); ta.select();
    try {
      d.execCommand('copy');
      onDone('✓ Brief copied');
    } catch (e) {
      onDone('Copy failed - select text manually');
    }
    ta.remove();
  }

  /* ════════════════════════════════════════════════
     FOCUS TRAP
  ════════════════════════════════════════════════ */
  var _focusTrapHandler = null;

  function trapFocus() {
    // Move focus into sheet
    setTimeout(function () {
      var first = getFocusables()[0];
      if (first) first.focus();
    }, 40);

    _focusTrapHandler = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var focusables = getFocusables();
      if (!focusables.length) return;
      var first = focusables[0];
      var last  = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (d.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (d.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    };
    d.addEventListener('keydown', _focusTrapHandler);
  }

  function releaseFocus() {
    if (_focusTrapHandler) {
      d.removeEventListener('keydown', _focusTrapHandler);
      _focusTrapHandler = null;
    }
  }

  function getFocusables() {
    if (!sheet) return [];
    return Array.from(sheet.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea'
    )).filter(function (el) {
      return !el.closest('[hidden]') && el.offsetParent !== null;
    });
  }

  /* ════════════════════════════════════════════════
     HELPERS
  ════════════════════════════════════════════════ */

  function mkSection(id, title) {
    var section = d.createElement('div');
    section.className = 'rm-section';
    section.id = 'rm-s-' + id;
    var h = d.createElement('h3');
    h.className = 'rm-section-title';
    h.textContent = title;
    var body = d.createElement('div');
    body.className = 'rm-section-body';
    section.appendChild(h);
    section.appendChild(body);
    return section;
  }

  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncToggles(on) {
    d.querySelectorAll('[data-brief]').forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  }

  /* ════════════════════════════════════════════════
     WIRE UP EVENTS
  ════════════════════════════════════════════════ */

  // Close / minimize buttons
  if (closeBtn) closeBtn.addEventListener('click', function () { close(); });
  if (minBtn)   minBtn.addEventListener('click',   function () { close(); }); // v1: minimize = close

  // Tap backdrop to close
  if (backdrop) {
    backdrop.addEventListener('click', function () { close(); });
  }

  // Copy brief
  if (copyBtn) copyBtn.addEventListener('click', function () { copyBrief(); });

  /* ════════════════════════════════════════════════
     PUBLIC API
  ════════════════════════════════════════════════ */
  window.RecruiterBriefing = {
    open:     function (fromToggle) { open(fromToggle); },
    close:    function () { close(); },
    toggle:   function (fromToggle) { toggle(fromToggle); },
    isOpen:   function () { return _isOpen; },
    isActive: function () { return _isActive; }
  };

})();
