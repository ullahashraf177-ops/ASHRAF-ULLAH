import React, { useState } from 'react';
import { Package, Search, X } from 'lucide-react';
import type { CurrencyCode, Product, Shop } from '../types/bazar';
import { formatMoney, getCatalogCategories } from '../utils/commerce';

interface ProductCatalogProps {
  products: Product[];
  shops: Shop[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  selectedShopId: string | null;
  onClearShopFilter: () => void;
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  shops,
  currency,
  onChangeCurrency,
  selectedShopId,
  onClearShopFilter,
  onAddToCart,
  onInspectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeShop = selectedShopId
    ? shops.find((s) => s.id === selectedShopId) ?? null
    : null;

  const categories = getCatalogCategories(products);

  const filteredProducts = products.filter((p) => {
    if (!p.active) return false;
    if (selectedShopId && p.shopId !== selectedShopId) return false;
    if (
      selectedCategory !== 'All' &&
      p.category.trim().toLowerCase() !== selectedCategory.trim().toLowerCase()
    ) {
      return false;
    }
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      const hay = `${p.title} ${p.shopName} ${p.category} ${p.bazaarLocation}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <section id="marketplace-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium text-emerald-800 mb-1">
            All-Pakistan &amp; Overseas Export Catalog
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            {activeShop ? `${activeShop.name} Catalog` : 'Authentic Chitrali Products'}
          </h2>
          {activeShop ? (
            <button
              type="button"
              onClick={onClearShopFilter}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear filter ({activeShop.name})</span>
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search Chitrali products or shops
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Pakol, Honey, Shilajit..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="text-xs font-medium text-slate-600">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="px-3 py-2 text-xs font-mono-nums font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
            >
              <option value="PKR">PKR (Pakistan)</option>
              <option value="USD">USD (USA / Global)</option>
              <option value="GBP">GBP (UK)</option>
              <option value="AED">AED (UAE)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto mb-8 w-fit max-w-full">
        {categories.map((category) => {
          const active =
            selectedCategory.trim().toLowerCase() === category.trim().toLowerCase();
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            No products matched your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              onClearShopFilter();
            }}
            className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
          >
            Reset Catalog Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const imgFailed = failedImages[product.id];
            return (
              <article
                key={product.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  aria-label={`Inspect ${product.title}`}
                  className="aspect-[4/3] w-full bg-slate-100 overflow-hidden text-left block focus-visible:outline-2 focus-visible:outline-emerald-700"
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
                      {product.shopName} <span aria-hidden="true">·</span> {product.category}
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
                      {product.bazaarLocation} <span aria-hidden="true">·</span>{' '}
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
    </section>
  );
};
