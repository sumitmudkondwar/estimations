import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { createApp, projectRoot } from './app.js';

const app = createApp();
const dev = process.argv.includes('--dev');
if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  const client = path.join(projectRoot, 'build/client');
  if (!existsSync(path.join(client, 'index.html'))) {
    console.error('Frontend build missing. Run npm run build first.');
    process.exit(1);
  }
  app.use(express.static(client));
}
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '127.0.0.1';
const server = app.listen(port, host, () => console.log(`Estimating Tool (${dev ? 'development' : 'production'}): http://${host}:${port}`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
