import { Router } from 'express';
import { authRouter } from './auth';
import { farmersRouter } from './farmers';
import { dealersRouter } from './dealers';
import { ordersRouter } from './orders';
import { healthRouter } from './health';

const router = Router();

router.use(healthRouter);
router.use('/auth', authRouter);
router.use('/farmers', farmersRouter);
router.use('/dealers', dealersRouter);
router.use('/orders', ordersRouter);

export const apiRouter = router;


