import { Router } from 'express';
import { authRouter } from './auth.ts';
import { healthRouter } from './health.ts';

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
