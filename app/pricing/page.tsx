'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';

const PRICING_TIERS = [
  {
    tierLabel: 'FREE',
    name: 'Free',
    price: '$0',
    annualPrice: '$0',
    description: 'For getting started.',
    features: [
      '1 Connected Smart Bin',
      'Basic Waste Classification',
      'Monthly REMA Summary Export',
      'Basic Fill Alerts',
      'Secure Operator Dashboard',
    ],
    buttonText: 'Get Started',
    buttonHref: '/auth/register',
    highlighted: false,
  },
  {
    tierLabel: 'PLUS',
    name: 'Plus',
    price: '$8.99',
    annualPrice: '$7.19',
    description: 'For smarter everyday operations.',
    features: [
      'Up to 5 Connected Smart Bins',
      'Advanced Waste Insights',
      'Automated Route Dispatches',
      'Custom SMS & Fill Alerts',
      'Circular Marketplace Access',
      'Wastrica Edge Intelligence',
    ],
    buttonText: 'Start Plus',
    buttonHref: '/auth/register?plan=plus',
    highlighted: false,
  },
  {
    tierLabel: 'PRO',
    name: 'Pro',
    popularBadge: 'MOST POPULAR',
    price: '$19.99',
    annualPrice: '$15.99',
    description: 'For complete enterprise waste control.',
    features: [
      'Everything in Plus',
      'Unlimited Smart Bin Gateways',
      'Verified RDB Recycler Bidding',
      '1-Click REMA Compliance PDFs',
      'Priority 24/7 Operations Support',
      'Custom ERP & Weighbridge Sync',
    ],
    buttonText: 'Go Pro',
    buttonHref: '/auth/register?plan=pro',
    highlighted: true,
  },
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-[#F4F7F5] font-sans text-[#0C221B] selection:bg-[#134A3C] selection:text-white pt-28 sm:pt-36 pb-24">
          <section className="py-8 lg:py-12">
            <div className="max-w-[1240px] mx-auto px-6">
              {/* Centered Heading */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center max-w-2xl mx-auto mb-14 lg:mb-16"
              >
                <div className="inline-block mb-4">
                  <span className="px-4 py-1.5 bg-white text-[#134A3C] text-[11px] font-bold uppercase tracking-[0.14em] rounded-full border border-[#D8E4DE] shadow-2xs">
                    PRICING PLANS
                  </span>
                </div>

                <h1 className="text-[42px] sm:text-[54px] lg:text-[64px] font-bold text-[#0C221B] tracking-[-0.03em] leading-[1.05]">
                  Choose What{' '}
                  <span
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                    className="italic font-normal text-[#0C221B]"
                  >
                    Works for You.
                  </span>
                </h1>

                <p className="mt-4 text-[15px] sm:text-[16.5px] text-[#4E635B] max-w-xl mx-auto leading-relaxed">
                  Start free and unlock more powerful waste intelligence and compliance tools as your needs grow.
                </p>

                {/* Monthly / Annual Billing Toggle */}
                <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-[#D8E4DE] bg-white p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`rounded-full px-5 py-1.5 text-[12.5px] font-bold transition-all ${
                      billingCycle === 'monthly'
                        ? 'bg-[#134A3C] text-white shadow-2xs'
                        : 'text-[#4E635B] hover:text-[#0C221B]'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-[12.5px] font-bold transition-all ${
                      billingCycle === 'annual'
                        ? 'bg-[#134A3C] text-white shadow-2xs'
                        : 'text-[#4E635B] hover:text-[#0C221B]'
                    }`}
                  >
                    <span>Annual</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        billingCycle === 'annual'
                          ? 'bg-emerald-400/25 text-emerald-200'
                          : 'bg-[#ECF2EF] text-[#134A3C]'
                      }`}
                    >
                      Save 20%
                    </span>
                  </button>
                </div>
              </motion.div>

              {/* 3 Pricing Cards Grid */}
              <div className="grid gap-6 md:grid-cols-3 lg:gap-7 items-stretch">
                {PRICING_TIERS.map((tier, idx) => {
                  const isPro = tier.highlighted;
                  const currentPrice = billingCycle === 'monthly' ? tier.price : tier.annualPrice;

                  return (
                    <motion.div
                      key={tier.name}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                      whileHover={{ y: -4 }}
                      className={`relative flex flex-col justify-between rounded-[28px] p-8 lg:p-9 transition-all duration-300 ${
                        isPro
                          ? 'bg-[#124B3B] text-white shadow-[0_24px_55px_-12px_rgba(18,75,59,0.36)]'
                          : 'bg-white border border-[#E1EAE5] text-[#0C221B] shadow-[0_4px_24px_rgba(12,34,27,0.04)] hover:border-[#134A3C]/35 hover:shadow-[0_12px_32px_rgba(12,34,27,0.08)]'
                      }`}
                    >
                      <div>
                        {/* Top Row: Tier Label ("FREE" / "PLUS" / "PRO") + Optional "MOST POPULAR" Badge */}
                        <div className="flex items-center justify-between min-h-[28px]">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-[0.15em] ${
                              isPro ? 'text-[#9FE2D1]' : 'text-[#6B7E76]'
                            }`}
                          >
                            {tier.tierLabel}
                          </span>

                          {tier.popularBadge && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-bold tracking-[0.08em] uppercase text-[#0C2E24] shadow-xs">
                              <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
                                <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
                              </svg>
                              <span>{tier.popularBadge}</span>
                            </span>
                          )}
                        </div>

                        {/* Price Row */}
                        <div className="mt-5 flex items-baseline gap-1.5">
                          <span
                            className={`text-[46px] font-bold tracking-tight tabular-nums leading-none ${
                              isPro ? 'text-white' : 'text-[#0C221B]'
                            }`}
                          >
                            {currentPrice}
                          </span>
                          <span
                            className={`text-[13px] font-normal ${
                              isPro ? 'text-white/70' : 'text-[#6B7E76]'
                            }`}
                          >
                            / month
                          </span>
                        </div>

                        {/* Tagline / Subtitle */}
                        <p
                          className={`mt-2.5 text-[13.5px] font-normal ${
                            isPro ? 'text-white/80' : 'text-[#556961]'
                          }`}
                        >
                          {tier.description}
                        </p>

                        {/* Divider */}
                        <div
                          aria-hidden="true"
                          className={`my-6 h-[1px] w-full ${
                            isPro ? 'bg-white/15' : 'bg-[#E8EFEA]'
                          }`}
                        />

                        {/* Features List */}
                        <ul className="space-y-3.5">
                          {tier.features.map((feat) => (
                            <li key={feat} className="flex items-center gap-3 text-[13.5px]">
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                  isPro
                                    ? 'bg-white/15 text-[#8AE6CC]'
                                    : 'bg-[#E6F0EB] text-[#134A3C]'
                                }`}
                              >
                                <svg
                                  className="h-2.5 w-2.5 stroke-current stroke-[2.5]"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M4.5 12.75l6 6 9-13.5"
                                  />
                                </svg>
                              </span>
                              <span
                                className={`font-medium ${
                                  isPro ? 'text-white/90' : 'text-[#2C3E37]'
                                }`}
                              >
                                {feat}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bottom Button */}
                      <Link
                        href={tier.buttonHref}
                        className={`mt-9 flex w-full items-center justify-center rounded-full py-3 text-[13.5px] font-semibold transition-all ${
                          isPro
                            ? 'bg-white text-[#0F3D30] hover:bg-[#EBF7F2] shadow-sm font-bold'
                            : 'border border-[#D5E2DB] bg-white text-[#0C221B] hover:bg-[#F2F7F4] hover:border-[#134A3C]/30 shadow-2xs'
                        }`}
                      >
                        <span>{tier.buttonText}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* Onboarding Note */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-center text-[#6B7E76] text-[13.5px] mt-14"
              >
                All plans include dedicated onboarding support. Contact us at{' '}
                <a
                  href="mailto:isaprecieux112@gmail.com"
                  className="text-[#134A3C] font-semibold hover:underline"
                >
                  isaprecieux112@gmail.com
                </a>{' '}
                for customized municipal and sector deployment pricing.
              </motion.p>
            </div>
          </section>
        </div>
      </PageTransition>
    </>
  );
}
