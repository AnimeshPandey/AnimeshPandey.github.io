// Breaks any text into lines that each fill the box, using the font's width axis before its size.
(function () {
  'use strict';
  var AXIS = [75, 100, 125], seen = new Map(), ruler, font;
  var rtl = function (t) { return /[\u0600-\u06FF]/.test(t); };
  var split = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  var graphemes = function (w) { return split ? Array.from(split.segment(w), function (s) { return s.segment; }) : Array.from(w); };

  function rule(host, dir) {
    if (!ruler) {
      ruler = document.createElement('span');
      ruler.className = 'ruler';
      ruler.setAttribute('aria-hidden', 'true');
      host.after(ruler);
    }
    // Measure in the headline's own fallback fonts, or Arabic measures narrow.
    ruler.style.fontFamily = getComputedStyle(host).fontFamily;
    ruler.dir = dir;
    return ruler.style.fontFamily + '|' + ruler.dir;
  }

  function measure(text) {
    var key = font + '\n' + text, hit = seen.get(key);
    if (hit) return hit;
    ruler.textContent = text;
    var w = AXIS.map(function (a) { ruler.style.fontStretch = a + '%'; return ruler.getBoundingClientRect().width / 100; });
    ruler.textContent = '';
    seen.set(key, w);
    return w;
  }

  // Words, or pieces of a word too long to keep whole.
  function units(text) {
    var out = [];
    text.trim().split(/\s+/).forEach(function (word) {
      var g = graphemes(word), parts = [word];
      if (word.indexOf('­') > -1) parts = word.split('­');
      else if (g.length > 12 && /^[\d,.]+$/.test(word)) parts = word.match(/(?:\d+[,.]?){1,3}/g);
      else if (g.length > 14) {
        parts = word.match(/[^.@/_-]*[.@/_-]+|[^.@/_-]+$/g) || parts;
        if (parts.length === 1) {
          var n = Math.ceil(g.length / 11), k = Math.ceil(g.length / n);
          parts = Array.from({ length: n }, function (_, i) { return g.slice(i * k, i * k + k).join(''); }).filter(Boolean);
        }
      }
      parts.forEach(function (t, i) { out.push({ t: t, space: i === 0, hyphen: i < parts.length - 1 && !/[\d.,@/_-]$/.test(t) }); });
    });
    return out;
  }

  window.fit = function (text, W, H, host) {
    var LH = rtl(text) ? 1.12 : /[ऀ-෿]/.test(text) ? 1.06 : 0.84;
    font = rule(host, rtl(text) ? 'rtl' : 'ltr');
    var u = units(text), gap = measure('a a').map(function (v, i) { return v - 2 * measure('a')[i]; });
    var w = u.map(function (x) { return measure(x.t); });
    var sum = function (a, b, k) {
      var s = 0;
      for (var i = a; i < b; i++) s += w[i][k] + (i > a && u[i].space ? gap[k] : 0);
      return s + (u[b - 1].hyphen ? gap[k] * 1.4 : 0);
    };
    var best;
    for (var n = 1; n <= Math.min(u.length, 9); n++) {
      var mean = sum(0, u.length, 1) / n, cost = [Array(u.length + 1).fill(Infinity)], from = [];
      cost[0][0] = 0;
      for (var l = 1; l <= n; l++) {
        cost[l] = Array(u.length + 1).fill(Infinity);
        from[l] = [];
        for (var b = l; b <= u.length; b++) for (var a = l - 1; a < b; a++) {
          var c = cost[l - 1][a] + Math.pow(sum(a, b, 1) - mean, 2);
          if (c < cost[l][b]) { cost[l][b] = c; from[l][b] = a; }
        }
      }
      var cuts = [u.length];
      for (var m = n, at = u.length; m > 0; m--) cuts.unshift(at = from[m][at]);
      var lines = cuts.slice(1).map(function (end, i) {
        var part = u.slice(cuts[i], end);
        return { from: cuts[i], to: end, t: part.map(function (x, j) { return (j && x.space ? ' ' : '') + x.t; }).join('') + (part[part.length - 1].hyphen ? '-' : ''), w: AXIS.map(function (_, k) { return sum(cuts[i], end, k); }) };
      });
      var size = function (S, x) { return Math.min(W / x.w[0], Math.max(W / x.w[2], S)); };
      var tall = function (S) { return lines.reduce(function (s, x) { return s + size(S, x) * LH; }, 0); };
      var lo = W / 200, hi = H / LH;
      for (var r = 0; r < 24; r++) { var mid = (lo + hi) / 2; if (tall(mid) > H) hi = mid; else lo = mid; }
      var full = tall(lo), cap = Math.min(1, H / full);
      var sizes = lines.map(function (x) { return size(lo, x) * cap; }), avg = sizes.reduce(function (p, q) { return p + q; }) / n;
      // ponytail: hand-tuned weights; even sizes first, then filling the height, then fewer lines.
      var score = sizes.reduce(function (s, z) { return s + Math.abs(z - avg) / avg; }, 0) / n + 2.2 * Math.max(0, 1 - full * cap / H) + (lines[0].w[2] > lines[0].w[0] * 1.1 ? 6 : 1.5) * (1 - cap) + n * 0.012;
      if (!best || score < best.score) best = { score: score, lines: lines.map(function (x, i) {
        var need = W / sizes[i], p = x.w[0], q = x.w[1], s = x.w[2];
        var st = need <= q ? 75 + 25 * (q - p ? (need - p) / (q - p) : 1) : 100 + 25 * (s - q ? (need - q) / (s - q) : 0);
        return { t: x.t, from: x.from, to: x.to, size: sizes[i], st: Math.max(75, Math.min(125, st)), lh: LH, cap: cap };
      }) };
    }
    return best.lines;
  };
  window.fitInto = function (h1, text) {
    var box = h1.parentNode.clientWidth, H = box < 448 ? 72 : box < 768 && !window.fit.short.matches ? 36 : 24;
    h1.dir = rtl(text) ? 'rtl' : 'ltr';
    var lines = window.fit(text, 1000, H * 10, h1);
    h1.replaceChildren.apply(h1, lines.map(function (l) {
      var s = document.createElement('span');
      s.className = 'line';
      s.textContent = l.t;
      s.style.cssText = 'font-size:' + l.size / 10 + 'cqi;font-stretch:' + l.st + '%;line-height:' + l.lh;
      return s;
    }));
    var got = [].map.call(h1.children, function (s) { return s.getBoundingClientRect().width; });
    lines.forEach(function (l, i) { if (l.cap > 0.99) h1.children[i].style.fontSize = l.size / 10 * Math.min(1.04, box / got[i]) + 'cqi'; });
  };
  window.fit.reset = function () { seen.clear(); };
  window.fit.short = matchMedia('(orientation: landscape) and (max-height: 30rem)');
})();
