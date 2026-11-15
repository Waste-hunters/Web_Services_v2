'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Filter,
  Grid,
  List as ListIcon,
  SlidersHorizontal,
  Bookmark,
  ShieldCheck,
  Building2,
  Calendar,
  DollarSign,
  Package,
  MapPin,
  Mail,
  Phone,
  AlertTriangle,
  X,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import {
  listMarketplaceSellers,
  getSellerProfile,
  sendBuyerInquiry,
  toggleSaveSeller,
  type SellerFilterOptions,
} from '@/lib/api/buyer/sellers';
import { getStore } from '@/lib/mock/store';
import { canBuyerInquire } from '@/lib/marketplace/rules';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { SellerCard } from '@/components/ui/SellerCard';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { RatingStars } from '@/components/ui/RatingStars';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { PriceRangeSlider } from '@/components/ui/PriceRangeSlider';
import { Drawer } from '@/components/ui/Drawer';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import type { SellerAggregate, SellerRating } from '@/types/buyer';
import type { Listing, WasteType, Organization } from '@/types/organization';

export default function BrowseSellersPage() {
  const searchParams = useSearchParams();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const buyerId = session?.buyerId ?? 'byr-001';

  const [sellers, setSellers] = useState<SellerAggregate[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [selectedType, setSelectedType] = useState<WasteType | 'all'>(
    (searchParams.get('type') as WasteType | 'all') || 'all'
  );
  const [districtId, setDistrictId] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(2500);
  const [minVolume, setMinVolume] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SellerFilterOptions['sortBy']>('volume_desc');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // View Mode
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Seller Profile Drawer
  const [selectedSeller, setSelectedSeller] = useState<SellerAggregate | null>(null);
  const [profileData, setProfileData] = useState<{
    org: Organization;
    listings: Listing[];
    ratingDetails: { averageStars: number; count: number; reviews: SellerRating[] };
  } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileTab, setProfileTab] = useState('overview');

  // Inquiry Dialog
  const [inquiryTargetListing, setInquiryTargetListing] = useState<Listing | null>(null);
  const [inquirySeller, setInquirySeller] = useState<SellerAggregate | null>(null);
  const [inquiryQuantityKg, setInquiryQuantityKg] = useState<number>(1000);
  const [inquiryPricePerKg, setInquiryPricePerKg] = useState<number>(200);
  const [inquiryPickupDate, setInquiryPickupDate] = useState<string>('');
  const [inquiryNotes, setInquiryNotes] = useState<string>('');
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const loadSellers = async () => {
    setLoading(true);
    try {
      const data = await listMarketplaceSellers({
        search,
        wasteType: selectedType,
        districtId,
        maxPrice: maxPrice < 2500 ? maxPrice : undefined,
        minVolume: minVolume > 0 ? minVolume : undefined,
        sortBy,
      });
      setSellers(data);

      const store = getStore();
      const currentBuyer = store.buyers?.find((b) => b.id === buyerId);
      setSavedIds(currentBuyer?.savedSellerIds ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSellers();
  }, [search, selectedType, districtId, maxPrice, minVolume, sortBy]);

  const handleOpenProfile = async (seller: SellerAggregate) => {
    setSelectedSeller(seller);
    setProfileTab('overview');
    setProfileLoading(true);
    try {
      const data = await getSellerProfile(seller.orgId);
      setProfileData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleToggleSave = async (orgId: string) => {
    try {
      const isSaved = await toggleSaveSeller(buyerId, orgId);
      setSavedIds((prev) =>
        isSaved ? [...prev, orgId] : prev.filter((id) => id !== orgId)
      );
      success(isSaved ? 'Seller Bookmarked' : 'Bookmark Removed');
    } catch (err) {
      toastError('Action failed');
    }
  };

  const handleInitiateInquiry = (seller: SellerAggregate, listing?: Listing) => {
    const store = getStore();
    const currentBuyer = store.buyers?.find((b) => b.id === buyerId);

    // If no specific listing given, pick the first active listing for this seller
    const targetListing =
      listing ||
      store.orgListings?.find((l) => l.orgId === seller.orgId && l.status === 'active');

    if (!targetListing) {
      toastError('No active listing found for this seller');
      return;
    }

    const validation = canBuyerInquire(currentBuyer, targetListing);
    if (!validation.allowed) {
      toastError('Cannot Send Inquiry', validation.reason);
      return;
    }

    setInquirySeller(seller);
    setInquiryTargetListing(targetListing);
    setInquiryQuantityKg(targetListing.quantityKg || targetListing.monthlyQuantityKg || 1000);
    setInquiryPricePerKg(targetListing.pricePerKgRwf || targetListing.pricePerKg || 200);
    setInquiryNotes('');
    const d = new Date(Date.now() + 86400000 * 3);
    setInquiryPickupDate(d.toISOString().split('T')[0]);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryTargetListing) return;

    setSendingInquiry(true);
    try {
      await sendBuyerInquiry(buyerId, {
        listingId: inquiryTargetListing.id,
        quantityKg: Number(inquiryQuantityKg),
        offeredPricePerKgRwf: Number(inquiryPricePerKg),
        preferredPickupDate: inquiryPickupDate,
        notes: inquiryNotes,
      });

      success('Inquiry Submitted', 'The seller has received your purchase inquiry.');
      setInquiryTargetListing(null);
      setInquirySeller(null);
    } catch (err) {
      toastError('Submission failed', err instanceof Error ? err.message : 'Error sending inquiry');
    } finally {
      setSendingInquiry(false);
    }
  };

  const filteredSellers = useMemo(() => {
    if (savedOnly) {
      return sellers.filter((s) => savedIds.includes(s.orgId));
    }
    return sellers;
  }, [sellers, savedOnly, savedIds]);

  return (
    <div className="space-y-6 overflow-x-hidden">
      <AdminPageHeader
        title="Browse Verified Sellers & Materials"
        subtitle="Discover verified commercial waste streams and suppliers across Rwanda."
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={savedOnly ? 'primary' : 'outline'}
              onClick={() => setSavedOnly(!savedOnly)}
              leftIcon={<Bookmark className="h-4 w-4" />}
            >
              {savedOnly ? `Saved Sellers (${savedIds.length})` : 'Saved Only'}
            </Button>
            <div className="flex items-center rounded-lg border border-[#E6ECE9] bg-white p-0.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
                    : 'text-[#7D9188] hover:text-[#102A22]'
                }`}
                title="Grid view"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
                    : 'text-[#7D9188] hover:text-[#102A22]'
                }`}
                title="Table view"
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        }
      />

      {/* Filter and Search Control Bar */}
      <div className="rounded-xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] space-y-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12 items-center">
          {/* Search */}
          <div className="relative lg:col-span-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7D9188]" />
            <input
              type="text"
              placeholder="Search seller name, sector, materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#E6ECE9] bg-[#FAFBF9] py-1.5 pl-9 pr-3 text-[13px] text-[#102A22] placeholder:text-[#7D9188] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
            />
          </div>

          {/* District selector */}
          <div className="lg:col-span-3">
            <Select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              options={[
                { value: 'all', label: 'All Districts (National)' },
                ...RWANDA_DISTRICTS.map((d) => ({ value: d.id, label: d.name })),
              ]}
            />
          </div>

          {/* Sort By */}
          <div className="lg:col-span-3">
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              options={[
                { value: 'volume_desc', label: 'Sort by: Monthly Volume (High → Low)' },
                { value: 'rating_desc', label: 'Sort by: Rating & Reviews' },
                { value: 'listings_desc', label: 'Sort by: Most Lots / Streams' },
                { value: 'name_asc', label: 'Sort by: Organization Name' },
              ]}
            />
          </div>

          {/* Price Range Slider */}
          <div className="lg:col-span-2">
            <PriceRangeSlider value={maxPrice} onChange={setMaxPrice} />
          </div>
        </div>

        {/* Waste Type Filter Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EFF3F1] dark:border-[#173127]">
          <span className="text-[11.5px] font-semibold text-[#7D9188] mr-1">Stream:</span>
          {(['all', 'plastic', 'paper', 'metal', 'glass', 'organic', 'ewaste'] as const).map((t) => {
            const isSelected = selectedType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-medium capitalize transition-all ${
                  isSelected
                    ? 'bg-[#0E7A4F] text-white shadow-sm dark:bg-[#10B981]'
                    : 'bg-[#F5F7F6] text-[#5F6F68] hover:bg-[#E6ECE9] dark:bg-[#152D24] dark:text-[#9CB2A8]'
                }`}
              >
                {t === 'all' ? 'All Streams (6)' : t === 'ewaste' ? 'E-waste' : t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSellers.map((seller) => (
            <SellerCard
              key={seller.orgId}
              seller={seller}
              isSaved={savedIds.includes(seller.orgId)}
              onToggleSave={() => handleToggleSave(seller.orgId)}
              onViewProfile={() => handleOpenProfile(seller)}
              onSendInquiry={() => handleInitiateInquiry(seller)}
            />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div
            className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:appearance-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <table className="w-full text-left text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Seller Organization</th>
                  <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Location</th>
                  <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Available Streams</th>
                  <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Monthly Volume</th>
                  <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Price Range</th>
                  <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Rating</th>
                  <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {filteredSellers.map((seller) => (
                  <tr
                    key={seller.orgId}
                    className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[54px]"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] leading-snug">{seller.name}</span>
                        <VerifiedBadge size="sm" />
                      </div>
                      <span className="text-[11px] text-[#7D9188] capitalize">{seller.orgType}</span>
                    </td>
                    <td className="py-3 px-4 text-[#5F6F68] dark:text-[#9CB2A8] text-[12px] whitespace-nowrap">
                      {seller.sector}, {seller.districtId.replace('dist-', '')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {seller.materials.slice(0, 2).map((m) => (
                          <WasteTypeChip key={m} type={m} size="sm" variant="subtle" />
                        ))}
                        {seller.materials.length > 2 && (
                          <span className="text-[10.5px] font-semibold text-[#7D9188] px-1.5 py-0.5 rounded-full bg-[#F5F7F6] dark:bg-[#14261F] border border-[#E3ECE7] dark:border-[#1E3A2F] whitespace-nowrap">
                            +{seller.materials.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                      {(seller.monthlyKg / 1000).toFixed(1)} t/mo
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#0E7A4F] dark:text-[#6EE7B7] whitespace-nowrap">
                      {seller.priceMin.toLocaleString()}–{seller.priceMax.toLocaleString()} RWF/kg
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className="font-mono font-bold text-[#F59E0B]">
                        ★ {seller.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => handleOpenProfile(seller)}>
                          Lots
                        </Button>
                        <Button size="sm" variant="primary" onClick={() => handleInitiateInquiry(seller)}>
                          Inquire
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Seller Profile Drawer */}
      <Drawer
        open={Boolean(selectedSeller)}
        onClose={() => setSelectedSeller(null)}
        title={selectedSeller?.name || 'Seller Profile'}
        subtitle={`${selectedSeller?.orgType || ''} · ${selectedSeller?.sector || ''}, Gasabo`}
        maxWidth="max-w-xl"
        footer={
          <div className="flex w-full items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => selectedSeller && handleToggleSave(selectedSeller.orgId)}
              leftIcon={<Bookmark className="h-4 w-4" />}
            >
              {selectedSeller && savedIds.includes(selectedSeller.orgId) ? 'Bookmarked' : 'Save Seller'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => selectedSeller && handleInitiateInquiry(selectedSeller)}
            >
              Send Purchase Inquiry
            </Button>
          </div>
        }
      >
        {selectedSeller && (
          <div className="space-y-4">
            <Tabs
              value={profileTab}
              onChange={setProfileTab}
              tabs={[
                { id: 'overview', label: 'Overview' },
                { id: 'lots', label: `Listings & Lots (${profileData?.listings.length ?? 0})` },
                { id: 'reviews', label: `Ratings (${profileData?.ratingDetails.count ?? selectedSeller.reviewCount})` },
                { id: 'logistics', label: 'Logistics & Contact' },
              ]}
            />

            {profileTab === 'overview' && (
              <div className="space-y-4 text-[13px]">
                <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4 space-y-3 dark:border-[#1E3A2F] dark:bg-[#081510]">
                  <p className="text-[12.5px] leading-relaxed text-[#2D3E36] dark:text-[#D1E0D9]">
                    {selectedSeller.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[12px] pt-2 border-t border-[#EFF3F1] dark:border-[#173127]">
                    <div>
                      <span className="text-[#7D9188] block">Total Monthly Diverted</span>
                      <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {(selectedSeller.monthlyKg / 1000).toFixed(1)} tonnes / mo
                      </span>
                    </div>
                    <div>
                      <span className="text-[#7D9188] block">RDB License</span>
                      <span className="font-mono text-[#0E7A4F] dark:text-[#6EE7B7]">
                        {selectedSeller.rdbLicenseNo || 'RDB-VERIFIED-2024'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6ECE9] p-4 space-y-2 dark:border-[#1E3A2F]">
                  <h4 className="font-bold text-[12px] uppercase tracking-wider text-[#7D9188]">
                    Available Material Streams
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSeller.materials.map((m) => (
                      <WasteTypeChip key={m} type={m} size="md" />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {profileTab === 'lots' && (
              <div className="space-y-3">
                {profileData?.listings.map((lot) => (
                  <div
                    key={lot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E6ECE9] p-3.5 bg-white transition-all hover:border-[#0E7A4F] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[13.5px] text-[#102A22] dark:text-[#E8F1ED] truncate">
                        {lot.title}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-[12px] text-[#7D9188]">
                        <span className="font-mono font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
                          {lot.pricePerKgRwf} RWF/kg
                        </span>
                        <span>·</span>
                        <span className="font-mono">{lot.monthlyQuantityKg} kg/mo</span>
                        <span>·</span>
                        <span className="capitalize">{lot.availabilityType}</span>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleInitiateInquiry(selectedSeller, lot)}
                    >
                      Inquire
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {profileTab === 'reviews' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#FAFBF9] p-4 border border-[#EFF3F1] dark:border-[#173127] dark:bg-[#081510]">
                  <div>
                    <span className="text-3xl font-extrabold text-[#102A22] dark:text-[#E8F1ED]">
                      {selectedSeller.rating.toFixed(1)}
                    </span>
                    <span className="text-[12px] text-[#7D9188] ml-2">out of 5.0</span>
                    <RatingStars rating={selectedSeller.rating} size="md" className="mt-1" />
                  </div>
                  <div className="text-right text-[12px] text-[#7D9188]">
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      {selectedSeller.reviewCount} Verified Ratings
                    </p>
                    <p>Based on completed scale manifests</p>
                  </div>
                </div>

                {profileData?.ratingDetails.reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#E6ECE9] p-3.5 space-y-2 dark:border-[#1E3A2F]"
                  >
                    <div className="flex items-center justify-between">
                      <RatingStars rating={r.stars} size="sm" />
                      <span className="text-[11px] text-[#7D9188]">
                        {new Date(r.at).toLocaleDateString()}
                      </span>
                    </div>
                    {r.comment && (
                      <p className="text-[12.5px] leading-relaxed text-[#2D3E36] dark:text-[#D1E0D9]">
                        &ldquo;{r.comment}&rdquo;
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {r.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-[#E6F4EC] px-2 py-0.5 text-[10.5px] font-medium text-[#0E7A4F] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {profileTab === 'logistics' && (
              <div className="space-y-3 text-[13px]">
                <div className="rounded-xl border border-[#E6ECE9] p-4 space-y-2.5 dark:border-[#1E3A2F]">
                  <h4 className="font-bold text-[12px] uppercase tracking-wider text-[#7D9188]">
                    Collection &amp; Weighbridge Access
                  </h4>
                  <p className="text-[12.5px] leading-relaxed text-[#2D3E36] dark:text-[#D1E0D9]">
                    {selectedSeller.pickupGuidelines}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E6ECE9] p-4 space-y-2.5 dark:border-[#1E3A2F]">
                  <h4 className="font-bold text-[12px] uppercase tracking-wider text-[#7D9188]">
                    Verified Facility Contact
                  </h4>
                  <div className="space-y-2 text-[12.5px]">
                    <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                      <MapPin className="h-4 w-4 text-[#7D9188]" />
                      <span>{selectedSeller.sector}, Gasabo District</span>
                    </div>
                    {selectedSeller.contactEmail && (
                      <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                        <Mail className="h-4 w-4 text-[#7D9188]" />
                        <span>{selectedSeller.contactEmail}</span>
                      </div>
                    )}
                    {selectedSeller.contactPhone && (
                      <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                        <Phone className="h-4 w-4 text-[#7D9188]" />
                        <span>{selectedSeller.contactPhone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Send Purchase Inquiry Dialog */}
      {inquiryTargetListing && inquirySeller && (
        <Dialog
          open={Boolean(inquiryTargetListing)}
          onClose={() => setInquiryTargetListing(null)}
          title={`Purchase Inquiry: ${inquiryTargetListing.title}`}
          subtitle={`Seller: ${inquirySeller.name} · Ask Price: ${inquiryTargetListing.pricePerKgRwf} RWF/kg`}
          maxWidth="max-w-lg"
          footer={
            <div className="flex w-full items-center justify-end gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => setInquiryTargetListing(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSubmitInquiry}
                loading={sendingInquiry}
              >
                Send Inquiry Offer
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSubmitInquiry} className="space-y-4 text-[13px]">
            {/* Warning if e-waste */}
            {inquiryTargetListing.wasteType === 'ewaste' && (
              <div className="rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] p-3 text-[12px] text-[#1E40AF] dark:border-[#2563EB]/30 dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>
                    <strong>Certified E-waste Lot:</strong> Transferred under REMA electronic waste handling guidelines.
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Target Quantity (kg) *"
                type="number"
                min={inquiryTargetListing.minOrderKg || 50}
                value={inquiryQuantityKg}
                onChange={(e) => setInquiryQuantityKg(Number(e.target.value))}
                required
              />
              <Input
                label="Offered Price (RWF/kg) *"
                type="number"
                min={1}
                value={inquiryPricePerKg}
                onChange={(e) => setInquiryPricePerKg(Number(e.target.value))}
                required
              />
            </div>

            <Input
              label="Preferred Collection / Pickup Date"
              type="date"
              value={inquiryPickupDate}
              onChange={(e) => setInquiryPickupDate(e.target.value)}
            />

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Message or Pickup Specifications
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Can collect using our 5-tonne flatbed truck with on-site scale calibration."
                value={inquiryNotes}
                onChange={(e) => setInquiryNotes(e.target.value)}
                className="w-full rounded-lg border border-[#E6ECE9] bg-[#FAFBF9] p-2.5 text-[13px] text-[#102A22] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>

            {/* Calculated Order Value Preview */}
            <div className="rounded-xl bg-[#FAFBF9] p-3.5 border border-[#EFF3F1] dark:border-[#173127] dark:bg-[#081510]">
              <div className="flex items-center justify-between text-[12px] text-[#7D9188] mb-1">
                <span>Calculation</span>
                <span className="font-mono">
                  {inquiryQuantityKg.toLocaleString()} kg × {inquiryPricePerKg.toLocaleString()} RWF/kg
                </span>
              </div>
              <div className="flex items-center justify-between text-[13px] border-t border-[#EFF3F1] pt-1.5 dark:border-[#173127]">
                <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Estimated Total Spend</span>
                <span className="font-mono text-base font-extrabold text-[#0E7A4F] dark:text-[#6EE7B7]">
                  RWF {(inquiryQuantityKg * inquiryPricePerKg).toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#7D9188]">
                Settled based on certified weighbridge gross/tare manifest at time of pickup.
              </p>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
