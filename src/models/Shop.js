const mongoose = require('mongoose');
const slugify = require('slugify');

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, index: true },
    category: {
      type: String,
      required: true,
      enum: ['grocery', 'pharmacy', 'electronics', 'fashion', 'bakery', 'stationery', 'restaurant', 'other'],
      index: true
    },
    description: { type: String, maxlength: 500 },
    phone: { type: String, required: true, trim: true },
    address: {
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true }
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    images: [String],
    openingHours: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '21:00' }
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true
    },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

shopSchema.index({ location: '2dsphere' });
shopSchema.index({ name: 'text', description: 'text' });

shopSchema.pre('save', function setSlug(next) {
  if (!this.slug || this.isModified('name')) {
    this.slug = `${slugify(this.name, { lower: true, strict: true })}-${this._id.toString().slice(-6)}`;
  }
  next();
});

const Shop = mongoose.model('Shop', shopSchema);

module.exports = { Shop };
