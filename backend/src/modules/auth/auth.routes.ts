import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthedRequest } from '../../types/index.js';
import * as authService from './auth.service.js';
import { findUserByEmail, getPublicUser } from './auth.service.js';

export const authRouter = Router();

const signupSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8).max(200),
});

authRouter.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid request.' });
    return;
  }
  const { name, email, password } = parsed.data;
  const result = await authService.signup(name, email, password);
  res.status(201).json(result);
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password.' });
    return;
  }
  const { email, password } = parsed.data;
  const result = await authService.login(email, password);
  res.json(result);
});

const forgotSchema = z.object({ email: z.string().trim().email() });

authRouter.post('/forgot-password', (req, res) => {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email.' });
    return;
  }

  // No email provider configured in this phase. We still avoid leaking
  // whether the address is registered, and log a dev-only notice.
  const exists = Boolean(findUserByEmail(parsed.data.email));
  if (exists) {
    console.log(`[dev] Password reset requested for ${parsed.data.email} (no email provider configured).`);
  }
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: getPublicUser(req.userId!) });
});
