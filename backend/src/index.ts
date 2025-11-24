import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const bootstrap = async () => {
  await prisma.$connect();
  const app = createApp();
  const server = createServer(app);

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on port ${env.port}`);
  });
};

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config/env';
import { authRouter } from './routes/auth.routes';
import { dealersRouter } from './routes/dealers.routes';
import { diseasesRouter } from './routes/diseases.routes';
import { farmersRouter } from './routes/farmers.routes';
import { ordersRouter } from './routes/orders.routes';

const app = express();

app.disable('x-powered-by');
app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  }),
);
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/farmers', farmersRouter);
app.use('/api/dealers', dealersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/diseases', diseasesRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

app.listen(config.port, () => {
  console.log(`🚀 API running on port ${config.port}`);
});

export default app;

