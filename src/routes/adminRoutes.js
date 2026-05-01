const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { z, objectId } = require('../validators/commonSchemas');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', adminController.dashboard);
router.get('/users', adminController.listUsers);
router.get('/transactions', adminController.transactions);
router.get('/commission', adminController.commission);
router.patch(
  '/shops/:id/status',
  validate(
    z.object({
      params: z.object({ id: objectId }),
      body: z.object({ status: z.enum(['approved', 'rejected', 'suspended']) })
    })
  ),
  adminController.approveShop
);

module.exports = router;
