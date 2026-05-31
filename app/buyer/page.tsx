'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { getMarketplaceSellers, getBuyerInquiries, type WasteSeller } from '@/lib/api';
import { Building2, ArrowRight, Package } from 'lucide-react';

export default function BuyerDashboard() {
  const [sellers, setSellers] = useState<WasteSeller[]>([]);
  const [pendingInquiries, setPendingInquiries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('wastrica_token');
        if (!token) return;

        const [sellersRes, inquiriesRes] = await Promise.all([
          getMarketplaceSellers(token),
          getBuyerInquiries(token),
        ]);
        setSellers(sellersRes.sellers);
        setPendingInquiries(
          inquiriesRes.inquiries.filter((i) => i.status === 'pending').length
        );
      } catch (error) {
        console.error('Error loading buyer dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const verifiedCount = sellers.filter((s) => s.isVerified).length;
  const totalKg = sellers.reduce((sum, s) => sum + s.totalEstimatedKgPerMonth, 0);
  const wasteTypes = new Set(sellers.flatMap((s) => s.wasteAvailable.map((w) => w.type))).size;
  const topSellers = [...sellers]
    .sort((a, b) => b.totalEstimatedKgPerMonth - a.totalEstimatedKgPerMonth)
    .slice(0, 4);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="buyer" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waste Marketplace</h1>
              <p className="text-sm text-gray-500 mt-0.5">{today}</p>
            </div>
            <Link
              href="/buyer/companies"
              className="px-4 py-2 bg-[#113222] text-white rounded-lg text-sm font-medium hover:bg-[#0d2b1e] transition-colors flex items-center gap-2"
            >
              Browse Sellers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard
              title="Verified Sellers"
              value={loading ? '...' : verifiedCount.toString()}
              change={`${sellers.length} total`}
              positive
            />
            <StatsCard
              title="Waste Types"
              value={loading ? '...' : wasteTypes.toString()}
              change="available"
              positive
            />
            <StatsCard
              title="Est. Monthly Volume"
              value={loading ? '...' : `${(totalKg / 1000).toFixed(1)}t`}
              change="across sellers"
              positive
            />
            <StatsCard
              title="Pending Inquiries"
              value={loading ? '...' : pendingInquiries.toString()}
              change="awaiting reply"
              positive={pendingInquiries === 0}
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">Top Sellers by Volume</h2>
                <Link href="/buyer/companies" className="text-sm text-emerald-600 font-medium hover:underline">
                  View all
                </Link>
              </div>
              {loading ? (
                <p className="text-gray-500 text-sm">Loading...</p>
              ) : topSellers.length === 0 ? (
                <p className="text-gray-500 text-sm">No sellers listed yet.</p>
              ) : (
                <div className="space-y-3">
                  {topSellers.map((seller) => (
                    <div
                      key={seller._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm truncate">
                            {seller.companyName}
                          </p>
                          <p className="text-xs text-gray-500">{seller.businessType}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <p className="text-sm font-bold text-gray-900">
                          {seller.totalEstimatedKgPerMonth} kg/mo
                        </p>
                        <p className="text-xs text-gray-500">
                          {seller.location.sector}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2">How the marketplace works</h2>
              <p className="text-sm text-gray-600 mb-5">
                Browse businesses that list waste for sale, filter by material type, and send purchase
                inquiries directly through Wastrica.
              </p>
              <ol className="space-y-3 text-sm text-gray-700">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                    1
                  </span>
                  <span>Find verified hotels, hospitals, factories, and offices selling waste.</span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                    2
                  </span>
                  <span>Compare estimated volumes and price per kg for each material.</span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                    3
                  </span>
                  <span>Submit an inquiry — sellers respond to confirm pickup and terms.</span>
                </li>
              </ol>
              <Link
                href="/buyer/inquiries"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Package className="w-4 h-4" />
                Track your inquiries
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
