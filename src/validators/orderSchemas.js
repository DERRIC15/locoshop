const { z, objectId, address, location } = require('./commonSchemas');

const checkoutSchema = z.object({
  body: z.object({
    shop: objectId,
    items: z.array(z.object({ product: objectId, quantity: z.number().int().min(1) })).min(1),
    deliveryAddress: address,
    paymentProvider: z.enum(['mock', 'cod', 'stripe']).default('mock')
  })
});

const statusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(['accepted', 'rejected', 'out_for_delivery', 'delivered', 'cancelled']),
    note: z.string().max(300).optional()
  })
});

const trackingSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    location,
    etaMinutes: z.number().int().min(0).max(240).optional()
  })
});

const idParamSchema = z.object({ params: z.object({ id: objectId }) });

module.exports = { checkoutSchema, statusSchema, trackingSchema, idParamSchema };
