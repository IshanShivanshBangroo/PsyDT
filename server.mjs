import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildClientConfig, generateModuleResponse } from './lib/coach.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');
const port = Number(process.env.PORT || 8788);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    ...headers
  });
  res.end(body);
}

async function serveFile(req, res) {
  let reqPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (reqPath === '/') reqPath = '/index.html';
  const safePath = path.normalize(reqPath).replace(/^\.+/, '');
  const fullPath = path.join(publicDir, safePath);
  if (!fullPath.startsWith(publicDir)) return send(res, 403, 'Forbidden');
  try {
    const st = await stat(fullPath);
    if (st.isDirectory()) return serveFile({ ...req, url: `${req.url}/index.html` }, res);
    const data = await readFile(fullPath);
    const ext = path.extname(fullPath);
    send(res, 200, data, { 'Content-Type': mime[ext] || 'application/octet-stream' });
  } catch {
    send(res, 404, 'Not found');
  }
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString('utf8');
  return body ? JSON.parse(body) : {};
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (req.method === 'GET' && url.pathname === '/api/config') {
    return send(res, 200, JSON.stringify(buildClientConfig(), null, 2), { 'Content-Type': 'application/json; charset=utf-8' });
  }

  if (req.method === 'POST' && url.pathname === '/api/coach') {
    try {
      const payload = await readJson(req);
      const response = await generateModuleResponse({
        moduleId: payload?.moduleId,
        payload,
        apiKey: process.env.OPENAI_API_KEY
      });
      return send(res, 200, JSON.stringify(response, null, 2), { 'Content-Type': 'application/json; charset=utf-8' });
    } catch (error) {
      return send(res, 500, JSON.stringify({ ok: false, error: String(error?.message || error) }), { 'Content-Type': 'application/json; charset=utf-8' });
    }
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const provider = process.env.OPENAI_API_KEY ? 'openai' : 'fallback';
    return send(res, 200, JSON.stringify({ ok: true, provider }), { 'Content-Type': 'application/json; charset=utf-8' });
  }

  return serveFile(req, res);
});

server.listen(port, () => {
  console.log(`Inner Voice Coach Pilot running on http://localhost:${port}`);
});
