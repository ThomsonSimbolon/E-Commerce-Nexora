import { Router } from 'express';
import { body } from 'express-validator';
import { CategoryController } from './category.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new CategoryController();

// ─── Public ───────────────────────────────────────────────────────────────────
// GET /api/v1/categories?flat=true
router.get('/', ctrl.getCategories.bind(ctrl));
// GET /api/v1/categories/:slug
router.get('/:slug', ctrl.getCategoryBySlug.bind(ctrl));

// ─── Admin ───────────────────────────────────────────────────────────────────
// These are also mounted on /api/v1/admin/categories in admin.routes.ts,
// but available here for convenience during development.
router.post(
  '/',
  authenticate, requireAdmin,
  [body('name').trim().notEmpty().withMessage('Name required')],
  validate,
  ctrl.createCategory.bind(ctrl)
);

router.put(
  '/reorder',
  authenticate, requireAdmin,
  [body('orders').isArray()],
  validate,
  ctrl.reorderCategories.bind(ctrl)
);

router.put(
  '/:id',
  authenticate, requireAdmin,
  [body('name').optional().trim().notEmpty()],
  validate,
  ctrl.updateCategory.bind(ctrl)
);

router.delete('/:id', authenticate, requireAdmin, ctrl.deleteCategory.bind(ctrl));

export default router;
