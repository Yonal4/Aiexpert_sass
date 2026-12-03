import { Router } from 'express';
import { env } from '../config/env.ts';
import { getDatabaseMetadata, MIGRATIONS } from '../db/migrations/index.ts';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  const dbMeta = getDatabaseMetadata();
  const latestMigration = MIGRATIONS[MIGRATIONS.length - 1];

  res.status(200).json({
    status: 'ok',
    service: 'specialist-os-api',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      provider: dbMeta.provider,
      configured: dbMeta.configured,
      projectId: dbMeta.projectId,
      databaseId: dbMeta.databaseId,
    },
    migrations: {
      count: MIGRATIONS.length,
      latestVersion: latestMigration?.version ?? null,
    },
  });
});

healthRouter.get('/v1/system/foundation', (_req, res) => {
  const dbMeta = getDatabaseMetadata();

  res.status(200).json({
    product: 'Specialist OS',
    apiVersion: 'v1',
    multiTenant: {
      isolationMode: 'organization-scoped',
      tenantKey: 'organizationId',
    },
    databaseConfigured: dbMeta.configured,
    modules: {
      auth: 'pending',
      aiAgents: 'pending',
      workflows: 'pending',
      billing: 'pending',
      integrations: 'pending',
    },
  });
});
