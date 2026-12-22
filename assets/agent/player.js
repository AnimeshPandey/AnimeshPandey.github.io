const SIZES = [3, 7, 1, 12, 5, 9, 2, 14, 4, 6, 11, 8];

const pieces = (text) => {
  const chars = Array.from(text), out = [];
  for (let i = 0, k = 0; i < chars.length; k++) {
    const n = SIZES[k % SIZES.length];
    out.push(chars.slice(i, i + n).join(''));
    i += n;
  }
  return out;
};

export const say = (id, text, every = 60) => [
  [every, { type: 'TEXT_MESSAGE_START', messageId: id, role: 'assistant' }],
  ...pieces(text).map((delta) => [every, { type: 'TEXT_MESSAGE_CONTENT', messageId: id, delta }]),
  [every, { type: 'TEXT_MESSAGE_END', messageId: id }],
];

export const call = (id, name, args, every = 60) => [
  [every, { type: 'TOOL_CALL_START', toolCallId: id, toolCallName: name }],
  ...pieces(JSON.stringify(args)).map((delta) => [every, { type: 'TOOL_CALL_ARGS', toolCallId: id, delta }]),
  [every, { type: 'TOOL_CALL_END', toolCallId: id }],
];

export const reply = (id, after, content) => [[after, {
  type: 'TOOL_CALL_RESULT', messageId: `${id}-result`, toolCallId: id, role: 'tool',
  content: typeof content === 'string' ? content : JSON.stringify(content),
}]];

const wait = (ms, signal) => new Promise((resolve, reject) => {
  signal?.throwIfAborted();
  const stop = () => { clearTimeout(t); reject(signal.reason); };
  const t = setTimeout(() => { signal?.removeEventListener('abort', stop); resolve(); }, ms);
  signal?.addEventListener('abort', stop, { once: true });
});

// Read live, so a fault can be switched on mid-run.
export function createAgent(tape, faults = () => ({})) {
  const runs = new Map(), f = tape.faults || {};
  let count = 0;

  async function* play(run, signal, from) {
    for (const event of run.sent.slice(from)) {
      await wait(0, signal);
      yield event;
    }
    while (run.next < run.steps.length) {
      let [ms, event] = run.steps[run.next];
      if (event.type === 'TOOL_CALL_RESULT') {
        if (faults().junk && f.junk?.toolCallId === event.toolCallId && !run.junked) {
          run.junked = true;
          run.steps.splice(run.next, 1, ...f.junk.steps);
          continue;
        }
        if (faults().slow && f.slow?.toolCallId === event.toolCallId) ms += f.slow.by;
      }
      await wait(ms, signal);
      run.next++;
      const sent = { ...event, seq: run.sent.length + 1, ...('runId' in event && { runId: run.id }) };
      run.sent.push(sent);
      yield sent;
      if (faults().drop && !run.dropped && sent.type === 'TEXT_MESSAGE_CONTENT' && sent.seq >= (f.drop?.after ?? 0)) {
        run.dropped = true;
        throw Object.assign(new Error('The line dropped'), { name: 'ConnectionLost', runId: run.id, seq: sent.seq });
      }
    }
  }

  const begin = (steps, signal) => {
    const run = { id: `r${++count}`, steps: [...steps], next: 0, sent: [] };
    runs.set(run.id, run);
    return play(run, signal, 0);
  };

  return {
    start: (input, { signal } = {}) => begin(tape.runs.start, signal),
    resume: (answers, { signal } = {}) => {
      const key = answers.map((a) => `${a.interruptId}:${a.payload?.approved ? 'yes' : 'no'}`).join(' ');
      return begin(tape.runs[key] ?? [[0, { type: 'RUN_ERROR', message: `Nothing on the tape for ${key}` }]], signal);
    },
    // Resends a few seen events, as real servers do; readers dedupe by seq.
    reconnect: ({ runId, after }, { signal } = {}) => play(runs.get(runId), signal, Math.max(0, after - (f.drop?.replay ?? 0))),
  };
}
