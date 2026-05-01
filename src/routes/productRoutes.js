const router = require('express').Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const { createProductSchema, idParamSchema, productSearchSchema, updateProductSchema } = require('../validators/productSchemas');

router.get('/search', validate(productSearchSchema), productController.searchProducts);
router.get('/:id', validate(idParamSchema), productController.getProduct);
router.post('/', authenticate, authorize('shop_owner', 'admin'), upload.array('images', 6), validate(createProductSchema), productController.createProduct);
router.patch('/:id', authenticate, authorize('shop_owner', 'admin'), upload.array('images', 6), validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', authenticate, authorize('shop_owner', 'admin'), validate(idParamSchema), productController.deleteProduct);

module.exports = router;
