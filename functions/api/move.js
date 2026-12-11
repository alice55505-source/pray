import { ensure, json, clean, ROLES } from '../_lib/db.js';

// 把某人（name + 原分區）的所有代禱對象移到另一區
export async function onRequestPost({ request, env }) {
  await ensure(env);
  const b = await request.json().catch(() => ({}));
  const name = clean(b.name, 20);
  if (!name || !ROLES.includes(b.from) || !ROLES.includes(b.to)) return json({ error: '資料不完整' }, 400);
  const r = await env.DB.prepare('UPDATE cards SET role = ? WHERE name = ? AND role = ?').bind(b.to, name, b.from).run();
  return json({ moved: r.meta.changes });
}
