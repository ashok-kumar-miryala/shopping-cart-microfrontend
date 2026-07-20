/**
 * Fake Backend Server
 *
 * Built on json-server — a zero-code REST API in ~30 seconds.
 *
 * Why a custom server.js instead of the CLI?
 *   The CLI supports only basic CRUD.  This file adds:
 *     • Custom routes  (/api/v1/* → DB collections)
 *     • CORS headers   (remotes on 3001-3003 call this from the browser)
 *     • Auth simulation  (POST /api/v1/auth/login)
 *     • Coupon validation (POST /api/v1/cart/coupon)
 *     • Order creation   (POST /api/v1/orders — generates orderId + total)
 *     • Query helpers    (?_page, ?_limit, ?q, ?category, ?_sort, ?_order)
 *
 * All responses follow the shape the shared Axios services expect.
 *
 * Endpoints exposed:
 *   GET    /api/v1/products          list (filterable, paginated)
 *   GET    /api/v1/products/:id      single product
 *   GET    /api/v1/products/search   ?q= full-text search
 *   GET    /api/v1/cart              get cart (guest)
 *   POST   /api/v1/cart/items        add item
 *   DELETE /api/v1/cart/items/:id    remove item
 *   PATCH  /api/v1/cart/items/:id    update quantity
 *   DELETE /api/v1/cart              clear cart
 *   POST   /api/v1/cart/coupon       apply coupon
 *   GET    /api/v1/orders            list orders
 *   POST   /api/v1/orders            place order
 *   GET    /api/v1/orders/:id        single order
 *   POST   /api/v1/auth/login        authenticate
 *   GET    /api/v1/payment/methods   available payment methods
 */

const jsonServer = require('json-server');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────────────────────
// CORS
//
// All three remotes (3001, 3002, 3003) and the shell (3000 normally, but here
// API is on 3000 — adjust if you serve shell on 3000 too) make XHR requests
// from the browser. Without CORS headers the browser blocks the response.
// ─────────────────────────────────────────────────────────────────────────────

server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Body parsing
server.use(jsonServer.bodyParser);

// ─────────────────────────────────────────────────────────────────────────────
// HELPER UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

/** Generate a simple unique ID */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Simulate network latency in development (makes loading states visible) */
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const SIMULATED_DELAY_MS = process.env.DELAY ? parseInt(process.env.DELAY) : 0;

server.use(async (req, res, next) => {
  if (SIMULATED_DELAY_MS > 0) await delay(SIMULATED_DELAY_MS);
  next();
});

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM ROUTES
// All placed BEFORE the json-server router so they take priority.
// ─────────────────────────────────────────────────────────────────────────────

// ── Auth ─────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/login
 * Body: { email, password }
 *
 * Returns a fake JWT token (NOT cryptographically secure — for dev only).
 */
server.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = router.db; // lowdb instance

  const user = db.get('users').find({ email, password }).value();

  if (!user) {
    return res.status(401).json({
      error: 'Invalid credentials',
      message: 'Email or password is incorrect',
    });
  }

  // Fake token — contains base64 user payload (not signed)
  const payload = Buffer.from(
    JSON.stringify({ userId: user.id, email: user.email, exp: Date.now() + 86400000 })
  ).toString('base64');
  const fakeToken = `fake.${payload}.signature`;

  res.json({
    token: fakeToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  });
});

// ── Products ─────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/products
 * Query params:
 *   ?category=electronics   filter by category
 *   ?_sort=price&_order=asc sort
 *   ?_page=1&_limit=20      pagination
 *   ?minPrice=50&maxPrice=200
 *   ?rating=4               minimum rating
 */
server.get('/api/v1/products', (req, res) => {
  const db = router.db;
  let products = db.get('products').value();

  // Filter by category
  if (req.query.category) {
    products = products.filter(
      (p) => p.category === req.query.category
    );
  }

  // Filter by price range
  if (req.query.minPrice) {
    products = products.filter((p) => p.price >= parseFloat(req.query.minPrice));
  }
  if (req.query.maxPrice) {
    products = products.filter((p) => p.price <= parseFloat(req.query.maxPrice));
  }

  // Filter by minimum rating
  if (req.query.rating) {
    products = products.filter((p) => p.rating >= parseFloat(req.query.rating));
  }

  // Filter featured only
  if (req.query.featured === 'true') {
    products = products.filter((p) => p.featured);
  }

  // Sort
  const sortField = req.query._sort || 'id';
  const sortOrder = req.query._order || 'asc';
  products = products.sort((a, b) => {
    const av = a[sortField];
    const bv = b[sortField];
    if (av < bv) return sortOrder === 'asc' ? -1 : 1;
    if (av > bv) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const page = parseInt(req.query._page) || 1;
  const limit = parseInt(req.query._limit) || 20;
  const total = products.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginated = products.slice(start, start + limit);

  res.json({
    products: paginated,
    total,
    totalPages,
    currentPage: page,
    limit,
  });
});

/**
 * GET /api/v1/products/search?q=keyword
 * Full-text search across name, description, brand, category and tags.
 */
server.get('/api/v1/products/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  if (!q) return res.json({ products: [], total: 0 });

  const db = router.db;
  const products = db
    .get('products')
    .filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.includes(q))
      );
    })
    .value();

  res.json({ products, total: products.length });
});

/**
 * GET /api/v1/products/:id
 */
server.get('/api/v1/products/:id', (req, res) => {
  const db = router.db;
  const product = db.get('products').find({ id: req.params.id }).value();

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(product);
});

// ── Cart ──────────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/cart
 * Returns the guest cart (simplified — real app would be auth-scoped).
 */
server.get('/api/v1/cart', (req, res) => {
  const db = router.db;
  const cart = db.get('cart').find({ userId: 'guest' }).value() || { items: [] };
  res.json(cart);
});

/**
 * POST /api/v1/cart/items
 * Body: { productId, quantity }
 */
server.post('/api/v1/cart/items', (req, res) => {
  const db = router.db;
  const { productId, quantity = 1 } = req.body;

  const product = db.get('products').find({ id: String(productId) }).value();
  if (!product) return res.status(404).json({ error: 'Product not found' });

  let cart = db.get('cart').find({ userId: 'guest' }).value();
  if (!cart) {
    cart = { id: uid(), userId: 'guest', items: [] };
    db.get('cart').push(cart).write();
  }

  const existingItem = cart.items.find((i) => i.productId === String(productId));
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      id: uid(),
      productId: String(productId),
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    });
  }

  cart.updatedAt = new Date().toISOString();
  db.get('cart').find({ userId: 'guest' }).assign(cart).write();

  res.json(cart);
});

/**
 * PATCH /api/v1/cart/items/:itemId
 * Body: { quantity }
 */
server.patch('/api/v1/cart/items/:itemId', (req, res) => {
  const db = router.db;
  const { quantity } = req.body;
  const cart = db.get('cart').find({ userId: 'guest' }).value();

  if (!cart) return res.status(404).json({ error: 'Cart not found' });

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.id !== req.params.itemId);
  } else {
    const item = cart.items.find((i) => i.id === req.params.itemId);
    if (item) item.quantity = quantity;
  }

  cart.updatedAt = new Date().toISOString();
  db.get('cart').find({ userId: 'guest' }).assign(cart).write();
  res.json(cart);
});

/**
 * DELETE /api/v1/cart/items/:itemId
 */
server.delete('/api/v1/cart/items/:itemId', (req, res) => {
  const db = router.db;
  const cart = db.get('cart').find({ userId: 'guest' }).value();

  if (!cart) return res.status(404).json({ error: 'Cart not found' });

  cart.items = cart.items.filter((i) => i.id !== req.params.itemId);
  cart.updatedAt = new Date().toISOString();
  db.get('cart').find({ userId: 'guest' }).assign(cart).write();

  res.json({ success: true });
});

/**
 * DELETE /api/v1/cart — clear entire cart
 */
server.delete('/api/v1/cart', (req, res) => {
  const db = router.db;
  db.get('cart').find({ userId: 'guest' }).assign({ items: [], updatedAt: new Date().toISOString() }).write();
  res.json({ success: true });
});

/**
 * POST /api/v1/cart/coupon
 * Body: { code }
 */
server.post('/api/v1/cart/coupon', (req, res) => {
  const db = router.db;
  const coupon = db
    .get('coupons')
    .find({ code: (req.body.code || '').toUpperCase(), active: true })
    .value();

  if (!coupon) {
    return res.status(400).json({ error: 'Invalid or expired coupon code' });
  }

  res.json({
    code: coupon.code,
    discount: coupon.discount,
    discountType: coupon.discountType,
    minOrderValue: coupon.minOrderValue,
  });
});

// ── Orders ────────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/orders
 */
server.get('/api/v1/orders', (req, res) => {
  const db = router.db;
  res.json(db.get('orders').value());
});

/**
 * GET /api/v1/orders/:id
 */
server.get('/api/v1/orders/:id', (req, res) => {
  const db = router.db;
  const order = db.get('orders').find({ id: req.params.id }).value();
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

/**
 * POST /api/v1/orders
 * Body: { items, shipping, payment }
 *
 * Generates order ID, calculates totals, sets estimated delivery.
 */
server.post('/api/v1/orders', (req, res) => {
  const { items, shipping, payment } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = parseFloat((subtotal * 0.08).toFixed(2));      // 8% tax
  const shippingCost = subtotal >= 50 ? 0 : 9.99;           // free shipping over $50
  const total = parseFloat((subtotal + tax + shippingCost).toFixed(2));

  // Estimated delivery: 3-7 business days from now
  const deliveryDays = 3 + Math.floor(Math.random() * 5);
  const estimatedDelivery = new Date(
    Date.now() + deliveryDays * 24 * 60 * 60 * 1000
  ).toISOString().split('T')[0];

  const order = {
    id: `ORD-${uid().toUpperCase()}`,
    userId: 'guest',
    items,
    shipping,
    payment: { method: payment?.method, last4: payment?.cardNumber?.slice(-4) },
    subtotal,
    tax,
    shippingCost,
    total,
    status: 'processing',
    estimatedDelivery,
    createdAt: new Date().toISOString(),
  };

  router.db.get('orders').push(order).write();

  // Clear the guest cart after successful order
  router.db
    .get('cart')
    .find({ userId: 'guest' })
    .assign({ items: [], updatedAt: new Date().toISOString() })
    .write();

  res.status(201).json({
    orderId: order.id,
    total: order.total,
    estimatedDelivery: order.estimatedDelivery,
    status: order.status,
  });
});

// ── Payment methods ───────────────────────────────────────────────────────────

server.get('/api/v1/payment/methods', (req, res) => {
  res.json([
    { id: 'credit_card', label: 'Credit Card', icon: '💳' },
    { id: 'debit_card', label: 'Debit Card', icon: '💳' },
    { id: 'paypal', label: 'PayPal', icon: '🅿️' },
    { id: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
  ]);
});

// ── Default json-server middlewares (static, logger, no-cache) ────────────────
server.use(middlewares);

// ── Route rewriting: /api/v1/* → json-server collections ──────────────────────
// Handles any collection not explicitly handled above (e.g., /api/v1/users).
server.use(
  jsonServer.rewriter({
    '/api/v1/:resource': '/:resource',
    '/api/v1/:resource/:id': '/:resource/:id',
  })
);

// ── json-server CRUD router (catch-all) ───────────────────────────────────────
server.use(router);

// ─────────────────────────────────────────────────────────────────────────────
// START
// ─────────────────────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log('');
  console.log('  🛒  Shopping Cart Fake Backend');
  console.log('  ─────────────────────────────────────');
  console.log(`  🚀  Running at   http://localhost:${PORT}`);
  console.log('');
  console.log('  Endpoints:');
  console.log(`  GET    http://localhost:${PORT}/api/v1/products`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/products/search?q=laptop`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/products/:id`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/cart`);
  console.log(`  POST   http://localhost:${PORT}/api/v1/cart/items`);
  console.log(`  PATCH  http://localhost:${PORT}/api/v1/cart/items/:id`);
  console.log(`  DELETE http://localhost:${PORT}/api/v1/cart/items/:id`);
  console.log(`  DELETE http://localhost:${PORT}/api/v1/cart`);
  console.log(`  POST   http://localhost:${PORT}/api/v1/cart/coupon`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/orders`);
  console.log(`  POST   http://localhost:${PORT}/api/v1/orders`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/orders/:id`);
  console.log(`  POST   http://localhost:${PORT}/api/v1/auth/login`);
  console.log(`  GET    http://localhost:${PORT}/api/v1/payment/methods`);
  console.log('');
  console.log('  Demo login:  demo@example.com / Demo1234');
  console.log('  Coupons:     SAVE10 (10% off) | FLAT20 ($20 off orders $100+)');
  console.log('');
  if (SIMULATED_DELAY_MS) {
    console.log(`  ⏱  Simulated delay: ${SIMULATED_DELAY_MS}ms per request`);
    console.log('');
  }
});
