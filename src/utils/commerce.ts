import type {
  CurrencyCode,
  DestinationType,
  PaymentGatewayOption,
  PaymentMethodId,
  Product,
  ShipmentMilestone,
  ShipmentStatus,
  ShippingEstimate,
  ShippingZone,
  Shop,
} from '../types/bazar.ts';

export const PLATFORM_OWNER_NAME = 'ASHRAF ULLAH';
export const PLATFORM_OWNER_EMAIL = 'ullahashraf177@gmail.com';
export const PLATFORM_OWNER_PHONE = '03436488951';
export const PLATFORM_OWNER_EASYPAISA = '03436488951';
export const SHOP_REGISTRATION_FEE_PKR = 1000;
export const FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR = 15000;

export const CURRENCY_RATES: Record<
  CurrencyCode,
  { symbol: string; rateFromPkr: number; decimals: number }
> = {
  PKR: { symbol: 'PKR', rateFromPkr: 1, decimals: 0 },
  USD: { symbol: '$', rateFromPkr: 0.0036, decimals: 2 },
  GBP: { symbol: '£', rateFromPkr: 0.0028, decimals: 2 },
  AED: { symbol: 'AED', rateFromPkr: 0.0132, decimals: 2 },
};

export const PRODUCT_CATEGORIES = [
  'All',
  'Patti & Pakol',
  'Dry Fruits & Honey',
  'Kalash Crafts',
  'Shilajit & Herbs',
  'Rugs & Gems',
] as const;

export function getCatalogCategories(products: Array<Pick<Product, 'category' | 'active'>>): string[] {
  const seen = new Set<string>();
  const categories: string[] = ['All'];
  seen.add('all');

  for (const preset of PRODUCT_CATEGORIES) {
    if (preset === 'All') continue;
    const key = preset.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      categories.push(preset);
    }
  }

  for (const product of products) {
    if (!product.active) continue;
    const clean = product.category.trim();
    if (clean.length < 2) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      categories.push(clean);
    }
  }

  return categories;
}

export const CHITRAL_TEHSILS = [
  'All Valleys',
  'Lower Chitral',
  'Upper Chitral',
  'Kalash Valley',
  'Garam Chashma',
  'Mastuj',
] as const;

export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: 'pk-kpk',
    label: 'Chitral, Peshawar & KPK',
    country: 'Pakistan',
    destinationType: 'domestic',
    baseFeePkr: 350,
    perKgPkr: 120,
    customsFeePkr: 0,
    carriers: ['TCS Express', 'Leopards Courier', 'Pakistan Post'],
    etaLabel: '2–3 business days',
  },
  {
    id: 'pk-isb-rwp',
    label: 'Islamabad & Rawalpindi',
    country: 'Pakistan',
    destinationType: 'domestic',
    baseFeePkr: 420,
    perKgPkr: 150,
    customsFeePkr: 0,
    carriers: ['TCS Express', 'Leopards Courier', 'Pakistan Post'],
    etaLabel: '2–4 business days',
  },
  {
    id: 'pk-lhr-punjab',
    label: 'Lahore, Multan & Punjab',
    country: 'Pakistan',
    destinationType: 'domestic',
    baseFeePkr: 480,
    perKgPkr: 180,
    customsFeePkr: 0,
    carriers: ['TCS Express', 'Leopards Courier'],
    etaLabel: '3–4 business days',
  },
  {
    id: 'pk-khi-sindh',
    label: 'Karachi, Hyderabad & Sindh',
    country: 'Pakistan',
    destinationType: 'domestic',
    baseFeePkr: 550,
    perKgPkr: 210,
    customsFeePkr: 0,
    carriers: ['TCS Express', 'Leopards Courier'],
    etaLabel: '3–5 business days',
  },
  {
    id: 'pk-qta-gb',
    label: 'Quetta, Gilgit-Baltistan & AJK',
    country: 'Pakistan',
    destinationType: 'domestic',
    baseFeePkr: 600,
    perKgPkr: 220,
    customsFeePkr: 0,
    carriers: ['TCS Express', 'Pakistan Post'],
    etaLabel: '4–6 business days',
  },
  {
    id: 'intl-uk',
    label: 'United Kingdom (London, Manchester, Birmingham)',
    country: 'United Kingdom',
    destinationType: 'overseas',
    baseFeePkr: 6800,
    perKgPkr: 2900,
    customsFeePkr: 1200,
    carriers: ['DHL Express Worldwide', 'FedEx International Priority'],
    etaLabel: '5–7 business days',
  },
  {
    id: 'intl-uae',
    label: 'United Arab Emirates (Dubai, Abu Dhabi, Sharjah)',
    country: 'United Arab Emirates',
    destinationType: 'overseas',
    baseFeePkr: 4900,
    perKgPkr: 2100,
    customsFeePkr: 850,
    carriers: ['DHL Express Worldwide', 'Skynet Overseas'],
    etaLabel: '4–6 business days',
  },
  {
    id: 'intl-ksa',
    label: 'Saudi Arabia (Riyadh, Jeddah, Dammam)',
    country: 'Saudi Arabia',
    destinationType: 'overseas',
    baseFeePkr: 5200,
    perKgPkr: 2250,
    customsFeePkr: 900,
    carriers: ['DHL Express Worldwide', 'FedEx International Priority'],
    etaLabel: '5–7 business days',
  },
  {
    id: 'intl-usa',
    label: 'United States & Canada',
    country: 'United States',
    destinationType: 'overseas',
    baseFeePkr: 8200,
    perKgPkr: 3400,
    customsFeePkr: 1500,
    carriers: ['DHL Express Worldwide', 'FedEx International Priority'],
    etaLabel: '6–9 business days',
  },
  {
    id: 'intl-eu',
    label: 'Europe (Germany, France, Norway, Italy)',
    country: 'European Union',
    destinationType: 'overseas',
    baseFeePkr: 7400,
    perKgPkr: 3100,
    customsFeePkr: 1400,
    carriers: ['DHL Express Worldwide', 'FedEx International Priority'],
    etaLabel: '6–8 business days',
  },
];

export const PAYMENT_GATEWAYS: PaymentGatewayOption[] = [
  {
    id: 'jazzcash',
    name: 'JazzCash Mobile Wallet',
    subtitle: 'Instant Pakistan PKR mobile wallet confirmation',
    supportedDestinations: ['domestic'],
    accountPrompt: 'JazzCash 11-digit Mobile Number',
    placeholder: '03001234567',
  },
  {
    id: 'easypaisa',
    name: 'Easypaisa Wallet',
    subtitle: 'Send to ASHRAF ULLAH Easypaisa: 03436488951',
    supportedDestinations: ['domestic'],
    accountPrompt: 'Your Easypaisa Number or Transaction ID',
    placeholder: '03436488951 or TID-992014',
  },
  {
    id: 'raast_bank',
    name: 'RAAST / 1Link Bank Transfer',
    subtitle: 'HBL, Meezan, Alfalah & all Pakistani banks',
    supportedDestinations: ['domestic', 'overseas'],
    accountPrompt: 'IBAN or RAAST ID',
    placeholder: 'PK36MEZN0002110104567890',
  },
  {
    id: 'visa_mastercard',
    name: 'Visa / Mastercard International',
    subtitle: '3D Secure global card processing (PKR / USD / GBP / AED)',
    supportedDestinations: ['domestic', 'overseas'],
    accountPrompt: 'Cardholder Reference / Last 4 Digits',
    placeholder: '4242',
  },
  {
    id: 'payfast_overseas',
    name: 'PayFast Overseas Remittance',
    subtitle: 'Diaspora remittance card & Apple/Google Pay rail',
    supportedDestinations: ['overseas'],
    accountPrompt: 'Remittance Account Reference',
    placeholder: 'DIASPORA-UK-8821',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery (Pakistan Only)',
    subtitle: 'Pay rider upon delivery anywhere in Pakistan',
    supportedDestinations: ['domestic'],
    accountPrompt: 'Receiver Mobile for Dispatch Verification',
    placeholder: '03121234567',
  },
];

export function formatMoney(amountPkr: number, currency: CurrencyCode): string {
  const config = CURRENCY_RATES[currency];
  const converted = amountPkr * config.rateFromPkr;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  });
  return currency === 'PKR' || currency === 'AED'
    ? `${config.symbol} ${formatted}`
    : `${config.symbol}${formatted}`;
}

export function calculateShippingEstimate(params: {
  subtotalPkr: number;
  totalWeightKg: number;
  zoneId: string;
  carrier?: string;
}): ShippingEstimate {
  const zone =
    SHIPPING_ZONES.find((z) => z.id === params.zoneId) ?? SHIPPING_ZONES[0];
  const safeWeight = Math.max(0.25, Number(params.totalWeightKg) || 0.25);
  const billableKg = Math.ceil(safeWeight * 2) / 2;
  const selectedCarrier =
    params.carrier && zone.carriers.includes(params.carrier)
      ? params.carrier
      : zone.carriers[0];

  const isFreeDomestic =
    zone.destinationType === 'domestic' &&
    params.subtotalPkr >= FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR;

  const rawShipping = isFreeDomestic
    ? 0
    : Math.round(zone.baseFeePkr + billableKg * zone.perKgPkr);

  const customsPkr = zone.destinationType === 'overseas' ? zone.customsFeePkr : 0;

  return {
    destinationType: zone.destinationType,
    zoneId: zone.id,
    country: zone.country,
    carrier: selectedCarrier,
    subtotalPkr: Math.round(params.subtotalPkr),
    shippingPkr: rawShipping,
    customsPkr,
    totalPkr: Math.round(params.subtotalPkr + rawShipping + customsPkr),
    totalWeightKg: Number(safeWeight.toFixed(2)),
    etaLabel: zone.etaLabel,
    freeDomesticApplied: isFreeDomestic,
  };
}

export const SHIPMENT_STAGES: Array<{
  stage: number;
  status: ShipmentStatus;
  title: string;
}> = [
  { stage: 1, status: 'confirmed', title: 'Order Confirmed & Verified' },
  { stage: 2, status: 'packed_chitral', title: 'Packed at Chitral Shop Hub' },
  { stage: 3, status: 'in_transit', title: 'Lowari Tunnel & M-1 Transit' },
  { stage: 4, status: 'customs_clearance', title: 'Hub Sorting / Export Clearance' },
  { stage: 5, status: 'out_for_delivery', title: 'Out for Delivery' },
  { stage: 6, status: 'delivered', title: 'Delivered to Recipient' },
];

export function buildShipmentMilestones(params: {
  destinationType: DestinationType;
  destinationCountry: string;
  destinationCity: string;
  carrier: string;
  currentStage: number;
  baseTimeIso: string;
}): ShipmentMilestone[] {
  const baseDate = new Date(params.baseTimeIso);
  const stageDescriptions: Array<{ location: string; detail: string }> = [
    {
      location: 'Shahi Bazar, Lower Chitral',
      detail: 'Payment verified and dispatch docket assigned under ASHRAF ULLAH QA.',
    },
    {
      location: 'Chitral Central Dispatch Depot',
      detail: `Sealed weather-resistant parcel handed over to ${params.carrier}.`,
    },
    {
      location: 'Lowari Tunnel -> Peshawar Corridor',
      detail: 'Linehaul vehicle cleared mountain pass en route to regional sorting hub.',
    },
    {
      location:
        params.destinationType === 'overseas'
          ? 'Islamabad International Air Cargo & Customs'
          : 'Islamabad / Lahore Regional Hub',
      detail:
        params.destinationType === 'overseas'
          ? `Export manifest cleared for ${params.destinationCountry} air cargo.`
          : `Sorted for final intercity route to ${params.destinationCity}.`,
    },
    {
      location: `${params.destinationCity}, ${params.destinationCountry}`,
      detail: `Assigned to local ${params.carrier} courier vehicle for final doorstep handoff.`,
    },
    {
      location: `${params.destinationCity}, ${params.destinationCountry}`,
      detail: 'Signed and delivered to recipient.',
    },
  ];

  return SHIPMENT_STAGES.map((s, idx) => {
    const completed = s.stage <= params.currentStage;
    const stamp = completed
      ? new Date(baseDate.getTime() + idx * 9 * 3600 * 1000).toISOString()
      : null;
    return {
      stage: s.stage,
      status: s.status,
      title: s.title,
      location: stageDescriptions[idx].location,
      detail: stageDescriptions[idx].detail,
      timestamp: stamp,
      completed,
    };
  });
}

export function isPaymentMethodAllowed(
  method: PaymentMethodId,
  destinationType: DestinationType
): boolean {
  const found = PAYMENT_GATEWAYS.find((g) => g.id === method);
  if (!found) return false;
  return found.supportedDestinations.includes(destinationType);
}

export function validateShopInput(input: {
  name: string;
  bazaarLocation: string;
  tehsil: string;
  category: string;
  ownerName: string;
  leadTimeDays: number;
  description: string;
  registrationFeePkr?: number;
  registrationPaymentMethod?: PaymentMethodId;
  registrationAccountRef?: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name || input.name.trim().length < 3) {
    errors.name = 'Shop name must be at least 3 characters.';
  }
  if (!input.bazaarLocation || input.bazaarLocation.trim().length < 3) {
    errors.bazaarLocation = 'Bazaar or village address in Chitral is required.';
  }
  if (!input.tehsil || input.tehsil.trim().length < 2) {
    errors.tehsil = 'Select a Chitral valley or tehsil.';
  }
  const shopCategoryLen = input.category ? input.category.trim().length : 0;
  if (shopCategoryLen < 2 || shopCategoryLen > 60) {
    errors.category = 'Write a primary specialty between 2 and 60 characters.';
  }
  if (!input.ownerName || input.ownerName.trim().length < 2) {
    errors.ownerName = 'Shop owner name is required.';
  }
  if (!Number.isFinite(input.leadTimeDays) || input.leadTimeDays < 1 || input.leadTimeDays > 30) {
    errors.leadTimeDays = 'Lead time must be between 1 and 30 days.';
  }
  if (!input.description || input.description.trim().length < 12) {
    errors.description = 'Provide at least 12 characters describing the shop craft.';
  }
  if (
    input.registrationFeePkr !== undefined &&
    input.registrationFeePkr !== SHOP_REGISTRATION_FEE_PKR
  ) {
    errors.registrationFeePkr = `Shop registration fee must be PKR ${SHOP_REGISTRATION_FEE_PKR.toLocaleString()}.`;
  }
  if (
    input.registrationAccountRef !== undefined &&
    input.registrationAccountRef.trim().length < 4
  ) {
    errors.registrationAccountRef =
      'Enter your JazzCash, Easypaisa, Bank IBAN, or Card reference to pay the PKR 1,000 fee.';
  }
  if (
    input.registrationPaymentMethod !== undefined &&
    !['jazzcash', 'easypaisa', 'raast_bank', 'visa_mastercard'].includes(
      input.registrationPaymentMethod
    )
  ) {
    errors.registrationPaymentMethod = 'Select a valid online payment method for the PKR 1,000 fee.';
  }
  return errors;
}

export function validateInquiryInput(input: {
  customerName: string;
  customerContact: string;
  subject: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Your name is required.';
  }
  if (!input.customerContact || input.customerContact.trim().length < 5) {
    errors.customerContact = 'Provide a valid phone number or email address.';
  }
  if (!input.subject || input.subject.trim().length < 3) {
    errors.subject = 'Enter a short subject.';
  }
  if (!input.message || input.message.trim().length < 8) {
    errors.message = 'Write a message of at least 8 characters.';
  }
  return errors;
}

export function validateOwnerContactInput(input: {
  email: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.email || !input.email.includes('@')) {
    errors.email = 'Valid owner email is required.';
  }
  if (!input.contactPhone || input.contactPhone.trim().length < 7) {
    errors.contactPhone = 'Valid contact phone number is required.';
  }
  if (!input.whatsappNumber || input.whatsappNumber.trim().length < 7) {
    errors.whatsappNumber = 'Valid WhatsApp number is required.';
  }
  if (!input.officeAddress || input.officeAddress.trim().length < 5) {
    errors.officeAddress = 'Office address in Chitral is required.';
  }
  return errors;
}

export function validateProductInput(input: {
  shopId: string;
  title: string;
  category: string;
  pricePkr: number;
  weightKg: number;
  stock: number;
  description: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.shopId) {
    errors.shopId = 'Please select a registered Chitral shop.';
  }
  if (!input.title || input.title.trim().length < 3) {
    errors.title = 'Product title must be at least 3 characters.';
  }
  const productCategoryLen = input.category ? input.category.trim().length : 0;
  if (productCategoryLen < 2 || productCategoryLen > 60) {
    errors.category = 'Write a product specialty or category between 2 and 60 characters.';
  }
  if (!Number.isFinite(input.pricePkr) || input.pricePkr < 100) {
    errors.pricePkr = 'Price must be at least PKR 100.';
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0 || input.weightKg > 500) {
    errors.weightKg = 'Weight must be between 0.05 kg and 500 kg.';
  }
  if (!Number.isFinite(input.stock) || input.stock < 1) {
    errors.stock = 'Initial stock must be at least 1 unit.';
  }
  if (!input.description || input.description.trim().length < 12) {
    errors.description = 'Description must be at least 12 characters.';
  }
  return errors;
}

export function validateCheckoutInput(input: {
  customerName: string;
  customerPhone: string;
  destinationCity: string;
  shippingAddress: string;
  destinationType: DestinationType;
  paymentMethod: PaymentMethodId;
  paymentAccountRef: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Recipient full name is required.';
  }
  if (!input.customerPhone || input.customerPhone.trim().length < 7) {
    errors.customerPhone = 'Valid phone or WhatsApp number is required.';
  }
  if (!input.destinationCity || input.destinationCity.trim().length < 2) {
    errors.destinationCity = 'Destination city is required.';
  }
  if (!input.shippingAddress || input.shippingAddress.trim().length < 8) {
    errors.shippingAddress = 'Complete street address is required for courier delivery.';
  }
  if (!isPaymentMethodAllowed(input.paymentMethod, input.destinationType)) {
    errors.paymentMethod = 'Cash on Delivery is only available within Pakistan.';
  }
  if (!input.paymentAccountRef || input.paymentAccountRef.trim().length < 4) {
    errors.paymentAccountRef = 'Enter a valid payment reference or account number.';
  }
  return errors;
}

export function slugifyId(prefix: string, raw: string): string {
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${clean || 'item'}-${rand}`;
}

export interface ShopLocationInfo {
  fullAddress: string;
  coordinatesLabel: string;
  directionsTip: string;
  openStreetMapUrl: string;
}

const TEHSIL_COORDINATES: Record<
  string,
  { coordinatesLabel: string; directionsTip: string }
> = {
  'Lower Chitral': {
    coordinatesLabel: '35.8518° N, 71.7864° E',
    directionsTip:
      'Accessible via Chitral Town main bazaar road, 15 minutes from Chitral Airport & Lowari Tunnel approach.',
  },
  'Upper Chitral': {
    coordinatesLabel: '36.2718° N, 72.2484° E',
    directionsTip:
      'Located along the Booni–Mastuj valley highway in Upper Chitral district.',
  },
  'Kalash Valley': {
    coordinatesLabel: '35.6967° N, 71.6631° E',
    directionsTip:
      'Reached via Ayun valley road heading into Bumburet and Rumbur artisan settlements.',
  },
  'Garam Chashma': {
    coordinatesLabel: '35.9936° N, 71.5644° E',
    directionsTip:
      'Situated northwest of Chitral Town along the Lotkoh Hot Springs valley route.',
  },
  Mastuj: {
    coordinatesLabel: '36.2836° N, 72.5186° E',
    directionsTip:
      'Located near Mastuj Fort along the Shandur–Upper Chitral trade corridor.',
  },
};

export function getShopLocationInfo(shop: Pick<Shop, 'bazaarLocation' | 'tehsil' | 'name'>): ShopLocationInfo {
  const fullAddress = `${shop.bazaarLocation}, ${shop.tehsil}, Chitral, Khyber Pakhtunkhwa, Pakistan`;
  const meta = TEHSIL_COORDINATES[shop.tehsil] ?? TEHSIL_COORDINATES['Lower Chitral'];
  const openStreetMapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `${shop.bazaarLocation}, ${shop.tehsil}, Chitral, Pakistan`
  )}`;
  return {
    fullAddress,
    coordinatesLabel: meta.coordinatesLabel,
    directionsTip: meta.directionsTip,
    openStreetMapUrl,
  };
}

export function searchShopsByLocation(
  shops: Shop[],
  query: string,
  tehsil = 'All Valleys'
): Shop[] {
  const q = query.trim().toLowerCase();
  return shops.filter((shop) => {
    if (tehsil !== 'All Valleys' && shop.tehsil.toLowerCase() !== tehsil.toLowerCase()) {
      return false;
    }
    if (!q) return true;
    const hay = `${shop.name} ${shop.bazaarLocation} ${shop.tehsil} ${shop.category} ${shop.ownerName}`.toLowerCase();
    return hay.includes(q);
  });
}

