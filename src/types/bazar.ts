export type CurrencyCode = 'PKR' | 'USD' | 'GBP' | 'AED';

export type DestinationType = 'domestic' | 'overseas';

export type PaymentMethodId =
  | 'jazzcash'
  | 'easypaisa'
  | 'raast_bank'
  | 'visa_mastercard'
  | 'payfast_overseas'
  | 'cod';

export type ShipmentStatus =
  | 'confirmed'
  | 'packed_chitral'
  | 'in_transit'
  | 'customs_clearance'
  | 'out_for_delivery'
  | 'delivered';

export interface Shop {
  id: string;
  name: string;
  bazaarLocation: string;
  tehsil: string;
  category: string;
  ownerName: string;
  ownerUid: string;
  leadTimeDays: number;
  verified: boolean;
  registrationFeePkr: number;
  registrationPaymentMethod: PaymentMethodId;
  registrationPaymentReceiptId: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerContactProfile {
  ownerName: string;
  email: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  supportHours: string;
  updatedAt: string;
}

export interface CustomerInquiry {
  id: string;
  customerName: string;
  customerContact: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface Product {
  id: string;
  shopId: string;
  shopName: string;
  bazaarLocation: string;
  title: string;
  category: string;
  description: string;
  pricePkr: number;
  weightKg: number;
  stock: number;
  imageUrl: string;
  originNote: string;
  ownerUid: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingZone {
  id: string;
  label: string;
  country: string;
  destinationType: DestinationType;
  baseFeePkr: number;
  perKgPkr: number;
  customsFeePkr: number;
  carriers: string[];
  etaLabel: string;
}

export interface ShippingEstimate {
  destinationType: DestinationType;
  zoneId: string;
  country: string;
  carrier: string;
  subtotalPkr: number;
  shippingPkr: number;
  customsPkr: number;
  totalPkr: number;
  totalWeightKg: number;
  etaLabel: string;
  freeDomesticApplied: boolean;
}

export interface ShipmentMilestone {
  stage: number;
  status: ShipmentStatus;
  title: string;
  location: string;
  detail: string;
  timestamp: string | null;
  completed: boolean;
}

export interface Shipment {
  trackingCode: string;
  orderId: string;
  ownerUid: string;
  destinationType: DestinationType;
  destinationCountry: string;
  destinationCity: string;
  carrier: string;
  currentStage: number;
  status: ShipmentStatus;
  weightKg: number;
  estimatedDelivery: string;
  milestones: ShipmentMilestone[];
  updatedAt: string;
}

export interface Order {
  id: string;
  trackingCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  destinationType: DestinationType;
  destinationCountry: string;
  destinationCity: string;
  shippingAddress: string;
  paymentMethod: PaymentMethodId;
  paymentGatewayLabel: string;
  paymentReceiptId: string;
  currency: CurrencyCode;
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  itemsSummary: Array<{
    productId: string;
    title: string;
    shopName: string;
    quantity: number;
    pricePkr: number;
  }>;
  status: ShipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentGatewayOption {
  id: PaymentMethodId;
  name: string;
  subtitle: string;
  supportedDestinations: DestinationType[];
  accountPrompt: string;
  placeholder: string;
}
