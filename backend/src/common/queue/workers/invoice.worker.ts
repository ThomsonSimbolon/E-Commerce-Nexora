import { Worker, Job } from 'bullmq';
import * as path from 'path';
import * as fs from 'fs';
import PDFDocument from 'pdfkit';
import { redisConnection, InvoiceJobData } from '../queue';
import { Order, OrderItem, Invoice, Address, User, Coupon, Shipment } from '../../../database/models';
import { config } from '../../../common/config';
import { formatRupiah } from '../../../common/utils/helpers';

async function generateInvoicePdf(job: Job<InvoiceJobData>): Promise<void> {
  const { orderId, invoiceId } = job.data;

  const order = await Order.findByPk(orderId, {
    include: [
      { model: OrderItem, as: 'items' },
      { model: Address, as: 'address' },
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: Coupon, as: 'coupon', attributes: ['code', 'type', 'value'] },
      { model: Shipment, as: 'shipment' },
    ],
  });

  if (!order) {
    console.error(`[InvoiceWorker] Order ${orderId} not found`);
    return;
  }

  const invoice = await Invoice.findByPk(invoiceId);
  if (!invoice) return;

  // Ensure uploads/invoices directory exists
  const invoiceDir = path.join(process.cwd(), config.upload.dir, 'invoices');
  if (!fs.existsSync(invoiceDir)) fs.mkdirSync(invoiceDir, { recursive: true });

  const fileName = `${invoice.invoice_number}.pdf`;
  const filePath = path.join(invoiceDir, fileName);
  const fileUrl = `${config.app.url}/uploads/invoices/${fileName}`;

  const user = (order as any).user;
  const address = (order as any).address;
  const items: any[] = (order as any).items || [];
  const shipment = (order as any).shipment;
  const coupon = (order as any).coupon;

  // ─── Generate PDF with pdfkit ────────────────────────────────────────────────
  await new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const BRAND_COLOR = '#6366f1';
    const GRAY = '#6b7280';
    const pageWidth = doc.page.width - 100; // accounting for margins

    // ── Header ──────────────────────────────────────────────────────────────
    doc.fontSize(24).fillColor(BRAND_COLOR).text('INVOICE', 50, 50, { align: 'right' });
    doc.fontSize(10).fillColor(GRAY).text('EcommerceApp', 50, 50);
    doc.text('Jakarta, Indonesia', 50, 65);
    doc.text('support@ecommerceapp.com', 50, 80);

    doc.moveDown(2);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(BRAND_COLOR);
    doc.moveDown(0.5);

    // ── Invoice Meta ─────────────────────────────────────────────────────────
    const metaY = doc.y;
    doc.fontSize(10).fillColor('#111827');
    doc.text(`Invoice No: ${invoice.invoice_number}`, 50, metaY, { width: 250 });
    doc.text(`Order No: ${order.order_number}`, 50, metaY + 15);
    doc.text(`Date: ${new Date(invoice.generated_at || Date.now()).toLocaleDateString('id-ID')}`, 50, metaY + 30);

    // ── Customer Info ─────────────────────────────────────────────────────────
    doc.text(`Bill To:`, 300, metaY, { width: 250 });
    doc.text(user?.name || 'Customer', 300, metaY + 15);
    doc.text(user?.email || '', 300, metaY + 30);
    if (address) {
      doc.text(`${address.address}, ${address.city}`, 300, metaY + 45, { width: 250 });
      doc.text(`${address.province} ${address.postal_code}`, 300, metaY + 60);
    }

    doc.y = metaY + 85;
    doc.moveDown(1);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#e5e7eb');
    doc.moveDown(0.5);

    // ── Items Table Header ────────────────────────────────────────────────────
    const tableTop = doc.y;
    doc.fontSize(9).fillColor(GRAY);
    doc.text('ITEM', 50, tableTop, { width: 220 });
    doc.text('QTY', 270, tableTop, { width: 60, align: 'center' });
    doc.text('UNIT PRICE', 330, tableTop, { width: 100, align: 'right' });
    doc.text('SUBTOTAL', 430, tableTop, { width: 100, align: 'right' });
    doc.moveDown(0.3);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#e5e7eb');

    // ── Items ─────────────────────────────────────────────────────────────────
    doc.fontSize(9).fillColor('#111827');
    for (const item of items) {
      doc.moveDown(0.3);
      const rowY = doc.y;
      const name = `${item.product_name_snapshot} (${item.variant_name_snapshot})`;
      doc.text(name, 50, rowY, { width: 220 });
      doc.text(String(item.quantity), 270, rowY, { width: 60, align: 'center' });
      doc.text(formatRupiah(Number(item.price_snapshot)), 330, rowY, { width: 100, align: 'right' });
      doc.text(formatRupiah(Number(item.subtotal)), 430, rowY, { width: 100, align: 'right' });
    }

    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#e5e7eb');
    doc.moveDown(0.5);

    // ── Totals ────────────────────────────────────────────────────────────────
    const totalsX = 330;
    doc.fillColor(GRAY);
    doc.text('Subtotal', totalsX, doc.y, { width: 100 });
    doc.text(formatRupiah(Number(order.subtotal)), 430, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });

    if (Number(order.discount) > 0) {
      doc.moveDown(0.3);
      doc.text(`Discount (${coupon?.code || 'COUPON'})`, totalsX, doc.y, { width: 100 });
      doc.text(`-${formatRupiah(Number(order.discount))}`, 430, doc.y - doc.currentLineHeight(), { width: 100, align: 'right', fill: true });
    }

    doc.moveDown(0.3);
    doc.text('Shipping', totalsX, doc.y, { width: 100 });
    doc.text(formatRupiah(Number(order.shipping_cost)), 430, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
    if (shipment) {
      doc.fillColor('#9ca3af').text(`(${shipment.courier} ${shipment.service})`, totalsX, doc.y, { width: 200 });
    }

    doc.moveDown(0.5);
    doc.moveTo(330, doc.y).lineTo(550, doc.y).stroke('#e5e7eb');
    doc.moveDown(0.3);

    doc.fontSize(11).fillColor(BRAND_COLOR);
    doc.text('TOTAL', totalsX, doc.y, { width: 100 });
    doc.text(formatRupiah(Number(order.total)), 430, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });

    // ── Footer ─────────────────────────────────────────────────────────────────
    doc.fontSize(8).fillColor(GRAY);
    doc.text('Thank you for shopping with EcommerceApp!', 50, 750, { align: 'center', width: pageWidth });
    doc.text('Questions? Contact support@ecommerceapp.com', 50, 763, { align: 'center', width: pageWidth });

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  // Update invoice record with file path and URL
  await invoice.update({
    file_path: filePath,
    file_url: fileUrl,
    generated_at: new Date(),
  });

  console.log(`[InvoiceWorker] ✅ Invoice generated: ${fileName}`);
}

export const invoiceWorker = new Worker<InvoiceJobData>(
  'invoice',
  generateInvoicePdf,
  { connection: redisConnection, concurrency: 2 }
);

invoiceWorker.on('failed', (job, err) => {
  console.error(`[InvoiceWorker] ❌ Job ${job?.id} failed:`, err.message);
});

export default invoiceWorker;
