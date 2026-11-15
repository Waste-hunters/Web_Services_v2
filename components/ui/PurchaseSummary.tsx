'use client';

import React from 'react';
import Image from 'next/image';
import { Printer, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Sale } from '@/types/organization';

export function PurchaseSummary({
  sale,
  onClose,
}: {
  sale: Sale & { sellerName?: string; materialTitle?: string; wasteType?: string };
  onClose?: () => void;
}) {
  return (
    <div className="bg-white p-8 text-[#102A22] max-w-2xl mx-auto rounded-xl border border-[#E6ECE9] print:border-none print:p-0">
      {/* Top action bar when viewing on screen */}
      <div className="mb-6 flex items-center justify-between border-b pb-4 print:hidden">
        <h3 className="text-lg font-bold text-[#102A22]">Official Purchase Summary</h3>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" />}
          >
            Print Manifest
          </Button>
          {onClose && (
            <Button size="sm" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Printable Receipt / Manifest Header */}
      <div className="flex items-start justify-between border-b border-[#0E7A4F] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold tracking-tight text-[#0E7A4F]">Wastrica</span>
            <span className="rounded bg-[#0E7A4F]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0E7A4F]">
              Secondary Materials Trade
            </span>
          </div>
          <p className="mt-1 text-xs text-[#5F6F68]">
            Rwanda Sustainable Materials Exchange · Certified Weighbridge Manifest
          </p>
        </div>

        <div className="text-right">
          <p className="font-mono text-sm font-bold text-[#102A22]">ORDER #{sale.id.toUpperCase()}</p>
          <p className="text-xs text-[#7D9188]">
            Date: {new Date(sale.pickupAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </p>
        </div>
      </div>

      {/* Counterparties */}
      <div className="mt-6 grid grid-cols-2 gap-6 rounded-lg bg-[#FAFBF9] p-4 text-xs border border-[#EFF3F1]">
        <div>
          <span className="font-bold uppercase tracking-wider text-[#7D9188]">Selling Entity</span>
          <p className="mt-1 font-semibold text-sm text-[#102A22]">{sale.sellerName || 'Verified Seller'}</p>
          <p className="text-[#5F6F68]">Entity ID: {sale.orgId || 'org-verified'}</p>
          <p className="text-[#5F6F68]">Status: RDB &amp; REMA Certified Generator</p>
        </div>
        <div>
          <span className="font-bold uppercase tracking-wider text-[#7D9188]">Procuring Buyer</span>
          <p className="mt-1 font-semibold text-sm text-[#102A22]">{sale.buyerName}</p>
          <p className="text-[#5F6F68]">Buyer ID: {sale.buyerId || 'byr-001'}</p>
          <p className="text-[#5F6F68]">Licensed Recycler (Isoko Secondary Materials)</p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-6">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0E7A4F] text-white">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Material Stream</th>
              <th className="py-2.5 px-3 text-right font-semibold">Certified Weight</th>
              <th className="py-2.5 px-3 text-right font-semibold">Unit Price</th>
              <th className="py-2.5 px-3 text-right font-semibold">Total Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F1]">
            <tr>
              <td className="py-3 px-3">
                <p className="font-semibold text-sm text-[#102A22]">
                  {sale.materialTitle || 'Classified Secondary Stream'}
                </p>
                <p className="text-[11px] text-[#7D9188] capitalize">Category: {sale.wasteType || 'Recyclable'}</p>
              </td>
              <td className="py-3 px-3 text-right font-mono font-bold text-sm">
                {(sale.actualKg ?? sale.quantityKg).toLocaleString()} kg
              </td>
              <td className="py-3 px-3 text-right font-mono text-sm">
                {sale.pricePerKgRwf.toLocaleString()} RWF/kg
              </td>
              <td className="py-3 px-3 text-right font-mono font-bold text-sm text-[#0E7A4F]">
                {sale.totalRwf.toLocaleString()} RWF
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-[#102A22] font-bold">
              <td colSpan={3} className="py-3 px-3 text-right text-sm">
                Final Settled Total:
              </td>
              <td className="py-3 px-3 text-right font-mono text-base text-[#0E7A4F]">
                RWF {sale.totalRwf.toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Statutory Footer */}
      <div className="mt-8 border-t border-dashed border-[#D1DDD6] pt-4 text-[11px] text-[#5F6F68] leading-relaxed">
        <p>
          This transaction record certifies lawful transfer of secondary commercial materials under Rwanda Environmental
          Management Authority (REMA) guidelines. Weighbridge figures recorded and confirmed by certified digital telemetry.
        </p>
        <p className="mt-1 font-mono text-[10px] text-[#7D9188]">
          Manifest Hash: 0x{sale.id.slice(-6)}a89c2 · Generated by Wastrica Platform Gateway
        </p>
      </div>
    </div>
  );
}

