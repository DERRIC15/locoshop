const { Order } = require('../models/Order');
const { Shop } = require('../models/Shop');
const { User } = require('../models/User');
const { asyncHandler } = require('../utils/asyncHandler');

const dashboard = asyncHandler(async (_req, res) => {
  const [users, shops, orders, revenue] = await Promise.all([
    User.countDocuments(),
    Shop.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$total' }, commission: { $sum: '$commissionAmount' } } }])
  ]);

  res.json({
    users,
    shops,
    orders,
    revenue: revenue[0]?.total || 0,
    commission: revenue[0]?.commission || 0
  });
});

const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(100);
  res.json({ users });
});

const approveShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!shop) return res.status(404).json({ message: 'Shop not found' });
  res.json({ shop });
});

const transactions = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate('customer', 'name').populate('shop', 'name').sort({ createdAt: -1 }).limit(100);
  res.json({ orders });
});

const commission = asyncHandler(async (_req, res) => {
  const data = await Order.aggregate([
    { $match: { status: { $in: ['accepted', 'out_for_delivery', 'delivered'] } } },
    { $group: { _id: '$shop', totalOrders: { $sum: 1 }, subtotal: { $sum: '$subtotal' }, commission: { $sum: '$commissionAmount' }, shopEarnings: { $sum: '$shopEarnings' } } },
    { $sort: { commission: -1 } }
  ]);
  res.json({ commission: data });
});

module.exports = { dashboard, listUsers, approveShop, transactions, commission };
