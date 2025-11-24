import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const profileSchema = z.object({
  shopName: z.string().min(2),
  address: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  radiusKm: z.number().positive().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

const productSchema = z.object({
  sku: z.string().optional(),
  name: z.string().min(2),
  unit: z.string().min(1),
  priceUsd: z.number().positive(),
  quantity: z.number().int().nonnegative(),
  category: z.string().optional(),
});

router.use(authenticate);

const ensureDealer = (role?: string) => role === 'DEALER';

const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

router.get('/nearby', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ message: 'lat and lng query params are required' });
  }

  const dealers = await prisma.dealerProfile.findMany({
    where: {
      lat: { not: null },
      lng: { not: null },
    },
    include: {
      user: {
        select: { id: true, displayName: true, email: true },
      },
    },
  });

  const ranked = dealers
    .map((dealer) => ({
      id: dealer.id,
      shopName: dealer.shopName,
      displayName: dealer.user.displayName,
      contactEmail: dealer.contactEmail,
      contactPhone: dealer.contactPhone,
      lat: dealer.lat,
      lng: dealer.lng,
      distanceKm:
        dealer.lat && dealer.lng ? haversine(lat, lng, dealer.lat, dealer.lng) : Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 25);

  return res.json({ dealers: ranked });
});

router.get('/profile', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const profile = await prisma.dealerProfile.findUnique({ where: { userId: req.user!.id } });
  return res.json({ profile });
});

router.put('/profile', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const upserted = await prisma.dealerProfile.upsert({
    where: { userId: req.user!.id },
    create: { userId: req.user!.id, ...parsed.data },
    update: parsed.data,
  });

  return res.json({ profile: upserted });
});

router.get('/products', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const products = await prisma.dealerProduct.findMany({
    where: { dealer: { userId: req.user!.id } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ products });
});

router.post('/products', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const dealer = await prisma.dealerProfile.findUnique({ where: { userId: req.user!.id } });
  if (!dealer) {
    return res.status(400).json({ message: 'Dealer profile missing' });
  }

  const product = await prisma.dealerProduct.create({
    data: {
      dealerId: dealer.id,
      ...parsed.data,
    },
  });

  return res.status(201).json({ product });
});

router.patch('/products/:id', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const dealer = await prisma.dealerProfile.findUnique({ where: { userId: req.user!.id } });
  if (!dealer) {
    return res.status(400).json({ message: 'Dealer profile missing' });
  }

  const product = await prisma.dealerProduct.findFirst({
    where: { id: req.params.id, dealerId: dealer.id },
  });
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const updated = await prisma.dealerProduct.update({
    where: { id: product.id },
    data: parsed.data,
  });
  return res.json({ product: updated });
});

router.get('/orders', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const orders = await prisma.order.findMany({
    where: { dealerId: req.user!.id },
    include: {
      product: true,
      farmer: {
        select: { id: true, email: true, displayName: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ orders });
});

router.get('/dashboard', async (req, res) => {
  if (!ensureDealer(req.user?.role)) {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const [ordersPending, ordersFulfilled, totalQty] = await Promise.all([
    prisma.order.count({ where: { dealerId: req.user!.id, status: 'PENDING' } }),
    prisma.order.count({ where: { dealerId: req.user!.id, status: 'FULFILLED' } }),
    prisma.order.aggregate({
      where: { dealerId: req.user!.id },
      _sum: { quantity: true },
    }),
  ]);

  return res.json({
    stats: {
      ordersPending,
      ordersFulfilled,
      quantitySold: totalQty._sum.quantity ?? 0,
    },
  });
});

export const dealersRouter = router;

