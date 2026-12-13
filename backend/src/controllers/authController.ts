import { Request, Response } from 'express';
import { NotFoundError } from '../errors/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { authService } from '../services/authService';
import { prisma } from '../lib/prisma';
import { loginSchema, registerSchema } from '../validators/schemas';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const validated = registerSchema.parse(req);
    const { user, token } = await authService.register(validated.body);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      },
      message: 'Registration successful',
    });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const validated = loginSchema.parse(req);
    const { user, token } = await authService.login(
      validated.body.email,
      validated.body.password
    );

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      },
      message: 'Login successful',
    });
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
    });
    if (!user) {
      throw new NotFoundError('User');
    }
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
    });
  }),
};
