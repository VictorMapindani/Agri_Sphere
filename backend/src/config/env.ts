import 'dotenv/config';

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: required('JWT_SECRET'),
  databaseUrl: required('DATABASE_URL'),
  storageBaseUrl: process.env.STORAGE_BASE_URL ?? '',
};

export const isProd = env.nodeEnv === 'production';
import dotenv from 'dotenv';

dotenv.config();

const requiredVars = ['DATABASE_URL', 'JWT_SECRET'] as const;

requiredVars.forEach((variable) => {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
});

const normalizeOrigins = (value?: string) => {
  if (!value) return ['*'];
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET as string,
  databaseUrl: process.env.DATABASE_URL as string,
  clientOrigins: normalizeOrigins(process.env.CLIENT_ORIGIN),
  expoAccessToken: process.env.EXPO_ACCESS_TOKEN,
};

