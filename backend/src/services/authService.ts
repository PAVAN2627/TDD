import { Role, User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { BusinessRuleError, ConflictError } from '../errors/AppError';
import { prisma } from '../lib/prisma';
import { generateToken } from '../middleware/auth';

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<{ user: User; token: string }> {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: Role.USER,
      },
    });

    return { user, token: generateToken(this.toPayload(user)) };
  }

  async login(
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new BusinessRuleError('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new BusinessRuleError('Invalid credentials');
    }

    return { user, token: generateToken(this.toPayload(user)) };
  }

  private toPayload(user: User) {
    return { userId: user.id, email: user.email, role: user.role };
  }
}

export const authService = new AuthService();