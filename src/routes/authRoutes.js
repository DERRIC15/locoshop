const router = require('express').Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { loginSchema, registerSchema, requestOtpSchema, verifyOtpSchema } = require('../validators/authSchemas');

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/otp/request', validate(requestOtpSchema), authController.requestOtp);
router.post('/otp/verify', validate(verifyOtpSchema), authController.verifyOtp);
router.get('/me', authenticate, authController.me);

module.exports = router;
