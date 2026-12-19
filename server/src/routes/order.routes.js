import { Router } from 'express';
import { cancelOrder, createOrder, getOrder, myOrders } from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/:id', getOrder);
router.patch('/:id/cancel', cancelOrder);

export default router;
