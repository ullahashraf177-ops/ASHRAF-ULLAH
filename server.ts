import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  SEED_OWNER_CONTACT,
  SEED_PRODUCTS,
  SEED_SHIPMENTS,
  SEED_SHOPS,
} from './src/data/seedCatalog.ts';
import {
  buildShipmentMilestones,
  calculateShippingEstimate,
  PAYMENT_GATEWAYS,
  SHIPMENT_STAGES,
  SHOP_REGISTRATION_FEE_PKR,
  slugifyId,
  validateCheckoutInput,
  validateInquiryInput,
  validateOwnerContactInput,
  validateProductInput,
  validateShopInput,
} from './src/utils/commerce.ts';
import type {
  CurrencyCode,
  CustomerInquiry,
  DestinationType,
  Order,
  OwnerContactProfile,
  PaymentMethodId,
  Product,
  Shipment,
  Shop,
} from './src/types/bazar.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = '/tmp/chitral-bazar-state.json';

interface BazarStoreState {
  shops: Shop[];
  products: Product[];
  shipments: Shipment[];
  orders: Order[];
  ownerContact: OwnerContactProfile;
  inquiries: CustomerInquiry[];
}

function loadStore(): BazarStoreState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<BazarStoreState>;
      if (
        Array.isArray(parsed.shops) &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.shipments) &&
        Array.isArray(parsed.orders)
      ) {
        return {
          shops: parsed.shops,
          products: parsed.products,
          shipments: parsed.shipments,
          orders: parsed.orders,
          ownerContact: parsed.ownerContact ?? { ...SEED_OWNER_CONTACT },
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        };
      }
    }
  } catch {
    // Fall back cleanly to deterministic seed data
  }

  return {
    shops: [...SEED_SHOPS],
    products: [...SEED_PRODUCTS],
    shipments: [...SEED_SHIPMENTS],
    orders: [],
    ownerContact: { ...SEED_OWNER_CONTACT },
    inquiries: [],
  };
}

function saveStore(state: BazarStoreState): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only environments
  }
}

const store: BazarStoreState = loadStore();

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, owner: 'ASHRAF ULLAH', shopsCount: store.shops.length });
});

app.get('/api/catalog', (_req, res) => {
  res.json({
    shops: store.shops,
    products: store.products,
    shipments: store.shipments,
    orders: store.orders,
    ownerContact: store.ownerContact,
    inquiries: store.inquiries,
  });
});

app.post('/api/owner-contact', (req, res) => {
  const body = req.body ?? {};
  const input = {
    email: String(body.email ?? '').trim(),
    contactPhone: String(body.contactPhone ?? '').trim(),
    whatsappNumber: String(body.whatsappNumber ?? '').trim(),
    officeAddress: String(body.officeAddress ?? '').trim(),
  };

  const errors = validateOwnerContactInput(input);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  store.ownerContact = {
    ownerName: 'ASHRAF ULLAH',
    email: input.email,
    contactPhone: input.contactPhone,
    whatsappNumber: input.whatsappNumber,
    officeAddress: input.officeAddress,
    supportHours:
      String(body.supportHours ?? store.ownerContact.supportHours).trim().slice(0, 80) ||
      'Mon–Sat · 9:00 AM – 8:00 PM PKT',
    updatedAt: new Date().toISOString(),
  };

  saveStore(store);
  res.json({ ownerContact: store.ownerContact });
});

app.post('/api/inquiries', (req, res) => {
  const body = req.body ?? {};
  const input = {
    customerName: String(body.customerName ?? '').trim(),
    customerContact: String(body.customerContact ?? '').trim(),
    subject: String(body.subject ?? '').trim(),
    message: String(body.message ?? '').trim(),
  };

  const errors = validateInquiryInput(input);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  const inquiry: CustomerInquiry = {
    id: slugifyId('inq', input.customerName),
    customerName: input.customerName,
    customerContact: input.customerContact,
    subject: input.subject,
    message: input.message,
    createdAt: new Date().toISOString(),
  };

  store.inquiries.unshift(inquiry);
  saveStore(store);
  res.status(201).json({ inquiry });
});

app.post('/api/shops', (req, res) => {
  const body = req.body ?? {};
  const registrationPaymentMethod = String(
    body.registrationPaymentMethod ?? 'jazzcash'
  ) as PaymentMethodId;
  const registrationAccountRef = String(body.registrationAccountRef ?? '').trim();
  const registrationPaymentReceiptId = String(body.registrationPaymentReceiptId ?? '').trim();
  const registrationFeePkr = Number(body.registrationFeePkr ?? 0);

  const input = {
    name: String(body.name ?? '').trim(),
    bazaarLocation: String(body.bazaarLocation ?? '').trim(),
    tehsil: String(body.tehsil ?? '').trim(),
    category: String(body.category ?? '').trim(),
    ownerName: String(body.ownerName ?? '').trim(),
    leadTimeDays: Number(body.leadTimeDays ?? 2),
    description: String(body.description ?? '').trim(),
    registrationFeePkr,
    registrationPaymentMethod,
    registrationAccountRef,
  };

  const errors = validateShopInput(input);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  if (
    registrationFeePkr !== SHOP_REGISTRATION_FEE_PKR ||
    registrationPaymentReceiptId.length < 4
  ) {
    res.status(400).json({
      error: `PKR ${SHOP_REGISTRATION_FEE_PKR.toLocaleString()} shop registration payment verification is required.`,
    });
    return;
  }

  const now = new Date().toISOString();
  const safeImage =
    typeof body.imageUrl === 'string' && body.imageUrl.startsWith('/src/assets/images/')
      ? body.imageUrl
      : '/src/assets/images/hero_chitral_bazar_1795720668877.jpg';

  const shop: Shop = {
    id: slugifyId('shop', input.name),
    name: input.name,
    bazaarLocation: input.bazaarLocation,
    tehsil: input.tehsil,
    category: input.category,
    ownerName: input.ownerName,
    ownerUid: 'merchant-chitral',
    leadTimeDays: input.leadTimeDays,
    verified: true,
    registrationFeePkr: SHOP_REGISTRATION_FEE_PKR,
    registrationPaymentMethod,
    registrationPaymentReceiptId,
    description: input.description,
    imageUrl: safeImage,
    createdAt: now,
    updatedAt: now,
  };

  store.shops.unshift(shop);
  saveStore(store);
  res.status(201).json({ shop });
});

app.post('/api/products', (req, res) => {
  const body = req.body ?? {};
  const input = {
    shopId: String(body.shopId ?? '').trim(),
    title: String(body.title ?? '').trim(),
    category: String(body.category ?? '').trim(),
    pricePkr: Number(body.pricePkr),
    weightKg: Number(body.weightKg),
    stock: Number(body.stock),
    description: String(body.description ?? '').trim(),
  };

  const errors = validateProductInput(input);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  const shop = store.shops.find((s) => s.id === input.shopId);
  if (!shop) {
    res.status(404).json({ error: 'Selected Chitral shop was not found.' });
    return;
  }

  const now = new Date().toISOString();
  const safeImage =
    typeof body.imageUrl === 'string' && body.imageUrl.startsWith('/src/assets/images/')
      ? body.imageUrl
      : shop.imageUrl;

  const product: Product = {
    id: slugifyId('prod', input.title),
    shopId: shop.id,
    shopName: shop.name,
    bazaarLocation: `${shop.bazaarLocation}, ${shop.tehsil}`,
    title: input.title,
    category: input.category,
    description: input.description,
    pricePkr: Math.round(input.pricePkr),
    weightKg: Number(input.weightKg.toFixed(2)),
    stock: Math.round(input.stock),
    imageUrl: safeImage,
    originNote: String(body.originNote ?? `Sourced from ${shop.bazaarLocation}`).trim().slice(0, 160),
    ownerUid: shop.ownerUid,
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  store.products.unshift(product);
  saveStore(store);
  res.status(201).json({ product });
});

app.post('/api/payments/authorize', (req, res) => {
  const body = req.body ?? {};
  const paymentMethod = String(body.paymentMethod ?? '') as PaymentMethodId;
  const paymentAccountRef = String(body.paymentAccountRef ?? '').trim();
  const destinationType = String(body.destinationType ?? 'domestic') as DestinationType;
  const amountPkr = Number(body.amountPkr);
  const currency = String(body.currency ?? 'PKR') as CurrencyCode;

  const gateway = PAYMENT_GATEWAYS.find((g) => g.id === paymentMethod);
  if (!gateway) {
    res.status(400).json({ error: 'Unsupported payment gateway selected.' });
    return;
  }
  if (!gateway.supportedDestinations.includes(destinationType)) {
    res.status(400).json({ error: `${gateway.name} is not available for ${destinationType} shipping.` });
    return;
  }
  if (paymentAccountRef.length < 4) {
    res.status(400).json({ error: 'Enter a valid payment reference or account number.' });
    return;
  }
  if (!Number.isFinite(amountPkr) || amountPkr <= 0) {
    res.status(400).json({ error: 'Invalid payment amount.' });
    return;
  }

  const token = crypto.randomBytes(4).toString('hex').toUpperCase();
  const paymentReceiptId = `PAY-${paymentMethod.toUpperCase().slice(0, 4)}-${token}`;
  res.json({
    paymentReceiptId,
    gatewayLabel: gateway.name,
    currency,
    amountPkr,
    verifiedAt: new Date().toISOString(),
  });
});

app.post('/api/orders', (req, res) => {
  const body = req.body ?? {};
  const itemsInput = Array.isArray(body.items) ? body.items : [];
  if (itemsInput.length === 0) {
    res.status(400).json({ error: 'Cart is empty.' });
    return;
  }

  const checkoutInput = {
    customerName: String(body.customerName ?? '').trim(),
    customerPhone: String(body.customerPhone ?? '').trim(),
    destinationCity: String(body.destinationCity ?? '').trim(),
    shippingAddress: String(body.shippingAddress ?? '').trim(),
    destinationType: String(body.destinationType ?? 'domestic') as DestinationType,
    paymentMethod: String(body.paymentMethod ?? '') as PaymentMethodId,
    paymentAccountRef: String(body.paymentAccountRef ?? '').trim(),
  };

  const errors = validateCheckoutInput(checkoutInput);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: Object.values(errors)[0], errors });
    return;
  }

  let subtotalPkr = 0;
  let totalWeightKg = 0;
  const itemsSummary: Order['itemsSummary'] = [];

  for (const rawItem of itemsInput) {
    const product = store.products.find((p) => p.id === String(rawItem.productId));
    const quantity = Math.max(1, Math.min(50, Math.round(Number(rawItem.quantity) || 1)));
    if (!product) {
      res.status(404).json({ error: 'One or more products in your cart are unavailable.' });
      return;
    }
    subtotalPkr += product.pricePkr * quantity;
    totalWeightKg += product.weightKg * quantity;
    itemsSummary.push({
      productId: product.id,
      title: product.title,
      shopName: product.shopName,
      quantity,
      pricePkr: product.pricePkr,
    });
  }

  const estimate = calculateShippingEstimate({
    subtotalPkr,
    totalWeightKg,
    zoneId: String(body.zoneId ?? 'pk-isb-rwp'),
    carrier: String(body.carrier ?? ''),
  });

  const now = new Date().toISOString();
  const suffix = crypto.randomInt(1000, 9999);
  const trackingCode = `CB-2026-${suffix}`;
  const orderId = `ORD-2026-${suffix}`;
  const gateway = PAYMENT_GATEWAYS.find((g) => g.id === checkoutInput.paymentMethod);

  const etaDate = new Date(
    Date.now() + (estimate.destinationType === 'overseas' ? 6 : 3) * 86400 * 1000
  ).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const order: Order = {
    id: orderId,
    trackingCode,
    customerUid: 'guest-checkout',
    customerName: checkoutInput.customerName,
    customerPhone: checkoutInput.customerPhone,
    destinationType: estimate.destinationType,
    destinationCountry: estimate.country,
    destinationCity: checkoutInput.destinationCity,
    shippingAddress: checkoutInput.shippingAddress,
    paymentMethod: checkoutInput.paymentMethod,
    paymentGatewayLabel: gateway?.name ?? checkoutInput.paymentMethod,
    paymentReceiptId: String(body.paymentReceiptId ?? `PAY-VERIFIED-${suffix}`),
    currency: (String(body.currency ?? 'PKR') as CurrencyCode) || 'PKR',
    subtotalPkr: estimate.subtotalPkr,
    shippingPkr: estimate.shippingPkr + estimate.customsPkr,
    totalPkr: estimate.totalPkr,
    itemsSummary,
    status: 'confirmed',
    createdAt: now,
    updatedAt: now,
  };

  const shipment: Shipment = {
    trackingCode,
    orderId,
    ownerUid: 'guest-checkout',
    destinationType: estimate.destinationType,
    destinationCountry: estimate.country,
    destinationCity: checkoutInput.destinationCity,
    carrier: estimate.carrier,
    currentStage: 1,
    status: 'confirmed',
    weightKg: estimate.totalWeightKg,
    estimatedDelivery: etaDate,
    milestones: buildShipmentMilestones({
      destinationType: estimate.destinationType,
      destinationCountry: estimate.country,
      destinationCity: checkoutInput.destinationCity,
      carrier: estimate.carrier,
      currentStage: 1,
      baseTimeIso: now,
    }),
    updatedAt: now,
  };

  store.orders.unshift(order);
  store.shipments.unshift(shipment);
  saveStore(store);
  res.status(201).json({ order, shipment });
});

app.get('/api/tracking/:code', (req, res) => {
  const code = String(req.params.code ?? '').trim().toUpperCase();
  const shipment = store.shipments.find((s) => s.trackingCode.toUpperCase() === code);
  if (!shipment) {
    res.status(404).json({ error: `No shipment found for tracking code "${code}".` });
    return;
  }
  res.json({ shipment });
});

app.patch('/api/tracking/:code', (req, res) => {
  const code = String(req.params.code ?? '').trim().toUpperCase();
  const stage = Math.max(1, Math.min(6, Math.round(Number(req.body?.stage))));
  const shipment = store.shipments.find((s) => s.trackingCode.toUpperCase() === code);
  if (!shipment) {
    res.status(404).json({ error: `No shipment found for tracking code "${code}".` });
    return;
  }

  const stageMeta = SHIPMENT_STAGES.find((s) => s.stage === stage) ?? SHIPMENT_STAGES[0];
  const now = new Date().toISOString();
  shipment.currentStage = stage;
  shipment.status = stageMeta.status;
  shipment.updatedAt = now;
  shipment.milestones = buildShipmentMilestones({
    destinationType: shipment.destinationType,
    destinationCountry: shipment.destinationCountry,
    destinationCity: shipment.destinationCity,
    carrier: shipment.carrier,
    currentStage: stage,
    baseTimeIso: shipment.milestones[0]?.timestamp ?? now,
  });

  const linkedOrder = store.orders.find((o) => o.trackingCode === shipment.trackingCode);
  if (linkedOrder) {
    linkedOrder.status = stageMeta.status;
    linkedOrder.updatedAt = now;
  }

  saveStore(store);
  res.json({ shipment });
});

app.get('/.well-known/assetlinks.json', (_req, res) => {
  const packageName = process.env.ANDROID_PACKAGE_NAME || 'com.chitralbazar.app';
  const fingerprint =
    process.env.PLAY_STORE_SHA256_FINGERPRINT ||
    '00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00';
  res.json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: [fingerprint],
      },
    },
  ]);
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        ...(disableHmr ? { hmr: false } : {}),
      },
      appType: 'spa',
    });

    const patchViteClientCode = (code: string): string => {
      const startMarker = 'const transport = normalizeModuleRunnerTransport(';
      const endMarker = 'let willUnload = false;';
      const startIdx = code.indexOf(startMarker);
      const endIdx = code.indexOf(endMarker, startIdx);
      if (startIdx === -1 || endIdx === -1) {
        return code;
      }

      if (disableHmr) {
        return (
          code.slice(0, startIdx) +
          'const transport = normalizeModuleRunnerTransport({\n' +
          '  connect() {},\n' +
          '  disconnect() {},\n' +
          '  send() {},\n' +
          '});\n' +
          code.slice(endIdx)
        );
      }

      const originalExpr = code
        .slice(startIdx + startMarker.length, endIdx)
        .trim()
        .replace(/\);\s*$/, '')
        .replace(/console\.error\(/g, 'console.debug(');

      const guardedTransport =
        'const transport = (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"))\n' +
        '  ? (() => {\n' +
        `      const raw = ${originalExpr};\n` +
        '      let wsReady = false;\n' +
        '      return normalizeModuleRunnerTransport({\n' +
        '        async connect(handlers) {\n' +
        '          try {\n' +
        '            await raw.connect(handlers);\n' +
        '            wsReady = true;\n' +
        '          } catch {\n' +
        '            wsReady = false;\n' +
        '          }\n' +
        '        },\n' +
        '        async disconnect() {\n' +
        '          if (wsReady && raw.disconnect) {\n' +
        '            await raw.disconnect();\n' +
        '          }\n' +
        '          wsReady = false;\n' +
        '        },\n' +
        '        send(data) {\n' +
        '          if (wsReady && raw.send) {\n' +
        '            raw.send(data);\n' +
        '          }\n' +
        '        },\n' +
        '      });\n' +
        '    })()\n' +
        '  : normalizeModuleRunnerTransport({\n' +
        '      connect() {},\n' +
        '      disconnect() {},\n' +
        '      send() {},\n' +
        '    });\n';

      return code.slice(0, startIdx) + guardedTransport + code.slice(endIdx);
    };

    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed) return next();
        const patched = patchViteClientCode(transformed.code);
        res
          .status(200)
          .set('Content-Type', 'application/javascript; charset=utf-8')
          .set('Cache-Control', 'no-cache')
          .send(patched);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Chitral Bazar server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
