import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@b-shop/types/schemas';
import { useAppDispatch, useAppSelector } from '../../app/hooks.js';
import { loginThunk, clearError } from '../store/authSlice.js';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Button, Input } from '@b-shop/shared-ui';
import { toast } from '@b-shop/shared-ui';

// ============================================================
// Login Page
// ============================================================

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((s) => s.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    dispatch(clearError());
    const result = await dispatch(loginThunk(data));
    if (loginThunk.fulfilled.match(result)) {
      toast.success('تم تسجيل الدخول بنجاح');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(result.payload as string || 'فشل تسجيل الدخول');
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
          <h1 className="auth-title">مرحباً بعودتك</h1>
          <p className="auth-subtitle">سجل دخولك للمتابعة</p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="example@email.com"
            leftIcon={<Mail size={18} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="كلمة المرور"
            type="password"
            placeholder="أدخل كلمة المرور"
            leftIcon={<Lock size={18} />}
            showPasswordToggle
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="auth-form__actions">
            <Link to="/forgot-password" className="auth-link">
              نسيت كلمة المرور؟
            </Link>
          </div>

          <Button type="submit" fullWidth loading={isLoading} size="lg">
            تسجيل الدخول
          </Button>
        </form>

        <div className="auth-footer">
          <span>ليس لديك حساب؟ </span>
          <Link to="/signup" className="auth-link">إنشاء حساب</Link>
        </div>
      </motion.div>
    </div>
  );
}
