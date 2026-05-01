const { Shop } = require('../models/Shop');
const shopService = require('../services/shopService');
const { asyncHandler } = require('../utils/asyncHandler');

const createShop = asyncHandler(async (req, res) => {
  const shop = await shopService.createShop(req.user, req.body, req.files);
  res.status(201).json({ shop });
});

const updateShop = asyncHandler(async (req, res) => {
  const shop = await shopService.updateShop(req.user, req.params.id, req.body, req.files);
  res.json({ shop });
});

const nearbyShops = asyncHandler(async (req, res) => {
  const shops = await shopService.getNearby(req.query);
  res.json({ shops });
});

const getShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id).populate('owner', 'name phone');
  if (!shop) return res.status(404).json({ message: 'Shop not found' });
  res.json({ shop });
});

const myShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  res.json({ shop });
});

const dashboard = asyncHandler(async (req, res) => {
  const { Order } = require('../models/Order');
  const shop = await Shop.findOne({ owner: req.user._id });
  if (!shop) return res.status(404).json({ message: 'Shop not found' });

  const [summary] = await Order.aggregate([
    { $match: { shop: shop._id } },
    {
      $group: {
        _id: '$shop',
        orders: { $sum: 1 },
        revenue: { $sum: '$total' },
        commission: { $sum: '$commissionAmount' },
        earnings: { $sum: '$shopEarnings' }
      }
    }
  ]);

  res.json({
    shop,
    dashboard: summary || { orders: 0, revenue: 0, commission: 0, earnings: 0 }
  });
});

module.exports = { createShop, updateShop, nearbyShops, getShop, myShop, dashboard };
