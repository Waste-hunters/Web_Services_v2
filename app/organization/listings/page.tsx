'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  PlusCircle,
  Search,
  Filter,
  Grid,
  List as ListIcon,
  MessageSquare,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Trash2,
  PauseCircle,
  PlayCircle,
  Building2,
  Download,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import {
  listOrganizationListings,
  updateListingStatus,
  deleteListing,
} from '@/lib/api/organization/listings';
import {
  listOrganizationInquiries,
  getInquiryMessages,
  sendInquiryMessage,
  acceptOffer,
  counterOffer,
  declineOffer,
} from '@/lib/api/organization/inquiries';
import { listOrganizationSales } from '@/lib/api/organization/sales';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ListingCard } from '@/components/ui/ListingCard';
import { InquiryThread } from '@/components/ui/InquiryThread';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import type { Listing, ListingStatus, Inquiry, InquiryMessage, Sale, Offer } from '@/types/organization';

export default function OrganizationListingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const orgId = session?.organizationId || 'org-umutuzo';

  const tabParam = searchParams.get('tab') || 'listings';
  const [activeTab, setActiveTab] = useState(tabParam);

  // Listings State
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Inquiries State
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [inquiryMessages, setInquiryMessages] = useState<InquiryMessage[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);

  // Sales State
  const [sales, setSales] = useState<Sale[]>([]);
  const [salesLoading, setSalesLoading] = useState(true);

  useEffect(() => {
    setActiveTab(tabParam);
  }, [tabParam]);

  const handleTabChange = (t: string) => {
    setActiveTab(t);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', t);
    router.replace(`/organization/listings?${params.toString()}`);
  };

  // Fetch listings
  const fetchListings = async () => {
    setListingsLoading(true);
    try {
      const data = await listOrganizationListings(orgId, statusFilter, searchQuery);
      setListings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setListingsLoading(false);
    }
  };

  useEffect(() => {
    void fetchListings();
  }, [orgId, statusFilter, searchQuery]);

  // Fetch inquiries
  const fetchInquiries = async () => {
    setInquiriesLoading(true);
    try {
      const data = await listOrganizationInquiries(orgId);
      setInquiries(data);
      if (data.length > 0 && !selectedInquiry) {
        setSelectedInquiry(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'inquiries') {
      void fetchInquiries();
    }
  }, [orgId, activeTab]);

  // Fetch messages for selected inquiry
  useEffect(() => {
    if (selectedInquiry) {
      getInquiryMessages(selectedInquiry.id).then(setInquiryMessages);
    }
  }, [selectedInquiry]);

  // Fetch sales
  useEffect(() => {
    if (activeTab === 'sales') {
      setSalesLoading(true);
      listOrganizationSales(orgId)
        .then(setSales)
        .finally(() => setSalesLoading(false));
    }
  }, [orgId, activeTab]);

  const handleToggleListingStatus = async (listingId: string, nextStatus: ListingStatus) => {
    try {
      const updated = await updateListingStatus(listingId, nextStatus);
      success('Status Updated', `Listing marked as ${nextStatus}`);
      setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      if (selectedListing?.id === updated.id) {
        setSelectedListing(updated);
      }
    } catch (err) {
      toastError('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDeleteListing = async () => {
    if (!selectedListing) return;
    try {
      await deleteListing(selectedListing.id);
      success('Listing Deleted', 'Material removed from marketplace.');
      setListings((prev) => prev.filter((l) => l.id !== selectedListing.id));
      setSelectedListing(null);
      setDeleteConfirmOpen(false);
    } catch (err) {
      toastError('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  // Inquiry actions
  const handleSendMessage = async (body: string) => {
    if (!selectedInquiry) return;
    const newMsg = await sendInquiryMessage(selectedInquiry.id, {
      senderId: orgId,
      senderName: 'Umutuzo Grand Hotel',
      senderRole: 'organization',
      body,
    });
    setInquiryMessages((prev) => [...prev, newMsg]);
  };

  const handleAcceptOffer = async (offer: Offer) => {
    if (!selectedInquiry) return;
    try {
      const updated = await acceptOffer(selectedInquiry.id);
      success('Offer Accepted!', `Confirmed sale of ${offer.proposedKg} kg with ${selectedInquiry.buyerCompany}`);
      setSelectedInquiry(updated);
      void fetchInquiries();
    } catch (err) {
      toastError('Error', err instanceof Error ? err.message : undefined);
    }
  };

  const handleCounterOffer = async (counter: { proposedKg: number; proposedPricePerKg: number; proposedPickupDate?: string }) => {
    if (!selectedInquiry) return;
    try {
      const updated = await counterOffer(selectedInquiry.id, counter);
      success('Counter-Offer Sent', 'The buyer has been notified.');
      setSelectedInquiry(updated);
      const msgs = await getInquiryMessages(updated.id);
      setInquiryMessages(msgs);
    } catch (err) {
      toastError('Error', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDeclineOffer = async (reason?: string) => {
    if (!selectedInquiry) return;
    try {
      const updated = await declineOffer(selectedInquiry.id, reason);
      success('Offer Declined', 'Notice sent to buyer.');
      setSelectedInquiry(updated);
    } catch (err) {
      toastError('Error', err instanceof Error ? err.message : undefined);
    }
  };

  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pending').length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="My Marketplace Listings"
        subtitle="Manage sellable secondary material lots, respond to verified recyclers, and track sales revenue."
        actions={
          <Link href="/organization/sell">
            <Button size="sm" variant="primary" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Create New Listing
            </Button>
          </Link>
        }
      />

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'listings', label: `Listings (${listings.length})` },
          {
            id: 'inquiries',
            label: `Buyer Inquiries (${inquiries.length})`,
            badge: pendingInquiriesCount > 0 ? `${pendingInquiriesCount} new` : undefined,
          },
          { id: 'sales', label: `Completed Trades (${sales.length})` },
        ]}
      />

      {/* TAB 1: LISTINGS */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6EAE8] bg-white p-3 dark:border-[#1F2E27] dark:bg-[#111C17]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66736D]" />
                <input
                  type="text"
                  placeholder="Search listings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] pl-9 pr-3 text-[12.5px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                />
              </div>

              {/* Status pills */}
              <div className="flex items-center gap-1 overflow-x-auto text-[12px]">
                {(['all', 'active', 'paused', 'draft', 'sold_out'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 font-medium capitalize transition-colors ${
                      statusFilter === st
                        ? 'bg-[#0E7A4F] text-white'
                        : 'text-[#66736D] hover:bg-[#F5F7F6] dark:text-[#93A69E] dark:hover:bg-[#1F2E27]'
                    }`}
                  >
                    {st === 'all' ? 'All' : st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* View toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-[#E6EAE8] p-0.5 dark:border-[#1F2E27]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded p-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]'
                    : 'text-[#66736D]'
                }`}
                title="Grid view"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded p-1.5 ${
                  viewMode === 'table'
                    ? 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]'
                    : 'text-[#66736D]'
                }`}
                title="Table view"
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Listings Content */}
          {listingsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EAE8] bg-white p-12 text-center dark:border-[#1F2E27] dark:bg-[#111C17]">
              <Package className="mx-auto h-12 w-12 text-[#94A09A]" />
              <h3 className="mt-3 text-lg font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                No listings found
              </h3>
              <p className="mt-1 text-[13px] text-[#66736D] dark:text-[#93A69E]">
                Create your first listing to start trading secondary materials with certified recyclers.
              </p>
              <Link href="/organization/sell" className="mt-4 inline-block">
                <Button size="sm" variant="primary" leftIcon={<PlusCircle className="h-4 w-4" />}>
                  List Waste for Sale
                </Button>
              </Link>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  onSelect={() => setSelectedListing(l)}
                  onToggleStatus={(st) => handleToggleListingStatus(l.id, st)}
                />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#EFF3F1] dark:border-[#173127]">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Title &amp; Specification</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Stream</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Available</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Rate (RWF/kg)</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Est. Lot Value</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {listings.map((l) => {
                    const avail = Number(l.availableKg ?? l.volumeKg ?? 0);
                    const price = Number(l.pricePerKg ?? l.pricePerKgRwf ?? 0);
                    const lotValue = Math.round(avail * price);
                    return (
                      <tr
                        key={l.id}
                        onClick={() => setSelectedListing(l)}
                        className="cursor-pointer odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70"
                      >
                        <td className="py-3 px-4 font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                          {l.title}
                          <p className="text-[11px] font-normal text-[#5F6F68] dark:text-[#9CB2A8]">{l.packaging}</p>
                        </td>
                        <td className="py-3 px-4">
                          <WasteTypeChip type={l.wasteType} size="sm" />
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">{avail.toLocaleString()} kg</td>
                        <td className="py-3 px-4 font-mono font-bold text-[#01402E] dark:text-[#6EE7B7]">
                          {price.toLocaleString()} RWF
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                          {lotValue.toLocaleString()} RWF
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            tone={
                              l.status === 'active'
                                ? 'green'
                                : l.status === 'paused'
                                ? 'amber'
                                : 'neutral'
                            }
                            className="capitalize"
                          >
                            {l.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INQUIRIES (2-PANE INBOX) */}
      {activeTab === 'inquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 min-h-[580px]">
          {/* Left Inquiries List (4 cols) */}
          <div className="space-y-2 overflow-y-auto rounded-xl border border-[#E6EAE8] bg-white p-3 lg:col-span-4 dark:border-[#1F2E27] dark:bg-[#111C17]">
            <div className="p-2 border-b border-[#E6EAE8] mb-2 dark:border-[#1F2E27]">
              <h3 className="text-[13.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Inquiry Messages ({inquiries.length})
              </h3>
              <p className="text-[11px] text-[#66736D] dark:text-[#93A69E]">
                Negotiations and offers from certified recyclers
              </p>
            </div>

            {inquiriesLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
                ))}
              </div>
            ) : inquiries.length === 0 ? (
              <div className="p-8 text-center text-[#66736D]">
                <MessageSquare className="mx-auto h-8 w-8 opacity-40 mb-2" />
                <p className="text-[12.5px]">No inquiries received yet.</p>
              </div>
            ) : (
              inquiries.map((inq) => {
                const isSelected = selectedInquiry?.id === inq.id;
                return (
                  <div
                    key={inq.id}
                    onClick={() => setSelectedInquiry(inq)}
                    className={`cursor-pointer rounded-xl p-3 transition-all ${
                      isSelected
                        ? 'border border-[#0E7A4F] bg-[#E6F4EC]/40 dark:border-[#2DD4A0] dark:bg-[#0E7A4F]/10'
                        : 'border border-[#E6EAE8] bg-white hover:border-[#0E7A4F]/40 dark:border-[#1F2E27] dark:bg-[#111C17]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[13px] text-[#0F1B16] dark:text-[#E8F1ED]">
                        {inq.buyerCompany}
                      </span>
                      <span className="text-[10.5px] text-[#66736D]">
                        {new Date(inq.lastActivityAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-[11.5px] text-[#0E7A4F] dark:text-[#2DD4A0] mt-0.5">
                      {inq.listingTitle}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-[#66736D]">{inq.buyerName}</span>
                      <Badge
                        tone={
                          inq.status === 'pending'
                            ? 'amber'
                            : inq.status === 'confirmed'
                            ? 'green'
                            : 'neutral'
                        }
                        size="sm"
                        className="capitalize"
                      >
                        {inq.status}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Inquiry Thread Pane (8 cols) */}
          <div className="lg:col-span-8 h-full">
            {selectedInquiry ? (
              <InquiryThread
                inquiry={selectedInquiry}
                messages={inquiryMessages}
                onSendMessage={handleSendMessage}
                onAcceptOffer={handleAcceptOffer}
                onCounterOffer={handleCounterOffer}
                onDeclineOffer={handleDeclineOffer}
                className="h-full min-h-[580px]"
              />
            ) : (
              <div className="flex h-full min-h-[580px] items-center justify-center rounded-xl border border-dashed border-[#D0D7D4] bg-[#FAFBF9] text-center dark:border-[#1F2E27] dark:bg-[#0A1A14]">
                <div>
                  <MessageSquare className="mx-auto h-10 w-10 text-[#94A09A] opacity-40 mb-2" />
                  <p className="text-[13px] font-medium text-[#66736D]">
                    Select an inquiry from the left to start negotiating
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SALES LEDGER */}
      {activeTab === 'sales' && (
        <div className="space-y-4 rounded-xl border border-[#E6EAE8] bg-white p-5 dark:border-[#1F2E27] dark:bg-[#111C17]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Secondary Material Sales &amp; Waybills
              </h3>
              <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                Official ledger of completed marketplace trades with REMA audit traceability
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#66736D]">Total Realized Revenue:</span>
              <p className="font-mono text-xl font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
                {sales.reduce((sum, s) => sum + s.totalRwf, 0).toLocaleString()} RWF
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#EFF3F1] dark:border-[#173127]">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white">Date</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white">Buyer Company</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white">Material Stream</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white text-right">Volume</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white text-right">Rate</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white text-right">Total (RWF)</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white">Status</th>
                  <th className="py-2.5 px-3.5 text-[11.5px] font-medium text-white text-right">Waybill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {sales.map((s) => (
                  <tr key={s.id} className="odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70">
                    <td className="py-3 px-3.5 font-mono text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                      {new Date(s.completedAt || s.scheduledPickupDate || '').toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-3.5 font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      {s.buyerCompany}
                      <p className="text-[11px] font-normal text-[#7D9188] dark:text-[#9CB2A8]">{s.buyerName}</p>
                    </td>
                    <td className="py-3 px-3.5">
                      <WasteTypeChip type={s.wasteType} size="sm" />
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {s.quantityKg.toLocaleString()} kg
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8]">
                      {s.pricePerKg.toLocaleString()} RWF
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {s.totalRwf.toLocaleString()} RWF
                    </td>
                    <td className="py-3 px-3.5">
                      <Badge tone={s.status === 'completed' ? 'green' : 'amber'} className="capitalize">
                        {s.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => success('Waybill Downloaded', `Generated receipt for ${s.buyerCompany}`)}
                        leftIcon={<Download className="h-3.5 w-3.5" />}
                        className="text-[11px]"
                      >
                        PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Listing Detail Drawer */}
      {selectedListing && (
        <Drawer
          open={Boolean(selectedListing)}
          onClose={() => setSelectedListing(null)}
          title={selectedListing.title}
          subtitle={`Listing ID: ${selectedListing.id}`}
        >
          <div className="space-y-5 text-[13px]">
            {/* Photos carousel */}
            {selectedListing.photos.length > 0 && (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedListing.photos[0]}
                  alt={selectedListing.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <WasteTypeChip type={selectedListing.wasteType} size="md" />
              <Badge
                tone={
                  selectedListing.status === 'active'
                    ? 'green'
                    : selectedListing.status === 'paused'
                    ? 'amber'
                    : 'neutral'
                }
                className="capitalize"
              >
                {selectedListing.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F7F6] p-4 dark:bg-[#0B1411]">
              <div>
                <span className="text-[11px] text-[#66736D]">Available Stock</span>
                <p className="font-mono text-lg font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {Number(selectedListing.availableKg ?? selectedListing.volumeKg ?? 0).toLocaleString()} kg
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D]">Asking Rate</span>
                <p className="font-mono text-lg font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
                  {Number(selectedListing.pricePerKg ?? selectedListing.pricePerKgRwf ?? 0).toLocaleString()} RWF/kg
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D]">Minimum Order</span>
                <p className="font-mono font-semibold">{Number(selectedListing.minOrderKg ?? 0).toLocaleString()} kg</p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D]">Packaging</span>
                <p className="font-semibold">{selectedListing.packaging}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
                Pickup Coordinates &amp; Protocol
              </h4>
              <p className="text-[#66736D] dark:text-[#93A69E]">
                {selectedListing.locationAddress}
              </p>
              {selectedListing.pickupGuidelines && (
                <p className="rounded-lg bg-[#FAFBF9] p-3 text-[12px] text-[#66736D] dark:bg-[#0A1A14]">
                  {selectedListing.pickupGuidelines}
                </p>
              )}
            </div>

            {/* Quick status actions */}
            <div className="flex flex-col gap-2 pt-4 border-t border-[#E6EAE8] dark:border-[#1F2E27]">
              {selectedListing.status === 'active' ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleListingStatus(selectedListing.id, 'paused')}
                  leftIcon={<PauseCircle className="h-4 w-4 text-[#D97706]" />}
                >
                  Pause Listing
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleListingStatus(selectedListing.id, 'active')}
                  leftIcon={<PlayCircle className="h-4 w-4 text-[#0E7A4F]" />}
                >
                  Activate Listing
                </Button>
              )}

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setDeleteConfirmOpen(true)}
                leftIcon={<Trash2 className="h-4 w-4 text-[#DC2626]" />}
                className="text-[#DC2626] hover:bg-[#FDECEC]"
              >
                Delete Listing
              </Button>
            </div>
          </div>
        </Drawer>
      )}

      {/* Delete confirmation modal */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteListing}
        title="Delete Marketplace Listing?"
        description="Are you sure you want to remove this secondary material lot from the active marketplace? Any open buyer inquiries will be archived."
        confirmText="Delete Permanently"
        variant="danger"
      />
    </div>
  );
}
