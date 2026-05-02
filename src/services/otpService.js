const crypto = require('crypto');
const { User } = require('../models/User');
const { ApiError } = require('../utils/apiError');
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

async function requestOtp({ identifier, role }) {
  const normalized = normalizeIdentifier(identifier);
  const otp = generateOtp();
  otpStore.set(normalized.value, {
    otpHash: hashOtp(otp),
    role,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0
  });

  return {
    channel: normalized.channel,
    destination: maskIdentifier(normalized.value, normalized.channel),
    expiresInSeconds: OTP_TTL_MS / 1000,
    // Development helper. Replace this with SMS/email delivery in production.
    devOtp: otp
  };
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
  if (!user) {
    user = await User.create({
      name: normalized.channel === 'email' ? normalized.value.split('@')[0] : `User ${normalized.value.slice(-4)}`,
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
