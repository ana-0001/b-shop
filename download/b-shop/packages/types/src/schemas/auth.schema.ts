import { z } from 'zod';

// ============================================================
// Auth Schemas — مشتركة بين Frontend و Backend
// ============================================================

export const emailSchema = z
  .string()
  .min(1, 'البريد الإلكتروني مطلوب')
  .email('صيغة البريد الإلكتروني غير صحيحة');

export const passwordSchema = z
  .string()
  .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل');

export const nameSchema = z
  .string()
  .min(2, 'الاسم يجب أن يكون حرفين على الأقل')
  .max(50, 'الاسم يجب أن يكون أقل من 50 حرف');

export const phoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{7,14}$/, 'صيغة رقم الهاتف غير صحيحة')
  .optional()
  .or(z.literal(''));

// ---- Login ----
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;

// ---- Sign Up ----
export const signUpSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
    terms: z.literal(true, {
      errorMap: () => ({ message: 'يجب الموافقة على الشروط والأحكام' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;

// ---- Forgot Password ----
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ---- Reset Password ----
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'الرمز مطلوب'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
