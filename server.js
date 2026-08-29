const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = 8080;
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

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';
  
  const filePath = path.join(ROOT, reqPath);
  
  if (!filePath.startsWith(ROOT)) {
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

    // Check If-None-Match for 304 Not Modified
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

    // Apply gzip/deflate compression for text-based resources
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

    // No compression — serve raw file
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`🌐 FitPulse Interactive Prototype is live at http://localhost:${PORT}`);
  console.log(`   ⚡ gzip compression enabled for HTML/CSS/JS/JSON/SVG`);
  console.log(`   📦 ETag conditional caching active`);
});
