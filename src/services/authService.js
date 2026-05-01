const { User } = require('../models/User');
const { ApiError } = require('../utils/apiError');
const { signAccessToken } = require('./tokenService');

function toPoint(location) {
  if (!location) return undefined;
  return { type: 'Point', coordinates: [location.lng, location.lat] };
}

async function register(payload) {
  const exists = await User.findOne({ $or: [{ email: payload.email }, { phone: payload.phone }] });
  if (exists) {
    throw new ApiError(409, 'Email or phone already registered');
  }

  const passwordHash = await User.hashPassword(payload.password);
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    role: payload.role,
    passwordHash,
    defaultAddress: payload.defaultAddress
      ? { ...payload.defaultAddress, location: toPoint(payload.defaultAddress.location) }
      : undefined
  });

  const token = signAccessToken(user);
  return { user: sanitizeUser(user), token };
}

async function login(email, password) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is inactive');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return { user: sanitizeUser(user), token: signAccessToken(user) };
}

function sanitizeUser(user) {
  const data = user.toObject ? user.toObject() : user;
  delete data.passwordHash;
  return data;
}

module.exports = { register, login, sanitizeUser, toPoint };
