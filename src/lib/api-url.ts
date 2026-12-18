export function getApiBaseUrl(): string {
  const configured = process.env.API_URL;
  if (!configured) throw new Error('API_URL is not configured.');
  const normalized = /^https?:\/\//i.test(configured) ? configured : `http://${configured}`;
  return normalized.replace(/\/$/, '');
}
