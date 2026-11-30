import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  CreditCard,
  LogIn,
  LogOut,
  Mail,
  PlusCircle,
  Shield,
  Store,
  Truck,
} from 'lucide-react';
import type {
  CustomerInquiry,
  OwnerContactProfile,
  PaymentMethodId,
  Product,
  Shipment,
  Shop,
} from '../types/bazar';
import {
  CHITRAL_TEHSILS,
  PAYMENT_GATEWAYS,
  PLATFORM_OWNER_EASYPAISA,
  PLATFORM_OWNER_EMAIL,
  PLATFORM_OWNER_NAME,
  PRODUCT_CATEGORIES,
  SHIPMENT_STAGES,
  SHOP_REGISTRATION_FEE_PKR,
  validateOwnerContactInput,
  validateProductInput,
  validateShopInput,
} from '../utils/commerce';
import {
  advanceTrackingStageApi,
  isOwnerAdminEmail,
  registerProductApi,
  registerShopApi,
  updateOwnerContactApi,
} from '../services/bazarApi';
import { signInWithGoogle, signOutUser } from '../firebase';

export type SellerHubTab = 'shop' | 'product' | 'dispatch' | 'contact';

interface SellerOwnerHubProps {
  shops: Shop[];
  shipments: Shipment[];
  ownerContact: OwnerContactProfile;
  inquiries: CustomerInquiry[];
  initialTab?: SellerHubTab;
  currentUser: User | null;
  onShopCreated: (shop: Shop) => void;
  onProductCreated: (product: Product) => void;
  onShipmentUpdated: (shipment: Shipment) => void;
  onOwnerContactUpdated: (contact: OwnerContactProfile) => void;
  onInspectTracking: (trackingCode: string) => void;
}

const IMAGE_PRESETS = [
  {
    label: 'Patti & Pakol Craft',
    url: '/src/assets/images/product_pakol_shawl_1795720669453.jpg',
  },
  {
    label: 'Alpine Honey & Dry Fruits',
    url: '/src/assets/images/product_chitral_honey_1795720669831.jpg',
  },
  {
    label: 'Kalash Wood & Beadwork',
    url: '/src/assets/images/product_kalash_craft_1795720670588.jpg',
  },
  {
    label: 'Shilajit & Herbs',
    url: '/src/assets/images/product_shilajit_herbs_1795720671940.jpg',
  },
  {
    label: 'Chitrali Rugs & Brass',
    url: '/src/assets/images/product_rug_gemstone_1795720672881.jpg',
  },
];

const SHOP_FEE_GATEWAYS = PAYMENT_GATEWAYS.filter((g) =>
  ['jazzcash', 'easypaisa', 'raast_bank', 'visa_mastercard'].includes(g.id)
);

export const SellerOwnerHub: React.FC<SellerOwnerHubProps> = ({
  shops,
  shipments,
  ownerContact,
  inquiries,
  initialTab = 'shop',
  currentUser,
  onShopCreated,
  onProductCreated,
  onShipmentUpdated,
  onOwnerContactUpdated,
  onInspectTracking,
}) => {
  const [activeTab, setActiveTab] = useState<SellerHubTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Shop form state
  const [shopName, setShopName] = useState('');
  const [bazaarLocation, setBazaarLocation] = useState('');
  const [tehsil, setTehsil] = useState('Lower Chitral');
  const [shopCategory, setShopCategory] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState('2');
  const [shopDesc, setShopDesc] = useState('');
  const [shopImage, setShopImage] = useState(IMAGE_PRESETS[0].url);
  const [regPaymentMethod, setRegPaymentMethod] = useState<PaymentMethodId>('easypaisa');
  const [regAccountRef, setRegAccountRef] = useState('');
  const [shopErrors, setShopErrors] = useState<Record<string, string>>({});
  const [shopSuccess, setShopSuccess] = useState<string | null>(null);
  const [shopBusy, setShopBusy] = useState(false);

  // Product form state
  const [prodShopId, setProdShopId] = useState(shops[0]?.id ?? '');
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodWeight, setProdWeight] = useState('0.8');
  const [prodStock, setProdStock] = useState('15');
  const [prodOrigin, setProdOrigin] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState(IMAGE_PRESETS[0].url);
  const [prodErrors, setProdErrors] = useState<Record<string, string>>({});
  const [prodSuccess, setProdSuccess] = useState<string | null>(null);
  const [prodBusy, setProdBusy] = useState(false);

  // Owner Contact form state
  const [contactEmail, setContactEmail] = useState(ownerContact.email);
  const [contactPhone, setContactPhone] = useState(ownerContact.contactPhone);
  const [whatsappNumber, setWhatsappNumber] = useState(ownerContact.whatsappNumber);
  const [officeAddress, setOfficeAddress] = useState(ownerContact.officeAddress);
  const [supportHours, setSupportHours] = useState(ownerContact.supportHours);
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);
  const [contactBusy, setContactBusy] = useState(false);

  useEffect(() => {
    setContactEmail(ownerContact.email);
    setContactPhone(ownerContact.contactPhone);
    setWhatsappNumber(ownerContact.whatsappNumber);
    setOfficeAddress(ownerContact.officeAddress);
    setSupportHours(ownerContact.supportHours);
  }, [ownerContact]);

  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [dispatchBusyCode, setDispatchBusyCode] = useState<string | null>(null);

  const isAdmin = isOwnerAdminEmail(currentUser?.email);
  const activeFeeGateway =
    SHOP_FEE_GATEWAYS.find((g) => g.id === regPaymentMethod) ?? SHOP_FEE_GATEWAYS[0];

  const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthNotice(
        err instanceof Error ? err.message : 'Google sign-in popup was cancelled.'
      );
    }
  };

  const handleRegisterShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setShopSuccess(null);
    const input = {
      name: shopName,
      bazaarLocation,
      tehsil,
      category: shopCategory,
      ownerName,
      leadTimeDays: Number(leadTimeDays),
      description: shopDesc,
      registrationFeePkr: SHOP_REGISTRATION_FEE_PKR,
      registrationPaymentMethod: regPaymentMethod,
      registrationAccountRef: regAccountRef,
    };
    const errs = validateShopInput(input);
    setShopErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setShopBusy(true);
    try {
      const created = await registerShopApi({ ...input, imageUrl: shopImage });
      onShopCreated(created);
      setProdShopId(created.id);
      setShopSuccess(
        `PKR ${SHOP_REGISTRATION_FEE_PKR.toLocaleString()} paid (${created.registrationPaymentReceiptId}). Shop "${created.name}" is now registered in Chitral Bazar.`
      );
      setShopName('');
      setBazaarLocation('');
      setShopCategory('');
      setOwnerName('');
      setShopDesc('');
      setRegAccountRef('');
    } catch (err) {
      setShopErrors({
        form: err instanceof Error ? err.message : 'Failed to register shop.',
      });
    } finally {
      setShopBusy(false);
    }
  };

  const handleSaveOwnerContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(null);
    const input = {
      email: contactEmail,
      contactPhone,
      whatsappNumber,
      officeAddress,
    };
    const errs = validateOwnerContactInput(input);
    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setContactBusy(true);
    try {
      const updated = await updateOwnerContactApi({
        ...input,
        supportHours,
      });
      onOwnerContactUpdated(updated);
      setContactSuccess(
        `Owner contact details updated for ${updated.ownerName}. Customers can now reach ${updated.contactPhone}.`
      );
    } catch (err) {
      setContactErrors({
        form: err instanceof Error ? err.message : 'Unable to save owner contact details.',
      });
    } finally {
      setContactBusy(false);
    }
  };

  const handleRegisterProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdSuccess(null);
    const targetShopId = prodShopId || shops[0]?.id || '';
    const input = {
      shopId: targetShopId,
      title: prodTitle,
      category: prodCategory,
      pricePkr: Number(prodPrice),
      weightKg: Number(prodWeight),
      stock: Number(prodStock),
      description: prodDesc,
    };
    const errs = validateProductInput(input);
    setProdErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setProdBusy(true);
    try {
      const created = await registerProductApi({
        ...input,
        imageUrl: prodImage,
        originNote: prodOrigin || 'Handcrafted in Chitral Valley',
      });
      onProductCreated(created);
      setProdSuccess(`Product "${created.title}" published under ${created.shopName}.`);
      setProdTitle('');
      setProdCategory('');
      setProdPrice('');
      setProdOrigin('');
      setProdDesc('');
    } catch (err) {
      setProdErrors({
        form: err instanceof Error ? err.message : 'Failed to list product.',
      });
    } finally {
      setProdBusy(false);
    }
  };

  const handleUpdateStage = async (trackingCode: string, nextStage: number) => {
    setDispatchBusyCode(trackingCode);
    try {
      const res = await advanceTrackingStageApi(trackingCode, nextStage);
      onShipmentUpdated(res.shipment);
    } finally {
      setDispatchBusyCode(null);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs text-emerald-300 font-medium">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>Platform Owner &amp; Managing Director: {PLATFORM_OWNER_NAME}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Chitral Merchant &amp; Dispatch Console
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Register Chitral bazaar shops, publish authentic products for nationwide and diaspora
            customers, and update real-time shipping milestones.
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-2 min-w-[260px]">
          {currentUser ? (
            <>
              <p className="text-xs text-slate-300">
                Signed in as <strong className="text-white">{currentUser.email}</strong>
              </p>
              <p className="text-[11px] text-emerald-300">
                {isAdmin
                  ? `Verified Owner Console (${PLATFORM_OWNER_NAME})`
                  : `Verified Merchant Account · Cloud Sync Active`}
              </p>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white pt-1"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-300">
                Owner Cloud Account ({PLATFORM_OWNER_EMAIL})
              </p>
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign In with Google</span>
              </button>
              {authNotice ? (
                <p className="text-[11px] text-amber-300">{authNotice}</p>
              ) : null}
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('shop')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'shop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Store className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Register Chitral Shop</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('product')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'product' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Shop Product</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('dispatch')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'dispatch' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Live Dispatch &amp; Tracking ({shipments.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('contact')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'contact' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Owner Contact &amp; Inquiries ({inquiries.length})</span>
        </button>
      </div>

      {activeTab === 'shop' ? (
        <form
          onSubmit={handleRegisterShop}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Register a Shop in Chitral
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Open to all shopkeepers across Chitral. Complete your shop details and pay the
                one-time PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()} registration fee to go live.
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 shrink-0">
              <p className="text-[11px] font-medium text-emerald-800">Registration Fee</p>
              <p className="font-mono-nums text-lg font-bold text-emerald-950">
                PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()}
              </p>
            </div>
          </div>

          {shopSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{shopSuccess}</span>
            </div>
          ) : null}

          {shopErrors.form ? (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {shopErrors.form}
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="shop-name" className="block text-xs font-medium text-slate-700 mb-1">
                Shop Name
              </label>
              <input
                id="shop-name"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Drosh Walnut & Wool House"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {shopErrors.name ? (
                <p className="text-[11px] text-red-700 mt-1">{shopErrors.name}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="shop-owner" className="block text-xs font-medium text-slate-700 mb-1">
                Shopkeeper / Owner Name
              </label>
              <input
                id="shop-owner"
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Abdul Wali"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {shopErrors.ownerName ? (
                <p className="text-[11px] text-red-700 mt-1">{shopErrors.ownerName}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="shop-bazaar" className="block text-xs font-medium text-slate-700 mb-1">
                Exact Shop Location in Chitral (Bazaar, Street &amp; Landmark)
              </label>
              <input
                id="shop-bazaar"
                type="text"
                value={bazaarLocation}
                onChange={(e) => setBazaarLocation(e.target.value)}
                placeholder="e.g. Shahi Bazar, Near Shahi Mosque, Main Road"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {shopErrors.bazaarLocation ? (
                <p className="text-[11px] text-red-700 mt-1">{shopErrors.bazaarLocation}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="shop-tehsil" className="block text-xs font-medium text-slate-700 mb-1">
                Chitral Valley / Tehsil
              </label>
              <select
                id="shop-tehsil"
                value={tehsil}
                onChange={(e) => setTehsil(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {CHITRAL_TEHSILS.filter((t) => t !== 'All Valleys').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shop-cat" className="block text-xs font-medium text-slate-700 mb-1">
                Primary Specialty
              </label>
              <input
                id="shop-cat"
                type="text"
                list="chitral-shop-specialties"
                maxLength={60}
                value={shopCategory}
                onChange={(e) => setShopCategory(e.target.value)}
                placeholder="Write any specialty (e.g. Patti & Pakol, Spices, Clothing, Electronics...)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              />
              <datalist id="chitral-shop-specialties">
                {PRODUCT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {shopErrors.category ? (
                <p className="text-[11px] text-red-700 mt-1">{shopErrors.category}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="shop-lead" className="block text-xs font-medium text-slate-700 mb-1">
                  Dispatch Lead (Days)
                </label>
                <input
                  id="shop-lead"
                  type="number"
                  min={1}
                  max={30}
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="shop-img" className="block text-xs font-medium text-slate-700 mb-1">
                  Showcase Photo
                </label>
                <select
                  id="shop-img"
                  value={shopImage}
                  onChange={(e) => setShopImage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="shop-desc" className="block text-xs font-medium text-slate-700 mb-1">
              Shop Craftsmanship &amp; Story
            </label>
            <textarea
              id="shop-desc"
              rows={3}
              value={shopDesc}
              onChange={(e) => setShopDesc(e.target.value)}
              placeholder="Describe what your Chitral shop produces and how products are sourced..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {shopErrors.description ? (
              <p className="text-[11px] text-red-700 mt-1">{shopErrors.description}</p>
            ) : null}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Shop Registration Fee Payment (PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()})
                </h3>
              </div>
              <span className="font-mono-nums text-xs font-semibold text-emerald-800">
                Payable Now: PKR {SHOP_REGISTRATION_FEE_PKR.toLocaleString()}
              </span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 text-xs text-emerald-950">
              Official Easypaisa Account for PKR 1,000 Shop Fee:{' '}
              <strong className="font-mono-nums">{PLATFORM_OWNER_EASYPAISA}</strong> (
              {PLATFORM_OWNER_NAME})
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="shop-pay-method"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Payment Gateway
                </label>
                <select
                  id="shop-pay-method"
                  value={regPaymentMethod}
                  onChange={(e) => setRegPaymentMethod(e.target.value as PaymentMethodId)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {SHOP_FEE_GATEWAYS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                {shopErrors.registrationPaymentMethod ? (
                  <p className="text-[11px] text-red-700 mt-1">
                    {shopErrors.registrationPaymentMethod}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="shop-pay-ref"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {activeFeeGateway.accountPrompt}
                </label>
                <input
                  id="shop-pay-ref"
                  type="text"
                  value={regAccountRef}
                  onChange={(e) => setRegAccountRef(e.target.value)}
                  placeholder={activeFeeGateway.placeholder}
                  className="w-full px-3 py-2 text-sm font-mono-nums bg-white border border-slate-200 rounded-lg"
                />
                {shopErrors.registrationAccountRef ? (
                  <p className="text-[11px] text-red-700 mt-1">
                    {shopErrors.registrationAccountRef}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={shopBusy}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {shopBusy
              ? 'Verifying PKR 1,000 Payment & Registering...'
              : `Pay PKR ${SHOP_REGISTRATION_FEE_PKR.toLocaleString()} & Register Shop`}
          </button>
        </form>
      ) : null}

      {activeTab === 'product' ? (
        <form
          onSubmit={handleRegisterProduct}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Publish Product to a Registered Shop
          </h2>

          {prodSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{prodSuccess}</span>
            </div>
          ) : null}

          {prodErrors.form ? (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {prodErrors.form}
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-shop" className="block text-xs font-medium text-slate-700 mb-1">
                Select Registered Chitral Shop
              </label>
              <select
                id="prod-shop"
                value={prodShopId}
                onChange={(e) => setProdShopId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.tehsil})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-title" className="block text-xs font-medium text-slate-700 mb-1">
                Product Name
              </label>
              <input
                id="prod-title"
                type="text"
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                placeholder="e.g. Organic Chitrali Almond Box (1kg)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {prodErrors.title ? (
                <p className="text-[11px] text-red-700 mt-1">{prodErrors.title}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-medium text-slate-700 mb-1">
                Product Category / Specialty
              </label>
              <input
                id="prod-cat"
                type="text"
                list="chitral-product-categories"
                maxLength={60}
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                placeholder="Write any product category (e.g. Honey, Footwear, Electronics, Books...)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              />
              <datalist id="chitral-product-categories">
                {PRODUCT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {prodErrors.category ? (
                <p className="text-[11px] text-red-700 mt-1">{prodErrors.category}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700 mb-1">
                  Price (PKR)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min={100}
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  placeholder="4500"
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
                {prodErrors.pricePkr ? (
                  <p className="text-[11px] text-red-700 mt-1">{prodErrors.pricePkr}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="prod-weight" className="block text-xs font-medium text-slate-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  id="prod-weight"
                  type="number"
                  step="0.05"
                  min="0.1"
                  value={prodWeight}
                  onChange={(e) => setProdWeight(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="prod-stock" className="block text-xs font-medium text-slate-700 mb-1">
                  Stock
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={1}
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prod-origin" className="block text-xs font-medium text-slate-700 mb-1">
                Origin / Harvest Note
              </label>
              <input
                id="prod-origin"
                type="text"
                value={prodOrigin}
                onChange={(e) => setProdOrigin(e.target.value)}
                placeholder="e.g. Harvested in Upper Chitral"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="prod-img" className="block text-xs font-medium text-slate-700 mb-1">
                Product Photography
              </label>
              <select
                id="prod-img"
                value={prodImage}
                onChange={(e) => setProdImage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-medium text-slate-700 mb-1">
              Product Details
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Dimensions, wool grade, harvest purity, or packaging specs..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {prodErrors.description ? (
              <p className="text-[11px] text-red-700 mt-1">{prodErrors.description}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={prodBusy}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
          >
            {prodBusy ? 'Publishing Product...' : 'Publish Product'}
          </button>
        </form>
      ) : null}

      {activeTab === 'dispatch' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Real-Time Shipment Dispatch Control
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Update transit milestones for domestic Pakistan and overseas orders. Updates reflect
              immediately in Track Order.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {shipments.map((s) => (
              <div
                key={s.trackingCode}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-nums text-sm font-semibold text-slate-900">
                      {s.trackingCode}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-medium text-slate-700">
                      {s.destinationCity}, {s.destinationCountry}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-500">{s.carrier}</span>
                  </div>
                  <p className="text-xs text-emerald-800 font-medium">
                    Current Stage ({s.currentStage}/6):{' '}
                    {SHIPMENT_STAGES.find((st) => st.stage === s.currentStage)?.title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label htmlFor={`stage-${s.trackingCode}`} className="sr-only">
                    Update stage for {s.trackingCode}
                  </label>
                  <select
                    id={`stage-${s.trackingCode}`}
                    value={s.currentStage}
                    disabled={dispatchBusyCode === s.trackingCode}
                    onChange={(e) =>
                      void handleUpdateStage(s.trackingCode, Number(e.target.value))
                    }
                    className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    {SHIPMENT_STAGES.map((st) => (
                      <option key={st.stage} value={st.stage}>
                        {st.stage}. {st.title}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onInspectTracking(s.trackingCode)}
                    className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    View Live Tracker
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'contact' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveOwnerContact}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Owner Contact Details ({PLATFORM_OWNER_NAME})
            </h2>
            <p className="text-xs text-slate-600">
              Publish your active phone number, WhatsApp number, email, and Chitral office
              address so customers and shopkeepers can contact you directly.
            </p>

            {contactSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{contactSuccess}</span>
              </div>
            ) : null}

            {contactErrors.form ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {contactErrors.form}
              </div>
            ) : null}

            <div>
              <label htmlFor="owner-email" className="block text-xs font-medium text-slate-700 mb-1">
                Owner Email
              </label>
              <input
                id="owner-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {contactErrors.email ? (
                <p className="text-[11px] text-red-700 mt-1">{contactErrors.email}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="owner-phone" className="block text-xs font-medium text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <input
                  id="owner-phone"
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="e.g. +92 345 1234567"
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
                {contactErrors.contactPhone ? (
                  <p className="text-[11px] text-red-700 mt-1">{contactErrors.contactPhone}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="owner-whatsapp" className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp Number
                </label>
                <input
                  id="owner-whatsapp"
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. +92 345 1234567"
                  className="w-full px-3 py-2 text-sm font-mono-nums border border-slate-200 rounded-lg"
                />
                {contactErrors.whatsappNumber ? (
                  <p className="text-[11px] text-red-700 mt-1">{contactErrors.whatsappNumber}</p>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="owner-address" className="block text-xs font-medium text-slate-700 mb-1">
                Chitral Office Address
              </label>
              <input
                id="owner-address"
                type="text"
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {contactErrors.officeAddress ? (
                <p className="text-[11px] text-red-700 mt-1">{contactErrors.officeAddress}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="owner-hours" className="block text-xs font-medium text-slate-700 mb-1">
                Support Hours
              </label>
              <input
                id="owner-hours"
                type="text"
                value={supportHours}
                onChange={(e) => setSupportHours(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={contactBusy}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {contactBusy ? 'Saving Contact Details...' : 'Save & Publish Contact Details'}
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Customer &amp; Shopkeeper Inquiries ({inquiries.length})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Direct messages submitted through the Chitral Bazar storefront.
              </p>
            </div>

            {inquiries.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No customer inquiries yet. Messages sent from Contact Owner appear here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{inq.subject}</p>
                      <span className="font-mono-nums text-[11px] text-slate-400">{inq.id}</span>
                    </div>
                    <p className="text-xs text-emerald-800 font-medium">
                      From: {inq.customerName} · {inq.customerContact}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
};
