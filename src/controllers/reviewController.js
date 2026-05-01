const { Review } = require('../models/Review');
const reviewService = require('../services/reviewService');
const { asyncHandler } = require('../utils/asyncHandler');

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user, req.body);
  res.status(201).json({ review });
});

const listShopReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ shop: req.params.shopId, isVisible: true })
    .populate('customer', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ reviews });
});

module.exports = { createReview, listShopReviews };
