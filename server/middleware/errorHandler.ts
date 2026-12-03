import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';
import { AppError, NotFoundError } from '../lib/errors.ts';
import { logger } from '../lib/logger.ts';
import type { RequestWithId } from './requestLogger.ts';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`API route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  req: RequestWithId,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId || 'unknown';

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', {
        requestId,
        code: err.code,
        message: err.message,
      });
    } else {
      logger.warn('Client request error', {
        requestId,
        code: err.code,
        statusCode: err.statusCode,
        message: err.message,
      });
    }

    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        requestId,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  const unexpectedMessage =
    err instanceof Error ? err.message : 'Unexpected server error';

  logger.error('Unhandled server exception', {
    requestId,
    message: unexpectedMessage,
    ...(env.NODE_ENV === 'development' && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : unexpectedMessage,
      requestId,
    },
  });
}
