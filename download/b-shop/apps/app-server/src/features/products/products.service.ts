import { queryOne, queryAll, run, getDatabase } from '../../db/index.js';
import { AppError } from '../../middleware/error.middleware.js';
import type { ProductsQueryInput, CreateProductInput, UpdateProductInput } from '@b-shop/types/schemas';

interface ProductRow {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice: number | null;
  sku: string;
  stock: number;
  category: string;
  images: string;
  status: string;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

function parseProduct(row: ProductRow) {
  return {
    ...row,
    images: JSON.parse(row.images || '[]'),
    price: Number(row.price),
    comparePrice: row.comparePrice ? Number(row.comparePrice) : null,
    rating: Number(row.rating),
  };
}

export const productService = {
  /**
   * Get all products with filtering and pagination
   */
  async getAll(query: ProductsQueryInput) {
    const { page = 1, limit = 10, search, category, status, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: unknown[] = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }
    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    // Validate sortBy
    const validSortColumns = ['name', 'price', 'createdAt', 'stock'];
    const sortCol = validSortColumns.includes(sortBy) ? sortBy : 'createdAt';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const totalResult = queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM products ${whereClause}`,
      params
    );
    const total = totalResult?.count || 0;

    const rows = queryAll<ProductRow>(
      `SELECT * FROM products ${whereClause} ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return {
      items: rows.map(parseProduct),
      total,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Get product by ID
   */
  async getById(id: string) {
    const row = queryOne<ProductRow>('SELECT * FROM products WHERE id = ?', [id]);
    if (!row) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    return parseProduct(row);
  },

  /**
   * Create a new product
   */
  async create(data: CreateProductInput) {
    const id = (await import('@b-shop/utils/random.js')).generateId();
    const db = getDatabase();
    db.transaction(() => {
      db.prepare(
        `INSERT INTO products (id, name, description, price, comparePrice, sku, stock, category, images, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id, data.name, data.description, data.price, data.comparePrice || null,
        data.sku, data.stock, data.category, JSON.stringify(data.images || []), data.status || 'draft'
      );
    })();

    return this.getById(id);
  },

  /**
   * Update a product
   */
  async update(id: string, data: UpdateProductInput) {
    const existing = await this.getById(id);
    if (!existing) throw new AppError('Product not found', 404);

    const fields: string[] = [];
    const values: unknown[] = [];

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = ?`);
        if (key === 'images') {
          values.push(JSON.stringify(value));
        } else {
          values.push(value);
        }
      }
    }

    if (fields.length === 0) return existing;

    fields.push('updatedAt = datetime(\'now\')');
    values.push(id);

    run(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.getById(id);
  },

  /**
   * Delete a product
   */
  async delete(id: string) {
    const product = await this.getById(id);
    run('DELETE FROM products WHERE id = ?', [id]);
    return { message: 'Product deleted successfully', id: product.id };
  },
};
