// 방문 1회 기록. IP는 저장하지 않고, 매일 바뀌는 암호값으로 바꿔 사람 수를 세는 데만 씁니다.
import { createHmac } from 'node:crypto';
import { redis, ready, TOKEN, day, body, clientIp } from '../lib/store.js';

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|yeti|curl|wget|python|axios|node/i;
const KEEP = 400 * 86400;

function source(ref, host) {
  let h = '';
  try { h = new URL(ref).hostname.toLowerCase(); } catch { return '직접 방문'; }
  if (h === host) return null; // 사이트 안에서 이동
  if (/(^|\.)google\./.test(h)) return '구글';
  if (/(^|\.)naver\.com$/.test(h)) return '네이버';
  if (/(^|\.)daum\.net$/.test(h)) return '다음';
  if (/(^|\.)bing\.com$/.test(h)) return '빙';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return '유튜브';
  if (/(^|\.)instagram\.com$/.test(h)) return '인스타그램';
  return '기타 사이트';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const ua = String(req.headers['user-agent'] || '');
  const host = String(req.headers.host || '').split(':')[0];
  let origin = '';
  try { origin = new URL(req.headers.origin).hostname; } catch {}
  const b = body(req);
  const page = String(b.p || '');
  if (!ready || !ua || BOT.test(ua) || origin !== host || !/^\/(recipes|recipe\/[a-z0-9-]{1,50})?$/.test(page)) return res.status(204).end();
  const d = day();
  const who = createHmac('sha256', TOKEN).update(d + '|' + clientIp(req) + '|' + ua).digest('base64url').slice(0, 22);
  const cmds = [
    ['HINCRBY', 'd:' + d, 'pv', 1],
    ['HINCRBY', 'd:' + d, 'p:' + page, 1],
    ['PFADD', 'u:' + d, who],
    ['EXPIRE', 'd:' + d, KEEP], ['EXPIRE', 'u:' + d, KEEP],
  ];
  if (!b.n) { // 사이트에 처음 들어온 순간에만 유입 경로와 기기를 셉니다.
    const s = source(b.r, host);
    if (s) cmds.push(['HINCRBY', 'd:' + d, 's:' + s, 1], ['HINCRBY', 'd:' + d, 'm:' + (/mobi|android|iphone|ipad/i.test(ua) ? '모바일' : 'PC'), 1]);
  }
  try { await redis(cmds); } catch (e) { console.error(e); }
  res.status(204).end();
}
