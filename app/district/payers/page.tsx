'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, Wallet, Plus, X, Phone, MapPin } from 'lucide-react';
import { getSectorPayers, recordPayerPayment, type SectorPayer } from '@/lib/api';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'partial', label: 'Partial' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'pending', label: 'Pending' },
];

const STATUS_STYLE: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700',
  partial: 'bg-amber-50 text-amber-700',
  overdue: 'bg-red-50 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
};

function PayersContent() {
  const searchParams = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'all';

  const [payers, setPayers] = useState<SectorPayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState(initialFilter);
  const [filterZone, setFilterZone] = useState('all');
  const [selectedPayer, setSelectedPayer] = useState<SectorPayer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPayers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getSectorPayers(token, {
        paymentStatus: filterStatus !== 'all' ? filterStatus : undefined,
        zone: filterZone !== 'all' ? filterZone : undefined,
        search: searchTerm || undefined,
      });
      setPayers(result.payers);
    } catch (error) {
      console.error('Error fetching payers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayers();
  }, [filterStatus, filterZone]);

  useEffect(() => {
    const timer = setTimeout(() => fetchPayers(), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const zones = ['all', ...new Set(payers.map((p) => p.zone))];

  const paidCount = payers.filter((p) => p.paymentStatus === 'paid').length;
  const dueTotal = payers.reduce((s, p) => s + p.amountDueRwf, 0);
  const collectedTotal = payers.reduce((s, p) => s + p.amountPaidRwf, 0);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayer) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await recordPayerPayment(token, selectedPayer._id, {
        amountRwf: Number(paymentAmount),
      });
      alert('Payment recorded successfully');
      setSelectedPayer(null);
      setPaymentAmount('');
      fetchPayers();
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sector Payers</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage people and businesses who pay for waste collection in your sector
          </p>
        </div>
        <button
          type="button"
          onClick={() => alert('Payer registration will connect to the backend API.')}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4" />
          Add Payer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        <StatsCard title="Total Payers" value={loading ? '...' : String(payers.length)} change="registered" positive />
        <StatsCard title="Fully Paid" value={loading ? '...' : String(paidCount)} change="this period" positive />
        <StatsCard title="Collected" value={loading ? '...' : `RWF ${collectedTotal.toLocaleString()}`} change="received" positive />
        <StatsCard title="Outstanding" value={loading ? '...' : `RWF ${dueTotal.toLocaleString()}`} change="to collect" positive={false} />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z === 'all' ? 'All zones' : z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : payers.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Wallet className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No payers found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Payer</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Plan</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Paid</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Due</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Collections</th>
                <th className="px-5 py-3 text-right font-semibold text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payers.map((payer) => (
                <tr key={payer._id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-900">{payer.fullName}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {payer.zone} · {payer.address}
                    </p>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {payer.phoneNumber}
                    </p>
                  </td>
                  <td className="px-5 py-4 capitalize text-gray-600">
                    {payer.paymentPlan.replace('_', ' ')}
                    {payer.paymentPlan === 'monthly' && (
                      <span className="block text-xs text-gray-400">
                        RWF {payer.monthlyFeeRwf.toLocaleString()}/mo
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {payer.amountPaidRwf.toLocaleString()}
                  </td>
                  <td className="px-5 py-4">
                    {payer.amountDueRwf > 0 ? (
                      <span className="font-medium text-red-600">
                        {payer.amountDueRwf.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLE[payer.paymentStatus]}`}
                    >
                      {payer.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {payer.collectionsThisMonth} this month
                    <span className="block text-xs text-gray-400">
                      Last: {payer.lastCollectionDate || 'Never'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPayer(payer);
                        setPaymentAmount(
                          payer.amountDueRwf > 0
                            ? String(payer.amountDueRwf)
                            : String(payer.monthlyFeeRwf || 5000)
                        );
                      }}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
                    >
                      Record Payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedPayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Record Payment</h2>
              <button type="button" onClick={() => setSelectedPayer(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Recording payment for <strong>{selectedPayer.fullName}</strong>
            </p>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount (RWF)</label>
                <input
                  type="number"
                  min={1}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Confirm Payment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function SectorPayersPage() {
  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <Suspense fallback={<p className="text-gray-500">Loading payers...</p>}>
            <PayersContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
