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

module.exports = { registerSchema, loginSchema };
