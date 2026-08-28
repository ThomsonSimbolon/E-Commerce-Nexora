import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../../common/config';
import { User } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { EmailService } from '../notification/email.service';

const emailService = new EmailService();

interface RegisterDto {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface LoginDto {
  email: string;
  password: string;
}

export class AuthService {
  private generateAccessToken(payload: { id: string; email: string; role: string }): string {
    return jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiresIn as any,
    });
  }

  private generateRefreshToken(payload: { id: string }): string {
    return jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn as any,
    });
  }

  async register(dto: RegisterDto) {
    const existing = await User.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ApiError(409, 'Email already registered');
    }

    const password_hash = await bcrypt.hash(dto.password, 12);
    const email_verification_token = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name: dto.name,
      email: dto.email,
      password_hash,
      phone: dto.phone,
      email_verification_token,
    });

    // Send verification email (async, non-blocking)
    emailService.sendVerificationEmail(user.email, user.name, email_verification_token).catch(console.error);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  async login(dto: LoginDto) {
    const user = await User.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.is_active) {
      throw new ApiError(403, 'Account is deactivated. Please contact support.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const accessToken = this.generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = this.generateRefreshToken({ id: user.id });

    // Store refresh token hash
    await user.update({ refresh_token: await bcrypt.hash(refreshToken, 8) });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified,
      },
    };
  }

  async refreshToken(token: string) {
    if (!token) throw new ApiError(401, 'Refresh token required');

    let decoded: { id: string };
    try {
      decoded = jwt.verify(token, config.jwt.refreshSecret) as { id: string };
    } catch {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.refresh_token) {
      throw new ApiError(401, 'Session expired, please login again');
    }

    const isTokenValid = await bcrypt.compare(token, user.refresh_token);
    if (!isTokenValid) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const accessToken = this.generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const newRefreshToken = this.generateRefreshToken({ id: user.id });

    await user.update({ refresh_token: await bcrypt.hash(newRefreshToken, 8) });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string): Promise<void> {
    await User.update({ refresh_token: undefined }, { where: { id: userId } });
  }

  async verifyEmail(token: string): Promise<void> {
    if (!token) throw new ApiError(400, 'Verification token required');

    const user = await User.findOne({ where: { email_verification_token: token } });
    if (!user) throw new ApiError(400, 'Invalid or expired verification token');

    await user.update({
      is_verified: true,
      email_verification_token: undefined,
    });
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ where: { email } });
    if (!user) return; // Don't reveal if email exists

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({
      password_reset_token: resetToken,
      password_reset_expires: resetExpires,
    });

    emailService.sendPasswordResetEmail(user.email, user.name, resetToken).catch(console.error);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (!token) throw new ApiError(400, 'Reset token required');

    const user = await User.findOne({ where: { password_reset_token: token } });
    if (!user || !user.password_reset_expires) {
      throw new ApiError(400, 'Invalid or expired reset token');
    }

    if (new Date() > user.password_reset_expires) {
      throw new ApiError(400, 'Reset token has expired');
    }

    const password_hash = await bcrypt.hash(newPassword, 12);
    await user.update({
      password_hash,
      password_reset_token: undefined,
      password_reset_expires: undefined,
      refresh_token: undefined,
    });
  }

  async getProfile(userId: string) {
    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'phone', 'role', 'is_verified', 'is_active', 'created_at'],
    });
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  }

  async updateProfile(userId: string, dto: { name?: string; phone?: string }) {
    const user = await User.findByPk(userId);
    if (!user) throw new ApiError(404, 'User not found');

    await user.update({ name: dto.name, phone: dto.phone });
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findByPk(userId);
    if (!user) throw new ApiError(404, 'User not found');

    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) throw new ApiError(400, 'Current password is incorrect');

    const password_hash = await bcrypt.hash(newPassword, 12);
    await user.update({ password_hash });
  }
}
