import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { attachFinalErrorHandlers, createApiApp } from './server/app.ts';
import { env } from './server/config/env.ts';
import { logger } from './server/lib/logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = createApiApp();
  attachFinalErrorHandlers(app);

  if (env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(env.PORT, '0.0.0.0', () => {
    logger.info('Specialist OS server listening', {
      port: env.PORT,
      environment: env.NODE_ENV,
    });
  });
}

startServer().catch((err) => {
  logger.error('Failed to start Specialist OS server', {
    message: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
