import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  loginHandler,
  meHandler,
  refreshHandler,
  registerHandler,
  updateProfileHandler,
} from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', registerHandler);
authRouter.post('/login', loginHandler);
authRouter.post('/refresh', refreshHandler);
authRouter.get('/me', requireAuth, meHandler);
authRouter.patch('/profile', requireAuth, updateProfileHandler);
