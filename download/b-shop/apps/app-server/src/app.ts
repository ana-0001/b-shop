import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { authRouter } from './features/auth/auth.router.js';
import { productsRouter } from './features/products/products.router.js';
import { ordersRouter } from './features/orders/orders.router.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { closeDatabase } from './db/index.js';

// ============================================================
// Express App
// ============================================================

const app = express();

// ─── Security ──────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
}));

// ─── Rate Limiting ─────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later' },
  },
});
app.use(env.API_PREFIX, limiter);

// ─── Body Parsing ──────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Logging ───────────────────────────────────────────────
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Health Check ──────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'B-shop API is running', timestamp: new Date().toISOString() });
});

// ─── API Routes ────────────────────────────────────────────
app.use(`${env.API_PREFIX}/auth`, authRouter);
app.use(`${env.API_PREFIX}/products`, productsRouter);
app.use(`${env.API_PREFIX}/orders`, ordersRouter);

// ─── Error Handling ────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── Start Server ──────────────────────────────────────────
const server = app.listen(env.PORT, () => {
  console.log(`\n  B-shop API Server`);
  console.log(`  -------------------`);
  console.log(`  Mode:     ${env.NODE_ENV}`);
  console.log(`  Port:     ${env.PORT}`);
  console.log(`  API:      http://localhost:${env.PORT}${env.API_PREFIX}`);
  console.log(`  Health:   http://localhost:${env.PORT}/api/health\n`);
});

// ─── Graceful Shutdown ─────────────────────────────────────
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});

export default app;
