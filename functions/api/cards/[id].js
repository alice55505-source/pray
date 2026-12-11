import { ensure, json, clean } from '../../_lib/db.js';

// PATCH body: {delta:1|-1} 調整次數，或 {name,target} 編輯
export async function onRequestPatch({ request, env, params }) {
  await ensure(env);
  const b = await request.json().catch(() => ({}));
  if (b.delta === 1 || b.delta === -1) {
    await env.DB.prepare('UPDATE cards SET count = MAX(0, count + ?) WHERE id = ?').bind(b.delta, params.id).run();
    const row = await env.DB.prepare('SELECT count FROM cards WHERE id = ?').bind(params.id).first();
    return row ? json(row) : json({ error: '找不到小卡' }, 404);
  }
  const name = clean(b.name, 20), target = clean(b.target, 60);
  if (!name || !target) return json({ error: '請填寫姓名與代禱對象' }, 400);
  await env.DB.prepare('UPDATE cards SET name = ?, target = ? WHERE id = ?').bind(name, target, params.id).run();
  return json({ ok: true });
}

export async function onRequestDelete({ env, params }) {
  await ensure(env);
  await env.DB.prepare('DELETE FROM cards WHERE id = ?').bind(params.id).run();
  return json({ ok: true });
}
