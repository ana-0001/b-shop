import { Router } from 'express';
import { Request, Response, NextFunction } from 'express';
import { productService } from './products.service.js';
import { validateBody, validateQuery } from '../../middleware/validate.middleware.js';
import { productsQuerySchema, createProductSchema, updateProductSchema } from '@b-shop/types/schemas';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { success, created, paginated } from '../../utils/response.js';

const router = Router();

// All routes are protected
router.use(authenticate);

// GET /products — list with filters
router.get('/', validateQuery(productsQuerySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await productService.getAll(req.query as any);
    paginated(res, result.items, result.total, (req.query as any).page, (req.query as any).limit);
  } catch (error) { next(error); }
});

// GET /products/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productService.getById(req.params.id);
    success(res, product);
  } catch (error) { next(error); }
});

// POST /products — create (admin only)
router.post('/', authorize('admin'), validateBody(createProductSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productService.create(req.body);
    created(res, product);
  } catch (error) { next(error); }
});

// PUT /products/:id — update (admin only)
router.put('/:id', authorize('admin'), validateBody(updateProductSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productService.update(req.params.id, req.body);
    success(res, product);
  } catch (error) { next(error); }
});

// DELETE /products/:id — delete (admin only)
router.delete('/:id', authorize('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await productService.delete(req.params.id);
    success(res, result);
  } catch (error) { next(error); }
});

export const productsRouter = router;
