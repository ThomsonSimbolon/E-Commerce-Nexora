import { Request, Response, NextFunction } from 'express';
import { InventoryService } from './inventory.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const inventoryService = new InventoryService();

export class InventoryController {
  async listInventory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const search = req.query.search as string | undefined;
      const result = await inventoryService.listInventory(page, limit, search);
      sendPaginated(res, result.inventory, result.total, page, limit);
    } catch (e) { next(e); }
  }

  async getInventoryByVariant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await inventoryService.getInventoryByVariant(req.params.variantId);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async getStockLedger(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const result = await inventoryService.getStockLedger(req.params.variantId, page, limit);
      sendPaginated(res, result.ledger, result.total, page, limit);
    } catch (e) { next(e); }
  }

  async adjustStock(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { quantity_delta, reason } = req.body;
      const updated = await inventoryService.adjustStock(
        req.params.variantId,
        Number(quantity_delta),
        reason,
        req.user!.id
      );
      sendSuccess(res, updated, 'Stock adjusted');
    } catch (e) { next(e); }
  }

  async getLowStockItems(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await inventoryService.getLowStockItems();
      sendSuccess(res, items);
    } catch (e) { next(e); }
  }
}
