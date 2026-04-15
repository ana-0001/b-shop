// ============================================================
// @b-shop/types — Auth Types
// ============================================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  avatar?: string | null;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'admin' | 'customer';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RefreshTokenPayload {
  userId: string;
  role: UserRole;
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
  email: string;
}
