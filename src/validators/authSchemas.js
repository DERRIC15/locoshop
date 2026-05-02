const { z, address } = require('./commonSchemas');

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    phone: z.string().min(8).max(20),
    password: z.string().min(8),
    role: z.enum(['customer', 'shop_owner']).default('customer'),
    defaultAddress: address.optional()
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  })
});

const requestOtpSchema = z.object({
  body: z.object({
    identifier: z.string().min(5).max(120),
    channel: z.enum(['email', 'phone']).optional(),
    role: z.enum(['customer', 'shop_owner', 'delivery_partner']).default('customer'),
    intent: z.enum(['login', 'create']).default('login'),
    name: z.string().min(2).max(80).optional()
  })
});

const verifyOtpSchema = z.object({
  body: z.object({
    identifier: z.string().min(5).max(120),
    otp: z.string().length(6),
    role: z.enum(['customer', 'shop_owner', 'delivery_partner']).default('customer'),
    intent: z.enum(['login', 'create']).default('login')
  })
});

module.exports = { registerSchema, loginSchema, requestOtpSchema, verifyOtpSchema };
