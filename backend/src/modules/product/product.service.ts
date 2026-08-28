import { Op, WhereOptions } from 'sequelize';
import sequelize from '../../database/connection';
import {
  Product, ProductVariant, ProductImage, Category, Inventory, Review, User
} from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { generateSlug } from '../../common/utils/helpers';

export class ProductService {
  async getProducts(query: any) {
    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(50, parseInt(query.limit || '12', 10));
    const offset = (page - 1) * limit;

    const where: WhereOptions = { is_active: true };

    if (query.search) {
      where[Op.or as any] = [
        { name: { [Op.like]: `%${query.search}%` } },
        { description: { [Op.like]: `%${query.search}%` } },
      ];
    }
    if (query.category_id) where['category_id'] = query.category_id;
    if (query.min_price) where['price'] = { ...((where as any)['price'] || {}), [Op.gte]: Number(query.min_price) };
    if (query.max_price) where['price'] = { ...((where as any)['price'] || {}), [Op.lte]: Number(query.max_price) };
    if (query.min_rating) where['avg_rating'] = { [Op.gte]: Number(query.min_rating) };

    // in_stock=true → only products with at least one variant having stock_available > 0
    const variantWhere: WhereOptions = { is_active: true };
    const inventoryWhere: WhereOptions | undefined =
      query.in_stock === 'true' ? { stock_available: { [Op.gt]: 0 } } : undefined;

    const sortMap: Record<string, any> = {
      newest: [['created_at', 'DESC']],
      oldest: [['created_at', 'ASC']],
      price_asc: [['price', 'ASC']],
      price_desc: [['price', 'DESC']],
      rating: [['avg_rating', 'DESC']],
      popular: [['sold_count', 'DESC']],
    };
    const order = sortMap[query.sort] || sortMap['newest'];

    const { rows, count } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order,
      include: [
        { model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 },
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        {
          model: ProductVariant,
          as: 'variants',
          where: variantWhere,
          required: query.in_stock === 'true', // INNER JOIN when filtering by stock
          include: [{
            model: Inventory,
            as: 'inventory',
            attributes: ['stock_available', 'stock_reserved'],
            ...(inventoryWhere ? { where: inventoryWhere, required: true } : { required: false }),
          }],
        },
      ],
      distinct: true,
    });

    return {
      products: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getProductBySlug(slug: string) {
    const product = await Product.findOne({
      where: { slug, is_active: true },
      include: [
        { model: ProductImage, as: 'images', order: [['sort_order', 'ASC']] },
        { model: Category, as: 'category', include: [{ model: Category, as: 'parent' }] },
        {
          model: ProductVariant,
          as: 'variants',
          where: { is_active: true },
          required: false,
          include: [{ model: Inventory, as: 'inventory' }],
        },
        {
          model: Review,
          as: 'reviews',
          limit: 10,
          order: [['created_at', 'DESC']],
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
        },
      ],
    });

    if (!product) throw new ApiError(404, 'Product not found');
    return product;
  }

  async createProduct(dto: any) {
    const slug = await this.generateUniqueSlug(dto.name);

    const product = await sequelize.transaction(async (t) => {
      const p = await Product.create({
        category_id: dto.category_id,
        name: dto.name,
        slug,
        description: dto.description,
        price: dto.price,
        weight: dto.weight,
      }, { transaction: t });

      // Create default variant
      const variant = await ProductVariant.create({
        product_id: p.id,
        sku: dto.sku || `SKU-${p.id.slice(0, 8).toUpperCase()}`,
        name: 'Default',
        price_adjustment: 0,
      }, { transaction: t });

      // Create inventory for variant
      await Inventory.create({
        variant_id: variant.id,
        stock_available: dto.stock || 0,
        low_stock_threshold: dto.low_stock_threshold || 5,
      }, { transaction: t });

      return p;
    });

    return this.getProductBySlug(product.slug);
  }

  async updateProduct(id: string, dto: any) {
    const product = await Product.findByPk(id);
    if (!product) throw new ApiError(404, 'Product not found');

    if (dto.name && dto.name !== product.name) {
      dto.slug = await this.generateUniqueSlug(dto.name);
    }

    await product.update(dto);
    return this.getProductBySlug(product.slug);
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await Product.findByPk(id);
    if (!product) throw new ApiError(404, 'Product not found');
    await product.update({ is_active: false });
  }

  async addProductImage(productId: string, imageUrl: string, isPrimary = false) {
    const product = await Product.findByPk(productId);
    if (!product) throw new ApiError(404, 'Product not found');

    if (isPrimary) {
      await ProductImage.update({ is_primary: false }, { where: { product_id: productId } });
    }

    return ProductImage.create({
      product_id: productId,
      url: imageUrl,
      is_primary: isPrimary,
    });
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;

    while (await Product.findOne({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    return slug;
  }
}
