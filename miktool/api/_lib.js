const crypto = require('crypto');

const sign = (v) =>
  crypto.createHmac('sha256', process.env.SESSION_SECRET || '').update(v).digest('hex');

exports.makeCookie = () => {
  const exp = String(Date.now() + 7 * 864e5);
  return `s=${exp}.${sign(exp)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`;
};

exports.isAuth = (req) => {
  const m = (req.headers.cookie || '').match(/(?:^|; )s=(\d+)\.([a-f0-9]+)/);
  if (!m || !process.env.SESSION_SECRET) return false;
  const a = Buffer.from(m[2]);
  const b = Buffer.from(sign(m[1]));
  return a.length === b.length && crypto.timingSafeEqual(a, b) && Date.now() < +m[1];
};

// RouterOS v7 REST API
exports.ros = async (method, path, body) => {
  const auth = Buffer.from(`${process.env.ROUTER_USER}:${process.env.ROUTER_PASS}`).toString('base64');
  let r;
  try {
    r = await fetch(process.env.ROUTER_URL.replace(/\/$/, '') + '/rest' + path, {
      method,
      headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    const c = e.cause ? (e.cause.code || e.cause.message) : e.message;
    throw new Error('Tidak bisa terhubung ke router: ' + c);
  }
  const t = await r.text();
  if (!r.ok) throw new Error(t || 'Router error ' + r.status);
  return t ? JSON.parse(t) : {};
};
