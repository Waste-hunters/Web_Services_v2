'use client';

import { useState, useEffect, type ElementType } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { getBuyerInquiries, type BuyerInquiry } from '@/lib/api';
import { MessageSquare, Clock, CheckCircle, XCircle } from 'lucide-react';

const STATUS_STYLES: Record<
  BuyerInquiry['status'],
  { label: string; className: string; icon: ElementType }
> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700',
    icon: Clock,
  },
  accepted: {
    label: 'Accepted',
    className: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle,
  },
  declined: {
    label: 'Declined',
    className: 'bg-red-50 text-red-700',
    icon: XCircle,
  },
  completed: {
    label: 'Completed',
    className: 'bg-blue-50 text-blue-700',
    icon: CheckCircle,
  },
};

function formatWasteType(type: string) {
  return type.replace(/_/g, ' ').replace(/-/g, ' ');
}

export default function BuyerInquiriesPage() {
  const [inquiries, setInquiries] = useState<BuyerInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('wastrica_token');
        if (!token) return;
        const result = await getBuyerInquiries(token);
        setInquiries(result.inquiries);
      } catch (error) {
        console.error('Error loading inquiries:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered =
    filterStatus === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === filterStatus);

  const pending = inquiries.filter((i) => i.status === 'pending').length;
  const accepted = inquiries.filter((i) => i.status === 'accepted').length;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="buyer" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">My Inquiries</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Track purchase requests you&apos;ve sent to waste sellers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard
              title="Total Inquiries"
              value={loading ? '...' : inquiries.length.toString()}
              change="all time"
              positive
            />
            <StatsCard
              title="Pending"
              value={loading ? '...' : pending.toString()}
              change="awaiting seller"
              positive={pending === 0}
            />
            <StatsCard
              title="Accepted"
              value={loading ? '...' : accepted.toString()}
              change="ready to proceed"
              positive
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="declined">Declined</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-500 mt-4">Loading inquiries...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No inquiries yet</p>
              <a
                href="/buyer/companies"
                className="text-sm text-emerald-600 font-semibold hover:underline"
              >
                Browse sellers to send your first inquiry
              </a>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left">
                    <th className="px-5 py-3 font-semibold text-gray-600">Seller</th>
                    <th className="px-5 py-3 font-semibold text-gray-600">Waste type</th>
                    <th className="px-5 py-3 font-semibold text-gray-600">Quantity</th>
                    <th className="px-5 py-3 font-semibold text-gray-600">Status</th>
                    <th className="px-5 py-3 font-semibold text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inquiry) => {
                    const status = STATUS_STYLES[inquiry.status];
                    const StatusIcon = status.icon;
                    return (
                      <tr key={inquiry._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">{inquiry.sellerName}</p>
                          <p className="text-xs text-gray-500 mt-0.5 max-w-xs truncate">
                            {inquiry.message}
                          </p>
                        </td>
                        <td className="px-5 py-4 capitalize text-gray-700">
                          {formatWasteType(inquiry.wasteType)}
                        </td>
                        <td className="px-5 py-4 text-gray-700">{inquiry.quantityKg} kg</td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-500 text-xs">
                          {new Date(inquiry.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
