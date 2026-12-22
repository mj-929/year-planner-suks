import {
  extractBearer,
  getVaultId,
  isConfigured,
  json,
  verifySessionToken,
  type Env,
} from './_shared';

export const onRequestGet = async (ctx: { request: Request; env: Env }) => {
  if (!isConfigured(ctx.env) || !ctx.env.DB) {
    return json({ configured: false }, 503);
  }
  const token = extractBearer(ctx.request);
  if (!(await verifySessionToken(token, ctx.env))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const vaultId = getVaultId(ctx.env);
  const url = new URL(ctx.request.url);
  const idParam = url.searchParams.get('id');

  if (idParam) {
    const snap = await ctx.env.DB.prepare(
      'SELECT id, payload, revision, note, created_at FROM planner_snapshots WHERE vault_id = ? AND id = ?'
    )
      .bind(vaultId, Number(idParam))
      .first<{ id: number; payload: string; revision: number; note: string; created_at: string }>();
    if (!snap) return json({ error: 'Snapshot not found' }, 404);
    return json({
      id: snap.id,
      revision: snap.revision,
      note: snap.note,
      createdAt: snap.created_at,
      data: JSON.parse(snap.payload),
    });
  }

  const list = await ctx.env.DB.prepare(
    'SELECT id, revision, note, created_at FROM planner_snapshots WHERE vault_id = ? ORDER BY created_at DESC LIMIT 12'
  )
    .bind(vaultId)
    .all<{ id: number; revision: number; note: string; created_at: string }>();

  return json({ snapshots: list.results || [] });
};
