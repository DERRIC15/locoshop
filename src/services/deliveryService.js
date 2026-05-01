const { User } = require('../models/User');

async function assignDeliveryPartner() {
  const partner = await User.findOne({ role: 'delivery_partner', isActive: true }).sort({ updatedAt: 1 });
  return partner?._id;
}

function initialTracking(shopLocation) {
  return {
    currentLocation: shopLocation,
    etaMinutes: 30,
    lastUpdatedAt: new Date()
  };
}

module.exports = { assignDeliveryPartner, initialTracking };
