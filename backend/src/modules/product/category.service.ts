import { Op } from 'sequelize';
import { Category } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { generateSlug } from '../../common/utils/helpers';

export class CategoryService {
  /** Public: get all active categories as a hierarchy tree */
  async getCategories() {
    const all = await Category.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });

    // Build tree
    const map = new Map<string, any>();
    all.forEach(c => map.set(c.id, { ...c.toJSON(), children: [] }));

    const roots: any[] = [];
    map.forEach(node => {
      if (node.parent_id && map.has(node.parent_id)) {
        map.get(node.parent_id).children.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  }

  /** Public: flat list for dropdowns */
  async getCategoriesFlat() {
    return Category.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
  }

  /** Public: get category by slug with breadcrumb */
  async getCategoryBySlug(slug: string) {
    const category = await Category.findOne({
      where: { slug, is_active: true },
      include: [
        { model: Category, as: 'parent', attributes: ['id', 'name', 'slug'] },
        { model: Category, as: 'children', where: { is_active: true }, required: false, attributes: ['id', 'name', 'slug', 'image_url'] },
      ],
    });
    if (!category) throw new ApiError(404, 'Category not found');
    return category;
  }

  // ─── Admin ──────────────────────────────────────────────────────────────────

  async createCategory(dto: {
    name: string; description?: string; parent_id?: string;
    image_url?: string; sort_order?: number;
  }) {
    const slug = await this.generateUniqueSlug(dto.name);
    return Category.create({ ...dto, slug });
  }

  async updateCategory(id: string, dto: {
    name?: string; description?: string; parent_id?: string | null;
    image_url?: string; sort_order?: number; is_active?: boolean; slug?: string;
  }) {
    const category = await Category.findByPk(id);
    if (!category) throw new ApiError(404, 'Category not found');

    if (dto.name && dto.name !== category.name) {
      dto.slug = await this.generateUniqueSlug(dto.name);
    }
    await category.update(dto);
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await Category.findByPk(id);
    if (!category) throw new ApiError(404, 'Category not found');
    // Soft delete
    await category.update({ is_active: false });
  }

  async reorderCategories(orders: { id: string; sort_order: number }[]): Promise<void> {
    await Promise.all(
      orders.map(({ id, sort_order }) => Category.update({ sort_order }, { where: { id } }))
    );
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = generateSlug(name);
    let slug = base;
    let i = 1;
    while (await Category.findOne({ where: { slug } })) {
      slug = `${base}-${i++}`;
    }
    return slug;
  }
}
