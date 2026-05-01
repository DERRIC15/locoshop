const mongoose = require('mongoose');
const { env } = require('../config/env');
const { Order } = require('../models/Order');
const { Product } = require('../models/Product');
const { Shop } = require('../models/Shop');
const { ApiError } = require('../utils/apiError');
const { buildPageResponse, getPagination } = require('../utils/pagination');
const { toPoint } = require('./authService');
const { assignDeliveryPartner, initialTracking } = require('./deliveryService');
const { createPayment } = require('./paymentService');

async function checkout(customer, payload) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const shop = await Shop.findById(payload.shop).session(session);
    if (!shop || shop.status !== 'approved') throw new ApiError(404, 'Shop not available');

    const productIds = payload.items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds }, shop: shop._id, isActive: true }).session(session);
    const productMap = new Map(products.map((product) => [product._id.toString(), product]));

    const orderItems = [];
    let subtotal = 0;

    for (const item of payload.items) {
      const product = productMap.get(item.product);
      if (!product) throw new ApiError(400, `Product not available: ${item.product}`);
      if (product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for ${product.name}`);

      product.stock -= item.quantity;
      await product.save({ session });

      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0],
        quantity: item.quantity,
        unitPrice: product.price,
        lineTotal
      });
    }

    const deliveryFee = subtotal >= 500 ? 0 : 30;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + deliveryFee + tax).toFixed(2));
    const commissionAmount = Number((subtotal * env.commissionRate).toFixed(2));
    const payment = await createPayment({ amount: total, provider: payload.paymentProvider });
    const deliveryPartner = await assignDeliveryPartner();

    const [order] = await Order.create(
      [
        {
          customer: customer._id,
          shop: shop._id,
          owner: shop.owner,
          items: orderItems,
          subtotal,
          deliveryFee,
          tax,
          total,
          commissionRate: env.commissionRate,
          commissionAmount,
          shopEarnings: Number((subtotal - commissionAmount).toFixed(2)),
          payment,
          deliveryAddress: {
            ...payload.deliveryAddress,
            location: toPoint(payload.deliveryAddress.location)
          },
          deliveryPartner,
          tracking: initialTracking(shop.location),
          statusHistory: [{ status: 'pending', note: 'Order placed', changedBy: customer._id }]
        }
      ],
      { session }
    );

    await session.commitTransaction();
    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

async function listOrders(user, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (user.role === 'customer') filter.customer = user._id;
  if (user.role === 'shop_owner') filter.owner = user._id;
  if (user.role === 'delivery_partner') filter.deliveryPartner = user._id;

  const [items, total] = await Promise.all([
    Order.find(filter).populate('customer', 'name phone').populate('shop', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter)
  ]);
  return buildPageResponse(items, total, page, limit);
}

async function updateStatus(user, id, status, note) {
  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, 'Order not found');

  const canChange =
    user.role === 'admin' ||
    (user.role === 'shop_owner' && order.owner.toString() === user._id.toString()) ||
    (user.role === 'delivery_partner' && order.deliveryPartner?.toString() === user._id.toString());

  if (!canChange) throw new ApiError(403, 'You cannot update this order');

  const transitions = {
    pending: ['accepted', 'rejected', 'cancelled'],
    accepted: ['out_for_delivery', 'cancelled'],
    out_for_delivery: ['delivered'],
    rejected: [],
    delivered: [],
    cancelled: []
  };

  if (!transitions[order.status].includes(status)) {
    throw new ApiError(400, `Cannot change order from ${order.status} to ${status}`);
  }

  order.status = status;
  order.statusHistory.push({ status, note, changedBy: user._id });
  if (status === 'delivered' && order.payment.provider === 'cod') order.payment.status = 'paid';
  return order.save();
}

async function updateTracking(user, id, payload) {
  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (user.role !== 'admin' && order.deliveryPartner?.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only assigned delivery partner can update tracking');
  }

  order.tracking = {
    currentLocation: toPoint(payload.location),
    etaMinutes: payload.etaMinutes ?? order.tracking.etaMinutes,
    lastUpdatedAt: new Date()
  };
  return order.save();
}

module.exports = { checkout, listOrders, updateStatus, updateTracking };
