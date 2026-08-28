import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service';
import { sendSuccess } from '../../common/utils/response';

const categoryService = new CategoryService();

export class CategoryController {
  async getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const flat = req.query.flat === 'true';
      const data = flat
        ? await categoryService.getCategoriesFlat()
        : await categoryService.getCategories();
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async getCategoryBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await categoryService.getCategoryBySlug(req.params.slug);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await categoryService.createCategory(req.body);
      sendSuccess(res, data, 'Category created', 201);
    } catch (e) { next(e); }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await categoryService.updateCategory(req.params.id, req.body);
      sendSuccess(res, data, 'Category updated');
    } catch (e) { next(e); }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await categoryService.deleteCategory(req.params.id);
      sendSuccess(res, null, 'Category deleted');
    } catch (e) { next(e); }
  }

  async reorderCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await categoryService.reorderCategories(req.body.orders);
      sendSuccess(res, null, 'Categories reordered');
    } catch (e) { next(e); }
  }
}
