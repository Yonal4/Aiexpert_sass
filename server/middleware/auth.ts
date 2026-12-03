import type { NextFunction, Request, Response } from 'express';
import { verifySignedSessionCookieValue } from '../lib/crypto.ts';
import { AppError, ForbiddenError, UnauthorizedError } from '../lib/errors.ts';
import { verifyFirebaseIdToken } from '../lib/firebase-admin.ts';
import { sessionStore } from '../services/sessionStore.ts';

export const SESSION_COOKIE_NAME = 'sos_session';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  authProvider: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
  authSessionId?: string;
}

export class SessionExpiredError extends AppError {
  constructor(message = 'Your session has expired. Please sign in again.') {
    super(message, 401, 'SESSION_EXPIRED');
  }
}

export function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(rawValue);
    }
  }
  return cookies;
}

function assertCsrfHeaderForCookieMutation(req: Request): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return;
  }

  const requestedWith = req.header('x-requested-with');
  if (requestedWith === 'XMLHttpRequest') {
    return;
  }

  const origin = req.header('origin');
  const host = req.header('x-forwarded-host') || req.header('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return;
      }
    } catch {
      // Ignore malformed origin; fall through to ForbiddenError
    }
  }

  throw new ForbiddenError('CSRF validation failed for cookie-authenticated request');
}

export async function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookies = parseCookieHeader(req.header('cookie'));
    const signedCookie = cookies[SESSION_COOKIE_NAME];

    if (signedCookie) {
      const rawToken = verifySignedSessionCookieValue(signedCookie);
      if (!rawToken) {
        throw new UnauthorizedError('Invalid session cookie');
      }

      assertCsrfHeaderForCookieMutation(req);

      const verification = sessionStore.verifySessionToken(rawToken);
      if (verification.status === 'expired') {
        throw new SessionExpiredError();
      }
      if (verification.status !== 'valid') {
        throw new UnauthorizedError('Session is invalid or revoked');
      }

      req.authUser = {
        uid: verification.session.userId,
        email: verification.session.email,
        emailVerified: verification.session.emailVerified,
        displayName: verification.session.displayName,
        authProvider: verification.session.authProvider,
      };
      req.authSessionId = verification.session.id;
      next();
      return;
    }

    const authHeader = req.header('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const idToken = authHeader.slice('Bearer '.length).trim();
      if (!idToken) {
        throw new UnauthorizedError('Missing bearer token');
      }

      const decoded = await verifyFirebaseIdToken(idToken);
      req.authUser = {
        uid: decoded.uid,
        email: decoded.email || '',
        emailVerified: Boolean(decoded.email_verified),
        displayName: (decoded.name as string | undefined) || decoded.email || 'User',
        authProvider: decoded.firebase?.sign_in_provider || 'password',
      };
      next();
      return;
    }

    throw new UnauthorizedError('Authentication required');
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new UnauthorizedError('Invalid or expired authentication credentials'));
  }
}

export function requireVerifiedEmail(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.authUser?.emailVerified) {
    next(new ForbiddenError('Email verification is required before accessing this resource'));
    return;
  }
  next();
}
