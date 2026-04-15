import { queryOne, queryAll, run, getDatabase } from '../../db/index.js';
import { AppError } from '../../middleware/error.middleware.js';
import { generateId, generateOrderNumber } from '@b-shop/utils/random.js';
import type { OrdersQueryInput, CreateOrderInput, UpdateOrderStatusInput } from '@b-shop/types/schemas';

interface OrderRow {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  status: string;
  paymentStatus: string;
  shippingAddress: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
}

function parseOrder(row: OrderRow) {
  return {
    ...row,
    items: JSON.parse(row.items || '[]'),
    shippingAddress: JSON.parse(row.shippingAddress || '{}'),
    subtotal: Number(row.subtotal),
    tax: Number(row.tax),
    shipping: Number(row.shipping),
    discount: Number(row.discount),
    total: Number(row.total),
  };
}

export const orderService = {
  /**
   * Get all orders with filtering and pagination
   */
  async getAll(query: OrdersQueryInput) {
    const { page = 1, limit = 10, status, customerId, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: unknown[] = [];

    if (status) { whereClause += ' AND status = ?'; params.push(status); }
    if (customerId) { whereClause += ' AND customerId = ?'; params.push(customerId); }
    if (search) { whereClause += ' AND (orderNumber LIKE ? OR customerName LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const validSortColumns = ['createdAt', 'total', 'status'];
    const sortCol = validSortColumns.includes(sortBy) ? sortBy : 'createdAt';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const totalResult = queryOne<{ count: number }>(`SELECT COUNT(*) as count FROM orders ${whereClause}`, params);
    const total = totalResult?.count || 0;

    const rows = queryAll<OrderRow>(
      `SELECT * FROM orders ${whereClause} ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { items: rows.map(parseOrder), total, totalPages: Math.ceil(total / limit) };
  },

  /**
   * Get order by ID
   */
  async getById(id: string) {
    const row = queryOne<OrderRow>('SELECT * FROM orders WHERE id = ?', [id]);
    if (!row) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
    return parseOrder(row);
  },

  /**
   * Create a new order
   */
  async create(data: CreateOrderInput) {
    const user = queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [data.customerId]);
    if (!user) throw new AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');

    const id = generateId();
    const orderNumber = generateOrderNumber();

    // Calculate totals (simplified)
    let subtotal = 0;
    const db = getDatabase();

    for (const item of data.items) {
      const product = queryOne<{ price: number; stock: number }>('SELECT price, stock FROM products WHERE id = ?', [item.productId]);
      if (!product) throw new AppError(`Product ${item.productId} not found`, 404);
      if (product.stock < item.quantity) throw new AppError(`Insufficient stock for product ${item.productId}`, 400, 'INSUFFICIENT_STOCK');
      subtotal += product.price * item.quantity;
    }

    const tax = subtotal * 0.1;
    const shipping = 0;
    const discount = 0;
    const total = subtotal + tax + shipping - discount;

    db.transaction(() => {
      db.prepare(
        `INSERT INTO orders (id, orderNumber, customerId, customerName, customerEmail, items, subtotal, tax, shipping, discount, total, status, paymentStatus, shippingAddress, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id, orderNumber, user.id, user.name, user.email,
        JSON.stringify(data.items), subtotal, tax, shipping, discount, total,
        'pending', 'pending', JSON.stringify(data.shippingAddress), data.notes || null
      );
    })();

    return this.getById(id);
  },

  /**
   * Update order status
   */
  async updateStatus(id: string, data: UpdateOrderStatusInput) {
    const order = await this.getById(id);
    run('UPDATE orders SET status = ?, updatedAt = datetime(\'now\') WHERE id = ?', [data.status, id]);
    return this.getById(id);
  },

  /**
   * Get dashboard stats
   */
  async getStats() {
    const totalOrders = queryOne<{ count: number }>('SELECT COUNT(*) as count FROM orders')?.count || 0;
    const totalRevenue = queryOne<{ total: number }>('SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE paymentStatus = \'paid\'')?.total || 0;
    const totalCustomers = queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = \'customer\'')?.count || 0;
    const totalSales = queryOne<{ count: number }>('SELECT COUNT(*) as count FROM orders WHERE status = \'delivered\'')?.count || 0;

    // Recent orders (last 5)
    const recentRows = queryAll<OrderRow>('SELECT * FROM orders ORDER BY createdAt DESC LIMIT 5');
    const recentOrders = recentRows.map(parseOrder);

    return {
      totalSales,
      totalRevenue: Number(totalRevenue),
      totalOrders,
      totalCustomers,
      recentOrders,
    };
  },
};
