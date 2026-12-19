import { Router } from 'express';
import {
  getStats,
  listOrders,
  listUsers,
  updateOrderStatus
} from '../controllers/admin.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/orders', listOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/users', listUsers);

export default router;
