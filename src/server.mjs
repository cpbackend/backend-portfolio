import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import service from './service.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const index = await readFile(join(here, 'index.html'));

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    res.end();
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(index);
});

const port = service.port();
server.listen(port, '0.0.0.0', () => {
  console.log(`icy-cobalt-kraken web listening on 0.0.0.0:${port}`);
});
