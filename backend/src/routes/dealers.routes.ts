import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { haversineDistanceKm } from '../utils/geospatial';

const router = Router();

router.get('/nearby', requireAuth, async (req, res) => {
  const schema = z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
    radiusKm: z.coerce.number().default(50),
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid query params', errors: parsed.error.flatten() });
  }

  const { lat, lng, radiusKm } = parsed.data;
  const dealers = await prisma.dealerProfile.findMany({
    include: {
      user: {
        select: { id: true, displayName: true, email: true, phone: true },
      },
      products: {
        take: 3,
        orderBy: { updatedAt: 'desc' },
      },
    },
  });

  const enriched = dealers
    .filter((dealer) => dealer.lat !== null && dealer.lng !== null)
    .map((dealer) => {
      const distanceKm = haversineDistanceKm(lat, lng, dealer.lat!, dealer.lng!);
      return { ...dealer, distanceKm };
    })
    .filter((dealer) => dealer.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return res.json({ dealers: enriched });
});

router.use(requireAuth);
router.use(requireRole(UserRole.DEALER));

router.get('/profile', async (req, res) => {
  const profile = await prisma.dealerProfile.findUnique({
    where: { userId: req.user!.id },
    include: { user: { select: { displayName: true, email: true, phone: true } } },
  });
  return res.json({ profile });
});

const profileSchema = z.object({
  shopName: z.string().min(2).optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  radiusKm: z.number().positive().optional(),
  contactPhone: z.string().optional(),
});

router.patch('/profile', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const profile = await prisma.dealerProfile.update({
    where: { userId: req.user!.id },
    data: parsed.data,
  });
  return res.json({ profile });
});

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  unit: z.string().default('unit'),
  priceUsd: z.number().nonnegative(),
  quantity: z.number().nonnegative(),
  category: z.string().optional(),
});

router.get('/products', async (req, res) => {
  const products = await prisma.dealerProduct.findMany({
    where: { dealer: { userId: req.user!.id } },
    orderBy: { updatedAt: 'desc' },
  });
  return res.json({ products });
});

router.post('/products', async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const product = await prisma.dealerProduct.create({
    data: {
      ...parsed.data,
      dealer: {
        connect: {
          userId: req.user!.id,
        },
      },
    },
  });

  return res.status(201).json({ product });
});

router.patch('/products/:productId', async (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { productId } = req.params;
  const existing = await prisma.dealerProduct.findFirst({
    where: { id: productId, dealer: { userId: req.user!.id } },
  });
  if (!existing) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const product = await prisma.dealerProduct.update({
    where: { id: productId },
    data: parsed.data,
  });

  return res.json({ product });
});

router.delete('/products/:productId', async (req, res) => {
  const { productId } = req.params;
  const existing = await prisma.dealerProduct.findFirst({
    where: { id: productId, dealer: { userId: req.user!.id } },
  });
  if (!existing) {
    return res.status(404).json({ message: 'Product not found' });
  }

  await prisma.dealerProduct.delete({ where: { id: productId } });
  return res.status(204).send();
});

router.get('/orders', async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { dealerId: req.user!.id },
    include: { product: true, farmer: { select: { displayName: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ orders });
});

export const dealersRouter = router;

