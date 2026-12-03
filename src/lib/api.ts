import type { AuthUser, UserSessionView } from '../types';

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    requestId?: string;
    details?: unknown;
  };
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly requestId?: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    code = 'API_ERROR',
    requestId?: string,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    provider: string;
    configured: boolean;
    projectId: string | null;
    databaseId: string | null;
  };
  migrations: {
    count: number;
    latestVersion: string | null;
  };
}

export interface SystemFoundationResponse {
  product: string;
  apiVersion: string;
  multiTenant: {
    isolationMode: string;
    tenantKey: string;
  };
  databaseConfigured: boolean;
  modules: Record<string, string>;
}

export interface AuthSessionResponse {
  user: AuthUser;
  session: {
    id: string;
    deviceLabel: string;
    createdAt: string;
    expiresAt: string;
  };
}

export interface AuthMeResponse {
  user: AuthUser;
  sessionId: string | null;
}

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

let sessionExpiredListener: (() => void) | null = null;

export function setSessionExpiredListener(listener: (() => void) | null): void {
  sessionExpiredListener = listener;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('X-Requested-With')) {
    headers.set('X-Requested-With', 'XMLHttpRequest');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    const errObj = (body as ApiErrorPayload | null)?.error;
    const errorCode = errObj?.code || 'HTTP_ERROR';
    if (response.status === 401 && errorCode === 'SESSION_EXPIRED' && sessionExpiredListener) {
      sessionExpiredListener();
    }
    throw new ApiClientError(
      errObj?.message || `Request failed with status ${response.status}`,
      response.status,
      errorCode,
      errObj?.requestId,
      errObj?.details
    );
  }

  return body as T;
}

export const apiClient = {
  getHealth: () => apiRequest<HealthResponse>('/api/health'),
  getSystemFoundation: () =>
    apiRequest<SystemFoundationResponse>('/api/v1/system/foundation'),

  auth: {
    createSession: (
      idToken: string,
      payload?: { deviceLabel?: string; ttlMs?: number }
    ) =>
      apiRequest<AuthSessionResponse>('/api/v1/auth/session', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload || {}),
      }),

    getMe: (idToken?: string) =>
      apiRequest<AuthMeResponse>('/api/v1/auth/me', {
        method: 'GET',
        headers: idToken
          ? {
              Authorization: `Bearer ${idToken}`,
            }
          : undefined,
      }),

    refreshVerification: (idToken: string) =>
      apiRequest<{ uid: string; emailVerified: boolean }>(
        '/api/v1/auth/refresh-verification',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      ),

    listSessions: () =>
      apiRequest<{ sessions: UserSessionView[] }>('/api/v1/auth/sessions', {
        method: 'GET',
      }),

    revokeSession: (sessionId: string) =>
      apiRequest<{ revoked: boolean; sessionId: string }>(
        `/api/v1/auth/sessions/${encodeURIComponent(sessionId)}/revoke`,
        {
          method: 'POST',
        }
      ),

    logout: () =>
      apiRequest<{ loggedOut: boolean }>('/api/v1/auth/logout', {
        method: 'POST',
      }),
  },
};
