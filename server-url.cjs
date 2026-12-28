const { parse: parseQuery } = require('node:querystring');

function parseRequestUrl(rawUrl) {
  const input = typeof rawUrl === 'string' && rawUrl.length > 0 ? rawUrl : '/';
  const parsed = new URL(input, 'http://localhost');
  const search = parsed.search || null;

  return {
    protocol: null,
    slashes: null,
    auth: null,
    host: null,
    port: null,
    hostname: null,
    hash: parsed.hash || null,
    search,
    query: parseQuery(search ? search.slice(1) : ''),
    pathname: parsed.pathname,
    path: `${parsed.pathname}${parsed.search}`,
    href: input,
  };
}

module.exports = { parseRequestUrl };
