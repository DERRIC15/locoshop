require('dotenv').config();

const mongoose = require('mongoose');
const { env } = require('../config/env');
const { User } = require('../models/User');
const { Shop } = require('../models/Shop');
const { Product } = require('../models/Product');
const { Order } = require('../models/Order');
const { Review } = require('../models/Review');

async function seed() {
  await mongoose.connect(env.mongoUri);

  await Promise.all([
    User.deleteMany({}),
    Shop.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({})
  ]);

  const passwordHash = await User.hashPassword('Password@123');

  const [admin, owner, customer, deliveryPartner] = await User.create([
    {
      name: 'LocalMarket Admin',
      email: 'admin@localmarket.test',
      phone: '+919900000001',
      passwordHash,
      role: 'admin'
    },
    {
      name: 'Ravi Shop Owner',
      email: 'owner@localmarket.test',
      phone: '+919900000002',
      passwordHash,
      role: 'shop_owner'
    },
    {
      name: 'Priya Customer',
      email: 'customer@localmarket.test',
      phone: '+919900000003',
      passwordHash,
      role: 'customer',
      defaultAddress: {
        line1: 'House 12, Market Road',
        city: 'Kurnool',
        state: 'Andhra Pradesh',
        pincode: '518001',
        location: { type: 'Point', coordinates: [78.0373, 15.8267] }
      }
    },
    {
      name: 'Arjun Delivery',
      email: 'delivery@localmarket.test',
      phone: '+919900000004',
      passwordHash,
      role: 'delivery_partner'
    }
  ]);

  const shop = await Shop.create({
    owner: owner._id,
    name: 'Ravi Fresh Mart',
    category: 'grocery',
    description: 'Neighborhood grocery store with fresh daily essentials.',
    phone: '+919900000002',
    address: {
      line1: 'Shop 4, Main Bazaar',
      city: 'Kurnool',
      state: 'Andhra Pradesh',
      pincode: '518001'
    },
    location: { type: 'Point', coordinates: [78.045, 15.835] },
    status: 'approved',
    images: []
  });

  const products = await Product.create([
    {
      shop: shop._id,
      owner: owner._id,
      name: 'Sona Masoori Rice 5kg',
      category: 'grocery',
      description: 'Premium local rice pack.',
      price: 360,
      stock: 40,
      sku: 'RFM-RICE-5KG',
      unit: 'bag'
    },
    {
      shop: shop._id,
      owner: owner._id,
      name: 'Groundnut Oil 1L',
      category: 'grocery',
      description: 'Cold-pressed groundnut oil.',
      price: 210,
      stock: 25,
      sku: 'RFM-OIL-1L',
      unit: 'bottle'
    },
    {
      shop: shop._id,
      owner: owner._id,
      name: 'Fresh Tomatoes 1kg',
      category: 'vegetables',
      description: 'Fresh tomatoes sourced daily.',
      price: 45,
      stock: 60,
      sku: 'RFM-TOM-1KG',
      unit: 'kg'
    }
  ]);

  console.log(
    JSON.stringify(
      {
        message: 'Seed completed',
        users: { admin: admin.email, owner: owner.email, customer: customer.email, deliveryPartner: deliveryPartner.email },
        shop: shop.name,
        products: products.map((product) => product.name)
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
