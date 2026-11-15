'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Send,
  CornerDownRight,
  Printer,
  Calendar,
  Building2,
  Package,
  Star,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Paperclip,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import {
  listBuyerInquiries,
  getBuyerInquiryThread,
  sendBuyerReply,
  sendBuyerCounterOffer,
  acceptSellerOffer,
  withdrawBuyerInquiry,
  type BuyerInquiryWithDetails,
} from '@/lib/api/buyer/inquiries';
import {
  listBuyerTransactions,
  submitSellerRating,
  type BuyerTransactionWithDetails,
} from '@/lib/api/buyer/transactions';
import { canBuyerCounter, canBuyerAccept, canBuyerWithdraw } from '@/lib/marketplace/rules';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Dialog } from '@/components/ui/Dialog';
import { Drawer } from '@/components/ui/Drawer';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { OfferCard } from '@/components/ui/OfferCard';
import { RatingStars } from '@/components/ui/RatingStars';
import { PurchaseSummary } from '@/components/ui/PurchaseSummary';
import type { Inquiry, InquiryMessage, InquiryStatus, Sale } from '@/types/organization';

export default function BuyerInquiriesPage() {
  const searchParams = useSearchParams();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const buyerId = session?.buyerId ?? 'byr-001';

  const tabParam = searchParams.get('tab') || 'inquiries';
  const [activeMainTab, setActiveMainTab] = useState(tabParam);

  // Inquiries Pane State
  const [inquiries, setInquiries] = useState<BuyerInquiryWithDetails[]>([]);
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(
    searchParams.get('id') || null
  );

  // Active Thread State
  const [activeThread, setActiveThread] = useState<{
    inquiry: Inquiry;
    messages: InquiryMessage[];
    listing?: any;
    seller?: any;
  } | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Counter Dialog State
  const [counterOpen, setCounterOpen] = useState(false);
  const [counterKg, setCounterKg] = useState<number>(1000);
  const [counterPrice, setCounterPrice] = useState<number>(200);
  const [counterDate, setCounterDate] = useState<string>('');
  const [counterWindow, setCounterWindow] = useState('Morning (08:00 - 12:00)');
  const [counterNote, setCounterNote] = useState('');
  const [submittingCounter, setSubmittingCounter] = useState(false);

  // Transactions State
  const [transactions, setTransactions] = useState<BuyerTransactionWithDetails[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<BuyerTransactionWithDetails | null>(null);
  const [printSale, setPrintSale] = useState<BuyerTransactionWithDetails | null>(null);

  // Rating Modal State
  const [ratingSale, setRatingSale] = useState<BuyerTransactionWithDetails | null>(null);
  const [ratingStars, setRatingStars] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Accurate Weight', 'Clean Material']);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const loadInquiries = async () => {
    try {
      const data = await listBuyerInquiries(buyerId, statusFilter);
      setInquiries(data);
      if (!selectedInquiryId && data.length > 0) {
        setSelectedInquiryId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTransactions = async () => {
    try {
      const data = await listBuyerTransactions(buyerId);
      setTransactions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    void loadInquiries();
    void loadTransactions();
  }, [buyerId, statusFilter]);

  // Load Thread when selectedInquiryId changes
  useEffect(() => {
    if (!selectedInquiryId) {
      setActiveThread(null);
      return;
    }
    const fetchThread = async () => {
      setThreadLoading(true);
      try {
        const res = await getBuyerInquiryThread(selectedInquiryId);
        setActiveThread(res);
        setCounterKg(res.inquiry.quantityKg);
        setCounterPrice(res.inquiry.offeredPricePerKgRwf);
        if (res.inquiry.preferredPickupDate) {
          setCounterDate(res.inquiry.preferredPickupDate.split('T')[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setThreadLoading(false);
      }
    };
    void fetchThread();
  }, [selectedInquiryId]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiryId || !replyText.trim()) return;

    setSendingReply(true);
    try {
      await sendBuyerReply(selectedInquiryId, replyText);
      setReplyText('');
      const res = await getBuyerInquiryThread(selectedInquiryId);
      setActiveThread(res);
      void loadInquiries();
      success('Message Sent');
    } catch (err) {
      toastError('Failed to send message');
    } finally {
      setSendingReply(false);
    }
  };

  const handleAcceptTerms = async () => {
    if (!selectedInquiryId) return;
    try {
      await acceptSellerOffer(selectedInquiryId);
      success('Offer Accepted!', 'Order scheduled. You can view it in the Transactions tab.');
      const res = await getBuyerInquiryThread(selectedInquiryId);
      setActiveThread(res);
      void loadInquiries();
      void loadTransactions();
    } catch (err) {
      toastError('Failed to accept offer');
    }
  };

  const handleWithdraw = async () => {
    if (!selectedInquiryId) return;
    try {
      await withdrawBuyerInquiry(selectedInquiryId);
      success('Inquiry Withdrawn');
      const res = await getBuyerInquiryThread(selectedInquiryId);
      setActiveThread(res);
      void loadInquiries();
    } catch (err) {
      toastError('Failed to withdraw');
    }
  };

  const handleOpenCounter = () => {
    if (!activeThread) return;
    setCounterKg(activeThread.inquiry.quantityKg);
    setCounterPrice(activeThread.inquiry.offeredPricePerKgRwf);
    setCounterNote('');
    setCounterOpen(true);
  };

  const handleSubmitCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiryId) return;

    setSubmittingCounter(true);
    try {
      await sendBuyerCounterOffer(selectedInquiryId, {
        quantityKg: Number(counterKg),
        pricePerKgRwf: Number(counterPrice),
        pickupDate: counterDate,
        pickupWindow: counterWindow,
        note: counterNote,
      });

      setCounterOpen(false);
      success('Counter-Offer Transmitted', 'The seller will review your updated volume and price terms.');
      const res = await getBuyerInquiryThread(selectedInquiryId);
      setActiveThread(res);
      void loadInquiries();
    } catch (err) {
      toastError('Submission failed');
    } finally {
      setSubmittingCounter(false);
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingSale) return;

    setSubmittingRating(true);
    try {
      await submitSellerRating(buyerId, ratingSale.id, {
        stars: ratingStars,
        tags: selectedTags,
        comment: ratingComment,
      });

      success('Review Submitted', 'Thank you for rating this verified seller.');
      setRatingSale(null);
      void loadTransactions();
    } catch (err) {
      toastError('Submission failed', err instanceof Error ? err.message : 'Error rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  const filteredInquiries = useMemo(() => {
    let list = inquiries;
    if (inquirySearch.trim()) {
      const q = inquirySearch.toLowerCase().trim();
      list = list.filter(
        (i) =>
          i.sellerName.toLowerCase().includes(q) ||
          i.listingTitle.toLowerCase().includes(q) ||
          i.wasteType.toLowerCase().includes(q)
      );
    }
    return list;
  }, [inquiries, inquirySearch]);

  const AVAILABLE_RATING_TAGS = [
    'Accurate Weight',
    'Clean Material',
    'Fast Loading',
    'Professional Staff',
    'Certified Scales',
    'On-time Access',
  ];

  const threadMessages = useMemo(() => {
    if (!activeThread) return [];
    if (activeThread.messages && activeThread.messages.length > 0) {
      return activeThread.messages;
    }

    const inq = activeThread.inquiry;
    const initialOfferMsg: InquiryMessage = {
      id: `initial-offer-${inq.id}`,
      inquiryId: inq.id,
      from: 'buyer',
      kind: 'offer',
      text: `Hello, we submitted a purchase inquiry to source ${inq.quantityKg.toLocaleString()} kg of ${activeThread.listing?.title || 'material'} at ${inq.offeredPricePerKgRwf.toLocaleString()} RWF/kg.`,
      offer: {
        quantityKg: inq.quantityKg,
        pricePerKgRwf: inq.offeredPricePerKgRwf,
        pickupDate: inq.preferredPickupDate,
        pickupWindow: 'Morning (08:00 - 12:00)',
        transport: 'buyer',
      },
      at: inq.createdAt,
    };

    if (inq.status === 'confirmed') {
      const confirmationMsg: InquiryMessage = {
        id: `confirm-msg-${inq.id}`,
        inquiryId: inq.id,
        from: 'organization',
        kind: 'text',
        text: `Thank you for the inquiry. Commercial terms are agreed at ${inq.offeredPricePerKgRwf.toLocaleString()} RWF/kg. The collection order has been scheduled with digital weighbridge verification.`,
        at: inq.lastActivityAt || inq.createdAt,
      };
      return [initialOfferMsg, confirmationMsg];
    }

    if (inq.status === 'responded') {
      const counterMsg: InquiryMessage = {
        id: `counter-msg-${inq.id}`,
        inquiryId: inq.id,
        from: 'organization',
        kind: 'counter',
        text: `We reviewed your volume requirement. We can supply this verified grade at ${Math.round(inq.offeredPricePerKgRwf * 1.08)} RWF/kg with certified loading dock access.`,
        offer: {
          quantityKg: inq.quantityKg,
          pricePerKgRwf: Math.round(inq.offeredPricePerKgRwf * 1.08),
          pickupDate: inq.preferredPickupDate,
          pickupWindow: 'Morning (08:00 - 12:00)',
          transport: 'buyer',
        },
        at: inq.lastActivityAt || inq.createdAt,
      };
      return [initialOfferMsg, counterMsg];
    }

    return [initialOfferMsg];
  }, [activeThread]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Inquiries &amp; Transactions"
        subtitle="Manage purchase negotiations, counter-offers, and collection orders."
      />

      <Tabs
        value={activeMainTab}
        onChange={setActiveMainTab}
        tabs={[
          { id: 'inquiries', label: `Inquiries & Negotiations (${inquiries.length})` },
          { id: 'transactions', label: `Transactions & Orders (${transactions.length})` },
        ]}
      />

      {/* TAB 1: INQUIRIES 2-PANE WORKSPACE */}
      {activeMainTab === 'inquiries' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 min-h-[640px]">
          {/* Left Pane: Inquiries Inbox (5 cols) */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="p-4 border-b border-[#EFF3F1] dark:border-[#173127] space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7D9188]" />
                <input
                  type="text"
                  placeholder="Search inquiries..."
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  className="w-full rounded-lg border border-[#E6ECE9] bg-[#FAFBF9] py-2 pl-9 pr-3 text-[12.5px] text-[#102A22] placeholder:text-[#7D9188] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap gap-1">
                {(['all', 'pending', 'responded', 'confirmed', 'declined'] as const).map((s) => {
                  const isSelected = statusFilter === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition-all ${
                        isSelected
                          ? 'bg-[#0E7A4F] text-white shadow-sm dark:bg-[#10B981]'
                          : 'bg-[#F5F7F6] text-[#5F6F68] hover:bg-[#E6ECE9] dark:bg-[#152D24] dark:text-[#9CB2A8]'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List of Inquiries */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#EFF3F1] dark:divide-[#173127] max-h-[580px]">
              {filteredInquiries.length === 0 ? (
                <div className="p-8 text-center text-[13px] text-[#7D9188]">
                  No inquiries match your current filter.
                </div>
              ) : (
                filteredInquiries.map((inq) => {
                  const isSelected = inq.id === selectedInquiryId;
                  const totalValueRwf = inq.quantityKg * inq.offeredPricePerKgRwf;

                  return (
                    <div
                      key={inq.id}
                      onClick={() => setSelectedInquiryId(inq.id)}
                      className={`p-3.5 transition-all cursor-pointer relative rounded-xl mx-2 my-1 ${
                        isSelected
                          ? 'bg-[#EBF7F0] ring-1.5 ring-[#10B981]/50 shadow-xs dark:bg-[#102B21] dark:ring-[#10B981]/60'
                          : 'hover:bg-[#FAFBF9] dark:hover:bg-[#122B22]/50'
                      }`}
                    >
                      {/* Row 1: Seller Name & Status */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[13.5px] text-[#102A22] dark:text-[#E8F1ED] truncate">
                          {inq.sellerName}
                        </span>
                        <Badge
                          tone={
                            inq.status === 'confirmed'
                              ? 'green'
                              : inq.status === 'responded'
                              ? 'blue'
                              : inq.status === 'pending'
                              ? 'amber'
                              : 'neutral'
                          }
                          className="capitalize text-[10.5px]"
                        >
                          {inq.status}
                        </Badge>
                      </div>

                      {/* Row 2: Stream Badge, Volume & Unit Price */}
                      <div className="mt-2 flex items-center justify-between text-[12px]">
                        <div className="flex items-center gap-1.5">
                          <WasteTypeChip type={inq.wasteType as any} size="sm" variant="subtle" />
                          <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                            {inq.quantityKg.toLocaleString()} kg
                          </span>
                        </div>
                        <span className="font-mono font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
                          {inq.offeredPricePerKgRwf.toLocaleString()} RWF/kg
                        </span>
                      </div>

                      {/* Row 3: Total Estimated Deal Value & Date */}
                      <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#7D9188]">
                        <span>
                          Total: <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED]">RWF {totalValueRwf.toLocaleString()}</span>
                        </span>
                        <span>
                          {new Date(inq.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Row 4: Message or Context Snippet */}
                      <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                        <p className="line-clamp-1 italic">
                          {inq.lastMessageSnippet}
                        </p>
                        {inq.unreadForBuyer && (
                          <span className="h-2 w-2 rounded-full bg-[#2563EB] shrink-0 ml-2" title="Unread response" />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Pane: Chat Workspace (7 cols) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-7 dark:border-[#1E3A2F] dark:bg-[#0D211A] overflow-hidden min-h-[640px]">
            {activeThread ? (
              <>
                {/* Modern Chat Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF3F1] px-5 py-3.5 bg-white dark:border-[#173127] dark:bg-[#0D211A]">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Seller Avatar with online presence badge */}
                    <div className="relative shrink-0">
                      <div className="h-10 w-10 rounded-full bg-[#01402E] text-white font-bold flex items-center justify-center text-[14px]">
                        {(activeThread.seller?.name || 'S').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#10B981] border-2 border-white dark:border-[#0D211A]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED] truncate">
                          {activeThread.seller?.name || 'Verified Seller'}
                        </h3>
                        <Badge
                          tone={
                            activeThread.inquiry.status === 'confirmed'
                              ? 'green'
                              : activeThread.inquiry.status === 'responded'
                              ? 'blue'
                              : activeThread.inquiry.status === 'pending'
                              ? 'amber'
                              : 'neutral'
                          }
                          className="capitalize text-[10px]"
                        >
                          {activeThread.inquiry.status}
                        </Badge>
                      </div>
                      <p className="text-[11.5px] text-[#7D9188] truncate mt-0.5">
                        {activeThread.listing?.title || 'Material Batch'} · {activeThread.seller?.sector || 'Gasabo'}
                      </p>
                    </div>
                  </div>

                  {/* Actions Header Toolbar */}
                  <div className="flex items-center gap-2">
                    {canBuyerCounter(activeThread.inquiry) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleOpenCounter}
                        leftIcon={<CornerDownRight className="h-3.5 w-3.5" />}
                      >
                        Counter
                      </Button>
                    )}
                    {canBuyerAccept(activeThread.inquiry) && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={handleAcceptTerms}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Accept Terms
                      </Button>
                    )}
                    {canBuyerWithdraw(activeThread.inquiry) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleWithdraw}
                        className="text-[#DC2626] hover:bg-[#FEE2E2]"
                      >
                        Withdraw
                      </Button>
                    )}
                  </div>
                </div>

                {/* Chat Message Canvas */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[480px] bg-[#F8FAF9] dark:bg-[#071711]">
                  {/* Date separator pill */}
                  <div className="flex items-center justify-center my-1">
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#7D9188] shadow-xs border border-[#E6ECE9] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                      {new Date(activeThread.inquiry.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {threadMessages.map((msg) => {
                    const isBuyer = msg.from === 'buyer' || (msg as any).senderRole === 'buyer';
                    const hasOffer = Boolean(msg.offer);

                    if (hasOffer && msg.offer) {
                      return (
                        <div key={msg.id} className="max-w-xl mx-auto my-3">
                          <OfferCard
                            from={msg.from}
                            isCurrentUser={isBuyer}
                            quantityKg={msg.offer.quantityKg}
                            pricePerKgRwf={msg.offer.pricePerKgRwf}
                            pickupDate={msg.offer.pickupDate}
                            pickupWindow={msg.offer.pickupWindow}
                            transport={msg.offer.transport}
                            note={msg.text}
                            at={msg.at || (msg as any).timestamp}
                            status={
                              activeThread.inquiry.status === 'confirmed'
                                ? 'accepted'
                                : activeThread.inquiry.status === 'responded' && !isBuyer
                                ? 'pending'
                                : 'countered'
                            }
                            canAccept={!isBuyer && canBuyerAccept(activeThread.inquiry)}
                            canCounter={!isBuyer && canBuyerCounter(activeThread.inquiry)}
                            onAccept={handleAcceptTerms}
                            onCounter={handleOpenCounter}
                          />
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${isBuyer ? 'justify-end' : 'justify-start'}`}
                      >
                        {/* Avatar on incoming messages */}
                        {!isBuyer && (
                          <div className="h-7 w-7 rounded-full bg-[#E2E8F0] dark:bg-[#1E3A2F] text-[11px] font-bold text-[#334155] dark:text-[#A7F3D0] flex items-center justify-center shrink-0 mb-1">
                            {(activeThread.seller?.name || 'S').charAt(0)}
                          </div>
                        )}

                        <div className={`max-w-[75%] space-y-1 ${isBuyer ? 'items-end' : 'items-start'}`}>
                          {!isBuyer && (
                            <span className="text-[10.5px] font-medium text-[#7D9188] px-1">
                              {activeThread.seller?.name || 'Seller'}
                            </span>
                          )}

                          <div
                            className={`rounded-2xl px-4 py-2.5 text-[13px] shadow-xs ${
                              isBuyer
                                ? 'bg-[#01402E] text-white rounded-br-xs'
                                : 'bg-white text-[#102A22] rounded-bl-xs border border-[#E6ECE9] dark:bg-[#0E231B] dark:text-[#E8F1ED] dark:border-[#1E3A2F]'
                            }`}
                          >
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.text || (msg as any).body}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isBuyer ? 'text-white/70' : 'text-[#7D9188]'
                              }`}
                            >
                              <span>
                                {new Date(msg.at || (msg as any).timestamp).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isBuyer && <CheckCheck className="h-3 w-3 text-[#34D399]" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Suggestion Chips */}
                {activeThread.inquiry.status !== 'declined' && activeThread.inquiry.status !== 'withdrawn' && (
                  <div className="flex items-center gap-1.5 px-4 pt-2.5 bg-white dark:bg-[#0D211A] border-t border-[#EFF3F1] dark:border-[#173127] overflow-x-auto scrollbar-none">
                    <span className="text-[11px] font-medium text-[#7D9188] shrink-0">Quick reply:</span>
                    {[
                      'Confirm pickup date & window',
                      'Request certified scale calibration',
                      'Can we inspect material before loading?',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setReplyText(suggestion)}
                        className="rounded-full bg-[#F4F6F5] hover:bg-[#EAEFEA] px-2.5 py-1 text-[11px] font-medium text-[#2D3E36] dark:bg-[#152D24] dark:text-[#D1E0D9] border border-[#E3ECE7] dark:border-[#1E3A2F] shrink-0 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}

                {/* Chat Composer Input Bar */}
                {activeThread.inquiry.status !== 'declined' && activeThread.inquiry.status !== 'withdrawn' ? (
                  <form
                    onSubmit={handleSendReply}
                    className="flex items-center gap-2 p-3 bg-white dark:bg-[#0D211A]"
                  >
                    <button
                      type="button"
                      onClick={() => success('Attachment', 'Attach certified scale manifest or license (mocked).')}
                      className="rounded-full p-2 text-[#7D9188] hover:text-[#102A22] hover:bg-[#F4F6F5] dark:hover:bg-[#152D24] transition-colors"
                      title="Attach file"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>

                    <input
                      type="text"
                      placeholder="Type your message or discuss terms..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 rounded-full border border-[#E6ECE9] bg-[#FAFBF9] py-2.5 px-4 text-[13px] text-[#102A22] placeholder:text-[#7D9188] focus:border-[#10B981] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                    />

                    <button
                      type="submit"
                      disabled={!replyText.trim() || sendingReply}
                      className="h-9 w-9 rounded-full bg-[#01402E] hover:bg-[#0E7A4F] disabled:opacity-40 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0 shadow-sm"
                      title="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  <div className="border-t border-[#EFF3F1] p-3 text-center text-[12px] text-[#7D9188] bg-[#FAFBF9] dark:border-[#173127] dark:bg-[#081510]">
                    This inquiry thread is closed ({activeThread.inquiry.status}).
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-12 text-center text-[#7D9188]">
                <MessageSquare className="h-10 w-10 text-[#C3DFD4] mb-3" />
                <p className="font-semibold text-base text-[#102A22] dark:text-[#E8F1ED]">
                  Select an inquiry conversation
                </p>
                <p className="text-[13px] mt-1 max-w-xs">
                  Review active discussions, submit counter-offers, or accept seller terms.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TRANSACTIONS & COMPLETED PURCHASES */}
      {activeMainTab === 'transactions' && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div
              className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Order ID</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Material Stream</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Selling Organization</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Weighed Quantity</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Settled Amount</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Collection Date</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Rating</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {transactions.map((tr) => (
                    <tr
                      key={tr.id}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[54px]"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {tr.id.toUpperCase()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] block truncate max-w-[240px]">
                          {tr.materialTitle}
                        </span>
                        <div className="mt-0.5">
                          <WasteTypeChip type={tr.wasteType as any} size="sm" variant="subtle" />
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-medium text-[#102A22] dark:text-[#E8F1ED] block whitespace-nowrap">
                          {tr.sellerName}
                        </span>
                        <span className="text-[11px] text-[#7D9188] block whitespace-nowrap">{tr.sellerSector}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {(tr.actualKg ?? tr.quantityKg).toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#0E7A4F] dark:text-[#6EE7B7] whitespace-nowrap">
                        RWF {tr.totalRwf.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-[#5F6F68] dark:text-[#9CB2A8] font-mono text-[12px] whitespace-nowrap">
                        {new Date(tr.pickupAt).toLocaleDateString(undefined, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <Badge
                          tone={tr.status === 'completed' ? 'green' : 'blue'}
                          className="capitalize text-[10.5px]"
                        >
                          {tr.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {tr.hasBuyerRated ? (
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#F59E0B]">
                            ★ {tr.rating ?? 5}.0
                          </span>
                        ) : tr.status === 'completed' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRatingSale(tr)}
                            className="text-[11px] py-0.5 px-2.5"
                          >
                            Rate Seller
                          </Button>
                        ) : (
                          <span className="text-[11px] text-[#7D9188]">Pending pickup</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPrintSale(tr)}
                            leftIcon={<Printer className="h-3.5 w-3.5" />}
                          >
                            Manifest
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Counter-Offer Dialog */}
      <Dialog
        open={counterOpen}
        onClose={() => setCounterOpen(false)}
        title="Submit Counter-Offer"
        subtitle={`Negotiating with ${activeThread?.seller?.name || 'Seller'}`}
        maxWidth="max-w-md"
        footer={
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="outline" size="md" onClick={() => setCounterOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleSubmitCounter}
              loading={submittingCounter}
            >
              Send Counter-Offer
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitCounter} className="space-y-4 text-[13px]">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Quantity (kg) *"
              type="number"
              value={counterKg}
              onChange={(e) => setCounterKg(Number(e.target.value))}
              required
            />
            <Input
              label="Counter Price (RWF/kg) *"
              type="number"
              value={counterPrice}
              onChange={(e) => setCounterPrice(Number(e.target.value))}
              required
            />
          </div>

          <Input
            label="Proposed Collection Date"
            type="date"
            value={counterDate}
            onChange={(e) => setCounterDate(e.target.value)}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Pickup Time Window
            </label>
            <input
              type="text"
              value={counterWindow}
              onChange={(e) => setCounterWindow(e.target.value)}
              className="w-full rounded-lg border border-[#E6ECE9] bg-white p-2 text-[13px] text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Commercial Rationale
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Volume adjusted to match our standard transport pallet sizing."
              value={counterNote}
              onChange={(e) => setCounterNote(e.target.value)}
              className="w-full rounded-lg border border-[#E6ECE9] p-2 text-[13px] text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
            />
          </div>

          <div className="rounded-lg bg-[#FAFBF9] p-3 text-[12px] border border-[#EFF3F1] dark:border-[#173127] dark:bg-[#081510]">
            <div className="flex items-center justify-between text-[#7D9188] mb-1">
              <span>Calculation</span>
              <span className="font-mono">
                {counterKg.toLocaleString()} kg × {counterPrice.toLocaleString()} RWF/kg
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#EFF3F1] pt-1.5 dark:border-[#173127]">
              <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Revised Order Value</span>
              <span className="font-mono text-base font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
                RWF {(counterKg * counterPrice).toLocaleString()}
              </span>
            </div>
          </div>
        </form>
      </Dialog>

      {/* Seller Rating Dialog */}
      {ratingSale && (
        <Dialog
          open={Boolean(ratingSale)}
          onClose={() => setRatingSale(null)}
          title={`Rate Seller: ${ratingSale.sellerName}`}
          subtitle={`Order #${ratingSale.id.toUpperCase()} · ${ratingSale.materialTitle}`}
          maxWidth="max-w-md"
          footer={
            <div className="flex w-full items-center justify-end gap-2">
              <Button variant="outline" size="md" onClick={() => setRatingSale(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSubmitRating}
                loading={submittingRating}
              >
                Submit Verified Rating
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSubmitRating} className="space-y-4 text-[13px]">
            <div className="text-center py-2">
              <p className="text-xs text-[#7D9188] mb-2">Overall Procurement Experience</p>
              <div className="flex justify-center">
                <RatingStars
                  rating={ratingStars}
                  interactive
                  onChange={setRatingStars}
                  size="lg"
                />
              </div>
              <p className="mt-1 font-mono font-bold text-sm text-[#0E7A4F] dark:text-[#6EE7B7]">
                {ratingStars} of 5 Stars
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Highlight Highlights
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_RATING_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSelectedTags((prev) =>
                          isSelected ? prev.filter((t) => t !== tag) : [...prev, tag]
                        );
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all border ${
                        isSelected
                          ? 'border-[#0E7A4F] bg-[#E6F4EC] text-[#0E7A4F] dark:border-[#10B981] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
                          : 'border-[#E6ECE9] bg-white text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#0D211A]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Feedback / Comments (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Share material quality observations or loading bay access details..."
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                className="w-full rounded-lg border border-[#E6ECE9] p-2.5 text-[13px] text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
              />
            </div>
          </form>
        </Dialog>
      )}

      {/* Printable Purchase Summary Dialog */}
      {printSale && (
        <Dialog
          open={Boolean(printSale)}
          onClose={() => setPrintSale(null)}
          title="Weighbridge Purchase Manifest"
          subtitle={`Manifest ID: ${printSale.id.toUpperCase()}`}
          maxWidth="max-w-3xl"
        >
          <PurchaseSummary sale={printSale} onClose={() => setPrintSale(null)} />
        </Dialog>
      )}
    </div>
  );
}
