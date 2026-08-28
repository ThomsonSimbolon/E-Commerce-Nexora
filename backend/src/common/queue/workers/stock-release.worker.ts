import { Worker, Job } from 'bullmq';
import { redisConnection, StockReleaseJobData } from '../queue';
import { Order, OrderItem, OrderStatusHistory } from '../../../database/models';
import { InventoryService } from '../../../modules/inventory/inventory.service';

const inventoryService = new InventoryService();

/**
 * Stock Release Worker
 * Processes delayed jobs that expire stock reservations when payment time is up.
 * PRD §6.1 — stok otomatis dikembalikan jika reservasi expired.
 */
async function processStockRelease(job: Job<StockReleaseJobData>): Promise<void> {
  const { orderId, items } = job.data;

  // Check if order is still pending_payment (might have been paid already)
  const order = await Order.findByPk(orderId);
  if (!order) {
    console.log(`[StockRelease] Order ${orderId} not found, skipping`);
    return;
  }

  if (order.status !== 'pending_payment') {
    console.log(`[StockRelease] Order ${orderId} is ${order.status}, no release needed`);
    return;
  }

  console.log(`[StockRelease] Releasing reservation for order ${orderId}`);

  // Release each item's reservation
  for (const { variantId, quantity } of items) {
    await inventoryService.releaseReservation(variantId, quantity, orderId);
  }

  // Update order status to expired
  await order.update({ status: 'expired' });
  await OrderStatusHistory.create({
    order_id: orderId,
    status: 'expired',
    note: 'Payment time expired — stock reservation released automatically',
    changed_by: 'system:stock_release_worker',
  });

  console.log(`[StockRelease] ✅ Order ${orderId} expired, stock released`);
}

export const stockReleaseWorker = new Worker<StockReleaseJobData>(
  'stock-release',
  processStockRelease,
  { connection: redisConnection, concurrency: 10 }
);

stockReleaseWorker.on('completed', (job) => {
  console.log(`[StockRelease] ✅ Job ${job.id} completed`);
});

stockReleaseWorker.on('failed', (job, err) => {
  console.error(`[StockRelease] ❌ Job ${job?.id} failed:`, err.message);
});

export default stockReleaseWorker;
