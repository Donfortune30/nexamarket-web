export function getApiBaseUrl(): string {
  const configured = process.env.API_URL?.trim();
  if (!configured) throw new Error('API_URL is not configured.');

  const withProtocol = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`;
  const parsed = new URL(withProtocol);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('API_URL must use HTTP or HTTPS.');
  }

  // Accept either the API origin or a commonly pasted API health/base URL.
  // Callers append their own /api/v1/... route.
  let pathname = parsed.pathname.replace(/\/+$/, '');
  pathname = pathname.replace(/\/api\/v1(?:\/health)?$/i, '');
  pathname = pathname.replace(/\/api$/i, '');
  pathname = pathname.replace(/\/health$/i, '');

  return `${parsed.origin}${pathname}`.replace(/\/$/, '');
}
