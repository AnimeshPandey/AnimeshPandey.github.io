import tape from './tape.js?v=__AP_BUILD_ID__';
import { createAgent } from './player.js?v=__AP_BUILD_ID__';

const $ = (id) => document.getElementById(id);
const root = $('console'), box = $('ac-talk'), go = $('ac-go'), jump = $('ac-jump'), status = $('ac-status'), evList = $('ac-ev'), evCount = $('ac-n');
const faults = () => Object.fromEntries([...root.querySelectorAll('[name="fault"]')].map((i) => [i.value, i.checked]));
const agent = createAgent(tape, faults);
const LABELS = { ref: 'Booking', from: 'From', to: 'To', fareChange: 'Fare change' };
const num = (n) => n.toLocaleString('en-GB');
const money = (pence) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);
const plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
const clock = (d) => d.toLocaleTimeString('en-GB');
const SHAPES = {
  find_booking: (d) => typeof d.ref === 'string' && Number.isInteger(d.passengers) && `Booking ${d.ref}: ${plural(d.passengers, 'passenger')}, the ${d.sailing} is ${d.status}.`,
  list_sailings: (d) => Array.isArray(d.sailings) && d.sailings.every((s) => typeof s.time === 'string' && Number.isInteger(s.seats))
    && (d.sailings.length ? d.sailings.map((s) => `${s.time}, ${plural(s.seats, 'seat')}`).join('; ') : 'No sailings left.'),
  rebook: (d) => typeof d.confirmation === 'string' && `Moved to the ${d.sailing}. Confirmation ${d.confirmation}.`,
};

let run = null, changed = 0, echoing = false;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const atEnd = () => box.scrollHeight - box.scrollTop - box.clientHeight < 40;
const follow = (change) => {
  const following = atEnd();
  change();
  if (following) box.scrollTop = box.scrollHeight;
  else jump.hidden = false;
};
box.addEventListener('scroll', () => { if (atEnd()) jump.hidden = true; });
jump.addEventListener('click', () => { box.scrollTop = box.scrollHeight; jump.hidden = true; });

const add = (who, cls, ...kids) => {
  const li = el('li', cls), what = el('div', 'what');
  what.append(...kids);
  li.append(el('b', 'who', who), what);
  follow(() => box.append(li));
  return what;
};
const note = (text, who = 'Caught') => add(who, 'caught', el('p', null, text));
const announce = (text) => { status.textContent = text; };

const setGo = (mode) => {
  go.dataset.mode = mode;
  go.textContent = { send: 'Send', stop: 'Stop', again: 'Run again' }[mode];
  changed = performance.now();
};

const ev = (e, dup) => {
  const bit = e.delta ?? e.toolCallName ?? (e.content && e.content.slice(0, 40)) ?? e.outcome?.type ?? '';
  const li = el('li', dup ? 'dup' : null, `${e.seq} ${e.type}${bit ? ` ${JSON.stringify(bit)}` : ''}${dup ? ', seen, skipped' : ''}`);
  const end = evList.scrollHeight - evList.scrollTop - evList.clientHeight < 40;
  evList.append(li);
  if (end) evList.scrollTop = evList.scrollHeight;
  evCount.textContent = num(evList.children.length);
};

function start() {
  box.replaceChildren();
  evList.replaceChildren();
  evCount.textContent = '0';
  jump.hidden = true;
  const r = run = { ctl: new AbortController(), msgs: {}, calls: {}, seen: 0 };
  add('You', 'you', el('p', null, tape.input));
  setGo('stop');
  announce('Answering.');
  read(agent.start({ text: tape.input }, { signal: r.ctl.signal }), r);
}

async function read(stream, r) {
  try {
    for await (const e of stream) {
      if (r !== run || r.over) return;
      if (e.seq <= r.seen) { ev(e, true); r.skipped++; continue; }
      if (r.back && e.seq > r.back) {
        note(`Reconnected and carried on from event ${e.seq}. ${plural(r.skipped, 'event')} it had already shown came again and ${r.skipped === 1 ? 'was' : 'were'} skipped, so nothing shows twice.`, 'Recovered');
        announce('Reconnected.');
        r.back = 0;
      }
      r.seen = e.seq;
      ev(e);
      handle(e, r);
    }
  } catch (err) {
    if (r !== run || r.over || err.name === 'AbortError') return;
    if (err.name !== 'ConnectionLost') return finish(r, `Something failed: ${err.message}`);
    const at = r.seen;
    Object.values(r.msgs).forEach((m) => m.li.classList.add('cut'));
    note(`The line dropped after event ${at}. The text so far stays. Reconnecting in 1 second.`);
    announce('The line dropped. Reconnecting.');
    r.timer = setTimeout(() => {
      if (r !== run || r.over) return;
      Object.assign(r, { back: at, skipped: 0 });
      Object.values(r.msgs).forEach((m) => m.li.classList.remove('cut'));
      read(agent.reconnect({ runId: r.runId, after: at }, { signal: r.ctl.signal }), r);
    }, 1000);
  }
}

function handle(e, r) {
  const c = r.calls[e.toolCallId];
  switch (e.type) {
    case 'RUN_STARTED': r.runId = e.runId; break;
    case 'TEXT_MESSAGE_START': {
      const p = el('p'), text = document.createTextNode('');
      p.append(text);
      add('Agent', 'agent typing', p);
      r.msgs[e.messageId] = { text, li: p.closest('li') };
      break;
    }
    case 'TEXT_MESSAGE_CONTENT': follow(() => r.msgs[e.messageId].text.appendData(e.delta)); break;
    case 'TEXT_MESSAGE_END': r.msgs[e.messageId].li.classList.remove('typing'); break;
    case 'TOOL_CALL_START': {
      const args = el('code', 'args'), head = el('p'), state = el('p', 'state small', 'Preparing…');
      head.append(el('code', 'name', e.toolCallName), ' ', args);
      const what = add('Tool', 'tool', head, state);
      r.calls[e.toolCallId] = { name: e.toolCallName, raw: '', args, state, what };
      break;
    }
    case 'TOOL_CALL_ARGS': c.raw += e.delta; follow(() => { c.args.textContent = c.raw; }); break;
    case 'TOOL_CALL_END':
      try { c.input = JSON.parse(c.raw); } catch { c.input = {}; }
      tick(c, r);
      break;
    case 'TOOL_CALL_RESULT': result(c, e.content, r); break;
    case 'RUN_FINISHED':
      if (e.outcome?.type === 'interrupt') e.outcome.interrupts.forEach((i) => ask(i, r));
      else finish(r);
      break;
    case 'RUN_ERROR': finish(r, `The agent stopped with an error: ${e.message}`); break;
  }
}

function tick(c, r) {
  c.t0 = performance.now();
  c.state.textContent = 'Running';
  clearInterval(c.timer);
  c.timer = setInterval(() => {
    const s = Math.floor((performance.now() - c.t0) / 1000);
    c.state.textContent = `Running, ${s} s`;
    if (s === 3) {
      note(`Still waiting: ${c.name} has taken 3 seconds so far. You can stop the run.${r.decision ? '' : ' Nothing has been changed yet.'}`, 'Waiting');
      announce(`Still waiting for ${c.name}.`);
    }
  }, 1000);
}

function result(c, content, r) {
  clearInterval(c.timer);
  const secs = c.t0 ? ` in ${((performance.now() - c.t0) / 1000).toFixed(1)} s` : '';
  let data, line;
  try { data = JSON.parse(content); } catch {}
  if (data !== undefined) line = (SHAPES[c.name] ?? ((d) => JSON.stringify(d)))(data);
  if (line) {
    c.data = data;
    c.state.textContent = `Answered${secs}`;
    follow(() => c.what.append(el('p', 'got', line)));
    return;
  }
  const why = data !== undefined ? 'data in a shape this screen does not expect' : /^\s*</.test(content) ? 'an HTML error page, not data' : 'text that is not data';
  c.state.textContent = `Not used${secs}`;
  const raw = el('pre', 'raw', content.length > 2000 ? `${content.slice(0, 2000)}…` : content);
  raw.tabIndex = 0;
  raw.setAttribute('aria-label', `What ${c.name} sent back`);
  follow(() => c.what.append(raw));
  note(`${c.name} sent back ${why}. It is shown as plain text above and nothing is drawn from it.`);
  announce(`${c.name} sent back something unreadable.`);
}

function ask(i, r) {
  const c = r.calls[i.toolCallId] ?? { name: 'an unknown tool', input: {}, state: el('p') };
  clearInterval(c.timer);
  c.state.textContent = 'Waiting for your OK';
  const id = `ac-ask-${r.runId}`;
  const input = c.input ?? {}, title = el('h3', null, input.ref && input.to ? `Move booking ${input.ref} to the ${input.to}?` : `Let the agent run ${c.name}?`);
  title.id = id;
  const dl = el('dl', 'facts');
  for (const [k, v] of Object.entries(input)) {
    const row = el('div');
    row.append(el('dt', null, LABELS[k] ?? k), el('dd', typeof v === 'number' ? 'n' : null, k === 'fareChange' && Number.isFinite(v) ? money(v) : typeof v === 'number' ? num(v) : String(v)));
    dl.append(row);
  }
  const acts = el('p', 'acts'), yes = el('button', 'btn', 'Approve'), no = el('button', 'btn line', 'Decline');
  for (const [b, v] of [[yes, 'yes'], [no, 'no']]) Object.assign(b, { type: 'button' }).dataset.act = v;
  acts.append(yes, no);
  const said = el('p', 'said');
  said.tabIndex = -1;
  const what = add('Your OK', 'ask', title, dl, acts, said);
  what.setAttribute('role', 'group');
  what.setAttribute('aria-labelledby', id);
  r.asking = { i, c, what, said, state: 'open' };
  announce('The agent needs your OK before it acts.');
}

function decide(r, yes) {
  const a = r?.asking;
  if (!a || r.over) return;
  if (a.state !== 'open') return note('Pressed twice. It was decided once, on the first press.');
  a.state = yes ? 'yes' : 'no';
  r.decision = { yes, at: new Date() };
  a.what.dataset.state = a.state;
  a.said.textContent = `You ${yes ? 'approved' : 'declined'} at ${clock(r.decision.at)}.`;
  a.said.focus();
  if (yes) tick(a.c, r);
  else a.c.state.textContent = 'Declined';
  announce(yes ? 'Approved. Waiting for the booking system.' : 'Declined.');
  Object.assign(r, { seen: 0, back: 0 });
  read(agent.resume([{ interruptId: a.i.id, status: 'resolved', payload: { approved: yes } }], { signal: r.ctl.signal }), r);
}

function finish(r, error) {
  r.over = true;
  clearTimeout(r.timer);
  Object.values(r.calls).forEach((c) => clearInterval(c.timer));
  Object.values(r.msgs).forEach((m) => m.li.classList.remove('typing'));
  setGo('again');
  if (error) {
    note(error, 'Stopped');
    return announce('Stopped.');
  }
  const c = r.asking?.c, d = r.decision;
  if (!d) return announce('Done.');
  const rows = [];
  if (d.yes && c?.data) rows.push(['Booking', c.data.ref], ['Now on', c.data.sailing], ['Fare change', Number.isFinite(c.data.fareChange) ? money(c.data.fareChange) : String(c.data.fareChange)], ['Confirmation', c.data.confirmation]);
  rows.push([d.yes ? 'Approved by' : 'Declined by', `You, at ${clock(d.at)}`]);
  const dl = el('dl', 'facts');
  for (const [k, v] of rows) {
    const row = el('div');
    row.append(el('dt', null, k), el('dd', k === 'Fare change' ? 'n' : null, v));
    dl.append(row);
  }
  add('Receipt', 'receipt', dl, el('p', 'small', d.yes ? (c?.data ? 'Taken from the booking system’s reply, not from what the agent said.' : 'The booking system’s reply could not be read. Check the booking before you travel.') : 'Nothing was changed.'));
  announce(d.yes ? 'Done. The booking was moved.' : 'Done. Nothing was changed.');
}

function stop(r) {
  r.ctl.abort();
  if (r.asking?.state === 'open') {
    r.asking.state = 'closed';
    r.asking.what.dataset.state = 'closed';
    r.asking.said.textContent = 'Not decided: the run was stopped.';
  }
  finish(r, r.decision?.yes
    ? 'You stopped watching. The approval had already been sent, so the booking may have changed. Check it before you travel.'
    : 'You stopped this run. Nothing was changed.');
}

function press(b) {
  const act = b.dataset.act;
  if (act === 'yes' || act === 'no') return decide(run, act === 'yes');
  const since = performance.now() - changed;
  if (since < 400 && run) {
    return note(go.dataset.mode === 'stop'
      ? `Pressed twice. The second press came ${Math.round(since)} ms after Send and would have stopped the run it just started, so it was ignored.`
      : `A press landed ${Math.round(since)} ms after the button changed, so it was ignored.`);
  }
  if (go.dataset.mode === 'stop') stop(run);
  else start();
}

root.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  press(b);
  if (faults().double && !echoing) setTimeout(() => { echoing = true; b.click(); echoing = false; }, 80);
});
root.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && go.dataset.mode === 'stop') { e.preventDefault(); stop(run); }
});
const req = $('ac-req');
req.textContent = tape.input;
if (req.scrollHeight > req.clientHeight + 1) Object.assign(req, { tabIndex: 0, ariaLabel: 'Your message' });
if (matchMedia('(min-width: 64rem)').matches) $('ac-events').open = true;
