import React, { useState } from 'react';
import { Minus, Package, Plus, X } from 'lucide-react';
import type { CurrencyCode, Product } from '../types/bazar';
import { formatMoney } from '../utils/commerce';

interface ProductDetailModalProps {
  product: Product | null;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  currency,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-6 bg-slate-100 aspect-[4/3] md:aspect-auto">
          {!imgError && product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] flex items-center justify-center text-slate-400">
              <Package className="w-10 h-10" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="md:col-span-6 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  {product.shopName} <span aria-hidden="true">·</span> {product.category}
                </p>
                <h2 id="pdp-title" className="font-display text-2xl font-bold text-slate-900 mt-1">
                  {product.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="font-mono-nums text-2xl font-semibold text-slate-900">
              {formatMoney(product.pricePkr, currency)}
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <p>Origin: {product.originNote}</p>
              <p>Shop Address: {product.bazaarLocation}</p>
              <p className="font-mono-nums">
                Parcel Weight: {product.weightKg} kg <span aria-hidden="true">·</span> Available Stock:{' '}
                {product.stock}
              </p>
              <p>Shipping: All Pakistan (TCS / Leopards) &amp; Overseas (DHL / FedEx)</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center border border-slate-200 rounded-lg">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-slate-600 hover:text-slate-900"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono-nums px-3 text-sm font-medium text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-2.5 text-slate-600 hover:text-slate-900"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, quantity);
                onClose();
              }}
              className="flex-1 px-5 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
