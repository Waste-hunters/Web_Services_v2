'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import {
  Search,
  Building2,
  X,
  Star,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import {
  getMarketplaceSellers,
  submitBuyerInquiry,
  type WasteSeller,
} from '@/lib/api';

const WASTE_TYPE_OPTIONS = [
  { value: 'all', label: 'All Waste Types' },
  { value: 'plastic', label: 'Plastic' },
  { value: 'paper', label: 'Paper' },
  { value: 'metal', label: 'Metal' },
  { value: 'organic', label: 'Organic' },
  { value: 'glass', label: 'Glass' },
  { value: 'e-waste', label: 'E-waste' },
  { value: 'hazardous', label: 'Hazardous' },
  { value: 'non_biodegradable', label: 'Non-biodegradable' },
];

function formatWasteType(type: string) {
  return type.replace(/_/g, ' ').replace(/-/g, ' ');
}

export default function BuyerCompaniesPage() {
  const [sellers, setSellers] = useState<WasteSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWasteType, setFilterWasteType] = useState('all');
  const [filterBusinessType, setFilterBusinessType] = useState('all');
  const [selectedSeller, setSelectedSeller] = useState<WasteSeller | null>(null);
  const [inquiryForm, setInquiryForm] = useState({
    wasteType: '',
    quantityKg: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchSellers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getMarketplaceSellers(
        token,
        filterWasteType !== 'all' ? filterWasteType : undefined
      );
      setSellers(result.sellers);
    } catch (error) {
      console.error('Error fetching sellers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();
  }, [filterWasteType]);

  const businessTypes = ['all', ...new Set(sellers.map((s) => s.businessType))];

  const filtered = sellers.filter((s) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      s.companyName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.location.sector.toLowerCase().includes(q);
    const matchesBusiness =
      filterBusinessType === 'all' || s.businessType === filterBusinessType;
    return matchesSearch && matchesBusiness;
  });

  const openInquiry = (seller: WasteSeller) => {
    setSelectedSeller(seller);
    setInquiryForm({
      wasteType: seller.wasteAvailable[0]?.type ?? '',
      quantityKg: '',
      message: '',
    });
    setSubmitSuccess(false);
  };

  const closeInquiry = () => {
    setSelectedSeller(null);
    setSubmitSuccess(false);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeller) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await submitBuyerInquiry(token, {
        sellerId: selectedSeller._id,
        wasteType: inquiryForm.wasteType,
        quantityKg: Number(inquiryForm.quantityKg),
        message: inquiryForm.message,
      });
      setSubmitSuccess(true);
    } catch (error) {
      console.error('Error submitting inquiry:', error);
      alert('Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const verifiedCount = sellers.filter((s) => s.isVerified).length;
  const totalKg = sellers.reduce((sum, s) => sum + s.totalEstimatedKgPerMonth, 0);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="buyer" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Browse Waste Sellers</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Companies listing waste for sale — find who to buy from and submit purchase inquiries
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard
              title="Listed Sellers"
              value={loading ? '...' : sellers.length.toString()}
              change={`${verifiedCount} verified`}
              positive
            />
            <StatsCard
              title="Total Volume"
              value={loading ? '...' : `${(totalKg / 1000).toFixed(1)}t/mo`}
              change="estimated"
              positive
            />
            <StatsCard
              title="Showing"
              value={loading ? '...' : filtered.length.toString()}
              change="matches filters"
              positive
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by company, email, or sector..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <select
                value={filterWasteType}
                onChange={(e) => setFilterWasteType(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
              >
                {WASTE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                value={filterBusinessType}
                onChange={(e) => setFilterBusinessType(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
              >
                {businessTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Business Types' : type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-500 mt-4">Loading sellers...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No sellers match your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((seller) => (
                <div
                  key={seller._id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:border-emerald-200 transition-colors flex flex-col"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{seller.companyName}</h3>
                        <p className="text-xs text-gray-500">{seller.businessType}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
                        seller.isVerified
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {seller.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-amber-500 mb-3">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-semibold text-gray-700">{seller.rating}</span>
                    <span className="text-xs text-gray-400 ml-1">
                      · {seller.totalEstimatedKgPerMonth} kg/mo total
                    </span>
                  </div>

                  <div className="space-y-1.5 mb-4 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      {seller.location.district}, {seller.location.sector}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{seller.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      {seller.phoneNumber}
                    </div>
                  </div>

                  <div className="mb-4 flex-1">
                    <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">
                      Waste for sale
                    </p>
                    <div className="space-y-2">
                      {seller.wasteAvailable.map((w) => (
                        <div
                          key={w.type}
                          className="flex justify-between items-center text-xs bg-gray-50 rounded-lg px-3 py-2"
                        >
                          <span className="font-medium text-gray-800 capitalize">
                            {formatWasteType(w.type)}
                          </span>
                          <span className="text-gray-600">
                            {w.estimatedKgPerMonth} kg · {w.pricePerKgRwf} RWF/kg
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openInquiry(seller)}
                    className="w-full py-2.5 bg-[#113222] hover:bg-[#0d2b1e] text-white rounded-lg text-sm font-semibold transition-colors"
                  >
                    Request to Buy
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedSeller && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Purchase Inquiry</h2>
              <button
                type="button"
                onClick={closeInquiry}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Send an inquiry to <strong>{selectedSeller.companyName}</strong>
            </p>

            {submitSuccess ? (
              <div className="py-6 text-center">
                <p className="text-emerald-700 font-semibold mb-2">Inquiry sent successfully!</p>
                <p className="text-sm text-gray-500 mb-4">
                  The seller will review your request and respond shortly.
                </p>
                <button
                  type="button"
                  onClick={closeInquiry}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Waste type
                  </label>
                  <select
                    value={inquiryForm.wasteType}
                    onChange={(e) =>
                      setInquiryForm((prev) => ({ ...prev, wasteType: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  >
                    {selectedSeller.wasteAvailable.map((w) => (
                      <option key={w.type} value={w.type}>
                        {formatWasteType(w.type)} — {w.pricePerKgRwf} RWF/kg
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Quantity (kg)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={inquiryForm.quantityKg}
                    onChange={(e) =>
                      setInquiryForm((prev) => ({ ...prev, quantityKg: e.target.value }))
                    }
                    required
                    placeholder="e.g. 200"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Message
                  </label>
                  <textarea
                    value={inquiryForm.message}
                    onChange={(e) =>
                      setInquiryForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    required
                    rows={3}
                    placeholder="Pickup schedule, payment terms, etc."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
