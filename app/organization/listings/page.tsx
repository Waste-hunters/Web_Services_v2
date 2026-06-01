'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import {
  getOrganizationListings,
  publishOrganizationListing,
  type OrgMarketplaceListing,
} from '@/lib/api';
import { Package, Send } from 'lucide-react';
import Link from 'next/link';

export default function OrganizationListingsPage() {
  const router = useRouter();
  const [listings, setListings] = useState<OrgMarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;
    const res = await getOrganizationListings(token);
    setListings(res.listings);
    setLoading(false);
  };

  useEffect(() => {
    if (localStorage.getItem('wastrica_role') !== 'organization') {
      router.replace('/auth/login');
      return;
    }
    load();
  }, [router]);

  const active = listings.filter((l) => l.status === 'active').length;
  const drafts = listings.filter((l) => l.status === 'draft').length;
  const totalInquiries = listings.reduce((s, l) => s + l.inquiries, 0);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My listings</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Waste you&apos;ve listed for sale on the Wastrica marketplace
              </p>
            </div>
            <Link
              href="/organization/sell"
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium"
            >
              + New listing
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard title="Active" value={String(active)} change="live on marketplace" positive />
            <StatsCard title="Drafts" value={String(drafts)} change="ready to publish" positive={drafts === 0} />
            <StatsCard title="Buyer inquiries" value={String(totalInquiries)} change="total" positive />
          </div>

          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : listings.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No listings yet</p>
              <Link href="/organization/sell" className="text-emerald-600 font-semibold text-sm">
                Create your first listing
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Listing</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Volume</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Price</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Inquiries</th>
                    <th className="px-5 py-3 text-right font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {listings.map((listing) => (
                    <tr key={listing._id} className="hover:bg-gray-50/50">
                      <td className="px-5 py-4 font-medium text-gray-900">{listing.label}</td>
                      <td className="px-5 py-4 text-gray-600">
                        {listing.estimatedKgPerMonth} kg/mo
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        RWF {listing.pricePerKgRwf}/kg
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                            listing.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : listing.status === 'draft'
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {listing.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{listing.inquiries}</td>
                      <td className="px-5 py-4 text-right">
                        {listing.status === 'draft' && (
                          <button
                            type="button"
                            onClick={async () => {
                              const token = localStorage.getItem('wastrica_token');
                              if (token) {
                                await publishOrganizationListing(token, listing._id);
                                load();
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#113222] text-white rounded-lg text-xs font-medium"
                          >
                            <Send className="w-3 h-3" />
                            Publish
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
