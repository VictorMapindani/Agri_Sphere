import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const createOrderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  notes: z.string().optional(),
});

const statusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'FULFILLED', 'CANCELLED']),
});

router.use(authenticate);

router.post('/', async (req, res) => {
  if (!req.user || req.user.role !== 'FARMER') {
    return res.status(403).json({ message: 'Farmer access required' });
  }

  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const product = await prisma.dealerProduct.findUnique({
    where: { id: parsed.data.productId },
    include: { dealer: { select: { userId: true } } },
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const order = await prisma.order.create({
    data: {
      farmerId: req.user.id,
      dealerId: product.dealer.userId,
      productId: product.id,
      quantity: parsed.data.quantity,
      notes: parsed.data.notes,
    },
    include: {
      product: true,
    },
  });

  return res.status(201).json({ order });
});

router.patch('/:id/status', async (req, res) => {
  if (!req.user || req.user.role !== 'DEALER') {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const order = await prisma.order.findFirst({
    where: { id: req.params.id, dealerId: req.user.id },
  });
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { status: parsed.data.status },
  });

  return res.json({ order: updated });
});

export const ordersRouter = router;


