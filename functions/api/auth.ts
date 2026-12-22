import {
  createSessionToken,
  isConfigured,
  json,
  verifyPasscode,
  type Env,
} from './_shared';

export const onRequestGet = async (ctx: { env: Env }) => {
  return json({
    configured: isConfigured(ctx.env),
    hasDatabase: Boolean(ctx.env.DB),
    hasPasscode: Boolean(ctx.env.SYNC_PASSCODE),
  });
};

export const onRequestPost = async (ctx: { request: Request; env: Env }) => {
  if (!isConfigured(ctx.env)) {
    return json(
      {
        error: 'Cloud sync is not configured yet on this deployment.',
        configured: false,
      },
      503
    );
  }

  let body: { passcode?: string } = {};
  try {
    body = (await ctx.request.json()) as { passcode?: string };
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  const ok = await verifyPasscode(body.passcode || '', ctx.env);
  if (!ok) {
    return json({ error: 'That passcode did not match.' }, 401);
  }

  const token = await createSessionToken(ctx.env);
  return json({ ok: true, token });
};
