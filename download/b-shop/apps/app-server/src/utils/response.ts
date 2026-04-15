import type { Response } from 'express';

type SuccessResponse<T = unknown> = {
  success: true;
  data: T;
  message?: string;
};

type ErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
};

type PaginatedResponse<T> = SuccessResponse<T[]> & {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export function success<T>(res: Response, data: T, message?: string, statusCode = 200): void {
  const body: SuccessResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
  };
  res.status(statusCode).json(body);
}

export function created<T>(res: Response, data: T, message?: string): void {
  success(res, data, message || 'Resource created successfully', 201);
}

export function paginated<T>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  total: number
): void {
  const totalPages = Math.ceil(total / limit);
  const body: PaginatedResponse<T> = {
    success: true,
    data,
    pagination: { page, limit, total, totalPages },
  };
  res.status(200).json(body);
}
