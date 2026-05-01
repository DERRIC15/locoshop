const router = require('express').Router();
const reviewController = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createReviewSchema } = require('../validators/reviewSchemas');
const { z, objectId } = require('../validators/commonSchemas');

router.post('/', authenticate, authorize('customer'), validate(createReviewSchema), reviewController.createReview);
router.get(
  '/shop/:shopId',
  validate(z.object({ params: z.object({ shopId: objectId }) })),
  reviewController.listShopReviews
);

module.exports = router;
