import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import type {
  CartItem,
  CurrencyCode,
  DestinationType,
  Order,
  PaymentMethodId,
  Shipment,
} from '../types/bazar';
import {
  calculateShippingEstimate,
  formatMoney,
  FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR,
  PAYMENT_GATEWAYS,
  PLATFORM_OWNER_EASYPAISA,
  PLATFORM_OWNER_NAME,
  SHIPPING_ZONES,
  validateCheckoutInput,
} from '../utils/commerce';
import { authorizePaymentApi, placeOrderApi } from '../services/bazarApi';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCompleted: (order: Order, shipment: Shipment) => void;
  onTrackOrder: (trackingCode: string) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currency,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCompleted,
  onTrackOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [destinationType, setDestinationType] = useState<DestinationType>('domestic');
  const [zoneId, setZoneId] = useState<string>('pk-isb-rwp');
  const [carrier, setCarrier] = useState<string>('TCS Express');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [destinationCity, setDestinationCity] = useState('Islamabad');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('jazzcash');
  const [paymentAccountRef, setPaymentAccountRef] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedResult, setConfirmedResult] = useState<{
    order: Order;
    shipment: Shipment;
  } | null>(null);

  const availableZones = useMemo(
    () => SHIPPING_ZONES.filter((z) => z.destinationType === destinationType),
    [destinationType]
  );

  const selectedZone = useMemo(
    () => SHIPPING_ZONES.find((z) => z.id === zoneId) ?? availableZones[0],
    [zoneId, availableZones]
  );

  const availableGateways = useMemo(
    () => PAYMENT_GATEWAYS.filter((g) => g.supportedDestinations.includes(destinationType)),
    [destinationType]
  );

  const activeGateway =
    availableGateways.find((g) => g.id === paymentMethod) ?? availableGateways[0];

  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.product.pricePkr * item.quantity,
    0
  );
  const totalWeightKg = items.reduce(
    (sum, item) => sum + item.product.weightKg * item.quantity,
    0
  );

  const estimate = calculateShippingEstimate({
    subtotalPkr,
    totalWeightKg,
    zoneId: selectedZone.id,
    carrier,
  });

  if (!isOpen) return null;

  const handleSwitchDestination = (nextType: DestinationType) => {
    setDestinationType(nextType);
    const firstZone = SHIPPING_ZONES.find((z) => z.destinationType === nextType);
    if (firstZone) {
      setZoneId(firstZone.id);
      setCarrier(firstZone.carriers[0]);
      setDestinationCity(nextType === 'domestic' ? 'Islamabad' : 'London');
    }
    const firstGateway = PAYMENT_GATEWAYS.find((g) =>
      g.supportedDestinations.includes(nextType)
    );
    if (firstGateway) {
      setPaymentMethod(firstGateway.id);
    }
    setErrors({});
  };

  const handleZoneChange = (nextZoneId: string) => {
    setZoneId(nextZoneId);
    const found = SHIPPING_ZONES.find((z) => z.id === nextZoneId);
    if (found) {
      setCarrier(found.carriers[0]);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validateCheckoutInput({
      customerName,
      customerPhone,
      destinationCity,
      shippingAddress,
      destinationType,
      paymentMethod: activeGateway.id,
      paymentAccountRef,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const payment = await authorizePaymentApi({
        paymentMethod: activeGateway.id,
        paymentAccountRef,
        amountPkr: estimate.totalPkr,
        currency,
        destinationType,
      });

      const result = await placeOrderApi({
        customerName,
        customerPhone,
        destinationType,
        zoneId: selectedZone.id,
        destinationCity,
        shippingAddress,
        carrier: estimate.carrier,
        paymentMethod: activeGateway.id,
        paymentAccountRef,
        paymentReceiptId: payment.paymentReceiptId,
        currency,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
      });

      setConfirmedResult(result);
      onOrderCompleted(result.order, result.shipment);
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to complete checkout. Please verify your details.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    setConfirmedResult(null);
    setSubmitError(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and checkout"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {step === 'cart'
                ? 'Your Bazar Bag'
                : step === 'checkout'
                  ? 'Secure Gateway Checkout'
                  : 'Order & Dispatch Confirmed'}
            </h2>
            <p className="text-xs text-slate-500">
              Chitral Bazar <span aria-hidden="true">·</span> All-Pakistan &amp; Overseas Dispatch
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close shopping cart drawer"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'confirmed' && confirmedResult ? (
            <div className="space-y-6">
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                  <span>
                    Order #{confirmedResult.order.id} Confirmed — Preparing Shipment
                  </span>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Verified under {confirmedResult.order.paymentGatewayLabel}. Receipt:{' '}
                  <span className="font-mono-nums font-semibold">
                    {confirmedResult.order.paymentReceiptId}
                  </span>
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Live Tracking Code</span>
                  <span className="font-mono-nums text-sm font-semibold text-slate-900">
                    {confirmedResult.shipment.trackingCode}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Carrier &amp; Destination</span>
                  <span className="font-medium text-slate-900">
                    {confirmedResult.shipment.carrier} · {confirmedResult.shipment.destinationCity},{' '}
                    {confirmedResult.shipment.destinationCountry}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Estimated Arrival</span>
                  <span className="font-mono-nums text-slate-900">
                    {confirmedResult.shipment.estimatedDelivery}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span>Total Paid ({confirmedResult.order.currency})</span>
                  <span className="font-mono-nums text-sm font-semibold text-slate-900">
                    {formatMoney(confirmedResult.order.totalPkr, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const code = confirmedResult.shipment.trackingCode;
                  resetAndClose();
                  onTrackOrder(code);
                }}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
              >
                Track Shipment {confirmedResult.shipment.trackingCode} Live
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">Your cart is currently empty.</p>
              <p className="text-xs text-slate-500">
                Add authentic Chitrali products from any registered shop to calculate shipping.
              </p>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="space-y-4">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 truncate">{product.shopName}</p>
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {product.title}
                      </h3>
                      <p className="font-mono-nums text-xs text-slate-600 mt-0.5">
                        {formatMoney(product.pricePkr, currency)} each · {product.weightKg} kg
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.title}`}
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-mono-nums px-2 text-xs font-medium">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.title}`}
                          onClick={() => onUpdateQty(product.id, 1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${product.title}`}
                        onClick={() => onRemoveItem(product.id)}
                        className="p-1.5 text-slate-400 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Shipping Destination
                  </span>
                  <div className="flex items-center gap-1 p-0.5 bg-slate-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleSwitchDestination('domestic')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        destinationType === 'domestic'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      All Pakistan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchDestination('overseas')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        destinationType === 'overseas'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Overseas
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="shipping-zone"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Delivery Zone
                  </label>
                  <select
                    id="shipping-zone"
                    value={selectedZone.id}
                    onChange={(e) => handleZoneChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    {availableZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="shipping-carrier"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Courier Carrier
                  </label>
                  <select
                    id="shipping-carrier"
                    value={estimate.carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    {selectedZone.carriers.map((c) => (
                      <option key={c} value={c}>
                        {c} ({selectedZone.etaLabel})
                      </option>
                    ))}
                  </select>
                </div>

                {destinationType === 'domestic' && !estimate.freeDomesticApplied ? (
                  <p className="text-[11px] text-slate-600">
                    Free Pakistan delivery on orders above{' '}
                    <span className="font-mono-nums font-medium">
                      {formatMoney(FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR, currency)}
                    </span>
                    .
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {submitError ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                  {submitError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  {errors.customerName ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.customerName}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={destinationType === 'domestic' ? '0300-1234567' : '+44 7700 900123'}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  {errors.customerPhone ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.customerPhone}</p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-slate-700 mb-1">
                    Destination City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  {errors.destinationCity ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.destinationCity}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="chk-country" className="block text-xs font-medium text-slate-700 mb-1">
                    Country / Region
                  </label>
                  <input
                    id="chk-country"
                    type="text"
                    readOnly
                    value={estimate.country}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-slate-700 mb-1">
                  Street Address &amp; Postal Code
                </label>
                <input
                  id="chk-address"
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House / Flat, Street, Sector or Postal Code"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                {errors.shippingAddress ? (
                  <p className="text-[11px] text-red-700 mt-1">{errors.shippingAddress}</p>
                ) : null}
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-900">
                    Integrated Payment Gateway
                  </span>
                </div>

                <div className="space-y-2">
                  {availableGateways.map((gw) => {
                    const selected = activeGateway.id === gw.id;
                    return (
                      <label
                        key={gw.id}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selected
                            ? 'border-emerald-800 bg-emerald-50/40'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={selected}
                          onChange={() => setPaymentMethod(gw.id)}
                          className="mt-1 accent-emerald-800"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900">{gw.name}</p>
                          <p className="text-[11px] text-slate-500">{gw.subtitle}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {activeGateway.id === 'easypaisa' ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-950">
                    Send payment to Chitral Bazar Easypaisa:{' '}
                    <strong className="font-mono-nums">{PLATFORM_OWNER_EASYPAISA}</strong> (
                    {PLATFORM_OWNER_NAME})
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="chk-pay-ref"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {activeGateway.accountPrompt}
                  </label>
                  <input
                    id="chk-pay-ref"
                    type="text"
                    value={paymentAccountRef}
                    onChange={(e) => setPaymentAccountRef(e.target.value)}
                    placeholder={activeGateway.placeholder}
                    className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                  />
                  {errors.paymentAccountRef ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.paymentAccountRef}</p>
                  ) : null}
                </div>
              </div>
            </form>
          )}
        </div>

        {items.length > 0 && step !== 'confirmed' ? (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({estimate.totalWeightKg} kg)</span>
                <span className="font-mono-nums">{formatMoney(estimate.subtotalPkr, currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{estimate.carrier} Shipping</span>
                <span className="font-mono-nums">
                  {estimate.freeDomesticApplied
                    ? 'FREE'
                    : formatMoney(estimate.shippingPkr, currency)}
                </span>
              </div>
              {estimate.customsPkr > 0 ? (
                <div className="flex justify-between text-slate-600">
                  <span>Export Clearance &amp; Packaging</span>
                  <span className="font-mono-nums">{formatMoney(estimate.customsPkr, currency)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-sm font-semibold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="font-mono-nums">{formatMoney(estimate.totalPkr, currency)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
              >
                Proceed to Payment Gateway
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-400 rounded-lg transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Authorizing Payment...'
                      : `Pay & Place Order (${formatMoney(estimate.totalPkr, currency)})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
