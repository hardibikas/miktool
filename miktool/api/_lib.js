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

// Koneksi via RouterOS API (sama seperti Mikhmon), bisa untuk v6 dan v7
const { RouterOSAPI } = require('node-routeros');

exports.ros = async (method, path, body) => {
  const conn = new RouterOSAPI({
    host: process.env.ROUTER_HOST,
    port: parseInt(process.env.ROUTER_PORT) || 8728,
    user: process.env.ROUTER_USER,
    password: process.env.ROUTER_PASS,
    timeout: 8,
  });
  conn.on('error', () => {});

  let cmd, args = [];
  if (method === 'GET') cmd = path + '/print';
  else if (method === 'PUT') {
    cmd = path + '/add';
    args = Object.entries(body || {}).map(([k, v]) => `=${k}=${v}`);
  } else {
    const i = path.lastIndexOf('/');
    cmd = path.slice(0, i) + '/remove';
    args = ['=.id=' + decodeURIComponent(path.slice(i + 1))];
  }

  try {
    await conn.connect();
  } catch (e) {
    throw new Error('Tidak bisa terhubung ke router: ' + (e.errno || e.code || e.message));
  }
  try {
    return await conn.write([cmd, ...args]);
  } finally {
    try { conn.close(); } catch (_) {}
  }
};
