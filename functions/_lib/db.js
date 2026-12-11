let ready = false;
// 第一次請求時補上 role 欄位（舊資料預設為得少）
export async function ensure(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY, name TEXT NOT NULL, target TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)').run();
  try { await env.DB.prepare("ALTER TABLE cards ADD COLUMN role TEXT NOT NULL DEFAULT 'youth'").run(); }
  catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; }
  ready = true;
}
export const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export const clean = (v, max) => String(v ?? '').trim().slice(0, max);
export const ROLES = ['youth', 'adult'];
