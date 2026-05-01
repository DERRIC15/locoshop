const mongoose = require('mongoose');
const { Product } = require('../models/Product');
const { Review } = require('../models/Review');
const { Shop } = require('../models/Shop');
const { Order } = require('../models/Order');
const { ApiError } = require('../utils/apiError');

async function createReview(customer, payload) {
  const order = await Order.findOne({ _id: payload.order, customer: customer._id, status: 'delivered' });
  if (!order) throw new ApiError(400, 'You can review only delivered orders');

  const review = await Review.create({ ...payload, customer: customer._id });
  await refreshShopRating(payload.shop);
  if (payload.product) await refreshProductRating(payload.product);
  return review;
}

async function refreshShopRating(shopId) {
  const id = new mongoose.Types.ObjectId(shopId);
  const stats = await Review.aggregate([
    { $match: { shop: id, isVisible: true } },
    { $group: { _id: '$shop', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const rating = stats[0] || { avg: 0, count: 0 };
  await Shop.findByIdAndUpdate(shopId, { ratingAverage: rating.avg, ratingCount: rating.count });
}

async function refreshProductRating(productId) {
  const id = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { product: id, isVisible: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const rating = stats[0] || { avg: 0, count: 0 };
  await Product.findByIdAndUpdate(productId, { ratingAverage: rating.avg, ratingCount: rating.count });
}

module.exports = { createReview };
