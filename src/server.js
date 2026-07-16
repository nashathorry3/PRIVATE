'use strict';

const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./db');
const { Store, ApiError } = require('./store');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new ApiError(413, 'request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new ApiError(400, 'invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let filePath = path.normalize(path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    json(res, 403, { error: 'forbidden' });
    return;
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

// route table: [method, regexp, handler(store, params, body, query), status?]
const routes = [
  ['GET', /^\/api\/dashboard$/, (s) => s.dashboard()],

  ['GET', /^\/api\/products$/, (s) => s.listProducts()],
  ['POST', /^\/api\/products$/, (s, p, body) => s.createProduct(body), 201],
  ['GET', /^\/api\/products\/(\d+)$/, (s, p) => s.getProduct(Number(p[0]))],
  ['PUT', /^\/api\/products\/(\d+)$/, (s, p, body) => s.updateProduct(Number(p[0]), body)],
  ['DELETE', /^\/api\/products\/(\d+)$/, (s, p) => s.deleteProduct(Number(p[0]))],

  ['GET', /^\/api\/locations$/, (s) => s.listLocations()],
  ['POST', /^\/api\/locations$/, (s, p, body) => s.createLocation(body), 201],
  ['DELETE', /^\/api\/locations\/(\d+)$/, (s, p) => s.deleteLocation(Number(p[0]))],

  ['GET', /^\/api\/inventory$/, (s) => s.listInventory()],
  ['GET', /^\/api\/inventory\/low-stock$/, (s) => s.lowStock()],
  ['POST', /^\/api\/inventory\/receive$/, (s, p, body) => s.receive(body)],
  ['POST', /^\/api\/inventory\/transfer$/, (s, p, body) => s.transfer(body)],
  ['POST', /^\/api\/inventory\/adjust$/, (s, p, body) => s.adjust(body)],

  ['GET', /^\/api\/orders$/, (s) => s.listOrders()],
  ['POST', /^\/api\/orders$/, (s, p, body) => s.createOrder(body), 201],
  ['GET', /^\/api\/orders\/(\d+)$/, (s, p) => s.getOrder(Number(p[0]))],
  ['POST', /^\/api\/orders\/(\d+)\/ship$/, (s, p) => s.shipOrder(Number(p[0]))],
  ['POST', /^\/api\/orders\/(\d+)\/cancel$/, (s, p) => s.cancelOrder(Number(p[0]))],

  ['GET', /^\/api\/transactions$/, (s, p, body, query) => {
    const limit = Math.min(Math.max(Number(query.get('limit')) || 100, 1), 500);
    return s.listTransactions(limit);
  }],
];

function createServer(store) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    if (!url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        json(res, 405, { error: 'method not allowed' });
        return;
      }
      serveStatic(req, res);
      return;
    }
    try {
      for (const [method, pattern, handler, status] of routes) {
        if (req.method !== method) continue;
        const match = url.pathname.match(pattern);
        if (!match) continue;
        const body = (method === 'POST' || method === 'PUT') ? await readBody(req) : {};
        const result = handler(store, match.slice(1), body, url.searchParams);
        json(res, status || 200, result);
        return;
      }
      json(res, 404, { error: 'not found' });
    } catch (err) {
      if (err instanceof ApiError) {
        json(res, err.status, { error: err.message });
      } else {
        console.error(err);
        json(res, 500, { error: 'internal server error' });
      }
    }
  });
}

if (require.main === module) {
  const db = open();
  const store = new Store(db);
  const port = Number(process.env.PORT) || 3000;
  createServer(store).listen(port, () => {
    console.log(`Warehouse management app listening on http://localhost:${port}`);
  });
}

module.exports = { createServer };
