import { Worker, Job } from 'bullmq';
import { redisConnection, EmailJobData } from '../queue';
import { EmailService } from '../../../modules/notification/email.service';

const emailService = new EmailService();

export const emailWorker = new Worker<EmailJobData>(
  'email',
  async (job: Job<EmailJobData>) => {
    const data = job.data;
    console.log(`[EmailWorker] Processing job: ${data.type} for ${data.email}`);

    switch (data.type) {
      case 'verification':
        await emailService.sendVerificationEmail(data.email, data.name, data.token);
        break;
      case 'password_reset':
        await emailService.sendPasswordResetEmail(data.email, data.name, data.token);
        break;
      case 'order_confirmation':
        await emailService.sendOrderConfirmation(data.email, data.name, data.orderNumber, data.total);
        break;
      case 'payment_success':
        await emailService.sendPaymentSuccess(data.email, data.name, data.orderNumber, data.total);
        break;
      case 'order_shipped':
        await emailService.sendOrderShipped(data.email, data.name, data.orderNumber, data.trackingNumber, data.courier);
        break;
      case 'order_cancelled':
        await emailService.sendOrderCancelled(data.email, data.name, data.orderNumber, data.reason);
        break;
      default:
        console.warn(`[EmailWorker] Unknown email type: ${(data as any).type}`);
    }
  },
  {
    connection: redisConnection,
    concurrency: 5, // Process up to 5 emails concurrently
  }
);

emailWorker.on('completed', (job) => {
  console.log(`[EmailWorker] ✅ Job ${job.id} (${job.data.type}) completed`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`[EmailWorker] ❌ Job ${job?.id} failed:`, err.message);
  // After max retries exhausted, job moves to failed queue (dead-letter behavior)
});

export default emailWorker;
