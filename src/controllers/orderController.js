const { Order } = require('../models/Order');
const orderService = require('../services/orderService');
const { ApiError } = require('../utils/apiError');
const { asyncHandler } = require('../utils/asyncHandler');

const checkout = asyncHandler(async (req, res) => {
  const order = await orderService.checkout(req.user, req.body);
  res.status(201).json({ order });
});

const myOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listOrders(req.user, req.query);
  res.json(result);
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name phone').populate('shop', 'name phone location');
  if (!order) throw new ApiError(404, 'Order not found');

  const isAllowed =
    req.user.role === 'admin' ||
    order.customer._id.toString() === req.user._id.toString() ||
    order.owner.toString() === req.user._id.toString() ||
    order.deliveryPartner?.toString() === req.user._id.toString();

  if (!isAllowed) throw new ApiError(403, 'You cannot view this order');
  res.json({ order });
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.user, req.params.id, req.body.status, req.body.note);
  res.json({ order });
});

const getTracking = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).select('status tracking deliveryAddress shop customer owner deliveryPartner').populate('shop', 'name location');
  if (!order) throw new ApiError(404, 'Order not found');

  const isAllowed =
    req.user.role === 'admin' ||
    order.customer.toString() === req.user._id.toString() ||
    order.owner.toString() === req.user._id.toString() ||
    order.deliveryPartner?.toString() === req.user._id.toString();

  if (!isAllowed) throw new ApiError(403, 'You cannot track this order');
  res.json({
    tracking: order.tracking,
    status: order.status,
    shop: order.shop,
    deliveryAddress: order.deliveryAddress
  });
});

const updateTracking = asyncHandler(async (req, res) => {
  const order = await orderService.updateTracking(req.user, req.params.id, req.body);
  res.json({ tracking: order.tracking });
});

module.exports = { checkout, myOrders, getOrder, updateStatus, getTracking, updateTracking };
