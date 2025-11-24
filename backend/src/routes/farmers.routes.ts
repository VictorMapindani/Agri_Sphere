import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth);
router.use(requireRole(UserRole.FARMER));

router.get('/fields', async (req, res) => {
  const fields = await prisma.farmerField.findMany({
    where: { farmerId: req.user!.id },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ fields });
});

const fieldSchema = z.object({
  name: z.string().min(2),
  sizeHa: z.number().positive(),
  stage: z.string().min(2),
  lat: z.number().optional(),
  lng: z.number().optional(),
  ward: z.string().optional(),
});

router.post('/fields', async (req, res) => {
  const parsed = fieldSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const field = await prisma.farmerField.create({
    data: {
      farmerId: req.user!.id,
      ...parsed.data,
    },
  });

  return res.status(201).json({ field });
});

router.patch('/fields/:fieldId', async (req, res) => {
  const parsed = fieldSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { fieldId } = req.params;
  const field = await prisma.farmerField.update({
    where: {
      id_farmerId: {
        id: fieldId,
        farmerId: req.user!.id,
      },
    },
    data: parsed.data,
  });

  return res.json({ field });
});

router.delete('/fields/:fieldId', async (req, res) => {
  const { fieldId } = req.params;
  await prisma.farmerField.delete({
    where: {
      id_farmerId: {
        id: fieldId,
        farmerId: req.user!.id,
      },
    },
  });
  return res.status(204).send();
});

router.get('/advisories', async (_req, res) => {
  const advisories = await prisma.advisory.findMany({
    orderBy: { notifyOffsetDays: 'asc' },
  });
  return res.json({ advisories });
});

export const farmersRouter = router;

