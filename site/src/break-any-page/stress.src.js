function apStress(root = document.body) {
  if (window.apStressUndo) return window.apStressUndo();
  const LONG = 'Maria Fernanda de los Ángeles Castellanos Villanueva Hernández-Oyelaran Krishnamurthy';
  const TOKEN = 'maria.fernanda.castellanos.villanueva.hernandez@accounts.example-company-name.co.uk';
  const RTL = 'تم إلغاء رحلة العبارة الساعة السادسة';
  const MIX = '👩🏽‍💻🛳️🇮🇳 ताज़ा जानकारी';
  const NUMS = ['123,456,789,012', '-98,765,432,109.99', '0'];
  const undo = [], n = { text: 0, numbers: 0, images: 0, lists: 0, inputs: 0 };
  const ours = (el) => el.closest('script, style, noscript, template, textarea, [data-ap-stress]');
  const keep = (el, attr) => { const v = el.getAttribute(attr); undo.push(() => (v === null ? el.removeAttribute(attr) : el.setAttribute(attr, v))); };

  for (const el of root.querySelectorAll('img, picture source')) {
    keep(el, 'srcset');
    el.removeAttribute('srcset');
    if (el.tagName === 'IMG') { keep(el, 'src'); el.src = 'data:,'; n.images++; }
  }

  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim() && !ours(walk.currentNode.parentElement)) texts.push(walk.currentNode);
  texts.forEach((t, i) => {
    const was = t.data, [, lead, core, tail] = was.match(/^(\s*)([\s\S]*?)(\s*)$/);
    undo.push(() => { t.data = was; });
    let k = i;
    if (/\d/.test(core)) { t.data = lead + core.replace(/-?\d[\d,.]*/g, () => (n.numbers++, NUMS[k++ % 3])) + tail; }
    else { t.data = lead + [`${core} ${LONG}`, TOKEN, `${RTL} ${core}`, `${MIX} ${core}`][i % 4] + tail; n.text++; }
  });

  for (const el of root.querySelectorAll('input:not([type]), input[type=text], input[type=search], input[type=email], input[type=url], textarea')) {
    if (el.closest('[data-ap-stress]')) continue;
    const v = el.value;
    undo.push(() => { el.value = v; });
    el.value = `${LONG} ${TOKEN} ${RTL} ${MIX} `.repeat(2);
    n.inputs++;
  }

  // Lists that hold frames or media are only emptied: copies would load them.
  [...root.querySelectorAll('ul, ol')].forEach((list, i) => {
    if (ours(list)) return;
    const kids = [...list.childNodes], items = kids.filter((k) => k.nodeType === 1);
    undo.push(() => list.replaceChildren(...kids));
    n.lists++;
    if (i % 2 || !items.length || list.querySelector('iframe, video, audio, object, embed')) return list.replaceChildren();
    list.replaceChildren(...Array.from({ length: 1000 }, (_, k) => items[k % items.length].cloneNode(true)));
  });

  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
  const host = make('div');
  host.dataset.apStress = '';
  const shadow = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    section { position: fixed; right: .5rem; bottom: .5rem; z-index: 2147483647; box-sizing: border-box; width: min(24rem, calc(100vw - 1rem)); max-height: min(70vh, 36rem); overflow: auto; padding: 1rem; background: #fff; color: #000; border: 2px solid #000; font: 16px/1.4 system-ui, sans-serif; overflow-wrap: anywhere; text-align: start; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-bottom: .5rem; }
    h2 { margin: 0; font-size: 1.125rem; }
    .top button { min-height: 2.75rem; padding: 0 .75rem; font: inherit; color: #000; background: #fff; border: 2px solid #000; cursor: pointer; }
    .min > :not(.top) { display: none; }
    .min .top { margin: 0; }
    p { margin: 0 0 .5rem; }
    ol { margin: 0; padding-inline-start: 2.25rem; }
    ol + p { margin: .5rem 0 0; }
    li button { all: unset; display: block; min-height: 2.75rem; cursor: pointer; text-decoration: underline; }
    .acts { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 1rem; }
    .acts button { min-height: 2.75rem; padding: 0 1rem; font: inherit; font-weight: 600; color: #fff; background: #000; border: 2px solid #000; cursor: pointer; }
    .acts button + button { color: #000; background: #fff; }
    :focus-visible { outline: 3px solid #000; outline-offset: 2px; }
  `);
  shadow.adoptedStyleSheets = [sheet];
  const plural = (k, one, many) => `${k.toLocaleString()} ${k === 1 ? one : many}`;
  const head = make('h2', { tabIndex: -1, textContent: 'Stress test' });
  const sum = make('p', { textContent: 'Checking…' });
  sum.setAttribute('role', 'status');
  const list = make('ol');
  const more = make('p', { hidden: true });
  const again = make('button', { type: 'button', textContent: 'Check again' });
  const back = make('button', { type: 'button', textContent: 'Put the page back' });
  const hide = make('button', { type: 'button', textContent: 'Hide' });
  hide.setAttribute('aria-expanded', 'true');
  const box = make('section', {}, make('div', { className: 'top' }, head, hide),
    make('p', { textContent: `Changed ${plural(n.text, 'piece', 'pieces')} of text, ${plural(n.numbers, 'number', 'numbers')}, ${plural(n.images, 'image', 'images')}, ${plural(n.lists, 'list', 'lists')} and ${plural(n.inputs, 'input', 'inputs')}. Nothing was sent anywhere.` }),
    sum, make('div', { className: 'acts' }, again, back), list, more);
  box.setAttribute('aria-label', 'Stress test');
  box.setAttribute('role', 'region');
  shadow.append(box);

  const show = (el) => {
    el.scrollIntoView({ block: 'center' });
    const was = [el.style.outline, el.style.outlineOffset];
    Object.assign(el.style, { outline: '3px dashed currentColor', outlineOffset: '3px' });
    setTimeout(() => Object.assign(el.style, { outline: was[0], outlineOffset: was[1] }), 2500);
  };
  // Quoted page text may be right-to-left; isolated, it cannot reorder the line.
  const iso = (msg) => msg.replace(/"([^"]*)"/g, '"\u2068$1\u2069"');
  const check = () => {
    const width = document.documentElement.clientWidth;
    const found = layoutAudit({ width, touch: matchMedia('(pointer: coarse)').matches, withEls: true }).filter(([, el]) => !el || root.contains(el));
    for (const img of root.querySelectorAll('img:not([alt])')) found.push([`image with no alt text, so nothing stands in for it once it breaks: ${img.className || 'img'}`, img]);
    sum.textContent = found.length ? `${plural(found.length, 'problem', 'problems')} at ${width} px wide.` : `Nothing broke at ${width} px wide. Narrow the window and check again.`;
    list.replaceChildren(...found.slice(0, 100).map(([msg, el]) => make('li', {}, el ? make('button', { type: 'button', textContent: iso(msg), onclick: () => show(el) }) : iso(msg))));
    more.hidden = found.length <= 100;
    more.textContent = `and ${found.length - 100} more, listed in the console`;
    console.groupCollapsed(`Stress test: ${found.length} problems at ${width} px`);
    for (const [msg, el] of found) console.log(msg, el || '');
    console.groupEnd();
  };
  const before = document.activeElement;
  window.apStressUndo = () => {
    for (const f of undo.reverse()) f();
    host.remove();
    delete window.apStressUndo;
    before?.focus?.();
    document.dispatchEvent(new Event('ap-stress'));
  };
  hide.onclick = () => { const min = box.classList.toggle('min'); hide.textContent = min ? 'Show' : 'Hide'; hide.setAttribute('aria-expanded', String(!min)); };
  again.onclick = check;
  back.onclick = window.apStressUndo;
  document.body.append(host);
  head.focus();
  document.dispatchEvent(new Event('ap-stress'));
  // Broken images take a moment to settle into their alt-text boxes.
  setTimeout(check, 300);
}
