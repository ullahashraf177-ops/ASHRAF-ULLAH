import React, { useEffect, useState } from 'react';
import { Check, Clock, PackageSearch, Truck } from 'lucide-react';
import type { Shipment } from '../types/bazar';
import { lookupTrackingApi } from '../services/bazarApi';

interface TrackingPortalProps {
  shipments: Shipment[];
  initialTrackingCode?: string;
}

export const TrackingPortal: React.FC<TrackingPortalProps> = ({
  shipments,
  initialTrackingCode,
}) => {
  const [queryCode, setQueryCode] = useState(
    initialTrackingCode || shipments[0]?.trackingCode || 'CB-2026-8412'
  );
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(
    shipments.find((s) => s.trackingCode === (initialTrackingCode || 'CB-2026-8412')) ??
      shipments[0] ??
      null
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialTrackingCode) {
      setQueryCode(initialTrackingCode);
      const localMatch = shipments.find(
        (s) => s.trackingCode.toUpperCase() === initialTrackingCode.toUpperCase()
      );
      if (localMatch) {
        setActiveShipment(localMatch);
        setError(null);
      } else {
        void handleLookup(initialTrackingCode);
      }
    }
  }, [initialTrackingCode, shipments]);

  const handleLookup = async (codeToFind: string) => {
    const clean = codeToFind.trim().toUpperCase();
    if (!clean) {
      setError('Please enter a valid Chitral Bazar tracking number.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const found = await lookupTrackingApi(clean);
      setActiveShipment(found);
    } catch (err) {
      setActiveShipment(null);
      setError(err instanceof Error ? err.message : 'Tracking code not found.');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleLookup(queryCode);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-emerald-800">
          Real-Time Logistics · Chitral to Pakistan &amp; Overseas
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Track Your Shipment Live
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Follow your parcel from Shahi Bazar and Lowari Tunnel through Islamabad export cargo
          all the way to domestic cities across Pakistan and overseas hubs.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="relative flex-1">
          <PackageSearch
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="tracking-input" className="sr-only">
            Tracking number
          </label>
          <input
            id="tracking-input"
            type="text"
            value={queryCode}
            onChange={(e) => setQueryCode(e.target.value)}
            placeholder="Enter tracking code (e.g. CB-2026-8412)"
            className="w-full pl-10 pr-4 py-2.5 text-sm font-mono-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-800"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {isLoading ? 'Checking...' : 'Track Shipment'}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span>Active Dispatches:</span>
        {shipments.slice(0, 5).map((s) => (
          <button
            key={s.trackingCode}
            type="button"
            onClick={() => {
              setQueryCode(s.trackingCode);
              void handleLookup(s.trackingCode);
            }}
            className={`px-3 py-1.5 rounded-lg font-mono-nums border transition-colors ${
              activeShipment?.trackingCode === s.trackingCode
                ? 'border-emerald-800 bg-emerald-50 text-emerald-900 font-semibold'
                : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
            }`}
          >
            {s.trackingCode} ({s.destinationCity})
          </button>
        ))}
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {activeShipment ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-50">
            <div>
              <p className="text-xs text-slate-500">Tracking Number</p>
              <p className="font-mono-nums text-base font-semibold text-slate-900 mt-1">
                {activeShipment.trackingCode}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Route Destination</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {activeShipment.destinationCity}, {activeShipment.destinationCountry}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Carrier &amp; Weight</p>
              <p className="text-sm font-medium text-slate-900 mt-1">
                {activeShipment.carrier}{' '}
                <span className="font-mono-nums text-slate-500 whitespace-nowrap">
                  ({activeShipment.weightKg} kg)
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Estimated Delivery</p>
              <p className="font-mono-nums text-sm font-semibold text-emerald-800 mt-1">
                {activeShipment.estimatedDelivery}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                <Truck className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                <span>
                  Stage {activeShipment.currentStage} of 6
                </span>
              </span>
              <span className="font-mono-nums">
                Updated {new Date(activeShipment.updatedAt).toLocaleString()}
              </span>
            </div>

            <ol className="space-y-5">
              {activeShipment.milestones.map((m) => (
                <li key={m.stage} className="flex items-start gap-4">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      m.completed
                        ? 'bg-emerald-800 text-white'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {m.completed ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex-1 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h3
                        className={`text-sm font-semibold ${
                          m.completed ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {m.title}
                      </h3>
                      <span className="font-mono-nums text-xs text-slate-500">
                        {m.timestamp
                          ? new Date(m.timestamp).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 mt-0.5">{m.location}</p>
                    <p className="text-xs text-slate-500 mt-1">{m.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </section>
  );
};
