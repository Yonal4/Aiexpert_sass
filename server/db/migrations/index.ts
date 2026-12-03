import firebaseBlueprint from '../../../firebase-blueprint.json' with { type: 'json' };
import firebaseConfig from '../../../firebase-applet-config.json' with { type: 'json' };
import { logger } from '../../lib/logger.ts';
import {
  migration001InitialFoundation,
  type MigrationDefinition,
} from './001_initial_foundation.ts';
import { migration002AuthAndSessions } from './002_auth_and_sessions.ts';

export const MIGRATIONS: MigrationDefinition[] = [
  migration001InitialFoundation,
  migration002AuthAndSessions,
];

export interface MigrationRunResult {
  projectId: string;
  firestoreDatabaseId: string;
  appliedVersions: string[];
  latestVersion: string;
}

export function getDatabaseMetadata() {
  const projectId = firebaseConfig.projectId || '';
  const firestoreDatabaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  const configured =
    Boolean(projectId) &&
    projectId !== 'remixed-project-id' &&
    firestoreDatabaseId !== 'remixed-firestore-database-id';

  return {
    provider: 'firestore' as const,
    configured,
    projectId: configured ? projectId : null,
    databaseId: configured ? firestoreDatabaseId : null,
  };
}

export function runSchemaMigrations(): MigrationRunResult {
  const dbMeta = getDatabaseMetadata();
  if (!dbMeta.configured || !dbMeta.projectId || !dbMeta.databaseId) {
    throw new Error(
      'Database is not provisioned. Run Firebase provisioning before running migrations.'
    );
  }

  const blueprintCollections = Object.keys(firebaseBlueprint.firestore || {});
  const seenVersions = new Set<string>();
  const appliedVersions: string[] = [];

  for (const migration of MIGRATIONS) {
    if (seenVersions.has(migration.version)) {
      throw new Error(`Duplicate migration version detected: ${migration.version}`);
    }
    seenVersions.add(migration.version);
    migration.verify(blueprintCollections);
    appliedVersions.push(migration.version);
  }

  logger.info('Schema migrations verified against blueprint', {
    projectId: dbMeta.projectId,
    databaseId: dbMeta.databaseId,
    appliedVersions,
  });

  return {
    projectId: dbMeta.projectId,
    firestoreDatabaseId: dbMeta.databaseId,
    appliedVersions,
    latestVersion: appliedVersions[appliedVersions.length - 1] || '000',
  };
}
