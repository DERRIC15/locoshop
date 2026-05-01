const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: String,
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], validate: [(items) => items.length > 0, 'Order must have items'] },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
    commissionRate: { type: Number, required: true, min: 0 },
    commissionAmount: { type: Number, required: true, min: 0 },
    shopEarnings: { type: Number, required: true, min: 0 },
    payment: {
      provider: { type: String, enum: ['stripe', 'cod', 'mock'], default: 'mock' },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      transactionId: String,
      clientSecret: String
    },
    deliveryAddress: {
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true }
      }
    },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tracking: {
      currentLocation: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] }
      },
      etaMinutes: { type: Number, default: 30 },
      lastUpdatedAt: Date
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'pending',
      index: true
    },
    statusHistory: [
      {
        status: String,
        note: String,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

orderSchema.index({ 'deliveryAddress.location': '2dsphere' });

orderSchema.pre('save', function setOrderNumber(next) {
  if (!this.orderNumber) {
    this.orderNumber = `LM-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = { Order };
