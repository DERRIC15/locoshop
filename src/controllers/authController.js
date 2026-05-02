const authService = require('../services/authService');
const otpService = require('../services/otpService');
const { asyncHandler } = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  res.json(result);
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const requestOtp = asyncHandler(async (req, res) => {
  const result = await otpService.requestOtp(req.body);
  res.json(result);
});

const verifyOtp = asyncHandler(async (req, res) => {
  const result = await otpService.verifyOtp(req.body);
  res.json(result);
});

module.exports = { register, login, me, requestOtp, verifyOtp };
