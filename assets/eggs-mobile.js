/* eggs-mobile.js — Mobile-tier Easter eggs
   M1: Tap hero badge → career snapshot slide-up card
   Loaded lazily by visuals.js only on mobile tier. */
(function () {
  'use strict';

  var data = window.__EGG_DATA || {};

  /* ── Shared close registry (for Eggs.closeAll) ── */
  var _closers = [];
  function registerClose(fn) { _closers.push(fn); }

  /* ══════════════════════════════════════════════════
     M1 — Career snapshot slide-up card
     (migrated from initMobileEgg in visuals.js)
     ══════════════════════════════════════════════════ */
  function initM1(caps) {
    var badge = document.querySelector('#hero .hero-sub');
    if (!badge) return;

    /* Hint — shown once per session */
    var hintShown = false;
    try { hintShown = sessionStorage.getItem('egg_hint_career') === '1'; } catch (e) {}

    /* Derive the accessible name from the badge's own (possibly localized)
       visible text so it always contains that text verbatim — avoids
       label/content mismatches (e.g. "&" vs "and") across locales. */
    var badgeText = (badge.textContent || '').replace(/\s+/g, ' ').trim();
    badge.setAttribute('role', 'button');
    badge.setAttribute('tabindex', '0');
    badge.setAttribute('aria-label', badgeText + ' - tap for career snapshot');
    badge.style.cursor = 'pointer';

    if (!hintShown) {
      var hint = document.createElement('p');
      hint.className = 'egg-hint';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = '✦  Tap my name for a career snapshot';
      badge.parentNode.insertBefore(hint, badge.nextSibling);
      setTimeout(function () { hint.classList.add('visible'); }, 1500);
      setTimeout(function () {
        hint.classList.remove('visible');
        try { sessionStorage.setItem('egg_hint_career', '1'); } catch (e) {}
      }, 7000);
    }

    /* Build card */
    var rows = (data.snapshot || []).map(function (r) {
      return '<div class="egg-row"><span class="egg-n">' + r.n + '</span><span class="egg-l">' + r.l + '</span></div>';
    }).join('');

    var card = document.createElement('div');
    card.className = 'egg-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'false');
    card.setAttribute('aria-label', 'Career snapshot');
    card.innerHTML =
      '<div class="egg-card-inner">' +
        '<p class="egg-card-label">// career snapshot</p>' +
        '<div class="egg-rows">' + rows + '</div>' +
        '<p class="egg-note">' + (data.snapshotNote || '') + '</p>' +
        '<button class="egg-close" aria-label="Close career snapshot">✕ close</button>' +
      '</div>';
    document.body.appendChild(card);

    var open = false, timer;

    function openCard() {
      if (open) return;
      open = true;
      card.classList.add('open');
      card.querySelector('.egg-close').focus();
      timer = setTimeout(closeCard, 6000);
    }

    function closeCard() {
      if (!open) return;
      open = false;
      clearTimeout(timer);
      card.classList.remove('open');
      badge.focus();
    }

    registerClose(closeCard);

    badge.addEventListener('click', openCard);
    badge.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open ? closeCard() : openCard(); }
    });
    card.querySelector('.egg-close').addEventListener('click', closeCard);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) closeCard();
    });
  }

  /* ══════════════════════════════════════════════════
     Public API
     ══════════════════════════════════════════════════ */
  window.Eggs = {
    boot: function (tier, caps) {
      if (tier !== 'mobile') return;
      initM1(caps);
    },
    closeAll: function () {
      _closers.forEach(function (fn) { try { fn(); } catch (e) {} });
    }
  };

}());
