import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone, Send, Wallet } from 'lucide-react';
import type { CustomerInquiry, OwnerContactProfile } from '../types/bazar';
import { PLATFORM_OWNER_EASYPAISA, validateInquiryInput } from '../utils/commerce';
import { submitInquiryApi } from '../services/bazarApi';

interface OwnerContactSectionProps {
  ownerContact: OwnerContactProfile;
  onInquirySubmitted: (inquiry: CustomerInquiry) => void;
  onOpenOwnerSettings: () => void;
}

export const OwnerContactSection: React.FC<OwnerContactSectionProps> = ({
  ownerContact,
  onInquirySubmitted,
  onOpenOwnerSettings,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sentInquiry, setSentInquiry] = useState<CustomerInquiry | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSentInquiry(null);
    const input = { customerName, customerContact, subject, message };
    const errs = validateInquiryInput(input);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      const created = await submitInquiryApi(input);
      onInquirySubmitted(created);
      setSentInquiry(created);
      setCustomerName('');
      setCustomerContact('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : 'Unable to send your message right now.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="owner-contact"
      className="scroll-mt-20 bg-white border-t border-slate-200 py-14"
      aria-labelledby="owner-contact-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-emerald-800">
                Direct Customer &amp; Shopkeeper Support
              </p>
              <h2
                id="owner-contact-heading"
                className="font-display text-3xl font-bold text-slate-900"
              >
                Contact App Owner — {ownerContact.ownerName}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Reach the founder of Chitral Bazar directly for bulk domestic orders, overseas
                diaspora deliveries, or Chitral shopkeeper registration assistance.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">Official Owner Email</p>
                  <a
                    href={`mailto:${ownerContact.email}`}
                    className="text-sm font-medium text-emerald-800 hover:underline break-all"
                  >
                    {ownerContact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">Contact Phone</p>
                  {ownerContact.contactPhone ? (
                    <a
                      href={`tel:${ownerContact.contactPhone}`}
                      className="font-mono-nums text-sm font-medium text-slate-900 hover:text-emerald-800"
                    >
                      {ownerContact.contactPhone}
                    </a>
                  ) : (
                    <p className="text-xs text-slate-600">
                      Phone number not published yet.{' '}
                      <button
                        type="button"
                        onClick={onOpenOwnerSettings}
                        className="text-emerald-800 font-semibold hover:underline"
                      >
                        Publish in Seller Hub
                      </button>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare
                  className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-slate-900">WhatsApp Desk</p>
                  {ownerContact.whatsappNumber ? (
                    <p className="font-mono-nums text-sm font-medium text-slate-900">
                      {ownerContact.whatsappNumber}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600">
                      WhatsApp number can be added by {ownerContact.ownerName} in Seller Hub.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wallet className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">Official Easypaisa Account</p>
                  <p className="font-mono-nums text-sm font-medium text-emerald-900">
                    {PLATFORM_OWNER_EASYPAISA}{' '}
                    <span className="font-sans text-xs font-normal text-slate-600">
                      ({ownerContact.ownerName})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">Chitral Bazar Office</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ownerContact.officeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">Support Hours</p>
                  <p className="text-xs text-slate-600">{ownerContact.supportHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
            >
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  Message {ownerContact.ownerName} Directly
                </h3>
                <p className="text-xs text-slate-600">
                  Ask about any Chitrali product, custom order, overseas shipping, or shop
                  onboarding.
                </p>
              </div>

              {sentInquiry ? (
                <div
                  role="status"
                  className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start gap-2"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Message received for {ownerContact.ownerName} (Ref:{' '}
                    <strong className="font-mono-nums">{sentInquiry.id}</strong>). We will reply
                    via {sentInquiry.customerContact}.
                  </span>
                </div>
              ) : null}

              {errors.form ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                  {errors.form}
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Your Full Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tariq Mehmood"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                  />
                  {errors.customerName ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.customerName}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="inq-contact"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Your Phone / WhatsApp or Email
                  </label>
                  <input
                    id="inq-contact"
                    type="text"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                    placeholder="e.g. +92 300 5550192 or email"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                  />
                  {errors.customerContact ? (
                    <p className="text-[11px] text-red-700 mt-1">{errors.customerContact}</p>
                  ) : null}
                </div>
              </div>

              <div>
                <label
                  htmlFor="inq-subject"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Subject
                </label>
                <input
                  id="inq-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. UK shipping quote or shop registration query"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                />
                {errors.subject ? (
                  <p className="text-[11px] text-red-700 mt-1">{errors.subject}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="inq-message"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Message
                </label>
                <textarea
                  id="inq-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question for ASHRAF ULLAH..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                />
                {errors.message ? (
                  <p className="text-[11px] text-red-700 mt-1">{errors.message}</p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Sending Message...' : `Send Message to ${ownerContact.ownerName}`}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
