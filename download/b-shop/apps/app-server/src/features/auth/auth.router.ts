import { Router } from 'express';
import { authController } from './auth.controller.js';
import { validateBody } from '../../middleware/validate.middleware.js';
import { loginSchema, signUpSchema, forgotPasswordSchema, resetPasswordSchema } from '@b-shop/types/schemas';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.post('/login', validateBody(loginSchema), authController.login);
router.post('/signup', validateBody(signUpSchema), authController.signUp);
router.post('/refresh', authController.refreshToken);
router.post('/forgot-password', validateBody(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);

export const authRouter = router;
