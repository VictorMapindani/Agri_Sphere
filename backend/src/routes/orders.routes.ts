import { Router } from 'express';
import { z } from 'zod';
import { OrderStatus, UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

const createOrderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().positive(),
  notes: z.string().optional(),
});

router.post('/', requireRole(UserRole.FARMER), async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const product = await prisma.dealerProduct.findUnique({
    where: { id: parsed.data.productId },
    include: { dealer: true },
  });

  if (!product || !product.dealer) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const order = await prisma.order.create({
    data: {
      quantity: parsed.data.quantity,
      notes: parsed.data.notes,
      status: OrderStatus.PENDING,
      farmerId: req.user!.id,
      dealerId: product.dealer.userId,
      productId: product.id,
    },
    include: {
      product: true,
    },
  });

  return res.status(201).json({ order });
});

router.get('/', requireRole(UserRole.FARMER), async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { farmerId: req.user!.id },
    include: { product: true, dealer: { select: { displayName: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ orders });
});

router.get('/inbox', requireRole(UserRole.DEALER), async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { dealerId: req.user!.id },
    include: { product: true, farmer: { select: { displayName: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ orders });
});

const statusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

router.patch('/:orderId/status', requireRole(UserRole.DEALER), async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const { orderId } = req.params;
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing || existing.dealerId !== req.user!.id) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: parsed.data.status },
  });

  return res.json({ order });
});

export const ordersRouter = router;

