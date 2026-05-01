const router = require('express').Router();
const orderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { checkoutSchema, idParamSchema, statusSchema, trackingSchema } = require('../validators/orderSchemas');

router.use(authenticate);

router.post('/checkout', authorize('customer'), validate(checkoutSchema), orderController.checkout);
router.get('/my', orderController.myOrders);
router.get('/:id', validate(idParamSchema), orderController.getOrder);
router.patch('/:id/status', authorize('shop_owner', 'admin', 'delivery_partner'), validate(statusSchema), orderController.updateStatus);
router.get('/:id/tracking', validate(idParamSchema), orderController.getTracking);
router.patch('/:id/tracking', authorize('delivery_partner', 'admin'), validate(trackingSchema), orderController.updateTracking);

module.exports = router;
