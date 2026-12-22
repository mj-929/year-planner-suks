import {
  extractBearer,
  getVaultId,
  isConfigured,
  json,
  mergeBySection,
  verifySessionToken,
  type Env,
} from './_shared';

interface StateRow {
  id: string;
  payload: string;
  section_versions: string;
  revision: number;
  updated_at: string;
  updated_by: string;
}

export const onRequestGet = async (ctx: { request: Request; env: Env }) => {
  if (!isConfigured(ctx.env) || !ctx.env.DB) {
    return json({ configured: false }, 503);
  }
  const token = extractBearer(ctx.request);
  if (!(await verifySessionToken(token, ctx.env))) {
    return json({ error: 'Sign in with your passcode to sync.' }, 401);
  }

  const vaultId = getVaultId(ctx.env);
  const row = await ctx.env.DB.prepare(
    'SELECT id, payload, section_versions, revision, updated_at, updated_by FROM planner_state WHERE id = ?'
  )
    .bind(vaultId)
    .first<StateRow>();

  if (!row) {
    return json({ empty: true, revision: 0, updatedAt: null, data: null, sectionVersions: {} });
  }

  return json({
    empty: false,
    revision: row.revision,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
    data: JSON.parse(row.payload),
    sectionVersions: JSON.parse(row.section_versions || '{}'),
  });
};

export const onRequestPost = async (ctx: { request: Request; env: Env }) => {
  if (!isConfigured(ctx.env) || !ctx.env.DB) {
    return json({ configured: false }, 503);
  }
  const token = extractBearer(ctx.request);
  if (!(await verifySessionToken(token, ctx.env))) {
    return json({ error: 'Sign in with your passcode to sync.' }, 401);
  }

  let body: {
    data?: Record<string, unknown>;
    sectionVersions?: Record<string, string>;
    deviceName?: string;
    note?: string;
  } = {};
  try {
    body = (await ctx.request.json()) as typeof body;
  } catch {
    return json({ error: 'Invalid JSON payload.' }, 400);
  }

  if (!body.data || typeof body.data !== 'object') {
    return json({ error: 'Missing planner data.' }, 400);
  }

  const vaultId = getVaultId(ctx.env);
  const existing = await ctx.env.DB.prepare(
    'SELECT id, payload, section_versions, revision, updated_at, updated_by FROM planner_state WHERE id = ?'
  )
    .bind(vaultId)
    .first<StateRow>();

  const now = new Date().toISOString();
  const deviceName = (body.deviceName || 'device').slice(0, 48);

  if (!existing) {
    const payloadStr = JSON.stringify(body.data);
    const versionsStr = JSON.stringify(body.sectionVersions || {});
    await ctx.env.DB.prepare(
      `INSERT INTO planner_state (id, payload, section_versions, revision, updated_at, updated_by)
       VALUES (?, ?, ?, 1, ?, ?)`
    )
      .bind(vaultId, payloadStr, versionsStr, now, deviceName)
      .run();

    await ctx.env.DB.prepare(
      `INSERT INTO planner_snapshots (vault_id, payload, revision, note, created_at)
       VALUES (?, ?, 1, ?, ?)`
    )
      .bind(vaultId, payloadStr, body.note || 'initial', now)
      .run();

    return json({
      ok: true,
      revision: 1,
      updatedAt: now,
      data: body.data,
      sectionVersions: body.sectionVersions || {},
    });
  }

  const existingData = JSON.parse(existing.payload) as Record<string, unknown>;
  const existingVersions = JSON.parse(existing.section_versions || '{}') as Record<string, string>;
  const { merged, versions, changedFromExisting } = mergeBySection(
    existingData,
    existingVersions,
    body.data,
    body.sectionVersions || {}
  );

  const nextRev = changedFromExisting ? existing.revision + 1 : existing.revision;
  const payloadStr = JSON.stringify(merged);
  const versionsStr = JSON.stringify(versions);

  if (changedFromExisting) {
    await ctx.env.DB.prepare(
      `UPDATE planner_state
       SET payload = ?, section_versions = ?, revision = ?, updated_at = ?, updated_by = ?
       WHERE id = ?`
    )
      .bind(payloadStr, versionsStr, nextRev, now, deviceName, vaultId)
      .run();

    // Save a rolling safety snapshot every 5 revisions or when explicitly noted
    if (nextRev % 5 === 0 || body.note === 'manual') {
      await ctx.env.DB.prepare(
        `INSERT INTO planner_snapshots (vault_id, payload, revision, note, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
        .bind(vaultId, payloadStr, nextRev, body.note || 'auto', now)
        .run();

      // Keep the most recent 12 snapshots so free tier stays spotless
      await ctx.env.DB.prepare(
        `DELETE FROM planner_snapshots
         WHERE vault_id = ? AND id NOT IN (
           SELECT id FROM planner_snapshots
           WHERE vault_id = ?
           ORDER BY created_at DESC
           LIMIT 12
         )`
      )
        .bind(vaultId, vaultId)
        .run();
    }
  }

  return json({
    ok: true,
    revision: nextRev,
    updatedAt: changedFromExisting ? now : existing.updated_at,
    data: merged,
    sectionVersions: versions,
  });
};
