import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppSelector } from '../app/hooks.js';

// ============================================================
// Splash Screen
// ============================================================

export default function SplashScreen() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Trigger animation
    requestAnimationFrame(() => setShow(true));

    // Random delay between min and max
    const min = Number(import.meta.env.VITE_SPLASH_DELAY_MIN) || 3000;
    const max = Number(import.meta.env.VITE_SPLASH_DELAY_MAX) || 5000;
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;

    const timer = setTimeout(() => {
      navigate(isAuthenticated ? '/dashboard' : '/login', { replace: true });
    }, delay);

    return () => clearTimeout(timer);
  }, [navigate, isAuthenticated]);

  return (
    <div className="splash-screen">
      <motion.div
        className="splash-logo"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={show ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="splash-logo__icon">B</div>
        <div className="splash-logo__text">B-shop</div>
      </motion.div>
      <motion.div
        className="splash-loader"
        initial={{ opacity: 0 }}
        animate={show ? { opacity: 1 } : {}}
        transition={{ delay: 0.5 }}
      >
        <div className="bui-spinner bui-spinner--md" />
      </motion.div>
    </div>
  );
}
