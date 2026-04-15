import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@b-shop/types/schemas';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button, Input } from '@b-shop/shared-ui';
import { toast } from '@b-shop/shared-ui';

// ============================================================
// Forgot Password Page
// ============================================================

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api/v1'}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        setEmailSent(true);
        toast.success('تم إرسال رابط إعادة التعيين');
      }
    } catch {
      toast.error('حدث خطأ، حاول مرة أخرى');
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="auth-page">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="auth-header" style={{ textAlign: 'center' }}>
            <div className="auth-success-icon">
              <CheckCircle size={48} />
            </div>
            <h1 className="auth-title">تم الإرسال!</h1>
            <p className="auth-subtitle">
              تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني
            </p>
          </div>
          <Button fullWidth size="lg" onClick={() => navigate('/login')}>
            العودة لتسجيل الدخول
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="auth-header">
          <button className="auth-back-btn" onClick={() => navigate('/login')} aria-label="رجوع">
            <ArrowLeft size={20} />
          </button>
          <h1 className="auth-title">نسيت كلمة المرور؟</h1>
          <p className="auth-subtitle">أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="example@email.com"
            leftIcon={<Mail size={18} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" fullWidth loading={isLoading} size="lg">
            إرسال رابط إعادة التعيين
          </Button>
        </form>

        <div className="auth-footer">
          <span>تذكرت كلمة المرور؟ </span>
          <Link to="/login" className="auth-link">تسجيل الدخول</Link>
        </div>
      </motion.div>
    </div>
  );
}
