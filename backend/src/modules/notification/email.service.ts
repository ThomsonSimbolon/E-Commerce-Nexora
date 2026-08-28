import nodemailer from 'nodemailer';
import { config } from '../../common/config';
import { EmailLog } from '../../database/models/Review';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      auth: {
        user: config.mail.user,
        pass: config.mail.password,
      },
    });
  }

  private async send(options: {
    to: string;
    subject: string;
    html: string;
    userId?: string;
    type: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"${config.mail.fromName}" <${config.mail.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });

      await EmailLog.create({
        user_id: options.userId,
        recipient_email: options.to,
        type: options.type,
        status: 'sent',
        sent_at: new Date(),
      });
    } catch (error) {
      await EmailLog.create({
        user_id: options.userId,
        recipient_email: options.to,
        type: options.type,
        status: 'failed',
        error_message: String(error),
      });
      throw error;
    }
  }

  async sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
    const verifyUrl = `${config.app.frontendUrl}/verify-email?token=${token}`;
    await this.send({
      to: email,
      subject: 'Verify your email - EcommerceApp',
      type: 'email_verification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #6366f1;">Welcome to EcommerceApp, ${name}!</h2>
          <p>Please verify your email address to get started.</p>
          <a href="${verifyUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin: 16px 0;">Verify Email</a>
          <p style="color: #888; font-size: 14px;">This link expires in 24 hours. If you didn't register, please ignore this email.</p>
        </div>
      `,
    });
  }

  async sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
    const resetUrl = `${config.app.frontendUrl}/reset-password?token=${token}`;
    await this.send({
      to: email,
      subject: 'Reset your password - EcommerceApp',
      type: 'password_reset',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #6366f1;">Password Reset Request</h2>
          <p>Hi ${name}, we received a request to reset your password.</p>
          <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin: 16px 0;">Reset Password</a>
          <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
        </div>
      `,
    });
  }

  async sendOrderConfirmation(email: string, name: string, orderNumber: string, total: number): Promise<void> {
    await this.send({
      to: email,
      subject: `Order Confirmed: ${orderNumber}`,
      type: 'order_confirmation',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #6366f1;">Order Confirmed! 🎉</h2>
          <p>Hi ${name}, your order <strong>${orderNumber}</strong> has been placed successfully.</p>
          <p>Total: <strong>Rp ${total.toLocaleString('id-ID')}</strong></p>
          <p>Please complete your payment to process your order.</p>
          <a href="${config.app.frontendUrl}/orders" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">View Order</a>
        </div>
      `,
    });
  }

  async sendPaymentSuccess(email: string, name: string, orderNumber: string, total: number): Promise<void> {
    await this.send({
      to: email,
      subject: `Payment Successful: ${orderNumber}`,
      type: 'payment_success',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #22c55e;">Payment Received! ✅</h2>
          <p>Hi ${name}, we've received your payment for order <strong>${orderNumber}</strong>.</p>
          <p>Total Paid: <strong>Rp ${total.toLocaleString('id-ID')}</strong></p>
          <p>Your order is now being processed.</p>
          <a href="${config.app.frontendUrl}/orders" style="display: inline-block; background: #22c55e; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Track Order</a>
        </div>
      `,
    });
  }

  async sendOrderShipped(email: string, name: string, orderNumber: string, trackingNumber: string, courier: string): Promise<void> {
    await this.send({
      to: email,
      subject: `Your Order is On the Way: ${orderNumber}`,
      type: 'order_shipped',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">Your Order is Shipped! 🚚</h2>
          <p>Hi ${name}, your order <strong>${orderNumber}</strong> is on its way!</p>
          <p>Courier: <strong>${courier}</strong></p>
          <p>Tracking Number: <strong>${trackingNumber}</strong></p>
          <a href="${config.app.frontendUrl}/orders" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Track Order</a>
        </div>
      `,
    });
  }

  async sendOrderCancelled(email: string, name: string, orderNumber: string, reason?: string): Promise<void> {
    await this.send({
      to: email,
      subject: `Order Cancelled: ${orderNumber}`,
      type: 'order_cancelled',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ef4444;">Order Cancelled</h2>
          <p>Hi ${name}, your order <strong>${orderNumber}</strong> has been cancelled.</p>
          ${reason ? `<p>Reason: ${reason}</p>` : ''}
          <p>If you have any questions, please contact our support.</p>
        </div>
      `,
    });
  }
}
