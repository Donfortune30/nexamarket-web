const { createServer } = require('node:http');
const { parseRequestUrl } = require('./server-url.cjs');
const next = require('next');

const port = Number.parseInt(process.env.PORT || '10000', 10);
const hostname = '0.0.0.0';
const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

app.prepare()
  .then(() => {
    const server = createServer((req, res) => {
      handle(req, res, parseRequestUrl(req.url));
    });

    // Keep the connection alive longer than Render's edge proxy timeout.
    server.keepAliveTimeout = 120_000;
    server.headersTimeout = 125_000;

    server.listen(port, hostname, () => {
      console.log(`NexaMarket web listening on http://${hostname}:${port}`);
    });

    server.on('error', (error) => {
      console.error('NexaMarket HTTP server error:', error);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error('Unable to prepare Next.js application:', error);
    process.exit(1);
  });
