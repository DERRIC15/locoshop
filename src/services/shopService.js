const { Shop } = require('../models/Shop');
const { ApiError } = require('../utils/apiError');
const { toPoint } = require('./authService');
const { uploadMany } = require('./storageService');

async function createShop(owner, payload, files = []) {
  const existing = await Shop.findOne({ owner: owner._id, status: { $ne: 'rejected' } });
  if (existing) {
    throw new ApiError(409, 'A shop is already registered for this owner');
  }

  const images = await uploadMany(files, 'shops');
  return Shop.create({
    owner: owner._id,
    ...payload,
    location: toPoint(payload.address.location),
    images,
    status: owner.role === 'admin' ? 'approved' : 'pending'
  });
}

async function updateShop(user, id, payload, files = []) {
  const shop = await Shop.findById(id);
  if (!shop) throw new ApiError(404, 'Shop not found');
  ensureShopOwner(user, shop);

  const images = files.length ? await uploadMany(files, 'shops') : undefined;
  Object.assign(shop, {
    ...payload,
    location: payload.address?.location ? toPoint(payload.address.location) : shop.location,
    images: images ? [...shop.images, ...images] : shop.images
  });
  return shop.save();
}

async function getNearby({ lat, lng, radiusKm, category }) {
  const filter = {
    status: 'approved',
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000
      }
    }
  };
  if (category) filter.category = category;
  return Shop.find(filter).limit(50).populate('owner', 'name phone');
}

function ensureShopOwner(user, shop) {
  if (user.role === 'admin') return;
  if (shop.owner.toString() !== user._id.toString()) {
    throw new ApiError(403, 'You can manage only your own shop');
  }
}

module.exports = { createShop, updateShop, getNearby, ensureShopOwner };
