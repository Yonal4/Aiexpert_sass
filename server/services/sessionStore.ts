import crypto from 'node:crypto';
import { generateSecureToken, hashToken } from '../lib/crypto.ts';
import { ForbiddenError, NotFoundError } from '../lib/errors.ts';

export interface ServerSessionRecord {
  id: string;
  tokenHash: string;
  userId: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  authProvider: string;
  deviceLabel: string;
  createdAt: number;
  lastActiveAt: number;
  expiresAt: number;
  revokedAt: number | null;
}

export interface SessionPublicView {
  id: string;
  deviceLabel: string;
  status: 'active' | 'revoked' | 'expired';
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent?: boolean;
}

export type SessionVerificationResult =
  | { status: 'valid'; session: ServerSessionRecord }
  | { status: 'expired'; session: ServerSessionRecord }
  | { status: 'revoked' | 'invalid' };

const DEFAULT_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

class InMemorySessionStore {
  private readonly sessionsById = new Map<string, ServerSessionRecord>();
  private readonly sessionIdByTokenHash = new Map<string, string>();

  createSession(params: {
    userId: string;
    email: string;
    emailVerified: boolean;
    displayName: string;
    authProvider: string;
    deviceLabel: string;
    ttlMs?: number;
  }): { rawToken: string; session: ServerSessionRecord } {
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const id = `sess_${generateSecureToken(12)}`;
    const now = Date.now();
    const ttlMs = params.ttlMs ?? DEFAULT_SESSION_TTL_MS;

    const session: ServerSessionRecord = {
      id,
      tokenHash,
      userId: params.userId,
      email: params.email,
      emailVerified: params.emailVerified,
      displayName: params.displayName,
      authProvider: params.authProvider,
      deviceLabel: params.deviceLabel,
      createdAt: now,
      lastActiveAt: now,
      expiresAt: now + ttlMs,
      revokedAt: null,
    };

    this.sessionsById.set(id, session);
    this.sessionIdByTokenHash.set(tokenHash, id);

    return { rawToken, session };
  }

  verifySessionToken(rawToken: string, now = Date.now()): SessionVerificationResult {
    const tokenHash = hashToken(rawToken);
    const sessionId = this.sessionIdByTokenHash.get(tokenHash);
    if (!sessionId) {
      return { status: 'invalid' };
    }

    const session = this.sessionsById.get(sessionId);
    if (!session) {
      return { status: 'invalid' };
    }

    const expectedBuf = Buffer.from(session.tokenHash, 'hex');
    const actualBuf = Buffer.from(tokenHash, 'hex');
    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      return { status: 'invalid' };
    }

    if (session.revokedAt !== null) {
      return { status: 'revoked' };
    }

    if (now >= session.expiresAt) {
      return { status: 'expired', session };
    }

    session.lastActiveAt = now;
    return { status: 'valid', session };
  }

  updateVerificationStatus(sessionId: string, emailVerified: boolean): void {
    const session = this.sessionsById.get(sessionId);
    if (session) {
      session.emailVerified = emailVerified;
      session.lastActiveAt = Date.now();
    }
  }

  listUserSessions(userId: string, currentSessionId?: string): SessionPublicView[] {
    const now = Date.now();
    const list: SessionPublicView[] = [];

    for (const session of this.sessionsById.values()) {
      if (session.userId !== userId) continue;
      const status: 'active' | 'revoked' | 'expired' =
        session.revokedAt !== null
          ? 'revoked'
          : now >= session.expiresAt
          ? 'expired'
          : 'active';

      list.push({
        id: session.id,
        deviceLabel: session.deviceLabel,
        status,
        createdAt: new Date(session.createdAt).toISOString(),
        lastActiveAt: new Date(session.lastActiveAt).toISOString(),
        expiresAt: new Date(session.expiresAt).toISOString(),
        isCurrent: session.id === currentSessionId,
      });
    }

    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  revokeSessionById(sessionId: string, requestingUserId: string): ServerSessionRecord {
    const session = this.sessionsById.get(sessionId);
    if (!session) {
      throw new NotFoundError('Session not found');
    }
    if (session.userId !== requestingUserId) {
      throw new ForbiddenError('Cannot revoke another user session');
    }
    if (session.revokedAt === null) {
      session.revokedAt = Date.now();
    }
    return session;
  }

  revokeByRawToken(rawToken: string): void {
    const tokenHash = hashToken(rawToken);
    const sessionId = this.sessionIdByTokenHash.get(tokenHash);
    if (!sessionId) return;
    const session = this.sessionsById.get(sessionId);
    if (session && session.revokedAt === null) {
      session.revokedAt = Date.now();
    }
  }

  clearAllForTesting(): void {
    this.sessionsById.clear();
    this.sessionIdByTokenHash.clear();
  }
}

export const sessionStore = new InMemorySessionStore();
