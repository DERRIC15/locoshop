require('dotenv').config();

const mongoose = require('mongoose');
const { env } = require('../config/env');
const { seedData } = require('./seedData');

async function seed() {
  await mongoose.connect(env.mongoUri);

  const { users, shop, products } = await seedData();

  console.log(
    JSON.stringify(
      {
        message: 'Seed completed',
        users: {
          admin: users.admin.email,
          owner: users.owner.email,
          customer: users.customer.email,
          deliveryPartner: users.deliveryPartner.email
        },
        shop: shop.name,
        products: products.map((product) => product.name)
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
