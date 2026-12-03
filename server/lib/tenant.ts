import { TenantIsolationError, ValidationError } from './errors.ts';

export type OrganizationRole = 'admin' | 'specialist' | 'member';

export interface TenantContext {
  organizationId: string;
  userId: string;
  role: OrganizationRole;
}

const VALID_TENANT_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function assertValidTenantId(id: string, fieldName = 'organizationId'): string {
  if (!id || !VALID_TENANT_ID_REGEX.test(id)) {
    throw new ValidationError(`Invalid ${fieldName} format`);
  }
  return id;
}

export function assertOrganizationAccess(
  context: TenantContext,
  targetOrganizationId: string
): void {
  assertValidTenantId(context.organizationId, 'context.organizationId');
  assertValidTenantId(targetOrganizationId, 'targetOrganizationId');

  if (context.organizationId !== targetOrganizationId) {
    throw new TenantIsolationError(
      'Access denied: resource belongs to a different organization'
    );
  }
}

export function scopeRecordToOrganization<T extends Record<string, unknown>>(
  context: TenantContext,
  record: T
): T & { organizationId: string } {
  assertValidTenantId(context.organizationId);
  return {
    ...record,
    organizationId: context.organizationId,
  };
}
