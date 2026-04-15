import { queryOne, run, transaction, queryAll } from '../db/index.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { generateId, generateToken } from '@b-shop/utils/random.js';
import { AppError } from '../middleware/error.middleware.js';
import type { JwtPayload } from '../utils/jwt.js';

// ============================================================
// Auth Service
// ============================================================

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  password: string;
  role: string;
  avatar: string | null;
  isVerified: number;
  createdAt: string;
  updatedAt: string;
}

interface RefreshTokenRow {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

interface ResetTokenRow {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  used: number;
  createdAt: string;
}

function sanitizeUser(user: UserRow) {
  const { password: _password, ...safeUser } = user;
  return { ...safeUser, isVerified: Boolean(safeUser.isVerified) };
}

export const authService = {
  /**
   * Sign up a new user
   */
  async signUp(data: { name: string; email: string; phone?: string; password: string }) {
    // Check if email exists
    const existing = queryOne<UserRow>('SELECT id FROM users WHERE email = ?', [data.email]);
    if (existing) {
      throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');
    }

    const id = generateId();
    const hashedPassword = await hashPassword(data.password);

    const db = (await import('../db/index.js')).getDatabase();
    db.transaction(() => {
      db.prepare(
        'INSERT INTO users (id, name, email, phone, password) VALUES (?, ?, ?, ?, ?)'
      ).run(id, data.name, data.email.toLowerCase(), data.phone || null, hashedPassword);
    })();

    const user = queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) throw new AppError('Failed to create user', 500);

    const payload = { userId: user.id, email: user.email, role: user.role as 'admin' | 'customer' };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run(
      'INSERT INTO refresh_tokens (token, userId, expiresAt) VALUES (?, ?, ?)',
      [refreshToken, user.id, expiresAt]
    );

    return {
      user: sanitizeUser(user),
      tokens: { accessToken, refreshToken },
    };
  },

  /**
   * Login
   */
  async login(email: string, password: string) {
    const user = queryOne<UserRow>('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const payload = { userId: user.id, email: user.email, role: user.role as 'admin' | 'customer' };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run(
      'INSERT INTO refresh_tokens (token, userId, expiresAt) VALUES (?, ?, ?)',
      [refreshToken, user.id, expiresAt]
    );

    return {
      user: sanitizeUser(user),
      tokens: { accessToken, refreshToken },
    };
  },

  /**
   * Logout — blacklist the refresh token
   */
  async logout(refreshToken: string) {
    const token = queryOne<RefreshTokenRow>('SELECT * FROM refresh_tokens WHERE token = ?', [refreshToken]);
    if (token) {
      run('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
    }
    return { message: 'Logged out successfully' };
  },

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string) {
    const stored = queryOne<RefreshTokenRow>('SELECT * FROM refresh_tokens WHERE token = ?', [refreshToken]);
    if (!stored) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    // Check expiration
    if (new Date(stored.expiresAt) < new Date()) {
      run('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
      throw new AppError('Refresh token expired', 401, 'REFRESH_TOKEN_EXPIRED');
    }

    let decoded: JwtPayload;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      run('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    if (!user) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND');
    }

    const payload = { userId: user.id, email: user.email, role: user.role as 'admin' | 'customer' };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    // Rotate refresh token
    run('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run(
      'INSERT INTO refresh_tokens (token, userId, expiresAt) VALUES (?, ?, ?)',
      [newRefreshToken, user.id, expiresAt]
    );

    return {
      user: sanitizeUser(user),
      tokens: { accessToken: newAccessToken, refreshToken: newRefreshToken },
    };
  },

  /**
   * Forgot password — generate reset token
   */
  async forgotPassword(email: string) {
    const user = queryOne<UserRow>('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) {
      // Don't reveal if email exists
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const token = generateToken(32);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    run(
      'INSERT INTO reset_tokens (token, userId, expiresAt) VALUES (?, ?, ?)',
      [token, user.id, expiresAt]
    );

    // In production, send email here
    console.log(`Reset token for ${email}: ${token}`);

    return { message: 'If the email exists, a reset link has been sent' };
  },

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string) {
    const stored = queryOne<ResetTokenRow>('SELECT * FROM reset_tokens WHERE token = ? AND used = 0', [token]);
    if (!stored) {
      throw new AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
    }

    if (new Date(stored.expiresAt) < new Date()) {
      throw new AppError('Reset token has expired', 400, 'RESET_TOKEN_EXPIRED');
    }

    const hashedPassword = await hashPassword(newPassword);

    run('UPDATE users SET password = ?, updatedAt = datetime(\'now\') WHERE id = ?', [hashedPassword, stored.userId]);
    run('UPDATE reset_tokens SET used = 1 WHERE token = ?', [token]);

    return { message: 'Password has been reset successfully' };
  },

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    return sanitizeUser(user);
  },
};
