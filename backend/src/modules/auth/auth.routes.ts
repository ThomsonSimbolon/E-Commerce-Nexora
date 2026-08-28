import { Router } from 'express';
import { body, query } from 'express-validator';
import { AuthController } from './auth.controller';
import { validate } from '../../common/middleware/validate.middleware';
import { authenticate } from '../../common/middleware/auth.middleware';
import { rateLimit } from 'express-rate-limit';
import { config } from '../../common/config';

const router = Router();
const authController = new AuthController();

const authLimiter = rateLimit({
  windowMs: config.rateLimit.auth.windowMinutes * 60 * 1000,
  max: config.rateLimit.auth.max,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/v1/auth/register
router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and number'),
    body('phone').optional().isMobilePhone('id-ID'),
  ],
  validate,
  authController.register.bind(authController)
);

// POST /api/v1/auth/login
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login.bind(authController)
);

// POST /api/v1/auth/refresh
router.post('/refresh', authController.refresh.bind(authController));

// POST /api/v1/auth/logout
router.post('/logout', authenticate, authController.logout.bind(authController));

// GET /api/v1/auth/verify-email?token=xxx
router.get(
  '/verify-email',
  [query('token').notEmpty().withMessage('Token required')],
  validate,
  authController.verifyEmail.bind(authController)
);

// POST /api/v1/auth/forgot-password
router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().normalizeEmail()],
  validate,
  authController.forgotPassword.bind(authController)
);

// POST /api/v1/auth/reset-password
router.post(
  '/reset-password',
  [
    body('token').notEmpty(),
    body('password').isLength({ min: 8 }),
  ],
  validate,
  authController.resetPassword.bind(authController)
);

// GET /api/v1/auth/profile
router.get('/profile', authenticate, authController.getProfile.bind(authController));

// PUT /api/v1/auth/profile
router.put(
  '/profile',
  authenticate,
  [
    body('name').optional().trim().notEmpty().isLength({ max: 100 }),
    body('phone').optional().isMobilePhone('id-ID'),
  ],
  validate,
  authController.updateProfile.bind(authController)
);

// PUT /api/v1/auth/change-password
router.put(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }),
  ],
  validate,
  authController.changePassword.bind(authController)
);

export default router;
