const crypto = require('crypto');
const { User } = require('../models/User');
const { ApiError } = require('../utils/apiError');
const { env } = require('../config/env');
const { signAccessToken } = require('./tokenService');
const { sanitizeUser } = require('./authService');

const otpStore = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;

function normalizeIdentifier(identifier) {
  const value = identifier.trim().toLowerCase();
  const isEmail = value.includes('@');
  return {
    value,
    channel: isEmail ? 'email' : 'phone',
    query: isEmail ? { email: value } : { phone: value }
  };
}

async function requestOtp({ identifier, role, intent = 'login', name }) {
  const normalized = normalizeIdentifier(identifier);
  const existingUser = await User.findOne(normalized.query);

  if (intent === 'login' && !existingUser) {
    throw new ApiError(404, 'No account found. Create a new user first.');
  }

  if (intent === 'create' && existingUser) {
    throw new ApiError(409, 'Account already exists. Use login instead.');
  }

  const otp = generateOtp();
  otpStore.set(normalized.value, {
    otpHash: hashOtp(otp),
    role,
    intent,
    name,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0
  });

  const response = {
    channel: normalized.channel,
    destination: maskIdentifier(normalized.value, normalized.channel),
    expiresInSeconds: OTP_TTL_MS / 1000
  };

  if (env.showDevOtp) response.devOtp = otp;
  console.log(`LocalMarket OTP for ${normalized.value}: ${otp}`);
  return response;
}

async function verifyOtp({ identifier, otp, role }) {
  const normalized = normalizeIdentifier(identifier);
  const record = otpStore.get(normalized.value);

  if (!record || record.expiresAt < Date.now()) {
    otpStore.delete(normalized.value);
    throw new ApiError(400, 'OTP expired. Request a new OTP.');
  }

  if (record.attempts >= 5) {
    otpStore.delete(normalized.value);
    throw new ApiError(429, 'Too many OTP attempts. Request a new OTP.');
  }

  record.attempts += 1;
  if (record.otpHash !== hashOtp(otp)) {
    throw new ApiError(400, 'Invalid OTP');
  }

  otpStore.delete(normalized.value);

  let user = await User.findOne(normalized.query);
  if (!user && record.intent !== 'create') {
    throw new ApiError(404, 'No account found. Create a new user first.');
  }

  if (!user) {
    user = await User.create({
      name: record.name || (normalized.channel === 'email' ? normalized.value.split('@')[0] : `User ${normalized.value.slice(-4)}`),
      role: record.role || role,
      ...(normalized.channel === 'email' ? { email: normalized.value } : { phone: normalized.value })
    });
  } else if (!user.isActive) {
    throw new ApiError(403, 'Account is inactive');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: sanitizeUser(user),
    token: signAccessToken(user)
  };
}

function generateOtp() {
  if (env.nodeEnv !== 'production' && env.otpFixedCode) return env.otpFixedCode;
  return String(crypto.randomInt(100000, 999999));
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function maskIdentifier(value, channel) {
  if (channel === 'email') {
    const [name, domain] = value.split('@');
    return `${name.slice(0, 2)}***@${domain}`;
  }
  return `${value.slice(0, 3)}***${value.slice(-3)}`;
}

module.exports = { requestOtp, verifyOtp };
