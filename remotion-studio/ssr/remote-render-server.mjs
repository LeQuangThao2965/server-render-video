#!/usr/bin/env node
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {requireReview} from './review.mjs';

const execFileAsync = promisify(execFile);
const PORT = Number(process.env.PORT ?? 8080);

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && req.url === '/render') {
    let body = '';
    for await (const chunk of req) body += chunk;
    try {
      const { composition = 'ShowcaseShort', inputProps = {} } = JSON.parse(body || '{}');
      requireReview(composition, JSON.stringify(inputProps), true);
      const outPath = `out/${composition}-${Date.now()}.mp4`;
      await execFileAsync('npx', [
        'remotion',
        'render',
        composition,
        outPath,
        `--props=${JSON.stringify(inputProps)}`,
      ]);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, outPath }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(err) }));
    }
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Remote Remotion SSR server listening on :${PORT}`);
});
