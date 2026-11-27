import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import path from 'node:path';
import {
  COLLECTION_TAGS,
  PRODUCT_CATEGORIES,
  STUDIO_IMAGE_ASSETS,
} from './src/data/seedCatalog.ts';
import type {
  CartItem,
  CollectionTag,
  ContactInquiry,
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductCategory,
  ProductReview,
} from './src/types/store.ts';
import {
  hashPassword,
  isSafeImagePath,
  loadDatabase,
  normalizeBdPhone,
  saveDatabase,
  signSessionToken,
  toPublicUser,
  verifyPassword,
  verifySessionToken,
} from './server/storeDb.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function getBearerToken(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function requireCustomer(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const session = verifySessionToken(getBearerToken(req));
  if (!session || session.role !== 'customer') {
    res.status(401).json({ error: 'Please sign in to your customer account.' });
    return;
  }
  res.locals.session = session;
  next();
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const session = verifySessionToken(getBearerToken(req));
  if (!session || session.role !== 'admin') {
    res.status(403).json({ error: 'Admin authorization required.' });
    return;
  }
  res.locals.session = session;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Ensure DB is initialized on startup
  loadDatabase();

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, brand: 'Nooréa Dhaka' });
  });

  // Public store bootstrap: products + active campaigns
  app.get('/api/storefront', (_req, res) => {
    const db = loadDatabase();
    res.json({
      products: db.products,
      campaigns: db.campaigns.filter((c) => c.active),
    });
  });

  // Public product review submission
  app.post('/api/products/:id/reviews', async (req, res) => {
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const author = String(req.body?.author || '').trim().slice(0, 60);
    const city = String(req.body?.city || 'Dhaka').trim().slice(0, 50);
    const comment = String(req.body?.comment || '').trim().slice(0, 500);
    const ratingNum = Number(req.body?.rating);

    if (!author || !comment || !Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Please provide your name, rating (1–5), and review comment.' });
      return;
    }

    const session = verifySessionToken(getBearerToken(req));
    const review: ProductReview = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      author,
      city: city || 'Dhaka',
      rating: Math.round(ratingNum),
      comment,
      date: new Date().toISOString().slice(0, 10),
      verified: Boolean(session),
    };

    product.reviews.unshift(review);
    const totalReviews = product.reviews.length;
    const sumRatings = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    product.reviewCount = Math.max(product.reviewCount + 1, totalReviews);
    product.rating = Number((sumRatings / totalReviews).toFixed(1));

    await saveDatabase(db);
    res.status(201).json({ product, review });
  });

  // Validate promo code
  app.post('/api/promo/validate', (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal || 0);
    if (!code) {
      res.status(400).json({ error: 'Enter a promo code.' });
      return;
    }
    const db = loadDatabase();
    const campaign = db.campaigns.find((c) => c.active && c.code.toUpperCase() === code);
    if (!campaign) {
      res.status(404).json({ error: 'Promo code is invalid or expired.' });
      return;
    }
    if (subtotal < campaign.minSpend) {
      res.status(400).json({
        error: `Minimum spend of ৳${campaign.minSpend.toLocaleString()} required for ${campaign.code}.`,
      });
      return;
    }
    const discountAmount = Math.round((subtotal * campaign.discountPercent) / 100);
    res.json({
      code: campaign.code,
      discountPercent: campaign.discountPercent,
      discountAmount,
    });
  });

  // Place Order (guest or signed-in customer) with authoritative server pricing & stock check
  app.post('/api/orders', async (req, res) => {
    const db = loadDatabase();
    const session = verifySessionToken(getBearerToken(req));

    const customerName = String(req.body?.customerName || '').trim().slice(0, 80);
    const phone = String(req.body?.phone || '').trim().slice(0, 25);
    const email = String(req.body?.email || '').trim().slice(0, 100);
    const address = String(req.body?.address || '').trim().slice(0, 240);
    const city = String(req.body?.city || 'Dhaka').trim().slice(0, 60);
    const deliveryZone = req.body?.deliveryZone as DeliveryZone;
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;
    const walletSenderNumber = String(req.body?.walletSenderNumber || '').trim().slice(0, 25);
    const walletTrxId = String(req.body?.walletTrxId || '').trim().slice(0, 40);
    const promoCodeInput = String(req.body?.promoCode || '').trim().toUpperCase();
    const notes = String(req.body?.notes || '').trim().slice(0, 250);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!customerName || !phone || !address) {
      res.status(400).json({ error: 'Full name, Bangladesh phone number, and delivery address are required.' });
      return;
    }
    if (
      deliveryZone !== 'Dhaka City' &&
      deliveryZone !== 'Outside Dhaka' &&
      deliveryZone !== 'Rayerbag Store Pickup'
    ) {
      res.status(400).json({ error: 'Invalid delivery zone selected.' });
      return;
    }
    if (
      paymentMethod !== 'COD' &&
      paymentMethod !== 'bKash' &&
      paymentMethod !== 'Nagad' &&
      paymentMethod !== 'Rocket'
    ) {
      res.status(400).json({ error: 'Invalid payment method selected.' });
      return;
    }
    if (paymentMethod !== 'COD' && (!walletSenderNumber || !walletTrxId)) {
      res.status(400).json({
        error: `Please provide your ${paymentMethod} sender number and Transaction ID (TrxID).`,
      });
      return;
    }
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const verifiedItems: CartItem[] = [];
    let subtotal = 0;

    for (const rawItem of rawItems) {
      const productId = String(rawItem?.productId || '');
      const size = String(rawItem?.size || '').trim().slice(0, 20);
      const color = String(rawItem?.color || '').trim().slice(0, 40);
      const qty = Math.floor(Number(rawItem?.quantity || 0));
      if (!productId || qty < 1 || qty > 20) {
        res.status(400).json({ error: 'Invalid item quantity in bag.' });
        return;
      }
      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        res.status(400).json({ error: 'One of the selected items is no longer available.' });
        return;
      }
      if (product.stock < qty) {
        res.status(400).json({
          error: `Only ${product.stock} left in stock for ${product.name}.`,
        });
        return;
      }
      verifiedItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        size: size || product.sizes[0] || 'Free Size',
        color: color || product.colors[0]?.name || 'Default',
        quantity: qty,
        image: product.images[0] || STUDIO_IMAGE_ASSETS.threePiece,
      });
      subtotal += product.price * qty;
    }

    // Apply validated promo code
    let discountAmount = 0;
    let appliedPromo: string | undefined;
    if (promoCodeInput) {
      const campaign = db.campaigns.find(
        (c) => c.active && c.code.toUpperCase() === promoCodeInput && subtotal >= c.minSpend
      );
      if (campaign) {
        discountAmount = Math.round((subtotal * campaign.discountPercent) / 100);
        appliedPromo = campaign.code;
      }
    }

    // Authoritative Bangladesh delivery calculation
    let deliveryFee = 0;
    if (deliveryZone === 'Dhaka City') {
      deliveryFee = subtotal >= 3500 ? 0 : 80;
    } else if (deliveryZone === 'Outside Dhaka') {
      deliveryFee = 140;
    } else {
      deliveryFee = 0;
    }

    const total = Math.max(0, subtotal - discountAmount + deliveryFee);
    const paymentStatus: PaymentStatus =
      paymentMethod === 'COD' ? 'Pending COD' : 'Verification Pending';

    // Decrement stock
    for (const item of verifiedItems) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity);
      }
    }

    const orderNumber = 1003 + db.orders.length;
    const nowIso = new Date().toISOString();
    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderCode: `NR-2026-${orderNumber}`,
      userId: session?.role === 'customer' ? session.sub : undefined,
      customerName,
      phone,
      email: email || undefined,
      address,
      city,
      deliveryZone,
      deliveryFee,
      subtotal,
      discountAmount,
      promoCode: appliedPromo,
      total,
      paymentMethod,
      paymentStatus,
      walletSenderNumber: paymentMethod === 'COD' ? undefined : walletSenderNumber,
      walletTrxId: paymentMethod === 'COD' ? undefined : walletTrxId,
      status: 'Placed',
      items: verifiedItems,
      notes: notes || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.orders.unshift(order);
    await saveDatabase(db);
    res.status(201).json({ order, products: db.products });
  });

  // Public order tracking (requires Order Code + Phone match, or signed-in owner)
  app.get('/api/orders/track', (req, res) => {
    const code = String(req.query.code || '').trim().toUpperCase();
    const phoneQuery = normalizeBdPhone(String(req.query.phone || '').trim());
    if (!code || !phoneQuery) {
      res.status(400).json({ error: 'Enter both your Order Code and Phone Number.' });
      return;
    }
    const db = loadDatabase();
    const order = db.orders.find((o) => {
      if (o.orderCode.toUpperCase() !== code) return false;
      const orderPhone = normalizeBdPhone(o.phone);
      return orderPhone === phoneQuery || orderPhone.endsWith(phoneQuery);
    });
    if (!order) {
      res.status(404).json({
        error: 'No matching order found. Please check your Order Code (e.g. NR-2026-1001) and phone number.',
      });
      return;
    }
    res.json({ order });
  });

  // Contact inquiry submission
  app.post('/api/contact', async (req, res) => {
    const name = String(req.body?.name || '').trim().slice(0, 80);
    const phone = String(req.body?.phone || '').trim().slice(0, 25);
    const email = String(req.body?.email || '').trim().slice(0, 100);
    const subject = String(req.body?.subject || 'Boutique Inquiry').trim().slice(0, 100);
    const message = String(req.body?.message || '').trim().slice(0, 1000);

    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Name, phone number, and message are required.' });
      return;
    }

    const db = loadDatabase();
    const inquiry: ContactInquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name,
      phone,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    await saveDatabase(db);
    res.status(201).json({ inquiry });
  });

  // Customer Auth: Register
  app.post('/api/auth/register', async (req, res) => {
    const name = String(req.body?.name || '').trim().slice(0, 80);
    const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
    const phone = String(req.body?.phone || '').trim().slice(0, 25);
    const password = String(req.body?.password || '');
    const city = String(req.body?.city || 'Dhaka').trim().slice(0, 60);
    const address = String(req.body?.address || '').trim().slice(0, 240);

    if (!name || !email || !phone || password.length < 6) {
      res.status(400).json({
        error: 'Please enter your name, email, phone number, and a password of at least 6 characters.',
      });
      return;
    }

    const db = loadDatabase();
    const exists = db.users.some((u) => u.email === email);
    if (exists) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      city,
      address,
      role: 'customer' as const,
      wishlistIds: [],
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hash,
    };

    db.users.push(newUser);
    await saveDatabase(db);

    const token = signSessionToken({
      sub: newUser.id,
      role: 'customer',
      email: newUser.email,
    });

    res.status(201).json({
      token,
      user: toPublicUser(newUser),
      orders: [],
    });
  });

  // Customer Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = loadDatabase();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signSessionToken({
      sub: user.id,
      role: 'customer',
      email: user.email,
    });
    const userOrders = db.orders.filter(
      (o) =>
        o.userId === user.id ||
        normalizeBdPhone(o.phone) === normalizeBdPhone(user.phone)
    );
    res.json({
      token,
      user: toPublicUser(user),
      orders: userOrders,
    });
  });

  // Customer Profile & Wishlist Sync
  app.get('/api/customer/me', requireCustomer, (req, res) => {
    const session = res.locals.session as { sub: string };
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === session.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const orders = db.orders.filter(
      (o) =>
        o.userId === user.id ||
        normalizeBdPhone(o.phone) === normalizeBdPhone(user.phone)
    );
    res.json({ user: toPublicUser(user), orders });
  });

  app.put('/api/customer/wishlist', requireCustomer, async (req, res) => {
    const session = res.locals.session as { sub: string };
    const wishlistIds = Array.isArray(req.body?.wishlistIds)
      ? req.body.wishlistIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === session.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    user.wishlistIds = wishlistIds;
    await saveDatabase(db);
    res.json({ user: toPublicUser(user) });
  });

  // Admin Auth Status & First-Run Setup (per SecureCoder pattern)
  app.get('/api/admin/status', (req, res) => {
    const db = loadDatabase();
    const envPasscode = getEnvAdminPasscode();
    const session = verifySessionToken(getBearerToken(req));
    const isAuthenticated = Boolean(session && session.role === 'admin');
    const needsSetup = !envPasscode && !db.adminCredential;
    res.json({
      needsSetup,
      isAuthenticated,
      usingEnvPasscode: Boolean(envPasscode),
    });
  });

  app.post('/api/admin/setup', async (req, res) => {
    const db = loadDatabase();
    const envPasscode = getEnvAdminPasscode();
    if (envPasscode || db.adminCredential) {
      res.status(409).json({ error: 'Admin access has already been configured.' });
      return;
    }
    const passcode = String(req.body?.passcode || '').trim();
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Choose an admin passcode of at least 6 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(passcode);
    db.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    await saveDatabase(db);

    const token = signSessionToken({
      sub: 'admin-owner',
      role: 'admin',
      email: 'atelier@nooreadhaka.com',
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = String(req.body?.passcode || '').trim();
    const db = loadDatabase();
    const envPasscode = getEnvAdminPasscode();

    let valid = false;
    if (envPasscode) {
      const a = Buffer.from(passcode, 'utf8');
      const b = Buffer.from(envPasscode, 'utf8');
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.adminCredential) {
      valid = verifyPassword(passcode, db.adminCredential.salt, db.adminCredential.hash);
    } else {
      res.status(400).json({ error: 'Admin passcode is not configured yet. Claim admin access first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signSessionToken({
      sub: 'admin-owner',
      role: 'admin',
      email: 'atelier@nooreadhaka.com',
    });
    res.json({ token });
  });

  // Admin Overview Data
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({
      products: db.products,
      orders: db.orders,
      campaigns: db.campaigns,
      customers: db.users.map(toPublicUser),
      inquiries: db.inquiries,
    });
  });

  // Admin: Upload / Create Product
  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const name = String(req.body?.name || '').trim().slice(0, 120);
    const category = req.body?.category as ProductCategory;
    const price = Number(req.body?.price);
    const originalPrice = Number(req.body?.originalPrice || price);
    const stock = Math.max(0, Math.floor(Number(req.body?.stock ?? 10)));
    const fabric = String(req.body?.fabric || 'Handwoven Boutique Textile').trim().slice(0, 160);
    const care = String(req.body?.care || 'Dry clean or gentle cold hand wash.').trim().slice(0, 160);
    const description = String(req.body?.description || '').trim().slice(0, 800);
    const sizes = Array.isArray(req.body?.sizes) && req.body.sizes.length > 0
      ? req.body.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
      : ['S', 'M', 'L', 'XL'];
    const collections = Array.isArray(req.body?.collections)
      ? req.body.collections.filter((c: unknown): c is CollectionTag =>
          COLLECTION_TAGS.includes(c as CollectionTag)
        )
      : (['New arrivals'] as CollectionTag[]);
    const imageUrl = String(req.body?.imageUrl || STUDIO_IMAGE_ASSETS.threePiece).trim();

    if (!name || !PRODUCT_CATEGORIES.includes(category) || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Provide a valid product name, category, and positive price in BDT.' });
      return;
    }

    const safeImage = isSafeImagePath(imageUrl) ? imageUrl : STUDIO_IMAGE_ASSETS.threePiece;
    const safeOrig = Number.isFinite(originalPrice) && originalPrice >= price ? originalPrice : price;
    const discountPercent =
      safeOrig > price ? Math.round(((safeOrig - price) / safeOrig) * 100) : 0;

    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      sku: `NR-${(db.products.length + 101).toString()}`,
      name,
      category,
      collections,
      price: Math.round(price),
      originalPrice: Math.round(safeOrig),
      discountPercent,
      rating: 5.0,
      reviewCount: 0,
      stock,
      sizes,
      colors: [
        { name: 'Warm Ivory', hex: '#FAF5EC' },
        { name: 'Champagne', hex: '#D8BE94' },
      ],
      fabric,
      care,
      description:
        description ||
        `Crafted for Nooréa Dhaka’s boutique curation in Rayerbag, tailored for effortless comfort and poise.`,
      images: [safeImage, STUDIO_IMAGE_ASSETS.hero],
      reviews: [],
      featured: true,
    };

    db.products.unshift(product);
    await saveDatabase(db);
    res.status(201).json({ product, products: db.products });
  });

  // Admin: Quick Price, Discount, & Stock Edit
  app.patch('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (req.body?.price !== undefined) {
      const nextPrice = Number(req.body.price);
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        res.status(400).json({ error: 'Price must be greater than 0.' });
        return;
      }
      product.price = Math.round(nextPrice);
      if (product.originalPrice < product.price) {
        product.originalPrice = product.price;
      }
      product.discountPercent =
        product.originalPrice > product.price
          ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
          : 0;
    }

    if (req.body?.originalPrice !== undefined) {
      const nextOrig = Number(req.body.originalPrice);
      if (Number.isFinite(nextOrig) && nextOrig >= product.price) {
        product.originalPrice = Math.round(nextOrig);
        product.discountPercent =
          product.originalPrice > product.price
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;
      }
    }

    if (req.body?.stock !== undefined) {
      const nextStock = Math.floor(Number(req.body.stock));
      if (!Number.isFinite(nextStock) || nextStock < 0) {
        res.status(400).json({ error: 'Stock cannot be negative.' });
        return;
      }
      product.stock = nextStock;
    }

    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      product.name = req.body.name.trim().slice(0, 120);
    }

    await saveDatabase(db);
    res.json({ product, products: db.products });
  });

  // Admin: Delete Product
  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    db.products.splice(idx, 1);
    await saveDatabase(db);
    res.json({ products: db.products });
  });

  // Admin: Update Order Status & Payment Verification
  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const nextStatus = req.body?.status as OrderStatus | undefined;
    const nextPayStatus = req.body?.paymentStatus as PaymentStatus | undefined;

    if (
      nextStatus &&
      ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(nextStatus)
    ) {
      order.status = nextStatus;
    }
    if (
      nextPayStatus &&
      ['Pending COD', 'Verification Pending', 'Paid'].includes(nextPayStatus)
    ) {
      order.paymentStatus = nextPayStatus;
    }
    order.updatedAt = new Date().toISOString();
    await saveDatabase(db);
    res.json({ order, orders: db.orders });
  });

  // Admin: Update or Create Promo Campaign
  app.post('/api/admin/campaigns', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const bannerText = String(req.body?.bannerText || '').trim().slice(0, 200);
    const code = String(req.body?.code || '').trim().toUpperCase().slice(0, 20);
    const discountPercent = Math.min(80, Math.max(1, Math.round(Number(req.body?.discountPercent || 10))));
    const minSpend = Math.max(0, Math.round(Number(req.body?.minSpend || 0)));
    const bannerActive = Boolean(req.body?.bannerActive);

    if (!bannerText || !code) {
      res.status(400).json({ error: 'Banner headline and promo code are required.' });
      return;
    }

    if (bannerActive) {
      db.campaigns.forEach((c) => {
        c.bannerActive = false;
      });
    }

    const existing = db.campaigns.find((c) => c.code.toUpperCase() === code);
    if (existing) {
      existing.bannerText = bannerText;
      existing.bannerActive = bannerActive;
      existing.discountPercent = discountPercent;
      existing.minSpend = minSpend;
      existing.active = true;
    } else {
      db.campaigns.unshift({
        id: `camp-${crypto.randomUUID().slice(0, 6)}`,
        bannerText,
        bannerActive,
        code,
        discountPercent,
        minSpend,
        active: true,
      });
    }

    await saveDatabase(db);
    res.json({ campaigns: db.campaigns });
  });

  app.patch('/api/admin/campaigns/:id', requireAdmin, async (req, res) => {
    const db = loadDatabase();
    const camp = db.campaigns.find((c) => c.id === req.params.id);
    if (!camp) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    if (typeof req.body?.active === 'boolean') {
      camp.active = req.body.active;
    }
    if (typeof req.body?.bannerActive === 'boolean') {
      if (req.body.bannerActive) {
        db.campaigns.forEach((c) => {
          c.bannerActive = false;
        });
      }
      camp.bannerActive = req.body.bannerActive;
    }
    await saveDatabase(db);
    res.json({ campaigns: db.campaigns });
  });

  // Serve Vite in dev or static dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nooréa Dhaka server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
