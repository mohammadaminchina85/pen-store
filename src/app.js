const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const config = require('./config');
const { openDatabase } = require('./database/db');
const { SqliteSessionStore } = require('./database/session-store');
const { loadUser, sameOrigin } = require('./middleware/auth');
const { generalLimiter } = require('./middleware/rate-limit');
const { notFoundHandler, errorHandler } = require('./middleware/error');
const { sendOk } = require('./utils/http');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/products.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/orders.routes');
const paymentRoutes = require('./routes/payments.routes');
const adminRoutes = require('./routes/admin.routes');

function createApp() {
  const db = openDatabase();
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"],
          baseUri: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(
    session({
      name: 'pen.sid',
      secret: config.sessionSecret,
      store: new SqliteSessionStore(db),
      resave: false,
      saveUninitialized: true,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.isProduction,
        maxAge: config.sessionMaxAge,
      },
    })
  );

  app.use(loadUser);
  app.use(sameOrigin);
  app.use('/api', generalLimiter);

  app.use(
    '/assets',
    express.static(path.join(config.root, 'public', 'assets'), {
      maxAge: config.isProduction ? '30d' : 0,
      immutable: config.isProduction,
    })
  );
  app.use(
    '/uploads',
    express.static(path.join(config.root, 'public', 'uploads'), {
      maxAge: config.isProduction ? '7d' : 0,
    })
  );

  app.get('/api/health', (req, res) =>
    sendOk(res, {
      status: 'ok',
      store: 'PEN STORE',
      environment: config.env,
      time: new Date().toISOString(),
    })
  );

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(
    express.static(path.join(config.root, 'public'), {
      extensions: ['html'],
      maxAge: 0,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get('/admin', (req, res) => res.redirect('/admin/dashboard.html'));
  app.get('/account', (req, res) => res.redirect('/account.html'));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
