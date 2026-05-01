const router = require('express').Router();
const shopController = require('../controllers/shopController');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const { createShopSchema, idParamSchema, nearbyShopSchema, updateShopSchema } = require('../validators/shopSchemas');

router.get('/nearby', validate(nearbyShopSchema), shopController.nearbyShops);
router.get('/mine', authenticate, authorize('shop_owner', 'admin'), shopController.myShop);
router.get('/dashboard/summary', authenticate, authorize('shop_owner'), shopController.dashboard);
router.get('/:id', validate(idParamSchema), shopController.getShop);
router.post('/', authenticate, authorize('shop_owner', 'admin'), upload.array('images', 5), validate(createShopSchema), shopController.createShop);
router.patch('/:id', authenticate, authorize('shop_owner', 'admin'), upload.array('images', 5), validate(updateShopSchema), shopController.updateShop);

module.exports = router;
