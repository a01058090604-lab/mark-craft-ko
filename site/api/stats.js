// 통계 조회. 처음 접속한 사람이 비밀번호를 정하고, 그 뒤로는 비밀번호가 있어야 볼 수 있습니다.
// 비밀번호를 잊었다면 Upstash 콘솔에서 auth 키를 지우고 다시 정하면 됩니다.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { redis, ready, TOKEN, day, body, clientIp } from '../lib/store.js';

const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const hash = (pw, salt) => salt + '.' + scryptSync(pw, salt, 32).toString('base64url');
const session = stored => createHmac('sha256', TOKEN).update('session|' + stored).digest('base64url');

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!ready) return res.status(503).json({ state: 'nodb' });
  try {
    let [stored] = await redis([['GET', 'auth']]);
    if (req.method === 'POST') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return res.status(415).end();
      const pw = String(body(req).password || '');
      if (pw.length > 200) return res.status(400).end();
      const key = 'try:' + createHmac('sha256', TOKEN).update(clientIp(req)).digest('base64url').slice(0, 22);
      const [n] = await redis([['INCR', key], ['EXPIRE', key, 600]]);
      if (n > 10) return res.status(429).json({ state: 'wait' });
      if (!stored) {
        if (pw.length < 6) return res.status(400).json({ state: 'short' });
        const [ok] = await redis([['SET', 'auth', hash(pw, randomBytes(16).toString('base64url')), 'NX']]);
        if (!ok) return res.status(409).json({ state: 'login' });
        [stored] = await redis([['GET', 'auth']]);
      } else if (!same(hash(pw, stored.split('.')[0]), stored)) return res.status(401).json({ state: 'wrong' });
      res.setHeader('Set-Cookie', 'stats=' + session(stored) + '; Path=/api/stats; Max-Age=31536000; HttpOnly; Secure; SameSite=Strict');
      return res.status(200).json({ state: 'ok' });
    }
    if (!stored) return res.status(401).json({ state: 'setup' });
    const cookie = /(?:^|;\s*)stats=([^;]+)/.exec(req.headers.cookie || '')?.[1] || '';
    if (!same(cookie, session(stored))) return res.status(401).json({ state: 'login' });

    const days = String(req.query?.days) === '28' ? 28 : 7;
    const dates = Array.from({ length: days * 2 }, (_, i) => day(days * 2 - 1 - i)); // 앞 절반은 직전 기간
    const out = await redis(dates.flatMap(d => [['HGETALL', 'd:' + d], ['PFCOUNT', 'u:' + d]]));
    const rows = dates.map((date, i) => {
      const flat = out[i * 2] || [], h = {};
      for (let k = 0; k < flat.length; k += 2) h[flat[k]] = Number(flat[k + 1]);
      return { date, visitors: Number(out[i * 2 + 1]) || 0, views: h.pv || 0, h };
    });
    const sum = (list, k) => list.reduce((a, r) => a + r[k], 0);
    const now = rows.slice(days), prev = rows.slice(0, days);
    const top = prefix => {
      const t = {};
      for (const r of now) for (const [k, v] of Object.entries(r.h)) if (k.startsWith(prefix)) t[k.slice(prefix.length)] = (t[k.slice(prefix.length)] || 0) + v;
      return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 15);
    };
    res.status(200).json({
      state: 'ok', days: now.map(({ date, visitors, views }) => ({ date, visitors, views })),
      visitors: sum(now, 'visitors'), views: sum(now, 'views'), prevVisitors: sum(prev, 'visitors'),
      pages: top('p:'), sources: top('s:'), devices: top('m:'),
    });
  } catch (e) { console.error(e); res.status(500).json({ state: 'error' }); }
}
