const { makeCookie } = require('./_lib');

module.exports = (req, res) => {
  const { user, pass } = req.body || {};
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS && pass) {
    res.setHeader('Set-Cookie', makeCookie());
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Username atau password salah' });
};
