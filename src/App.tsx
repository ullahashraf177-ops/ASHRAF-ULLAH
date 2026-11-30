import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { registerSW } from 'virtual:pwa-register';
import { auth } from './firebase';
import {
  fetchInitialCatalog,
  subscribeFirestoreCatalog,
  syncSeedToFirestoreIfOwner,
} from './services/bazarApi';
import type {
  CartItem,
  CurrencyCode,
  CustomerInquiry,
  Order,
  OwnerContactProfile,
  Product,
  Shipment,
  Shop,
} from './types/bazar';
import {
  SEED_OWNER_CONTACT,
  SEED_PRODUCTS,
  SEED_SHIPMENTS,
  SEED_SHOPS,
} from './data/seedCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, type ActiveView } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { ShopDirectory } from './components/ShopDirectory';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { TrackingPortal } from './components/TrackingPortal';
import { SellerOwnerHub, type SellerHubTab } from './components/SellerOwnerHub';
import { OwnerContactSection } from './components/OwnerContactSection';
import { ShopVisitView } from './components/ShopVisitView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Footer } from './components/Footer';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/privacy'
      ? 'privacy'
      : 'marketplace'
  );
  const [visitedShopId, setVisitedShopId] = useState<string | null>(null);
  const [sellerInitialTab, setSellerInitialTab] = useState<SellerHubTab>('shop');
  const [shops, setShops] = useState<Shop[]>(SEED_SHOPS);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [shipments, setShipments] = useState<Shipment[]>(SEED_SHIPMENTS);
  const [ownerContact, setOwnerContact] = useState<OwnerContactProfile>(SEED_OWNER_CONTACT);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTrackingCode, setActiveTrackingCode] = useState<string | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  useEffect(() => {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Ignore service worker registration restrictions in embedded preview iframes
      },
    });
  }, []);

  useEffect(() => {
    let active = true;
    void fetchInitialCatalog()
      .then((data) => {
        if (!active) return;
        if (data.shops.length > 0) setShops(data.shops);
        if (data.products.length > 0) setProducts(data.products);
        if (data.shipments.length > 0) setShipments(data.shipments);
        if (data.ownerContact) setOwnerContact(data.ownerContact);
        if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      })
      .catch(() => {
        // Seed catalog remains active if server fetch is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let unsubCatalog: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (unsubCatalog) {
        unsubCatalog();
        unsubCatalog = null;
      }
      if (user) {
        void syncSeedToFirestoreIfOwner().catch(() => {
          // Local catalog remains active if Firestore sync is unavailable
        });
        unsubCatalog = subscribeFirestoreCatalog(
          (liveShops) => setShops(liveShops),
          (liveProducts) => setProducts(liveProducts)
        );
      }
    });

    return () => {
      unsubAuth();
      if (unsubCatalog) unsubCatalog();
    };
  }, []);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setCartNotice(`Added "${product.title}" to your Chitral Bazar bag.`);
    window.setTimeout(() => setCartNotice(null), 2600);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.min(item.product.stock, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleNavigate = (view: ActiveView, sellerTab: SellerHubTab = 'shop') => {
    if (view === 'seller') {
      setSellerInitialTab(sellerTab);
    }
    setVisitedShopId(null);
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'privacy' ? '/privacy' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.replaceState({}, '', targetPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVisitShop = (shopId: string) => {
    setVisitedShopId(shopId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactOwnerScroll = () => {
    setVisitedShopId(null);
    setActiveView('marketplace');
    window.setTimeout(() => {
      const el = document.getElementById('owner-contact');
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const visitedShop = visitedShopId
    ? shops.find((s) => s.id === visitedShopId) ?? null
    : null;

  const handleOrderCompleted = (_order: Order, shipment: Shipment) => {
    setShipments((prev) => [shipment, ...prev.filter((s) => s.trackingCode !== shipment.trackingCode)]);
  };

  const handleShipmentUpdated = (updated: Shipment) => {
    setShipments((prev) =>
      prev.map((s) => (s.trackingCode === updated.trackingCode ? updated : s))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <TopBar
          activeView={activeView}
          onNavigate={(v) => handleNavigate(v)}
          cartCount={cartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />

        {cartNotice ? (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-40 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg text-xs font-medium flex items-center gap-3"
          >
            <span>{cartNotice}</span>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="text-emerald-300 hover:text-emerald-200 font-semibold underline underline-offset-2"
            >
              View Cart
            </button>
          </div>
        ) : null}

        <main className="flex-1">
          {visitedShop ? (
            <ShopVisitView
              shop={visitedShop}
              products={products}
              currency={currency}
              onChangeCurrency={setCurrency}
              onBack={() => setVisitedShopId(null)}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onInspectProduct={(p) => setInspectedProduct(p)}
            />
          ) : null}

          {!visitedShop && activeView === 'marketplace' ? (
            <>
              <HeroSection
                shops={shops}
                shopsCount={shops.length}
                productsCount={products.length}
                onExploreMarketplace={() => {
                  const el = document.getElementById('marketplace-catalog');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                onOpenTracking={() => handleNavigate('track')}
                onOpenSellerHub={() => handleNavigate('seller', 'shop')}
                onVisitShop={handleVisitShop}
              />

              <ProductCatalog
                products={products}
                shops={shops}
                currency={currency}
                onChangeCurrency={setCurrency}
                selectedShopId={selectedShopId}
                onClearShopFilter={() => setSelectedShopId(null)}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onInspectProduct={(p) => setInspectedProduct(p)}
              />

              <ShopDirectory
                shops={shops}
                selectedShopId={selectedShopId}
                onSelectShop={(shopId) => {
                  setSelectedShopId(shopId);
                  if (shopId) {
                    const el = document.getElementById('marketplace-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                onVisitShop={handleVisitShop}
                onOpenSellerHub={() => handleNavigate('seller', 'shop')}
              />

              <OwnerContactSection
                ownerContact={ownerContact}
                onInquirySubmitted={(inq) => setInquiries((prev) => [inq, ...prev])}
                onOpenOwnerSettings={() => handleNavigate('seller', 'contact')}
              />
            </>
          ) : null}

          {!visitedShop && activeView === 'shops' ? (
            <ShopDirectory
              shops={shops}
              selectedShopId={selectedShopId}
              onSelectShop={(shopId) => {
                setSelectedShopId(shopId);
                setActiveView('marketplace');
              }}
              onVisitShop={handleVisitShop}
              onOpenSellerHub={() => handleNavigate('seller', 'shop')}
            />
          ) : null}

          {!visitedShop && activeView === 'track' ? (
            <TrackingPortal
              shipments={shipments}
              initialTrackingCode={activeTrackingCode}
            />
          ) : null}

          {!visitedShop && activeView === 'seller' ? (
            <SellerOwnerHub
              shops={shops}
              shipments={shipments}
              ownerContact={ownerContact}
              inquiries={inquiries}
              initialTab={sellerInitialTab}
              currentUser={currentUser}
              onShopCreated={(shop) =>
                setShops((prev) => [shop, ...prev.filter((s) => s.id !== shop.id)])
              }
              onProductCreated={(product) =>
                setProducts((prev) => [product, ...prev.filter((p) => p.id !== product.id)])
              }
              onShipmentUpdated={handleShipmentUpdated}
              onOwnerContactUpdated={(updated) => setOwnerContact(updated)}
              onInspectTracking={(code) => {
                setActiveTrackingCode(code);
                handleNavigate('track');
              }}
            />
          ) : null}
          {!visitedShop && activeView === 'privacy' ? (
            <PrivacyPolicyView
              ownerContact={ownerContact}
              onBack={() => handleNavigate('marketplace')}
            />
          ) : null}
        </main>

        <OfflineIndicator />

        <Footer
          ownerContact={ownerContact}
          onNavigate={(v) => handleNavigate(v)}
          onContactOwner={handleContactOwnerScroll}
        />

        <ProductDetailModal
          product={inspectedProduct}
          currency={currency}
          onClose={() => setInspectedProduct(null)}
          onAddToCart={(p, qty) => handleAddToCart(p, qty)}
        />

        <CartCheckoutDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          currency={currency}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCart([])}
          onOrderCompleted={handleOrderCompleted}
          onTrackOrder={(code) => {
            setActiveTrackingCode(code);
            handleNavigate('track');
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
