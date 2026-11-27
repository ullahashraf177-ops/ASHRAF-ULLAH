import React, { useState } from 'react';
import { MapPin, Search, Store } from 'lucide-react';
import type { Shop } from '../types/bazar';
import {
  CHITRAL_TEHSILS,
  getShopLocationInfo,
  searchShopsByLocation,
  SHOP_REGISTRATION_FEE_PKR,
} from '../utils/commerce';

interface ShopDirectoryProps {
  shops: Shop[];
  selectedShopId: string | null;
  onSelectShop: (shopId: string | null) => void;
  onVisitShop: (shopId: string) => void;
  onOpenSellerHub: () => void;
}

export const ShopDirectory: React.FC<ShopDirectoryProps> = ({
  shops,
  selectedShopId,
  onSelectShop,
  onVisitShop,
  onOpenSellerHub,
}) => {
  const [selectedTehsil, setSelectedTehsil] = useState<string>('All Valleys');
  const [locationQuery, setLocationQuery] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleShops = searchShopsByLocation(shops, locationQuery, selectedTehsil);

  return (
    <section
      id="shops-directory"
      className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
        <div>
          <p className="text-xs font-medium text-emerald-800 mb-1">
            Chitral Merchant Registry &amp; Location Directory
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Registered Shops Across Chitral
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1 sm:flex-initial">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="directory-location-search" className="sr-only">
              Search shop by name or Chitral location
            </label>
            <input
              id="directory-location-search"
              type="search"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Search shop or location (Shahi Bazar, Booni...)"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <button
            type="button"
            onClick={onOpenSellerHub}
            className="px-4 py-2 text-xs font-semibold text-emerald-800 border border-emerald-800/30 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            + Register Shop (PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()})
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto mb-6 w-fit max-w-full">
        {CHITRAL_TEHSILS.map((tehsil) => {
          const active = selectedTehsil === tehsil;
          return (
            <button
              key={tehsil}
              type="button"
              onClick={() => setSelectedTehsil(tehsil)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tehsil}
            </button>
          );
        })}
      </div>

      <div className="mb-8 bg-emerald-950 text-white rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-300">
            For All Shopkeepers of Lower &amp; Upper Chitral
          </p>
          <p className="text-sm sm:text-base font-medium text-white">
            Register your Chitral shop details, pay the one-time{' '}
            <span className="font-mono-nums font-bold text-emerald-300">
              PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()}
            </span>{' '}
            verification fee online, and start selling across Pakistan &amp; overseas.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSellerHub}
          className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-950 bg-white hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
        >
          Pay PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()} &amp; Register Shop
        </button>
      </div>

      {visibleShops.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No registered shops matched{' '}
            {locationQuery.trim() ? `"${locationQuery}"` : selectedTehsil}.
          </p>
          <button
            type="button"
            onClick={() => {
              setLocationQuery('');
              setSelectedTehsil('All Valleys');
            }}
            className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
          >
            Show All Chitral Shops
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleShops.map((shop) => {
            const isSelected = selectedShopId === shop.id;
            const imgFailed = failedImages[shop.id];
            const locInfo = getShopLocationInfo(shop);
            return (
              <article
                key={shop.id}
                className={`bg-white rounded-xl border transition-all overflow-hidden flex flex-col ${
                  isSelected
                    ? 'border-emerald-800 ring-1 ring-emerald-800'
                    : 'border-slate-200 hover:border-slate-300 hover:-translate-y-0.5'
                }`}
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  {!imgFailed && shop.imageUrl ? (
                    <img
                      src={shop.imageUrl}
                      alt={`${shop.name} in ${shop.bazaarLocation}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [shop.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500">
                      <Store className="w-8 h-8" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      {shop.tehsil} <span aria-hidden="true">·</span> {shop.category}
                      {shop.verified ? (
                        <>
                          {' '}
                          <span aria-hidden="true">·</span>{' '}
                          <span className="text-emerald-800 font-medium">Verified</span>
                        </>
                      ) : null}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900">
                      {shop.name}
                    </h3>
                    <div className="flex items-start gap-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-2">
                      <MapPin
                        className="w-3.5 h-3.5 text-emerald-800 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-medium text-slate-800">
                          {shop.bazaarLocation}, {shop.tehsil}
                        </p>
                        <p className="font-mono-nums text-[11px] text-slate-500">
                          {locInfo.coordinatesLabel} · Owner: {shop.ownerName}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {shop.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectShop(isSelected ? null : shop.id)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      {isSelected ? 'Show All Products' : 'Filter Catalog'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onVisitShop(shop.id)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Visit Shop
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
