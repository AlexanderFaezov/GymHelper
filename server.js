const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const ROOT = path.resolve(__dirname, 'prototype');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};

// Extensions eligible for gzip/deflate compression
const COMPRESSIBLE_EXT = new Set(['.html', '.css', '.js', '.json', '.svg']);

// ==========================================================================
// DEVICE HUB — приём кадров от эмулятора/Arduino и раздача по WebSocket
// ==========================================================================

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const wsClients = new Set();
const hubStats = {
  frames: 0,
  rejected: 0,
  lastAt: 0,
  startedAt: Date.now(),
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function round(value, digits) {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
}

function normalizeFrame(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const emg = toNumber(raw.emg);
  if (emg === null) return null;

  const hr = toNumber(raw.hr);
  const quality = toNumber(raw.q !== undefined ? raw.q : raw.quality);
  const t = toNumber(raw.t);

  return {
    t: Math.round(t === null ? Date.now() : t),
    emg: round(clamp(emg, 0, 1), 3),
    hr: Math.round(clamp(hr === null ? 0 : hr, 0, 250)),
    q: round(clamp(quality === null ? 1 : quality, 0, 1), 2),
  };
}

function wsSend(socket, text) {
  const payload = Buffer.from(text, 'utf8');
  let header;

  if (payload.length < 126) {
    header = Buffer.from([0x81, payload.length]);
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(payload.length), 2);
  }

  try {
    socket.write(Buffer.concat([header, payload]));
  } catch (err) {
    wsClients.delete(socket);
  }
}

function broadcast(frame) {
  const text = JSON.stringify(frame);
  wsClients.forEach((socket) => wsSend(socket, text));
}

function readJsonBody(req, limit = 262144) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve(null);
      try {
        resolve(JSON.parse(text));
      } catch (err) {
        reject(Object.assign(new Error('Invalid JSON'), { statusCode: 400 }));
      }
    });

    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function handleDeviceApi(req, res, pathname) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return true;
  }

  if (pathname === '/device/frame' && req.method === 'POST') {
    try {
      const raw = await readJsonBody(req);
      const frame = normalizeFrame(raw);
      if (!frame) {
        hubStats.rejected += 1;
        sendJson(res, 400, { ok: false, error: 'Invalid frame: emg is required' });
        return true;
      }
      hubStats.frames += 1;
      hubStats.lastAt = Date.now();
      broadcast(frame);
      sendJson(res, 200, { ok: true, clients: wsClients.size, frames: hubStats.frames });
    } catch (err) {
      sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
    }
    return true;
  }

  if (pathname === '/device/frames' && req.method === 'POST') {
    try {
      const raw = await readJsonBody(req);
      const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.frames) ? raw.frames : null);
      if (!list) {
        sendJson(res, 400, { ok: false, error: 'Expected an array or {frames: []}' });
        return true;
      }

      let accepted = 0;
      list.slice(0, 200).forEach((item) => {
        const frame = normalizeFrame(item);
        if (!frame) {
          hubStats.rejected += 1;
          return;
        }
        accepted += 1;
        hubStats.frames += 1;
        hubStats.lastAt = Date.now();
        broadcast(frame);
      });

      sendJson(res, 200, { ok: true, accepted, clients: wsClients.size });
    } catch (err) {
      sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
    }
    return true;
  }

  if (pathname === '/device/status' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      clients: wsClients.size,
      frames: hubStats.frames,
      rejected: hubStats.rejected,
      lastAt: hubStats.lastAt,
      uptimeMs: Date.now() - hubStats.startedAt,
    });
    return true;
  }

  return false;
}

// ==========================================================================
// HTTP SERVER — статика прототипа + /device API
// ==========================================================================

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);

  handleDeviceApi(req, res, pathname).then((handled) => {
    if (handled) return;

    let reqPath = pathname;
    if (reqPath === '/') reqPath = '/index.html';

    const filePath = path.join(ROOT, reqPath);
    const relative = path.relative(ROOT, filePath);

    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      // Generate ETag from file size + mtime for conditional caching
      const etag = `"${stats.size.toString(16)}-${stats.mtimeMs.toString(16)}"`;

      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304);
        res.end();
        return;
      }

      const headers = {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, must-revalidate',
        'ETag': etag,
        'Vary': 'Accept-Encoding',
      };

      if (COMPRESSIBLE_EXT.has(ext)) {
        const acceptEncoding = (req.headers['accept-encoding'] || '').toLowerCase();

        if (acceptEncoding.includes('gzip')) {
          headers['Content-Encoding'] = 'gzip';
          res.writeHead(200, headers);
          fs.createReadStream(filePath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
          return;
        } else if (acceptEncoding.includes('deflate')) {
          headers['Content-Encoding'] = 'deflate';
          res.writeHead(200, headers);
          fs.createReadStream(filePath).pipe(zlib.createDeflate()).pipe(res);
          return;
        }
      }

      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    });
  }).catch((err) => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
    console.error('[device]', err);
  });
});

// ==========================================================================
// WEBSOCKET — ws://localhost:8080/device (без внешних зависимостей)
// ==========================================================================

server.on('upgrade', (req, socket) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname !== '/device') {
    socket.destroy();
    return;
  }

  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash('sha1')
    .update(key + WS_MAGIC)
    .digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n` +
    '\r\n'
  );

  socket.setNoDelay(true);
  wsClients.add(socket);

  socket.on('close', () => wsClients.delete(socket));
  socket.on('error', () => wsClients.delete(socket));
  socket.on('data', (buffer) => {
    if (!buffer || buffer.length === 0) return;
    const opcode = buffer[0] & 0x0f;
    if (opcode === 0x8) socket.end();
  });

  // Приветствие: клиент понимает, что мост жив, ещё до первого кадра
  wsSend(socket, JSON.stringify({ type: 'hello', version: 1, hz: 25 }));
});

server.listen(PORT, () => {
  console.log(`🌐 GymHelper prototype is live at http://localhost:${PORT}`);
  console.log(`   🔌 Device ingest: POST /device/frame, POST /device/frames`);
  console.log(`   📡 WebSocket: ws://localhost:${PORT}/device`);
  console.log(`   📊 Status: http://localhost:${PORT}/device/status`);
  console.log(`   ⚡ gzip compression enabled for HTML/CSS/JS/JSON/SVG`);
  console.log(`   📦 ETag conditional caching active`);
});
