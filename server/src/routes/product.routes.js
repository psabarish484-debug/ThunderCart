import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProduct,
  listProducts,
  restockProduct,
  updateProduct
} from '../controllers/product.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', listProducts);
router.get('/categories', getCategories);
router.get('/:id', getProduct);

router.post('/', protect, adminOnly, createProduct);
router.post('/:id/stock', protect, adminOnly, restockProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
