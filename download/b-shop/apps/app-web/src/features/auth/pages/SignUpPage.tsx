import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, type SignUpInput } from '@b-shop/types/schemas';
import { useAppDispatch, useAppSelector } from '../../app/hooks.js';
import { signUpThunk, clearError } from '../store/authSlice.js';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';
import { Button, Input } from '@b-shop/shared-ui';
import { toast } from '@b-shop/shared-ui';

// ============================================================
// Sign Up Page
// ============================================================

export default function SignUpPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpInput) => {
    dispatch(clearError());
    const result = await dispatch(signUpThunk({
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      password: data.password,
    }));
    if (signUpThunk.fulfilled.match(result)) {
      toast.success('تم إنشاء الحساب بنجاح');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(result.payload as string || 'فشل إنشاء الحساب');
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="auth-header">
          <div className="auth-logo">B</div>
          <h1 className="auth-title">إنشاء حساب جديد</h1>
          <p className="auth-subtitle">أنشئ حسابك وابدأ التسوق</p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
          <Input
            label="الاسم الكامل"
            type="text"
            placeholder="أدخل اسمك الكامل"
            leftIcon={<User size={18} />}
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="example@email.com"
            leftIcon={<Mail size={18} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="رقم الهاتف (اختياري)"
            type="tel"
            placeholder="+20xxxxxxxxx"
            leftIcon={<Phone size={18} />}
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="كلمة المرور"
            type="password"
            placeholder="8 أحرف على الأقل"
            leftIcon={<Lock size={18} />}
            showPasswordToggle
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            label="تأكيد كلمة المرور"
            type="password"
            placeholder="أعد كتابة كلمة المرور"
            leftIcon={<Lock size={18} />}
            showPasswordToggle
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <label className="auth-checkbox">
            <input type="checkbox" {...register('terms')} />
            <span>أوافق على <a href="#" className="auth-link">الشروط والأحكام</a></span>
          </label>
          {errors.terms && (
            <span className="auth-checkbox-error">{errors.terms.message}</span>
          )}

          <Button type="submit" fullWidth loading={isLoading} size="lg">
            إنشاء حساب
          </Button>
        </form>

        <div className="auth-footer">
          <span>لديك حساب بالفعل؟ </span>
          <Link to="/login" className="auth-link">تسجيل الدخول</Link>
        </div>
      </motion.div>
    </div>
  );
}
