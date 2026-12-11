import { ensure, json, clean, ROLES } from '../../_lib/db.js';

export async function onRequestGet({ env }) {
  await ensure(env);
  const { results } = await env.DB.prepare('SELECT id,name,target,count,created,role FROM cards ORDER BY created DESC').all();
  return json(results);
}

export async function onRequestPost({ request, env }) {
  await ensure(env);
  const b = await request.json().catch(() => ({}));
  const name = clean(b.name, 20), target = clean(b.target, 60);
  const role = ROLES.includes(b.role) ? b.role : 'youth';
  if (!name || !target) return json({ error: '請填寫姓名與代禱對象' }, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO cards (id,name,target,count,created,role) VALUES (?,?,?,0,?,?)').bind(id, name, target, Date.now(), role).run();
  return json({ id });
}
