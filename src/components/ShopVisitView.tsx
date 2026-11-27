import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  MapPin,
  Package,
  ShieldCheck,
  Store,
} from 'lucide-react';
import type { CurrencyCode, Product, Shop } from '../types/bazar';
import { formatMoney, getShopLocationInfo } from '../utils/commerce';

interface ShopVisitViewProps {
  shop: Shop;
  products: Product[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

export const ShopVisitView: React.FC<ShopVisitViewProps> = ({
  shop,
  products,
  currency,
  onChangeCurrency,
  onBack,
  onAddToCart,
  onInspectProduct,
}) => {
  const [copied, setCopied] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const locationInfo = getShopLocationInfo(shop);
  const shopProducts = products.filter((p) => p.shopId === shop.id && p.active);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(locationInfo.fullAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-950 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Chitral Bazar</span>
        </button>

        <div className="flex items-center gap-2">
          <label htmlFor="shop-currency-select" className="text-xs font-medium text-slate-600">
            Currency
          </label>
          <select
            id="shop-currency-select"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="px-3 py-1.5 text-xs font-mono-nums font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
          >
            <option value="PKR">PKR (Pakistan)</option>
            <option value="USD">USD (USA / Global)</option>
            <option value="GBP">GBP (UK)</option>
            <option value="AED">AED (UAE)</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-slate-100 min-h-[260px]">
          {!heroImgFailed && shop.imageUrl ? (
            <img
              src={shop.imageUrl}
              alt={`${shop.name} at ${shop.bazaarLocation}`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 p-8">
              <Store className="w-10 h-10" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{shop.tehsil}</span>
              <span aria-hidden="true">·</span>
              <span>{shop.category}</span>
              {shop.verified ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Verified Chitral Shop</span>
                  </span>
                </>
              ) : null}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              {shop.name}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">{shop.description}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Shop Location in Chitral</p>
                <p className="text-sm font-medium text-slate-800 mt-0.5">
                  {locationInfo.fullAddress}
                </p>
                <p className="text-xs text-slate-600 mt-1">{locationInfo.directionsTip}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Compass className="w-3.5 h-3.5 text-emerald-800 shrink-0" aria-hidden="true" />
                <span className="font-mono-nums">{locationInfo.coordinatesLabel}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="w-3.5 h-3.5 text-emerald-800 shrink-0" aria-hidden="true" />
                <span>
                  Owner: <strong className="text-slate-900">{shop.ownerName}</strong> · Dispatches
                  in {shop.leadTimeDays}d
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Shop Address Copied' : 'Copy Shop Address'}</span>
              </button>

              <a
                href={locationInfo.openStreetMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Bazaar Location on Map</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-800 mb-1">
              In-Shop Inventory · {shop.bazaarLocation}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Products Available at {shop.name} ({shopProducts.length})
            </h2>
          </div>
        </div>

        {shopProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-600">
              No products listed for {shop.name} yet. Shopkeepers can publish products in Seller
              Hub.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shopProducts.map((product) => {
              const imgFailed = failedImages[product.id];
              return (
                <article
                  key={product.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    aria-label={`Inspect ${product.title}`}
                    className="aspect-[4/3] w-full bg-slate-100 overflow-hidden text-left block"
                  >
                    {!imgFailed && product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-4">
                        <Package className="w-8 h-8 mb-2" aria-hidden="true" />
                        <span className="text-xs font-medium text-center">{product.title}</span>
                      </div>
                    )}
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-[12px] uppercase tracking-wider text-slate-500 truncate">
                        {product.category}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="text-left hover:text-emerald-800 transition-colors"
                        >
                          {product.title}
                        </button>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {product.originNote} ·{' '}
                        <span className="font-mono-nums">{product.weightKg} kg</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono-nums text-[15px] font-semibold text-slate-900">
                          {formatMoney(product.pricePkr, currency)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => onAddToCart(product)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
