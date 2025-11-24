import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { signAccessToken } from '../utils/jwt';
import { authenticate } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.nativeEnum(UserRole),
  displayName: z.string().min(2),
  phone: z.string().optional(),
  locale: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const toPublicUser = (user: {
  id: string;
  email: string;
  role: UserRole;
  displayName: string | null;
  phone: string | null;
  locale: string | null;
}) => ({
  id: user.id,
  email: user.email,
  role: user.role,
  displayName: user.displayName,
  phone: user.phone,
  locale: user.locale,
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { email, password, role, displayName, phone, locale } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'Email already in use' });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
      displayName,
      phone: phone ?? null,
      locale: locale ?? 'en',
    },
  });

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    displayName: user.displayName,
  });

  return res.status(201).json({ token, user: toPublicUser(user) });
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const match = await comparePassword(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    displayName: user.displayName,
  });

  return res.json({ token, user: toPublicUser(user) });
});

router.get('/me', authenticate, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  return res.json({ user: toPublicUser(user) });
});

export const authRouter = router;


