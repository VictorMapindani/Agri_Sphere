import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { hashPassword, verifyPassword } from '../utils/password';
import { signAccessToken } from '../utils/jwt';
import { requireAuth } from '../middleware/auth';

const router = Router();

const dealerProfileSchema = z.object({
  shopName: z.string().min(2),
  address: z.string().min(2),
  lat: z.number().refine((value) => Math.abs(value) <= 90, 'Invalid latitude'),
  lng: z.number().refine((value) => Math.abs(value) <= 180, 'Invalid longitude'),
  radiusKm: z.number().positive().default(25),
  contactPhone: z.string().optional(),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2),
  role: z.nativeEnum(UserRole),
  phone: z.string().optional(),
  locale: z.string().default('en'),
  dealerProfile: dealerProfileSchema.optional(),
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { email, password, displayName, role, phone, locale, dealerProfile } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(409).json({ message: 'Email already in use' });
  }

  if (role === UserRole.DEALER && !dealerProfile) {
    return res.status(400).json({ message: 'Dealer profile details are required for dealer role' });
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      displayName,
      role,
      phone,
      locale,
      dealerProfile:
        role === UserRole.DEALER && dealerProfile
          ? {
              create: {
                shopName: dealerProfile.shopName,
                address: dealerProfile.address,
                lat: dealerProfile.lat,
                lng: dealerProfile.lng,
                radiusKm: dealerProfile.radiusKm,
                contactPhone: dealerProfile.contactPhone,
              },
            }
          : undefined,
    },
  });

  const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  return res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
  });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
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

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      phone: true,
      locale: true,
      dealerProfile: true,
    },
  });

  return res.json({ user });
});

export const authRouter = router;

