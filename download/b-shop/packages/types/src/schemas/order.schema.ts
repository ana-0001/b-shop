import { z } from 'zod';

// ============================================================
// Order Schemas — مشتركة بين Frontend و Backend
// ============================================================

export const orderStatusSchema = z.enum([
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]);

export const paymentStatusSchema = z.enum([
  'pending',
  'paid',
  'failed',
  'refunded',
]);

export const shippingAddressSchema = z.object({
  fullName: z.string().min(2, 'الاسم الكامل مطلوب'),
  phone: z.string().min(7, 'رقم الهاتف مطلوب'),
  address: z.string().min(5, 'العنوان مطلوب'),
  city: z.string().min(2, 'المدينة مطلوبة'),
  state: z.string().optional(),
  zipCode: z.string().min(3, 'الرمز البريدي مطلوب'),
  country: z.string().min(2, 'الدولة مطلوبة'),
});

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'معرف المنتج مطلوب'),
  quantity: z.number().int().positive('الكمية يجب أن تكون 1 على الأقل'),
});

export const createOrderSchema = z.object({
  customerId: z.string().min(1, 'معرف العميل مطلوب'),
  items: z.array(orderItemSchema).min(1, 'يجب إضافة منتج واحد على الأقل'),
  shippingAddress: shippingAddressSchema,
  notes: z.string().max(1000).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export const ordersQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  status: orderStatusSchema.optional(),
  customerId: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'total', 'status']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type OrdersQueryInput = z.infer<typeof ordersQuerySchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
