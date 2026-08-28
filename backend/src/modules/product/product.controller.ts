import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';

const productService = new ProductService();

export class ProductController {
  async getProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await productService.getProducts(req.query);
      sendPaginated(res, result.products, result.total, result.page, result.limit);
    } catch (error) { next(error); }
  }

  async getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.getProductBySlug(req.params.slug);
      sendSuccess(res, product);
    } catch (error) { next(error); }
  }

  async createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.createProduct(req.body);
      sendSuccess(res, product, 'Product created', 201);
    } catch (error) { next(error); }
  }

  async updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.updateProduct(req.params.id, req.body);
      sendSuccess(res, product, 'Product updated');
    } catch (error) { next(error); }
  }

  async deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await productService.deleteProduct(req.params.id);
      sendSuccess(res, null, 'Product deleted');
    } catch (error) { next(error); }
  }
}
