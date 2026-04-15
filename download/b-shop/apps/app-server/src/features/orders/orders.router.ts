import { Router } from 'express';
import { Request, Response, NextFunction } from 'express';
import { orderService } from './orders.service.js';
import { validateBody, validateQuery } from '../../middleware/validate.middleware.js';
import { ordersQuerySchema, updateOrderStatusSchema } from '@b-shop/types/schemas';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { success, created, paginated } from '../../utils/response.js';
import { createOrderSchema } from '@b-shop/types/schemas';

const router = Router();

router.use(authenticate);

// GET /orders — list
router.get('/', validateQuery(ordersQuerySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await orderService.getAll(req.query as any);
    paginated(res, result.items, result.total, (req.query as any).page, (req.query as any).limit);
  } catch (error) { next(error); }
});

// GET /orders/stats — dashboard stats
router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await orderService.getStats();
    success(res, stats);
  } catch (error) { next(error); }
});

// GET /orders/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.getById(req.params.id);
    success(res, order);
  } catch (error) { next(error); }
});

// POST /orders — create
router.post('/', validateBody(createOrderSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.create(req.body);
    created(res, order);
  } catch (error) { next(error); }
});

// PATCH /orders/:id/status — update status (admin only)
router.patch('/:id/status', authorize('admin'), validateBody(updateOrderStatusSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.updateStatus(req.params.id, req.body);
    success(res, order);
  } catch (error) { next(error); }
});

export const ordersRouter = router;
