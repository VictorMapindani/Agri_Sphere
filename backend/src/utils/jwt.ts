import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';

export type JwtUserPayload = {
  id: string;
  email: string;
  role: UserRole;
  displayName?: string | null;
};

export const signAccessToken = (payload: JwtUserPayload) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: '7d' });

export const verifyAccessToken = (token: string): JwtUserPayload =>
  jwt.verify(token, env.jwtSecret) as JwtUserPayload;
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/env';

type TokenPayload = {
  sub: string;
  role: string;
  email: string;
};

export const signAccessToken = (payload: TokenPayload, options: SignOptions = { expiresIn: '1h' }) => {
  return jwt.sign(payload, config.jwtSecret as jwt.Secret, options);
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwtSecret as jwt.Secret) as TokenPayload & { iat: number; exp: number };
};

