import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CurrencyCode,
  CustomerInquiry,
  DestinationType,
  Order,
  OwnerContactProfile,
  PaymentMethodId,
  Product,
  Shipment,
  ShipmentStatus,
  Shop,
} from '../types/bazar';
import { PLATFORM_OWNER_EMAIL, SHOP_REGISTRATION_FEE_PKR } from '../utils/commerce';

export interface CatalogResponse {
  shops: Shop[];
  products: Product[];
  shipments: Shipment[];
  orders: Order[];
  ownerContact: OwnerContactProfile;
  inquiries: CustomerInquiry[];
}

export function isOwnerAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.toLowerCase() === PLATFORM_OWNER_EMAIL.toLowerCase());
}

export async function fetchInitialCatalog(): Promise<CatalogResponse> {
  const res = await fetch('/api/catalog');
  if (!res.ok) {
    throw new Error('Failed to load Chitral Bazar catalog');
  }
  return (await res.json()) as CatalogResponse;
}

export async function authorizePaymentApi(input: {
  paymentMethod: PaymentMethodId;
  paymentAccountRef: string;
  amountPkr: number;
  currency: CurrencyCode;
  destinationType: DestinationType;
}): Promise<{ paymentReceiptId: string; gatewayLabel: string; verifiedAt: string }> {
  const res = await fetch('/api/payments/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Payment authorization declined');
  }
  return data;
}

export async function registerShopApi(input: {
  name: string;
  bazaarLocation: string;
  tehsil: string;
  category: string;
  ownerName: string;
  leadTimeDays: number;
  description: string;
  imageUrl: string;
  registrationFeePkr: number;
  registrationPaymentMethod: PaymentMethodId;
  registrationAccountRef: string;
}): Promise<Shop> {
  const payment = await authorizePaymentApi({
    paymentMethod: input.registrationPaymentMethod,
    paymentAccountRef: input.registrationAccountRef,
    amountPkr: SHOP_REGISTRATION_FEE_PKR,
    currency: 'PKR',
    destinationType: 'domestic',
  });

  const res = await fetch('/api/shops', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      registrationPaymentReceiptId: payment.paymentReceiptId,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to register shop');
  }

  const created = data.shop as Shop;
  if (auth.currentUser && auth.currentUser.emailVerified) {
    const path = `shops/${created.id}`;
    try {
      await setDoc(doc(db, 'shops', created.id), {
        id: created.id,
        name: created.name,
        bazaarLocation: created.bazaarLocation,
        tehsil: created.tehsil,
        category: created.category,
        ownerName: created.ownerName,
        ownerUid: auth.currentUser.uid,
        leadTimeDays: created.leadTimeDays,
        verified: isOwnerAdminEmail(auth.currentUser.email),
        registrationFeePkr: SHOP_REGISTRATION_FEE_PKR,
        registrationPaymentMethod: created.registrationPaymentMethod,
        registrationPaymentReceiptId: created.registrationPaymentReceiptId,
        description: created.description,
        imageUrl: created.imageUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  return created;
}

export async function registerProductApi(input: {
  shopId: string;
  title: string;
  category: string;
  description: string;
  pricePkr: number;
  weightKg: number;
  stock: number;
  imageUrl: string;
  originNote: string;
}): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to register product');
  }

  const created = data.product as Product;
  if (auth.currentUser && auth.currentUser.emailVerified) {
    const path = `products/${created.id}`;
    try {
      const shopSnap = await getDoc(doc(db, 'shops', created.shopId));
      const shopOwnerUid = shopSnap.exists() ? shopSnap.data()?.ownerUid : null;
      if (
        shopSnap.exists() &&
        (isOwnerAdminEmail(auth.currentUser.email) || shopOwnerUid === auth.currentUser.uid)
      ) {
        await setDoc(doc(db, 'products', created.id), {
          id: created.id,
          shopId: created.shopId,
          shopName: created.shopName,
          bazaarLocation: created.bazaarLocation,
          title: created.title,
          category: created.category,
          description: created.description,
          pricePkr: created.pricePkr,
          weightKg: created.weightKg,
          stock: created.stock,
          imageUrl: created.imageUrl,
          originNote: created.originNote,
          ownerUid: auth.currentUser.uid,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  return created;
}

export async function updateOwnerContactApi(input: {
  email: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  supportHours: string;
}): Promise<OwnerContactProfile> {
  const res = await fetch('/api/owner-contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to update owner contact details');
  }
  return data.ownerContact as OwnerContactProfile;
}

export async function submitInquiryApi(input: {
  customerName: string;
  customerContact: string;
  subject: string;
  message: string;
}): Promise<CustomerInquiry> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to send message to ASHRAF ULLAH');
  }

  const inquiry = data.inquiry as CustomerInquiry;
  if (auth.currentUser && auth.currentUser.emailVerified) {
    const path = `inquiries/${inquiry.id}`;
    try {
      await setDoc(doc(db, 'inquiries', inquiry.id), {
        id: inquiry.id,
        customerUid: auth.currentUser.uid,
        customerName: inquiry.customerName,
        customerContact: inquiry.customerContact,
        subject: inquiry.subject,
        message: inquiry.message,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  return inquiry;
}

export async function placeOrderApi(input: {
  customerName: string;
  customerPhone: string;
  destinationType: DestinationType;
  zoneId: string;
  destinationCity: string;
  shippingAddress: string;
  carrier: string;
  paymentMethod: PaymentMethodId;
  paymentAccountRef: string;
  paymentReceiptId: string;
  currency: CurrencyCode;
  items: Array<{ productId: string; quantity: number }>;
}): Promise<{ order: Order; shipment: Shipment }> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Could not place order');
  }

  const order = data.order as Order;
  const shipment = data.shipment as Shipment;

  if (auth.currentUser && auth.currentUser.emailVerified) {
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', order.id);
      const shipmentRef = doc(db, 'shipments', shipment.trackingCode);

      batch.set(orderRef, {
        id: order.id,
        trackingCode: order.trackingCode,
        customerUid: auth.currentUser.uid,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        destinationType: order.destinationType,
        destinationCountry: order.destinationCountry,
        destinationCity: order.destinationCity,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        paymentReceiptId: order.paymentReceiptId,
        currency: order.currency,
        subtotalPkr: order.subtotalPkr,
        shippingPkr: order.shippingPkr,
        totalPkr: order.totalPkr,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(shipmentRef, {
        trackingCode: shipment.trackingCode,
        orderId: order.id,
        ownerUid: auth.currentUser.uid,
        destinationType: shipment.destinationType,
        destinationCountry: shipment.destinationCountry,
        destinationCity: shipment.destinationCity,
        carrier: shipment.carrier,
        currentStage: 1,
        status: 'confirmed',
        weightKg: shipment.weightKg,
        estimatedDelivery: shipment.estimatedDelivery,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${order.id}`);
    }
  }

  return { order, shipment };
}

export async function lookupTrackingApi(trackingCode: string): Promise<Shipment> {
  const cleanCode = trackingCode.trim().toUpperCase();
  const res = await fetch(`/api/tracking/${encodeURIComponent(cleanCode)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Tracking code not found');
  }
  return data.shipment as Shipment;
}

export async function advanceTrackingStageApi(
  trackingCode: string,
  stage: number
): Promise<{ shipment: Shipment; status: ShipmentStatus }> {
  const res = await fetch(`/api/tracking/${encodeURIComponent(trackingCode)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stage }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unable to update shipment milestone');
  }

  const updated = data.shipment as Shipment;
  if (auth.currentUser && auth.currentUser.emailVerified && isOwnerAdminEmail(auth.currentUser.email)) {
    const path = `shipments/${updated.trackingCode}`;
    try {
      const snap = await getDoc(doc(db, 'shipments', updated.trackingCode));
      if (snap.exists()) {
        await updateDoc(doc(db, 'shipments', updated.trackingCode), {
          currentStage: updated.currentStage,
          status: updated.status,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return { shipment: updated, status: updated.status };
}

export function subscribeFirestoreCatalog(
  onShops: (shops: Shop[]) => void,
  onProducts: (products: Product[]) => void
): Unsubscribe {
  if (!auth.currentUser) {
    return () => {};
  }

  const unsubShops = onSnapshot(
    collection(db, 'shops'),
    (snap) => {
      if (!snap.empty) {
        const list: Shop[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            name: String(data.name ?? ''),
            bazaarLocation: String(data.bazaarLocation ?? ''),
            tehsil: String(data.tehsil ?? ''),
            category: String(data.category ?? ''),
            ownerName: String(data.ownerName ?? ''),
            ownerUid: String(data.ownerUid ?? ''),
            leadTimeDays: Number(data.leadTimeDays ?? 2),
            verified: Boolean(data.verified),
            registrationFeePkr: Number(data.registrationFeePkr ?? SHOP_REGISTRATION_FEE_PKR),
            registrationPaymentMethod: (String(data.registrationPaymentMethod ?? 'raast_bank') as PaymentMethodId),
            registrationPaymentReceiptId: String(data.registrationPaymentReceiptId ?? 'PAY-VERIFIED'),
            description: String(data.description ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });
        onShops(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'shops');
    }
  );

  const unsubProducts = onSnapshot(
    collection(db, 'products'),
    (snap) => {
      if (!snap.empty) {
        const list: Product[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            shopId: String(data.shopId ?? ''),
            shopName: String(data.shopName ?? ''),
            bazaarLocation: String(data.bazaarLocation ?? ''),
            title: String(data.title ?? ''),
            category: String(data.category ?? ''),
            description: String(data.description ?? ''),
            pricePkr: Number(data.pricePkr ?? 0),
            weightKg: Number(data.weightKg ?? 0.5),
            stock: Number(data.stock ?? 0),
            imageUrl: String(data.imageUrl ?? ''),
            originNote: String(data.originNote ?? ''),
            ownerUid: String(data.ownerUid ?? ''),
            active: Boolean(data.active ?? true),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });
        onProducts(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );

  return () => {
    unsubShops();
    unsubProducts();
  };
}

export async function syncSeedToFirestoreIfOwner(): Promise<void> {
  if (
    !auth.currentUser ||
    !auth.currentUser.emailVerified ||
    !isOwnerAdminEmail(auth.currentUser.email)
  ) {
    return;
  }

  const catalog = await fetchInitialCatalog();

  let existingShopsEmpty = false;
  const syncedShopIds = new Set<string>();
  try {
    const existingShops = await getDocs(collection(db, 'shops'));
    existingShopsEmpty = existingShops.empty;
    for (const d of existingShops.docs) {
      syncedShopIds.add(d.id);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'shops');
  }

  if (existingShopsEmpty) {
    try {
      const shopsBatch = writeBatch(db);
      for (const s of catalog.shops) {
        syncedShopIds.add(s.id);
        shopsBatch.set(doc(db, 'shops', s.id), {
          id: s.id,
          name: s.name.slice(0, 120),
          bazaarLocation: s.bazaarLocation.slice(0, 120),
          tehsil: s.tehsil.slice(0, 80),
          category: s.category.slice(0, 60),
          ownerName: s.ownerName.slice(0, 100),
          ownerUid: auth.currentUser.uid,
          leadTimeDays: Math.max(1, Math.min(30, Number(s.leadTimeDays) || 2)),
          verified: true,
          registrationFeePkr: SHOP_REGISTRATION_FEE_PKR,
          registrationPaymentMethod: String(s.registrationPaymentMethod || 'easypaisa').slice(0, 60),
          registrationPaymentReceiptId: String(
            s.registrationPaymentReceiptId || 'PAY-SEED-1000'
          ).slice(0, 80),
          description: s.description.slice(0, 600),
          imageUrl: s.imageUrl.slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await shopsBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'shops');
    }
  }

  let existingProductsEmpty = false;
  try {
    const existingProducts = await getDocs(collection(db, 'products'));
    existingProductsEmpty = existingProducts.empty;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  if (existingProductsEmpty) {
    const productsToSync = catalog.products.filter((p) => syncedShopIds.has(p.shopId));
    if (productsToSync.length === 0) return;
    try {
      const productsBatch = writeBatch(db);
      for (const p of productsToSync) {
        productsBatch.set(doc(db, 'products', p.id), {
          id: p.id,
          shopId: p.shopId,
          shopName: p.shopName.slice(0, 120),
          bazaarLocation: p.bazaarLocation.slice(0, 120),
          title: p.title.slice(0, 140),
          category: p.category.slice(0, 60),
          description: p.description.slice(0, 800),
          pricePkr: Math.max(1, Number(p.pricePkr) || 100),
          weightKg: Math.max(0.05, Math.min(500, Number(p.weightKg) || 0.5)),
          stock: Math.max(0, Number(p.stock) || 0),
          imageUrl: p.imageUrl.slice(0, 500),
          originNote: (p.originNote || 'Handcrafted in Chitral').slice(0, 160),
          ownerUid: auth.currentUser.uid,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await productsBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }
}
