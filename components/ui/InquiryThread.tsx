'use client';

import React, { useState } from 'react';
import {
  Send,
  Building2,
  CheckCircle2,
  XCircle,
  Tag,
  Calendar,
  AlertCircle,
  Clock,
  RotateCcw,
} from 'lucide-react';
import type { Inquiry, InquiryMessage, Offer } from '@/types/organization';
import { Button } from './Button';
import { Input } from './Input';
import { Dialog } from './Dialog';

export interface InquiryThreadProps {
  inquiry: Inquiry;
  messages: InquiryMessage[];
  onSendMessage: (body: string) => Promise<void>;
  onAcceptOffer?: (offer: Offer) => Promise<void>;
  onCounterOffer?: (counter: { proposedKg: number; proposedPricePerKg: number; proposedPickupDate?: string }) => Promise<void>;
  onDeclineOffer?: (reason?: string) => Promise<void>;
  className?: string;
}

export function InquiryThread({
  inquiry,
  messages,
  onSendMessage,
  onAcceptOffer,
  onCounterOffer,
  onDeclineOffer,
  className = '',
}: InquiryThreadProps) {
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [counterDialogOpen, setCounterDialogOpen] = useState(false);
  const [counterKg, setCounterKg] = useState(inquiry.offer?.proposedKg ?? 500);
  const [counterPrice, setCounterPrice] = useState(inquiry.offer?.proposedPricePerKg ?? 200);
  const [counterDate, setCounterDate] = useState(inquiry.offer?.proposedPickupDate ?? '');

  const quickReplies = [
    'Offer accepted! When can your truck arrive?',
    'Our minimum order for sorted grade is 500 kg.',
    'Price is firm at listed rate due to clean washing.',
    'Material is baled and ready for pickup today.',
  ];

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!replyText.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSendMessage(replyText.trim());
      setReplyText('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickReply = (text: string) => {
    setReplyText(text);
  };

  const handleApplyCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCounterOffer || submitting) return;
    setSubmitting(true);
    try {
      await onCounterOffer({
        proposedKg: counterKg,
        proposedPricePerKg: counterPrice,
        proposedPickupDate: counterDate || undefined,
      });
      setCounterDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const offer = inquiry.offer;

  return (
    <div className={`flex h-full flex-col overflow-hidden rounded-xl border border-[#E6EAE8] bg-white dark:border-[#1F2E27] dark:bg-[#111C17] ${className}`}>
      {/* Header with Buyer Info */}
      <div className="flex items-center justify-between border-b border-[#E6EAE8] p-4 dark:border-[#1F2E27]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F4EC] text-[#0E7A4F] font-bold text-[14px] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]">
            {inquiry.buyerName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-[14.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                {inquiry.buyerName}
              </h4>
              {inquiry.buyerVerified && (
                <span className="inline-flex items-center gap-1 rounded bg-[#0E7A4F]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0E7A4F] dark:text-[#2DD4A0]">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified Buyer
                </span>
              )}
            </div>
            <p className="flex items-center gap-2 text-[12px] text-[#66736D] dark:text-[#93A69E]">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3 w-3" />
                {inquiry.buyerCompany}
              </span>
              <span>·</span>
              <span>Rating: ★ 4.9</span>
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">
            Regarding listing
          </span>
          <p className="line-clamp-1 max-w-[200px] text-[13px] font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
            {inquiry.listingTitle}
          </p>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((m) => {
          const isOrg = m.senderRole === 'organization';
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isOrg ? 'items-end' : 'items-start'}`}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[#66736D] dark:text-[#93A69E]">
                <span>{m.senderName}</span>
                <span>·</span>
                <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                  isOrg
                    ? 'rounded-br-sm bg-[#0E7A4F] text-white shadow-sm'
                    : 'rounded-bl-sm border border-[#E6EAE8] bg-[#F5F7F6] text-[#0F1B16] dark:border-[#1F2E27] dark:bg-[#0B1411] dark:text-[#E8F1ED]'
                }`}
              >
                {m.body}
              </div>
            </div>
          );
        })}

        {/* Offer Box */}
        {offer && (
          <div className="my-3 rounded-xl border-2 border-[#0E7A4F]/30 bg-[#F7FAF8] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#0E7A4F] dark:text-[#2DD4A0]">
                <Tag className="h-3.5 w-3.5" />
                Official Purchase Offer
              </span>
              <span className="rounded-full bg-[#0E7A4F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0E7A4F] dark:text-[#2DD4A0] capitalize">
                {offer.status}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">Quantity</span>
                <p className="font-mono text-[14px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {offer.proposedKg.toLocaleString()} kg
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">Offered Rate</span>
                <p className="font-mono text-[14px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {offer.proposedPricePerKg.toLocaleString()} RWF/kg
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">Total Offer</span>
                <p className="font-mono text-[15px] font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
                  {Math.round(offer.proposedKg * offer.proposedPricePerKg).toLocaleString()} RWF
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">Pickup Window</span>
                <p className="flex items-center gap-1 text-[12.5px] font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
                  <Calendar className="h-3.5 w-3.5 text-[#66736D]" />
                  {offer.proposedPickupDate || 'Flexible'}
                </p>
              </div>
            </div>

            {/* Negotiation CTA buttons */}
            {offer.status === 'pending' && onAcceptOffer && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6EAE8] pt-3 dark:border-[#1F2E27]">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onAcceptOffer(offer)}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                >
                  Accept Offer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCounterDialogOpen(true)}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Counter-Offer
                </Button>
                {onDeclineOffer && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDeclineOffer('Price below processing cost')}
                    leftIcon={<XCircle className="h-4 w-4 text-[#DC2626]" />}
                    className="text-[#DC2626] hover:bg-[#FDECEC]"
                  >
                    Decline
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Replies Bar */}
      <div className="flex gap-2 overflow-x-auto border-t border-[#E6EAE8] bg-[#FAFBF9] px-4 py-2 text-[11.5px] dark:border-[#1F2E27] dark:bg-[#0A1A14]">
        {quickReplies.map((qr) => (
          <button
            key={qr}
            type="button"
            onClick={() => handleQuickReply(qr)}
            className="shrink-0 rounded-full border border-[#D0D7D4] bg-white px-3 py-1 text-[#475E54] transition-colors hover:border-[#0E7A4F] hover:text-[#0E7A4F] dark:border-[#1F2E27] dark:bg-[#111C17] dark:text-[#A4B8AF] dark:hover:border-[#2DD4A0]"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Reply input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-[#E6EAE8] p-3 dark:border-[#1F2E27]">
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Write your reply or schedule pickup..."
          className="flex-1 rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] px-3.5 py-2 text-[13px] text-[#0F1B16] focus:border-[#0E7A4F] focus:bg-white focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411] dark:text-[#E8F1ED]"
        />
        <Button
          type="submit"
          size="sm"
          variant="primary"
          disabled={!replyText.trim() || submitting}
          leftIcon={<Send className="h-3.5 w-3.5" />}
        >
          Send
        </Button>
      </form>

      {/* Counter Offer Modal */}
      <Dialog
        open={counterDialogOpen}
        onClose={() => setCounterDialogOpen(false)}
        title="Propose Counter-Offer"
        subtitle={`Negotiate terms with ${inquiry.buyerCompany}`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCounterDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleApplyCounter} loading={submitting}>
              Submit Counter-Offer
            </Button>
          </div>
        }
      >
        <form onSubmit={handleApplyCounter} className="space-y-4">
          <Input
            label="Counter Quantity (kg)"
            type="number"
            min={1}
            value={counterKg}
            onChange={(e) => setCounterKg(Number(e.target.value))}
          />
          <Input
            label="Counter Price per kg (RWF)"
            type="number"
            min={1}
            value={counterPrice}
            onChange={(e) => setCounterPrice(Number(e.target.value))}
          />
          <Input
            label="Preferred Pickup Date"
            type="date"
            value={counterDate}
            onChange={(e) => setCounterDate(e.target.value)}
          />
          <div className="rounded-lg bg-[#F5F7F6] p-3 text-[12.5px] dark:bg-[#0B1411]">
            <span className="text-[#66736D] dark:text-[#93A69E]">New Total Counter Value:</span>{' '}
            <strong className="font-mono text-[14px] text-[#0E7A4F] dark:text-[#2DD4A0]">
              {Math.round(counterKg * counterPrice).toLocaleString()} RWF
            </strong>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

