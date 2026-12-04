import { pollMessages } from '../src/ntfy.js';

for (const topic of ['muse-empty-check-abc123', 'muse-alertrelay-demo-1']) {
  const t0 = Date.now();
  try {
    const m = await pollMessages({ topic, since: '1h', limit: 5 });
    console.log(topic, 'ok', Date.now() - t0, 'ms', m.length, 'messages');
  } catch (e) {
    console.log(topic, 'err', e.code, Date.now() - t0, 'ms');
  }
}
