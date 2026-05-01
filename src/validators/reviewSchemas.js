const { z, objectId } = require('./commonSchemas');

const createReviewSchema = z.object({
  body: z.object({
    shop: objectId,
    product: objectId.optional(),
    order: objectId,
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(1000).optional()
  })
});

module.exports = { createReviewSchema };
