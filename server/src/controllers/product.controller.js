import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name: { name: 1 }
};

export const listProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort = 'newest', page = 1, limit = 12 } = req.query;

  const filter = {};
  if (search?.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }];
  }
  if (category && category !== 'All') filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.newest)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter)
  ]);

  res.json({ items, total, page: pageNum, pages: Math.max(1, Math.ceil(total / limitNum)) });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json(categories.sort((a, b) => a.localeCompare(b)));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw httpError(404, 'Product not found');
  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, image, stock, featured } = req.body || {};
  if (!name?.trim() || !description?.trim() || !category?.trim()) {
    throw httpError(400, 'Name, description and category are required');
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    throw httpError(400, 'A valid price is required');
  }
  const product = await Product.create({
    name: name.trim(),
    description: description.trim(),
    price: Number(price),
    category: category.trim(),
    image: image?.trim() || '',
    stock: Math.max(0, parseInt(stock, 10) || 0),
    featured: Boolean(featured)
  });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw httpError(404, 'Product not found');

  const fields = ['name', 'description', 'price', 'category', 'image', 'stock', 'featured'];
  for (const field of fields) {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  }
  const saved = await product.save();
  res.json(saved);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw httpError(404, 'Product not found');
  res.json({ message: 'Product deleted', _id: product._id });
});
