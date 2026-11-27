import React from 'react';
import { ArrowLeft, Mail, Phone, ShieldCheck } from 'lucide-react';
import type { OwnerContactProfile } from '../types/bazar';

interface PrivacyPolicyViewProps {
  ownerContact: OwnerContactProfile;
  onBack: () => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({
  ownerContact,
  onBack,
}) => {
  return (
    <section
      aria-labelledby="privacy-policy-heading"
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8"
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-900"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Chitral Bazar
      </button>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-6">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Official Marketplace Compliance
            </p>
            <h1
              id="privacy-policy-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1"
            >
              Chitral Bazar Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Operated by {ownerContact.ownerName} · Effective Date: November 2026
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              Chitral Bazar collects only the information needed to register Chitral shops, process
              domestic Pakistan and overseas product orders, provide real-time shipment tracking,
              and respond to customer inquiries:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>
                <strong>Shopkeeper Registration:</strong> Shop name, bazaar location and tehsil in
                Chitral, shopkeeper name, product listings, and PKR 1,000 registration payment
                reference.
              </li>
              <li>
                <strong>Orders &amp; Delivery:</strong> Recipient name, phone or WhatsApp number,
                delivery city, street address, selected carrier (TCS, Leopards, Pakistan Post, DHL,
                or FedEx), and payment receipt reference.
              </li>
              <li>
                <strong>Account Sign-In:</strong> Google account identifier and verified email when
                signing in via Firebase Authentication for persistent shop/order synchronization.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. How We Use Information</h2>
            <p>
              Your data is used strictly to verify Chitral shopkeepers, fulfill domestic and
              international dispatches, publish public shop directory &amp; non-personal shipment
              milestones, and enable direct communication between customers and app owner{' '}
              <strong>{ownerContact.ownerName}</strong>. We never sell personal customer or merchant
              data to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Payments &amp; Security</h2>
            <p>
              Customer orders and the one-time PKR 1,000 shop registration fee support Easypaisa (
              <span className="font-mono-nums">{ownerContact.contactPhone}</span>), JazzCash, RAAST
              / 1Link bank transfers, Visa/Mastercard, PayFast Diaspora remittance, and Cash on
              Delivery (Pakistan only). Private orders and customer inquiries are restricted by
              server-enforced Firebase security rules so only the sender and verified platform owner
              can access them.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              4. Data Deletion &amp; Owner Contact
            </h2>
            <p>
              To request correction or deletion of your shop, order, or inquiry records, contact
              Chitral Bazar founder <strong>{ownerContact.ownerName}</strong> directly:
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-800">
              <a
                href={`mailto:${ownerContact.email}`}
                className="inline-flex items-center gap-1.5 text-emerald-800 hover:underline"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                {ownerContact.email}
              </a>
              <a
                href={`tel:${ownerContact.contactPhone}`}
                className="inline-flex items-center gap-1.5 font-mono-nums text-emerald-800 hover:underline"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                {ownerContact.contactPhone} (Phone / WhatsApp / Easypaisa)
              </a>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
};
