const compression = require('compression');
const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  app.use(apiLimiter);

  app.get('/', (_req, res) => {
    res.json({
      message: 'LocalMarket API is running',
      health: '/health',
      apiBaseUrl: `/api/${env.apiVersion}`,
      mobileApiUrl: `http://10.0.2.2:${env.port}/api/${env.apiVersion}`,
      docs: {
        authOtpRequest: `/api/${env.apiVersion}/auth/otp/request`,
        authOtpVerify: `/api/${env.apiVersion}/auth/otp/verify`,
        nearbyShops: `/api/${env.apiVersion}/shops/nearby?lat=15.8267&lng=78.0373&radiusKm=10`,
        productSearch: `/api/${env.apiVersion}/products/search`
      }
    });
  });

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'localmarket-api', environment: env.nodeEnv });
  });

  app.use(`/api/${env.apiVersion}`, routes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
