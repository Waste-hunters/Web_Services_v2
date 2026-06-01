'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import {
  getOrganizationAnalytics,
  getOrganizationListings,
  createOrganizationListing,
  publishOrganizationListing,
  type OrgWasteAnalytics,
  type OrgMarketplaceListing,
} from '@/lib/api';
import { Store, Plus, Send } from 'lucide-react';
import Link from 'next/link';

const WASTE_OPTIONS = [
  { value: 'organic', label: 'Organic / Food waste' },
  { value: 'plastic', label: 'Plastic' },
  { value: 'paper', label: 'Paper & cardboard' },
  { value: 'glass', label: 'Glass' },
  { value: 'metal', label: 'Metal' },
  { value: 'e-waste', label: 'E-waste' },
  { value: 'hazardous', label: 'Hazardous (certified only)' },
];

export default function OrganizationSellPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<OrgWasteAnalytics | null>(null);
  const [listings, setListings] = useState<OrgMarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    wasteType: 'organic',
    label: '',
    estimatedKgPerMonth: '',
    pricePerKgRwf: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;
    const [a, l] = await Promise.all([
      getOrganizationAnalytics(token),
      getOrganizationListings(token),
    ]);
    setAnalytics(a.analytics);
    setListings(l.listings);
    setLoading(false);
  };

  useEffect(() => {
    if (localStorage.getItem('wastrica_role') !== 'organization') {
      router.replace('/auth/login');
      return;
    }
    load();
  }, [router]);

  const prefillFromDetected = (type: string) => {
    const detected = analytics?.byType.find((t) => t.type === type);
    setForm({
      wasteType: type,
      label: detected?.label || '',
      estimatedKgPerMonth: detected ? String(detected.kg) : '',
      pricePerKgRwf: type === 'organic' ? '50' : type === 'plastic' ? '185' : '120',
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;

    setSubmitting(true);
    try {
      await createOrganizationListing(token, {
        wasteType: form.wasteType,
        label: form.label,
        estimatedKgPerMonth: Number(form.estimatedKgPerMonth),
        pricePerKgRwf: Number(form.pricePerKgRwf),
      });
      setForm({ wasteType: 'organic', label: '', estimatedKgPerMonth: '', pricePerKgRwf: '' });
      await load();
      alert('Listing saved as draft. Publish it from My Listings.');
    } catch {
      alert('Failed to create listing');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (id: string) => {
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;
    await publishOrganizationListing(token, id);
    await load();
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Sell your waste</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Hotels can sell food waste, plastic, paper & more — connect with buyers on Wastrica
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Store className="w-5 h-5 text-emerald-600" />
                Detected waste streams
              </h2>
              <p className="text-xs text-gray-500 mb-4">
                Click a stream to pre-fill a marketplace listing
              </p>
              {loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
              ) : (
                <div className="space-y-2">
                  {analytics?.byType.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => prefillFromDetected(item.type)}
                      className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
                    >
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-900 text-sm">{item.label}</span>
                        <span className="text-sm text-gray-600">{item.kg} kg/mo</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-600" />
                New marketplace listing
              </h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Waste type
                  </label>
                  <select
                    value={form.wasteType}
                    onChange={(e) => setForm((p) => ({ ...p, wasteType: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    {WASTE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Listing title
                  </label>
                  <input
                    required
                    value={form.label}
                    onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                    placeholder="e.g. Kitchen organic waste"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Est. kg/month
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.estimatedKgPerMonth}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, estimatedKgPerMonth: e.target.value }))
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Price (RWF/kg)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.pricePerKgRwf}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, pricePerKgRwf: e.target.value }))
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save listing (draft)'}
                </button>
              </form>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900">Your listings</h2>
              <Link href="/organization/listings" className="text-sm text-emerald-600 font-semibold">
                View all →
              </Link>
            </div>
            <div className="space-y-3">
              {listings.slice(0, 4).map((listing) => (
                <div
                  key={listing._id}
                  className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border border-gray-100"
                >
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{listing.label}</p>
                    <p className="text-xs text-gray-500">
                      {listing.estimatedKgPerMonth} kg/mo · RWF {listing.pricePerKgRwf}/kg ·{' '}
                      <span className="capitalize">{listing.status}</span>
                    </p>
                  </div>
                  {listing.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => handlePublish(listing._id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-[#113222] text-white rounded-lg text-xs font-medium"
                    >
                      <Send className="w-3 h-3" />
                      Publish
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
