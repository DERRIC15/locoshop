const { Product } = require('../models/Product');
const { Shop } = require('../models/Shop');
const { ApiError } = require('../utils/apiError');
const { buildPageResponse, getPagination } = require('../utils/pagination');
const { ensureShopOwner } = require('./shopService');
const { uploadMany } = require('./storageService');

async function createProduct(user, payload, files = []) {
  const shop = await Shop.findById(payload.shop);
  if (!shop) throw new ApiError(404, 'Shop not found');
  ensureShopOwner(user, shop);

  const images = await uploadMany(files, 'products');
  return Product.create({
    ...payload,
    owner: user.role === 'admin' ? shop.owner : user._id,
    images
  });
}

async function updateProduct(user, id, payload, files = []) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Product not found');
  const shop = await Shop.findById(product.shop);
  ensureShopOwner(user, shop);

  const images = files.length ? await uploadMany(files, 'products') : undefined;
  Object.assign(product, payload);
  if (images) product.images.push(...images);
  return product.save();
}

async function deleteProduct(user, id) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Product not found');
  const shop = await Shop.findById(product.shop);
  ensureShopOwner(user, shop);

  product.isActive = false;
  await product.save();
}

async function searchProducts(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { isActive: true };

  if (query.q) filter.$text = { $search: query.q };
  if (query.category) filter.category = query.category.toLowerCase();
  if (query.shop) filter.shop = query.shop;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = query.minPrice;
    if (query.maxPrice) filter.price.$lte = query.maxPrice;
  }

  const [items, total] = await Promise.all([
    Product.find(filter).populate('shop', 'name category location').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter)
  ]);

  return buildPageResponse(items, total, page, limit);
}

module.exports = { createProduct, updateProduct, deleteProduct, searchProducts };
