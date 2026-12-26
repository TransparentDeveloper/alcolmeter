import { createHmac, randomUUID } from 'node:crypto';

const CAMPAIGN_ID = 'ca74a8d6-7b50-4366-9c6f-2d2e0516b404';
const COOKIE = 'otata_pid';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

const sign = (key, claims, seconds) => {
  const exp = Math.floor(Date.now() / 1000) + seconds;
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ ...claims, exp })}`;
  const signature = createHmac('sha256', key).update(body).digest('base64url');
  return `${body}.${signature}`;
};

// 방문자마다 참여 토큰을 만든다. 참여 id 는 쿠키로 같은 방문자에게 다시 쓴다.
export function GET(request) {
  const key = process.env.OTATA_PARTNER_KEY;
  if (!key) {
    return Response.json({ error: 'key_missing' }, { status: 500 });
  }
  const cookie = request.headers.get('cookie') ?? '';
  const saved = cookie.match(/(?:^|;\s*)otata_pid=([A-Za-z0-9._-]{1,128})/)?.[1];
  const participationId = saved ?? `visitor-${randomUUID()}`;
  const token = sign(key, { purpose: 'participation', participationId, campaignId: CAMPAIGN_ID }, 30 * 60);
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (!saved) {
    headers['Set-Cookie'] = `${COOKIE}=${participationId}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;
  }
  return Response.json({ campaignId: CAMPAIGN_ID, token }, { headers });
}
