import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const fieldSchema = z.object({
  name: z.string().min(2),
  sizeHa: z.number().positive(),
  stageCode: z.string().min(2),
  wardName: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

router.use(authenticate);

router.get('/fields', async (req, res) => {
  if (!req.user || req.user.role !== 'FARMER') {
    return res.status(403).json({ message: 'Farmer access required' });
  }

  const fields = await prisma.farmerField.findMany({ where: { farmerId: req.user.id } });
  return res.json({ fields });
});

router.post('/fields', async (req, res) => {
  if (!req.user || req.user.role !== 'FARMER') {
    return res.status(403).json({ message: 'Farmer access required' });
  }

  const parsed = fieldSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const field = await prisma.farmerField.create({
    data: {
      farmerId: req.user.id,
      ...parsed.data,
    },
  });

  return res.status(201).json({ field });
});

router.patch('/fields/:id', async (req, res) => {
  if (!req.user || req.user.role !== 'FARMER') {
    return res.status(403).json({ message: 'Farmer access required' });
  }

  const parsed = fieldSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const field = await prisma.farmerField.findFirst({
    where: { id: req.params.id, farmerId: req.user.id },
  });

  if (!field) {
    return res.status(404).json({ message: 'Field not found' });
  }

  const updated = await prisma.farmerField.update({
    where: { id: field.id },
    data: parsed.data,
  });

  return res.json({ field: updated });
});

router.get('/advisories', async (req, res) => {
  const advisories = await prisma.advisory.findMany({
    orderBy: { stageCode: 'asc' },
  });
  return res.json({ advisories });
});

router.get('/orders', async (req, res) => {
  if (!req.user || req.user.role !== 'FARMER') {
    return res.status(403).json({ message: 'Farmer access required' });
  }

  const orders = await prisma.order.findMany({
    where: { farmerId: req.user.id },
    include: {
      product: true,
      dealer: {
        select: { id: true, email: true, displayName: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ orders });
});

export const farmersRouter = router;


