const Stripe = require('stripe');
const { env } = require('../config/env');

let stripe;

async function createPayment({ amount, provider }) {
  if (provider === 'cod') {
    return { provider: 'cod', status: 'pending' };
  }

  if (provider === 'stripe' && env.stripeEnabled) {
    if (!stripe) stripe = Stripe(env.stripeSecretKey);
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'inr',
      automatic_payment_methods: { enabled: true }
    });
    return {
      provider: 'stripe',
      status: 'pending',
      transactionId: intent.id,
      clientSecret: intent.client_secret
    };
  }

  return {
    provider: 'mock',
    status: 'paid',
    transactionId: `mock_${Date.now()}`
  };
}

module.exports = { createPayment };
