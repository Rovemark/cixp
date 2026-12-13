// SPDX-License-Identifier: Apache-2.0
import { createServer } from 'node:http';
import { once } from 'node:events';
import { protocol } from './unit.js';

export { Store } from './store.js';
export { experiment, verifyUnit, protocol } from './unit.js';

const host = '127.0.0.1';
const path = '/v1/units';
const maxBytes = 256 * 1024;

function checkPort(port, minimum) {
  if (!Number.isInteger(port) || port < minimum || port > 65535) throw Error('Invalid port');
}

export async function serve(store, port = 0) {
  checkPort(port, 0);
  const server = createServer({ requestTimeout: 5000, headersTimeout: 5000 }, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    if (req.headers.host !== host + ':' + server.address().port || req.headers.origin ||
        req.method !== 'GET' || req.url !== path) {
      res.writeHead(404).end('{}');
      return;
    }
    try {
      res.end(JSON.stringify({ protocol, units: store.snapshot() }));
    } catch {
      res.writeHead(500).end('{}');
    }
  });
  server.maxConnections = 16;
  server.listen(port, host);
  await once(server, 'listening');
  return server;
}

export async function sync(store, port) {
  checkPort(port, 1);
  const response = await fetch('http://' + host + ':' + port + path, {
    redirect: 'error', signal: AbortSignal.timeout(5000)
  });
  if (!response.ok || !response.body) throw Error('Peer snapshot unavailable');
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > maxBytes) throw Error('Peer snapshot too large');
    chunks.push(chunk);
  }
  const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (data?.protocol !== protocol) throw Error('Incompatible peer protocol');
  return store.merge(data.units);
}
