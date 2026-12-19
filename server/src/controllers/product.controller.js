import { query } from '../db/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const PRODUCT_COLUMNS =
  'id AS _id, name, description, price, category, image, stock, featured, created_at AS "createdAt", updated_at AS "updatedAt"';

const SORTS = {
  newest: 'created_at DESC',
  price_asc: 'price ASC',
  price_desc: 'price DESC',
  name: 'name ASC'
};

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const listProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort = 'newest', page = 1, limit = 12 } = req.query;

  const where = [];
  const params = [];

  if (search?.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(name ILIKE $${params.length} OR description ILIKE $${params.length})`);
  }
  if (category && category !== 'All') {
    params.push(category);
    where.push(`category = $${params.length}`);
  }
  if (minPrice) {
    params.push(Number(minPrice));
    where.push(`price >= $${params.length}`);
  }
  if (maxPrice) {
    params.push(Number(maxPrice));
    where.push(`price <= $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderSql = SORTS[sort] || SORTS.newest;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const offset = (pageNum - 1) * limitNum;

  const [items, count] = await Promise.all([
    query(
      `SELECT ${PRODUCT_COLUMNS} FROM products ${whereSql} ORDER BY ${orderSql} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limitNum, offset]
    ),
    query(`SELECT COUNT(*)::int AS total FROM products ${whereSql}`, params)
  ]);

  const total = count.rows[0].total;
  res.json({ items: items.rows, total, page: pageNum, pages: Math.max(1, Math.ceil(total / limitNum)) });
});

export const getCategories = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT DISTINCT category FROM products ORDER BY category ASC');
  res.json(rows.map((row) => row.category));
});

export const getProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Product not found');
  const { rows } = await query(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`, [id]);
  if (!rows[0]) throw httpError(404, 'Product not found');
  res.json(rows[0]);
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, image, stock, featured } = req.body || {};
  if (!name?.trim() || !description?.trim() || !category?.trim()) {
    throw httpError(400, 'Name, description and category are required');
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    throw httpError(400, 'A valid price is required');
  }

  const { rows } = await query(
    `INSERT INTO products (name, description, price, category, image, stock, featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${PRODUCT_COLUMNS}`,
    [
      name.trim(),
      description.trim(),
      Number(price),
      category.trim(),
      image?.trim() || '',
      Math.max(0, parseInt(stock, 10) || 0),
      Boolean(featured)
    ]
  );
  res.status(201).json(rows[0]);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Product not found');

  const updatable = ['name', 'description', 'price', 'category', 'image', 'stock', 'featured'];
  const sets = [];
  const values = [];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      values.push(req.body[field]);
      sets.push(`${field} = $${values.length}`);
    }
  }
  if (sets.length === 0) throw httpError(400, 'Nothing to update');

  values.push(id);
  const { rows } = await query(
    `UPDATE products SET ${sets.join(', ')}, updated_at = now() WHERE id = $${values.length} RETURNING ${PRODUCT_COLUMNS}`,
    values
  );
  if (!rows[0]) throw httpError(404, 'Product not found');
  res.json(rows[0]);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Product not found');
  const { rows } = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  if (!rows[0]) throw httpError(404, 'Product not found');
  res.json({ message: 'Product deleted', _id: rows[0].id });
});

export const restockProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) throw httpError(404, 'Product not found');

  const amount = Number(req.body?.amount);
  if (!Number.isInteger(amount) || amount < 1) {
    throw httpError(400, 'Amount must be a positive whole number');
  }

  const { rows } = await query(
    `UPDATE products SET stock = stock + $1, updated_at = now() WHERE id = $2 RETURNING ${PRODUCT_COLUMNS}`,
    [amount, id]
  );
  if (!rows[0]) throw httpError(404, 'Product not found');
  res.json(rows[0]);
});
