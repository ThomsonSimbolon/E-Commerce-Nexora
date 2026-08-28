import { Router } from 'express';
import { ProductController } from './product.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';

const router = Router();
const productController = new ProductController();

// Public routes
router.get('/', productController.getProducts.bind(productController));
router.get('/:slug', productController.getProductBySlug.bind(productController));

// Admin routes
router.post('/', authenticate, requireAdmin, productController.createProduct.bind(productController));
router.put('/:id', authenticate, requireAdmin, productController.updateProduct.bind(productController));
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct.bind(productController));

export default router;
