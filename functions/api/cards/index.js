const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT id,name,target,count,created FROM cards ORDER BY created DESC').all();
  return json(results);
}

export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const name = clean(b.name, 20), target = clean(b.target, 60);
  if (!name || !target) return json({ error: '請填寫姓名與代禱對象' }, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO cards (id,name,target,count,created) VALUES (?,?,?,0,?)').bind(id, name, target, Date.now()).run();
  return json({ id });
}
