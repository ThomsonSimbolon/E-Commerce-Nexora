import { Queue, Worker, QueueEvents, Job } from 'bullmq';
import IORedis from 'ioredis';
import { config } from '../config';

// ─── Redis Connection ─────────────────────────────────────────────────────────
const redisConnection = new IORedis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null, // Required for BullMQ
});

redisConnection.on('error', (err) => {
  console.error('[Redis] Connection error:', err.message);
});

// ─── Queue Definitions ────────────────────────────────────────────────────────

/** Email queue — async email delivery (PRD §6.7) */
export const emailQueue = new Queue('email', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 }, // 5s → 15s → 60s (PRD §16.4)
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

/** Invoice generation queue — triggered after payment confirmed (PRD §6.6) */
export const invoiceQueue = new Queue('invoice', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

/**
 * Stock release queue — delayed jobs that expire stock reservations (PRD §6.1).
 * Each job is created with a delay of stockReservation.ttlMinutes.
 */
export const stockReleaseQueue = new Queue('stock-release', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

// ─── Job Type Definitions ─────────────────────────────────────────────────────

export type EmailJobData =
  | { type: 'verification'; email: string; name: string; token: string }
  | { type: 'password_reset'; email: string; name: string; token: string }
  | { type: 'order_confirmation'; email: string; name: string; orderNumber: string; total: number }
  | { type: 'payment_success'; email: string; name: string; orderNumber: string; total: number }
  | { type: 'order_shipped'; email: string; name: string; orderNumber: string; trackingNumber: string; courier: string }
  | { type: 'order_cancelled'; email: string; name: string; orderNumber: string; reason?: string };

export type InvoiceJobData = { orderId: string; invoiceId: string };

export type StockReleaseJobData = { orderId: string; items: { variantId: string; quantity: number }[] };

// ─── Helper: Add jobs to queues ───────────────────────────────────────────────

export const queueEmail = async (data: EmailJobData): Promise<void> => {
  try {
    await emailQueue.add(data.type, data);
  } catch (err) {
    // PRD §16.4 — Redis down tidak memblokir API utama
    console.error('[Queue] Failed to queue email:', err);
  }
};

export const queueInvoice = async (data: InvoiceJobData): Promise<void> => {
  try {
    await invoiceQueue.add('generate', data);
  } catch (err) {
    console.error('[Queue] Failed to queue invoice:', err);
  }
};

export const queueStockRelease = async (data: StockReleaseJobData, delayMs: number): Promise<void> => {
  try {
    await stockReleaseQueue.add('release', data, { delay: delayMs });
  } catch (err) {
    console.error('[Queue] Failed to queue stock release:', err);
  }
};

export { redisConnection };
