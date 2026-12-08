const { isAuth, ros } = require('./_lib');

const rand = (n, chars) =>
  Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

module.exports = async (req, res) => {
  if (!isAuth(req)) return res.status(401).json({ error: 'Unauthorized' });
  const a = req.query.a;
  const b = req.body || {};
  try {
    if (a === 'dash') {
      const [r, users, active] = await Promise.all([
        ros('GET', '/system/resource'),
        ros('GET', '/ip/hotspot/user'),
        ros('GET', '/ip/hotspot/active'),
      ]);
      return res.json({
        board: r['board-name'], version: r.version, uptime: r.uptime, cpu: r['cpu-load'],
        users: users.length, active: active.length,
      });
    }
    if (a === 'users') return res.json(await ros('GET', '/ip/hotspot/user'));
    if (a === 'active') return res.json(await ros('GET', '/ip/hotspot/active'));
    if (a === 'profiles') return res.json(await ros('GET', '/ip/hotspot/user/profile'));

    if (a === 'gen') {
      const qty = Math.min(Math.max(parseInt(b.qty) || 1, 1), 100);
      const len = Math.min(Math.max(parseInt(b.len) || 5, 4), 12);
      const prefix = String(b.prefix || '').slice(0, 8);
      const same = b.mode === 'same'; // user = password
      const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
      const list = Array.from({ length: qty }, () => {
        const name = prefix + rand(len, chars);
        return { name, password: same ? name : rand(len, chars) };
      });
      for (let i = 0; i < list.length; i += 10) {
        await Promise.all(list.slice(i, i + 10).map((v) => {
          const body = { name: v.name, password: v.password, profile: b.profile || 'default' };
          if (b.limitUptime) body['limit-uptime'] = b.limitUptime;
          if (b.comment) body.comment = b.comment;
          return ros('PUT', '/ip/hotspot/user', body);
        }));
      }
      return res.json({ ok: true, vouchers: list });
    }
    if (a === 'del' && req.method === 'POST') {
      await ros('DELETE', '/ip/hotspot/user/' + encodeURIComponent(b.id));
      return res.json({ ok: true });
    }
    if (a === 'kick' && req.method === 'POST') {
      await ros('DELETE', '/ip/hotspot/active/' + encodeURIComponent(b.id));
      return res.json({ ok: true });
    }
    res.status(400).json({ error: 'Aksi tidak dikenal' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
