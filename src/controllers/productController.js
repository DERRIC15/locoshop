const { Product } = require('../models/Product');
const productService = require('../services/productService');
const { asyncHandler } = require('../utils/asyncHandler');

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.user, req.body, req.files);
  res.status(201).json({ product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.user, req.params.id, req.body, req.files);
  res.json({ product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.user, req.params.id);
  res.status(204).send();
});

const searchProducts = asyncHandler(async (req, res) => {
  const result = await productService.searchProducts(req.query);
  res.json(result);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate('shop', 'name category location ratingAverage');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ product });
});

module.exports = { createProduct, updateProduct, deleteProduct, searchProducts, getProduct };
