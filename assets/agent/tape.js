import { say, call, reply } from './player.js?v=__AP_BUILD_ID__';

const run = (runId) => [[0, { type: 'RUN_STARTED', threadId: 't1', runId }]];
const done = (runId) => [[60, { type: 'RUN_FINISHED', threadId: 't1', runId, outcome: { type: 'success' } }]];
const sailings = { sailings: [{ time: '20:15', seats: 12 }, { time: '22:00', seats: 3 }] };

export default {
  input: 'My 18:40 ferry was cancelled. Put me on the next one.',
  runs: {
    start: [
      ...run('r1'),
      ...say('m1', 'Sorry your 18:40 was cancelled. I will find your booking first, then check what sails next.'),
      ...call('c1', 'find_booking', { ref: 'FX-2140' }),
      ...reply('c1', 500, { ref: 'FX-2140', sailing: '18:40', status: 'cancelled', reason: 'high wind', passengers: 1 }),
      ...say('m2', 'Found it: one passenger, cancelled for high wind. Looking at the sailings left tonight.'),
      ...call('c2', 'list_sailings', { date: 'today', after: '18:40' }),
      ...reply('c2', 700, sailings),
      ...say('m3', 'The 20:15 has 12 seats and moving costs nothing. I need your OK before I change your booking.'),
      ...call('c3', 'rebook', { ref: 'FX-2140', from: '18:40', to: '20:15', fareChange: 0 }),
      [60, {
        type: 'RUN_FINISHED', threadId: 't1', runId: 'r1',
        outcome: { type: 'interrupt', interrupts: [{ id: 'i1', reason: 'tool_call', toolCallId: 'c3', message: 'Move you to the 20:15 tonight?' }] },
      }],
    ],
    'i1:yes': [
      ...run('r2'),
      ...reply('c3', 600, { ref: 'FX-2140', sailing: '20:15', fareChange: 0, confirmation: 'K7Q2-0915' }),
      ...say('m4', 'Done. You are on the 20:15 tonight. The receipt below is the booking system’s reply, not my summary.'),
      ...done('r2'),
    ],
    'i1:no': [
      ...run('r2'),
      ...say('m4', 'I have left your booking as it is. Nothing was changed.'),
      ...done('r2'),
    ],
  },
  faults: {
    drop: { after: 9, replay: 4 },
    slow: { toolCallId: 'c2', by: 7000 },
    junk: {
      toolCallId: 'c2',
      steps: [
        ...reply('c2', 700, '<html>\r\n<head><title>502 Bad Gateway</title></head>\r\n<body>\r\n<center><h1>502 Bad Gateway</h1></center>\r\n<hr><center>nginx</center>\r\n</body>\r\n</html>'),
        ...say('m2b', 'That reply was not a list of sailings. Asking the timetable again.'),
        ...call('c2b', 'list_sailings', { date: 'today', after: '18:40' }),
        ...reply('c2b', 700, sailings),
      ],
    },
  },
};
