// SPDX-License-Identifier: Apache-2.0
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { demo } from '../src/demo.js';

process.umask(0o077);
const session = '/' + randomBytes(24).toString('hex') + '/';
const assets = new Map([
  [session, ['text/html; charset=utf-8', 'index.html']],
  [session + 'lab.css', ['text/css', 'lab.css']],
  [session + 'messages.js', ['text/javascript', 'messages.js']],
  [session + 'lab.js', ['text/javascript', 'lab.js']],
  [session + 'art', ['image/jpeg', '../site/img/hero-ring.jpg']],
  [session + 'favicon.svg', ['image/svg+xml', '../site/favicon.svg']],
  [session + 'fonts/Manrope-Regular.ttf', ['font/ttf', '../site/fonts/Manrope-Regular.ttf']],
  [session + 'fonts/Manrope-SemiBold.ttf', ['font/ttf', '../site/fonts/Manrope-SemiBold.ttf']],
  [session + 'fonts/IBMPlexMono-Regular.ttf', ['font/ttf', '../site/fonts/IBMPlexMono-Regular.ttf']]
]);
let running = false;
const server = createServer(async (req, res) => {
  const host = '127.0.0.1:' + server.address().port;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  if (req.headers.host !== host) return res.writeHead(403).end();
  if (req.method === 'GET' && assets.has(req.url)) {
    const [type, file] = assets.get(req.url);
    try {
      const bytes = readFileSync(new URL(file, import.meta.url));
      return res.writeHead(200, { 'Content-Type': type }).end(bytes);
    } catch {
      return res.writeHead(404).end();
    }
  }
  if (req.method !== 'POST' || req.url !== session + 'run' ||
      req.headers.origin !== 'http://' + host || req.headers['x-cixp'] !== 'demo') {
    return res.writeHead(404).end();
  }
  if (running) return res.writeHead(409).end();
  running = true;
  try {
    const result = await demo();
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(result));
  } catch (error) {
    console.error(error.message);
    res.writeHead(500).end();
  } finally {
    running = false;
  }
});

server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + session;
  console.log(url);
  console.log('Press Ctrl+C to stop the local lab.');
  if (process.argv.includes('--no-open')) return;
  const command = { darwin: 'open', win32: 'explorer.exe', linux: 'xdg-open' }[process.platform];
  if (command) spawn(command, [url], { stdio: 'ignore' }).on('error', () => {
    console.log('Open the URL above in your browser.');
  });
});
