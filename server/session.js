import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { ClientError } from './portfolio.js';

const ttl = 2 * 60 * 60;
const cookie = '__Host-arhos';
const attempts = new Map();

// Local backstop per process. Configure a shared rate limit at the edge as well.
function limit(key, maximum, seconds) {
  const now = Date.now();
  if (attempts.size >= 3000) {
    for (const [ip, value] of attempts) if (value.expires <= now) attempts.delete(ip);
  }
  let item = attempts.get(key);
  if (!item || item.expires <= now) {
    if (attempts.size >= 3000) throw new ClientError(429, 'Skúste to neskôr.');
    item = { count: 0, expires: now + seconds * 1000 };
    attempts.set(key, item);
  }
  if (++item.count > maximum) throw new ClientError(429, 'Príliš veľa pokusov. Skúste to o pár minút.');
}

function digest(value) {
  return createHash('sha256').update(value).digest();
}

function signature(token) {
  return createHmac('sha256', process.env.ARHOS_ADMIN_PASSWORD)
    .update('arhos-session-v1:' + token)
    .digest('hex');
}

function setCookie(res, token, lifetime) {
  res.setHeader(
    'Set-Cookie',
    cookie + '=' + token + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + lifetime,
  );
}

export function login(req, res) {
  const key =
    'login:' +
    (req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
  limit(key, 6, 300);
  const { password } = req.body;
  if (
    typeof password !== 'string' ||
    password.length > 512 ||
    !timingSafeEqual(digest(password), digest(process.env.ARHOS_ADMIN_PASSWORD))
  ) {
    throw new ClientError(401, 'Nesprávne heslo.');
  }
  attempts.delete(key);
  const token = Math.floor(Date.now() / 1000) + ttl + '.' + randomBytes(24).toString('hex');
  setCookie(res, token + '.' + signature(token), ttl);
}

export function logout(res) {
  setCookie(res, '', 0);
}

export function authorize(req, action) {
  const value = req.headers.cookie
    ?.split(/;\s*/)
    .find((pair) => pair.startsWith(cookie + '='))
    ?.slice(cookie.length + 1);
  const match = /^(\d{10})\.([0-9a-f]{48})\.([0-9a-f]{64})$/.exec(value || '');
  if (
    !match ||
    Number(match[1]) <= Math.floor(Date.now() / 1000) ||
    !timingSafeEqual(Buffer.from(match[3]), Buffer.from(signature(match[1] + '.' + match[2])))
  )
    throw new ClientError(401, 'Prihláste sa znova. Koncept zostal v tomto prehliadači.');
  limit(action + ':' + match[2], action === 'upload' ? 120 : action === 'publish' ? 8 : 45, 60);
}
