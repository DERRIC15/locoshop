const { z, objectId, address, location } = require('./commonSchemas');

const createShopSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    category: z.enum(['grocery', 'pharmacy', 'electronics', 'fashion', 'bakery', 'stationery', 'restaurant', 'other']),
    description: z.string().max(500).optional(),
    phone: z.string().min(8).max(20),
    address,
    openingHours: z
      .object({
        open: z.string().default('09:00'),
        close: z.string().default('21:00')
      })
      .optional()
  })
});

const updateShopSchema = z.object({
  params: z.object({ id: objectId }),
  body: createShopSchema.shape.body.partial()
});

const nearbyShopSchema = z.object({
  query: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    radiusKm: z.coerce.number().min(1).max(50).default(10),
    category: z.string().optional()
  })
});

const idParamSchema = z.object({ params: z.object({ id: objectId }) });

module.exports = { createShopSchema, updateShopSchema, nearbyShopSchema, idParamSchema, location };
