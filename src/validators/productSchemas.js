const { z, objectId } = require('./commonSchemas');

const createProductSchema = z.object({
  body: z.object({
    shop: objectId,
    name: z.string().min(2).max(120),
    category: z.string().min(2).max(60),
    description: z.string().max(1000).optional(),
    price: z.coerce.number().min(0),
    compareAtPrice: z.coerce.number().min(0).optional(),
    stock: z.coerce.number().int().min(0),
    sku: z.string().optional(),
    unit: z.string().default('piece')
  })
});

const updateProductSchema = z.object({
  params: z.object({ id: objectId }),
  body: createProductSchema.shape.body.omit({ shop: true }).partial()
});

const productSearchSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
    shop: objectId.optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional()
  })
});

const idParamSchema = z.object({ params: z.object({ id: objectId }) });

module.exports = { createProductSchema, updateProductSchema, productSearchSchema, idParamSchema };
