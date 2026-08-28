import { Transaction, Op } from 'sequelize';
import sequelize from '../../database/connection';
import { Inventory, StockLedger, ProductVariant, Product } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';

type LedgerType = 'in' | 'out' | 'reserve' | 'release' | 'adjustment';

export class InventoryService {

  /**
   * Reserve stock atomically using row-level locking (SELECT ... FOR UPDATE).
   * PRD §6.1 — prevents overselling via atomic decrement inside a transaction.
   * Call this inside an existing transaction during checkout.
   */
  async reserveStock(
    variantId: string,
    quantity: number,
    orderId: string,
    t: Transaction
  ): Promise<void> {
    // Lock the inventory row for this transaction
    const inventory = await Inventory.findOne({
      where: { variant_id: variantId },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!inventory) throw new ApiError(404, 'Inventory record not found');

    if (inventory.stock_available < quantity) {
      throw new ApiError(400, `Insufficient stock. Available: ${inventory.stock_available}, requested: ${quantity}`);
    }

    const stockBefore = inventory.stock_available;
    await inventory.update({
      stock_available: inventory.stock_available - quantity,
      stock_reserved: inventory.stock_reserved + quantity,
    }, { transaction: t });

    await StockLedger.create({
      variant_id: variantId,
      type: 'reserve' as LedgerType,
      quantity,
      stock_before: stockBefore,
      stock_after: inventory.stock_available - quantity,
      reference_id: orderId,
      reference_type: 'order',
      note: `Reserved for order ${orderId}`,
    }, { transaction: t });
  }

  /**
   * Release a stock reservation — called when order expires or is cancelled before payment.
   * PRD §6.1 — stok dikembalikan saat reservasi expired atau checkout dibatalkan.
   */
  async releaseReservation(
    variantId: string,
    quantity: number,
    orderId: string,
    t?: Transaction
  ): Promise<void> {
    const run = async (transaction: Transaction) => {
      const inventory = await Inventory.findOne({
        where: { variant_id: variantId },
        lock: transaction.LOCK.UPDATE,
        transaction,
      });

      if (!inventory) return;

      const stockBefore = inventory.stock_available;
      const releaseQty = Math.min(quantity, inventory.stock_reserved);

      await inventory.update({
        stock_available: inventory.stock_available + releaseQty,
        stock_reserved: Math.max(0, inventory.stock_reserved - releaseQty),
      }, { transaction });

      await StockLedger.create({
        variant_id: variantId,
        type: 'release' as LedgerType,
        quantity: releaseQty,
        stock_before: stockBefore,
        stock_after: inventory.stock_available + releaseQty,
        reference_id: orderId,
        reference_type: 'order',
        note: `Released reservation for order ${orderId}`,
      }, { transaction });
    };

    if (t) {
      await run(t);
    } else {
      await sequelize.transaction(run);
    }
  }

  /**
   * Confirm stock sale — called after payment webhook confirmed.
   * Moves stock from reserved → sold (permanent deduction).
   * PRD §6.1 — reservasi dikonversi menjadi pengurangan stok permanen.
   */
  async confirmSale(
    variantId: string,
    quantity: number,
    orderId: string,
    t: Transaction
  ): Promise<void> {
    const inventory = await Inventory.findOne({
      where: { variant_id: variantId },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!inventory) throw new ApiError(404, 'Inventory not found');

    const confirmQty = Math.min(quantity, inventory.stock_reserved);
    await inventory.update({
      stock_reserved: Math.max(0, inventory.stock_reserved - confirmQty),
      stock_sold: inventory.stock_sold + confirmQty,
    }, { transaction: t });

    await StockLedger.create({
      variant_id: variantId,
      type: 'out' as LedgerType,
      quantity: confirmQty,
      stock_before: inventory.stock_available,
      stock_after: inventory.stock_available, // available unchanged during confirmation
      reference_id: orderId,
      reference_type: 'order',
      note: `Sale confirmed for order ${orderId}`,
    }, { transaction: t });
  }

  /**
   * Manual stock adjustment (stock opname).
   * PRD §5.2 — penyesuaian stok manual dengan catatan alasan.
   */
  async adjustStock(
    variantId: string,
    quantityDelta: number, // positive = add, negative = remove
    reason: string,
    adminId: string
  ): Promise<Inventory> {
    return sequelize.transaction(async (t) => {
      const inventory = await Inventory.findOne({
        where: { variant_id: variantId },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      if (!inventory) throw new ApiError(404, 'Inventory record not found');

      const newStock = inventory.stock_available + quantityDelta;
      if (newStock < 0) {
        throw new ApiError(400, `Cannot reduce stock by ${Math.abs(quantityDelta)}. Current: ${inventory.stock_available}`);
      }

      const stockBefore = inventory.stock_available;
      await inventory.update({ stock_available: newStock }, { transaction: t });

      await StockLedger.create({
        variant_id: variantId,
        type: 'adjustment' as LedgerType,
        quantity: Math.abs(quantityDelta),
        stock_before: stockBefore,
        stock_after: newStock,
        reference_type: 'admin_adjustment',
        note: `${reason} (by admin ${adminId})`,
      }, { transaction: t });

      return inventory.reload({ transaction: t });
    });
  }

  /** Get inventory details for a variant (admin) */
  async getInventoryByVariant(variantId: string) {
    const inv = await Inventory.findOne({
      where: { variant_id: variantId },
      include: [{
        model: ProductVariant, as: 'variant',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
      }],
    });
    if (!inv) throw new ApiError(404, 'Inventory not found');
    return inv;
  }

  /** Get paginated stock ledger for a variant (audit trail) */
  async getStockLedger(variantId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const { rows, count } = await StockLedger.findAndCountAll({
      where: { variant_id: variantId },
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
    return { ledger: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  /** Get all low-stock items for admin alert (PRD §5.2) */
  async getLowStockItems() {
    return Inventory.findAll({
      where: sequelize.literal('stock_available <= low_stock_threshold'),
      include: [{
        model: ProductVariant, as: 'variant',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
      }],
      order: [['stock_available', 'ASC']],
    });
  }

  /** List all inventory with pagination for admin panel */
  async listInventory(page = 1, limit = 20, search?: string) {
    const offset = (page - 1) * limit;

    const productWhere: any = {};
    if (search) productWhere.name = { [Op.like]: `%${search}%` };

    const { rows, count } = await Inventory.findAndCountAll({
      include: [{
        model: ProductVariant, as: 'variant',
        include: [{
          model: Product, as: 'product',
          attributes: ['id', 'name', 'slug'],
          where: Object.keys(productWhere).length ? productWhere : undefined,
          required: !!search,
        }],
      }],
      limit,
      offset,
      distinct: true,
    });

    return { inventory: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }
}
