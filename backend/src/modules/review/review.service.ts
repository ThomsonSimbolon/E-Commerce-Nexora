import sequelize from '../../database/connection';
import { Review, OrderItem, Order, Product, User } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';

export class ReviewService {

  /**
   * Submit a review — only for verified purchases (order status = 'completed' or 'delivered').
   * PRD §4.6 — Hanya customer dengan status order 'delivered'/'completed' yang bisa review.
   * After insert, recalculates avg_rating & review_count on the product (denormalized).
   */
  async submitReview(
    userId: string,
    dto: {
      order_item_id: string;
      rating: number;
      comment?: string;
      image_urls?: string[]; // array of uploaded image URLs
    }
  ) {
    if (dto.rating < 1 || dto.rating > 5) throw new ApiError(400, 'Rating must be between 1 and 5');

    // Verify order item belongs to this user and order is delivered/completed
    const orderItem = await OrderItem.findOne({
      where: { id: dto.order_item_id },
      include: [{
        model: Order,
        as: 'order',
        where: { user_id: userId },
        required: true,
      }],
    });

    if (!orderItem) throw new ApiError(404, 'Order item not found or does not belong to you');

    const orderStatus = (orderItem as any).order?.status;
    if (!['delivered', 'completed'].includes(orderStatus)) {
      throw new ApiError(403, 'You can only review products from delivered or completed orders');
    }

    if (orderItem.has_reviewed) {
      throw new ApiError(409, 'You have already reviewed this item');
    }

    // Get product_id from variant
    const variant = await sequelize.query(
      `SELECT product_id FROM product_variants WHERE id = ?`,
      { replacements: [(orderItem as any).variant_id], type: 'SELECT' }
    ) as any[];

    if (!variant.length) throw new ApiError(404, 'Product variant not found');
    const productId = variant[0].product_id;

    return sequelize.transaction(async (t) => {
      // Create review
      const review = await Review.create({
        product_id: productId,
        user_id: userId,
        order_item_id: dto.order_item_id,
        rating: dto.rating,
        comment: dto.comment,
        image_urls: dto.image_urls ? JSON.stringify(dto.image_urls) : undefined,
      }, { transaction: t });

      // Mark order item as reviewed
      await orderItem.update({ has_reviewed: true }, { transaction: t });

      // Recalculate avg_rating and review_count on product (denormalized for performance)
      // PRD §4.6 — Rata-rata rating dihitung ulang setiap ada review baru
      const stats = await Review.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('rating')), 'avg'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        where: { product_id: productId, is_visible: true },
        transaction: t,
      }) as any;

      const avg = parseFloat(stats?.dataValues?.avg || '0');
      const count = parseInt(stats?.dataValues?.count || '0', 10);

      await Product.update(
        { avg_rating: Math.round(avg * 100) / 100, review_count: count },
        { where: { id: productId }, transaction: t }
      );

      return review;
    });
  }

  /** Get paginated reviews for a product (public) */
  async getProductReviews(productId: string, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const { rows, count } = await Review.findAndCountAll({
      where: { product_id: productId, is_visible: true },
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    });

    return { reviews: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  /** Get reviews written by a specific user */
  async getUserReviews(userId: string, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { rows, count } = await Review.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
    });
    return { reviews: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }
}
