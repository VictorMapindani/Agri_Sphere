import bcrypt from 'bcryptjs';

export const hashPassword = async (plain: string) => {
  const saltRounds = 12;
  return bcrypt.hash(plain, saltRounds);
};

export const comparePassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export const hashPassword = async (password: string) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const verifyPassword = async (password: string, hash: string) => {
  return bcrypt.compare(password, hash);
};

