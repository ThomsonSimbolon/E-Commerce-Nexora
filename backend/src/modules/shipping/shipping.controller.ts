import { Request, Response, NextFunction } from 'express';
import { ShippingService } from './shipping.service';
import { sendSuccess } from '../../common/utils/response';

const shippingService = new ShippingService();

export class ShippingController {
  async calculateShipping(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { destination_city, weight_grams, courier } = req.body;
      const result = await shippingService.calculateShipping(
        destination_city,
        Number(weight_grams),
        courier
      );
      sendSuccess(res, result);
    } catch (e) { next(e); }
  }
}
