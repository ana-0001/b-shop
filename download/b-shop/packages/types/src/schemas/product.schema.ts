import { z } from 'zod';

// ============================================================
// Product Schemas — مشتركة بين Frontend و Backend
// ============================================================

export const productStatusSchema = z.enum(['active', 'draft', 'archived']);

export const productBaseSchema = z.object({
  name: z
    .string()
    .min(3, 'اسم المنتج يجب أن يكون 3 أحرف على الأقل')
    .max(200, 'اسم المنتج يجب أن يكون أقل من 200 حرف'),
  description: z
    .string()
    .min(10, 'وصف المنتج يجب أن يكون 10 أحرف على الأقل')
    .max(5000, 'وصف المنتج يجب أن يكون أقل من 5000 حرف'),
  price: z.coerce.number().positive('السعر يجب أن يكون رقم موجب'),
  comparePrice: z.coerce.number().positive().optional().nullable(),
  sku: z
    .string()
    .min(3, 'SKU يجب أن يكون 3 أحرف على الأقل')
    .max(50, 'SKU يجب أن يكون أقل من 50 حرف'),
  stock: z.coerce.number().int().min(0, 'المخزون لا يمكن أن يكون سالب'),
  category: z.string().min(1, 'الفئة مطلوبة'),
  images: z.array(z.string().url('رابط الصورة غير صحيح')).optional(),
  status: productStatusSchema.optional().default('draft'),
});

export const createProductSchema = productBaseSchema;

export const updateProductSchema = productBaseSchema.partial();

export const productsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().optional(),
  category: z.string().optional(),
  status: productStatusSchema.optional(),
  sortBy: z.enum(['name', 'price', 'createdAt', 'stock']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductsQueryInput = z.infer<typeof productsQuerySchema>;
