import { json } from './_shared';

interface CfRequest extends Request {
  cf?: {
    city?: string;
    country?: string;
    region?: string;
    latitude?: string | number;
    longitude?: string | number;
    timezone?: string;
  };
}

/**
 * Returns the visitor's approximate city/coordinates/timezone from Cloudflare's
 * edge headers (request.cf). Zero browser GPS prompt, zero external IP API,
 * nothing stored. Gracefully defaults to Sheffield, UK when unavailable.
 */
export const onRequestGet = async (ctx: { request: CfRequest }) => {
  const cf = ctx.request.cf;
  const lat = cf?.latitude !== undefined ? Number(cf.latitude) : NaN;
  const lon = cf?.longitude !== undefined ? Number(cf.longitude) : NaN;

  if (!cf || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return json({
      city: 'Sheffield',
      country: 'GB',
      lat: 53.3811,
      lon: -1.4701,
      timezone: 'Europe/London',
      source: 'default',
    });
  }

  return json({
    city: cf.city || cf.region || cf.country || 'Sheffield',
    country: cf.country || 'GB',
    lat,
    lon,
    timezone: cf.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London',
    source: 'cloudflare-edge',
  });
};
