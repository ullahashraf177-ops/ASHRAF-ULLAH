import React, { useState } from 'react';
import { ArrowRight, MapPin, PackageSearch, Search } from 'lucide-react';
import type { Shop } from '../types/bazar';
import { PLATFORM_OWNER_NAME, searchShopsByLocation } from '../utils/commerce';

interface HeroSectionProps {
  shops: Shop[];
  shopsCount: number;
  productsCount: number;
  onExploreMarketplace: () => void;
  onOpenTracking: () => void;
  onOpenSellerHub: () => void;
  onVisitShop: (shopId: string) => void;
}

const QUICK_LOCATIONS = ['Shahi Bazar', 'Booni', 'Kalash Valley', 'Garam Chashma', 'Mastuj'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  shops,
  shopsCount,
  productsCount,
  onExploreMarketplace,
  onOpenTracking,
  onOpenSellerHub,
  onVisitShop,
}) => {
  const [imgError, setImgError] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');

  const matchedShops =
    locationQuery.trim().length > 0 ? searchShopsByLocation(shops, locationQuery) : [];

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchedShops.length === 1) {
      onVisitShop(matchedShops[0].id);
    } else if (locationQuery.trim().length > 0) {
      const el = document.getElementById('shops-directory');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/src/assets/images/chitral_bazar_icon_1795768854572.jpg"
                alt="CHITRAL BAZAR official app icon"
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-emerald-900/20 shadow-md shrink-0"
              />
              <div>
                <p className="font-display text-lg sm:text-xl font-bold tracking-wide text-slate-900 uppercase">
                  CHITRAL BAZAR
                </p>
                <p className="text-xs font-medium tracking-wide text-emerald-800">
                  Owned by {PLATFORM_OWNER_NAME} <span aria-hidden="true">·</span> Lower &amp; Upper Chitral Marketplace
                </p>
              </div>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
              Authentic Chitrali Craft, Delivered Across Pakistan &amp; Worldwide
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Shop directly from verified workshops across Shahi Bazar, Booni, Kalash Valley,
              Garam Chashma, and Mastuj. Secure domestic &amp; international payments with real-time
              shipment tracking from the Hindukush to your doorstep.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onExploreMarketplace}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Chitral Products</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenTracking}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PackageSearch className="w-4 h-4" aria-hidden="true" />
                <span>Track Live Shipment</span>
              </button>

              <button
                type="button"
                onClick={onOpenSellerHub}
                className="text-sm font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Register Shop (PKR 1,000)
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <form onSubmit={handleLocationSubmit} className="space-y-2">
                <label
                  htmlFor="hero-shop-location-search"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" aria-hidden="true" />
                  <span>Find &amp; Visit Any Chitral Shop by Location</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-shop-location-search"
                      type="search"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="Search shop or bazaar (Shahi Bazar, Booni, Kalash, Mastuj)..."
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Search Location
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                <span>Chitral Bazaars:</span>
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocationQuery(loc)}
                    className="font-medium text-emerald-800 hover:underline whitespace-nowrap"
                  >
                    {loc}
                  </button>
                ))}
              </div>

              {locationQuery.trim().length > 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-56 overflow-y-auto">
                  {matchedShops.length === 0 ? (
                    <p className="p-3 text-xs text-slate-500">
                      No registered shops matched &ldquo;{locationQuery}&rdquo;. Try Shahi Bazar,
                      Booni, Kalash Valley, Garam Chashma, or Mastuj.
                    </p>
                  ) : (
                    matchedShops.map((shop) => (
                      <div
                        key={shop.id}
                        className="p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {shop.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {shop.bazaarLocation}, {shop.tehsil}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onVisitShop(shop.id)}
                          className="px-3 py-1.5 text-[11px] font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          Visit Shop
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_chitral_bazar_1795720668877.jpg"
                  alt="Artisanal workshop in Chitral Bazar displaying woollen Patti shawls, Pakol caps, walnut carvings, and brass vessels"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-200 p-8 text-center">
                  <span className="font-display text-2xl">Chitral Bazar Artisan Collection</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6">
                <p className="text-xs text-slate-200 font-medium">
                  Direct Dispatch Hub · Shahi Bazar, Chitral · Owner: {PLATFORM_OWNER_NAME}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono-nums text-2xl font-semibold text-slate-900">{shopsCount}</p>
            <p className="text-xs text-slate-600 mt-1">Registered Chitral Shops</p>
          </div>
          <div>
            <p className="font-mono-nums text-2xl font-semibold text-slate-900">{productsCount}</p>
            <p className="text-xs text-slate-600 mt-1">Verified Chitrali Products</p>
          </div>
          <div>
            <p className="font-mono-nums text-2xl font-semibold text-slate-900 whitespace-nowrap">Pakistan + Global</p>
            <p className="text-xs text-slate-600 mt-1">TCS, Leopards, DHL &amp; FedEx</p>
          </div>
          <div>
            <p className="font-mono-nums text-2xl font-semibold text-slate-900">6 Gateways</p>
            <p className="text-xs text-slate-600 mt-1">JazzCash, Easypaisa, Visa, RAAST &amp; COD</p>
          </div>
        </div>
      </div>
    </section>
  );
};
