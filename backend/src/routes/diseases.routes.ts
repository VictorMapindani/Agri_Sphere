import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', requireRole([UserRole.FARMER, UserRole.DEALER]), async (req, res) => {
  const reports = await prisma.diseaseReport.findMany({
    where: req.user!.role === UserRole.FARMER ? { farmerId: req.user!.id } : undefined,
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ reports });
});

const reportSchema = z.object({
  imageUrl: z.string().url(),
  diagnosis: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  recommendation: z.string().optional(),
});

router.post('/', requireRole(UserRole.FARMER), async (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { imageUrl, diagnosis, confidence, recommendation } = parsed.data;

  const report = await prisma.diseaseReport.create({
    data: {
      imageUrl,
      diagnosis: diagnosis ?? 'Pending review',
      confidence: confidence ?? 0,
      recommendation: recommendation ?? 'We will notify you once the agronomy team reviews your submission.',
      farmerId: req.user!.id,
    },
  });

  return res.status(201).json({ report });
});

export const diseasesRouter = router;

