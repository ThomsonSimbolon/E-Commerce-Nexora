import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { User } from '../../database/models';
import { ApiError } from '../utils/ApiError';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'customer' | 'admin';
    is_active: boolean;
  };
}

export const authenticate = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Access token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.accessSecret) as {
      id: string; email: string; role: 'customer' | 'admin';
    };

    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'email', 'role', 'is_active', 'is_verified'],
    });

    if (!user || !user.is_active) {
      throw new ApiError(401, 'Account is inactive or not found');
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new ApiError(401, 'Invalid or expired access token'));
    } else {
      next(error);
    }
  }
};

export const requireAdmin = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'admin') {
    next(new ApiError(403, 'Admin access required'));
    return;
  }
  next();
};

export const requireCustomer = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'customer') {
    next(new ApiError(403, 'Customer access required'));
    return;
  }
  next();
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, config.jwt.accessSecret) as {
        id: string; email: string; role: 'customer' | 'admin';
      };
      const user = await User.findByPk(decoded.id, {
        attributes: ['id', 'email', 'role', 'is_active'],
      });
      if (user && user.is_active) {
        req.user = { id: user.id, email: user.email, role: user.role, is_active: user.is_active };
      }
    }
  } catch (_err) {
    // silently ignore invalid tokens for optional auth
  }
  next();
};
