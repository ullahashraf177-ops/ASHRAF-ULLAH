import React from 'react';
import type { ActiveView } from './TopBar';
import type { OwnerContactProfile } from '../types/bazar';

interface FooterProps {
  ownerContact: OwnerContactProfile;
  onNavigate: (view: ActiveView) => void;
  onContactOwner: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  ownerContact,
  onNavigate,
  onContactOwner,
}) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <p className="font-display text-2xl font-bold text-white">Chitral Bazar</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            App Owner &amp; Founder: <strong className="text-white">{ownerContact.ownerName}</strong>
          </p>
          <p className="text-xs text-slate-400">
            Email:{' '}
            <a href={`mailto:${ownerContact.email}`} className="text-emerald-300 hover:underline">
              {ownerContact.email}
            </a>
          </p>
          {ownerContact.contactPhone ? (
            <p className="text-xs text-slate-400 font-mono-nums">
              Phone / WhatsApp:{' '}
              <span className="text-slate-200">{ownerContact.contactPhone}</span> · Easypaisa:{' '}
              <span className="text-emerald-300">03436488951</span>
            </p>
          ) : null}
          <p className="text-xs text-slate-400">{ownerContact.officeAddress}</p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-white">Marketplace Navigation</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="hover:text-white transition-colors"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shops')}
              className="hover:text-white transition-colors"
            >
              Chitral Shops
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="hover:text-white transition-colors"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => onNavigate('seller')}
              className="hover:text-white transition-colors"
            >
              Seller Hub
            </button>
            <button
              type="button"
              onClick={onContactOwner}
              className="text-emerald-300 hover:text-emerald-200 transition-colors"
            >
              Contact Owner
            </button>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-white">Shipping &amp; Payment Partners</p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Domestic: TCS Express · Leopards Courier · Pakistan Post · JazzCash · Easypaisa · COD
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Overseas: DHL Express · FedEx Priority · Visa / Mastercard · PayFast Diaspora
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 sm:px-6 lg:px-8 text-center text-[11px] text-slate-500">
        © 2026 Chitral Bazar · Owned by {ownerContact.ownerName} · Serving Pakistan &amp; Overseas Pakistani Communities
      </div>
    </footer>
  );
};
