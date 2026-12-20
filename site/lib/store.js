// 방문 통계 저장소(Upstash Redis REST). Vercel Storage에서 연결하면 환경변수가 자동으로 들어옵니다.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
export const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// 방문을 셀 사이트 주소
export const SITE = process.env.SITE_HOST || 'mark-craft-ko.vercel.app';
export const ready = !!(URL_ && TOKEN);
export async function redis(commands) {
  const r = await fetch(URL_ + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map(x => { if (x.error) throw new Error(x.error); return x.result; });
}
// 한국 시간 기준 날짜
export const day = (back = 0) => new Date(Date.now() + 9 * 3600e3 - back * 864e5).toISOString().slice(0, 10);
export function body(req) {
  if (typeof req.body === 'string') { try { return JSON.parse(req.body) || {}; } catch { return {}; } }
  return req.body && typeof req.body === 'object' ? req.body : {};
}
export const clientIp = req => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
