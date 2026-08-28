import { Request, Response, NextFunction } from 'express';
import { ReviewService } from './review.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const reviewService = new ReviewService();

export class ReviewController {
  async submitReview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const review = await reviewService.submitReview(req.user!.id, req.body);
      sendSuccess(res, review, 'Review submitted', 201);
    } catch (e) { next(e); }
  }

  async getProductReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await reviewService.getProductReviews(req.params.productId, page, limit);
      sendPaginated(res, result.reviews, result.total, page, limit);
    } catch (e) { next(e); }
  }

  async getUserReviews(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await reviewService.getUserReviews(req.user!.id, page, limit);
      sendPaginated(res, result.reviews, result.total, page, limit);
    } catch (e) { next(e); }
  }
}
