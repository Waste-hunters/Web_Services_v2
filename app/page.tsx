'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  FileCheck2,
  Layers,
  Recycle,
  Sparkles,
} from 'lucide-react';

const HERO_STREAMS = [
  {
    id: 'plastic',
    name: 'PET & HDPE Plastic',
    confidence: '94.8%',
    latency: '184 ms',
    tier: 'Edge INT8',
    weight: '42.6 kg',
    fill: 78,
    price: '185 RWF / kg',
    buyer: 'Isoko Recycling Ltd',
    binCode: 'BIN-KIM-0014',
    facility: 'Umutuzo Grand Hotel · Gasabo',
  },
  {
    id: 'organic',
    name: 'Organic & Food Prep',
    confidence: '96.2%',
    latency: '172 ms',
    tier: 'Edge INT8',
    weight: '118.4 kg',
    fill: 84,
    price: '60 RWF / kg',
    buyer: 'Kigali Compost Works',
    binCode: 'BIN-GAS-0008',
    facility: 'Serena Hotel Kigali · Nyarugenge',
  },
  {
    id: 'paper',
    name: 'Paper & Cardboard',
    confidence: '91.5%',
    latency: '196 ms',
    tier: 'Edge INT8',
    weight: '64.0 kg',
    fill: 62,
    price: '120 RWF / kg',
    buyer: 'EcoPaper East Africa',
    binCode: 'BIN-KIC-0021',
    facility: 'Kigali Heights Complex · Gasabo',
  },
  {
    id: 'ewaste',
    name: 'E-Waste & Batteries',
    confidence: '89.4%',
    latency: '340 ms',
    tier: 'Cloud ViT Verified',
    weight: '14.2 kg',
    fill: 45,
    price: '420 RWF / kg',
    buyer: 'EnviroServe Rwanda (REMA Licensed)',
    binCode: 'BIN-NYA-0003',
    facility: 'CHUK University Hospital · Nyarugenge',
  },
];

const CLOSED_LOOP_STAGES = [
  {
    step: '01',
    tag: 'Edge AI + IoT Smart Bins',
    title: 'Classify at the Disposal Point',
    description:
      'Smart bins equipped with Edge AI cameras and load cells identify 7 waste fractions in under 250ms, logging exact weight and fill level automatically.',
    metric: '< 250ms',
    metricLabel: 'Edge inference latency',
    image: '/1.png',
  },
  {
    step: '02',
    tag: 'Fleet & Route Automation',
    title: 'Dispatch Collectors on Demand',
    description:
      'When bin fill levels cross 80%, licensed collection companies receive automated route dispatches, composition previews, and driver manifests.',
    metric: '38% Less',
    metricLabel: 'Unnecessary truck trips',
    image: '/2.png',
  },
  {
    step: '03',
    tag: 'Circular Marketplace',
    title: 'Monetize Segregated Recyclables',
    description:
      'Clean plastic, paper, metal, and organic streams are published directly to RDB-licensed recyclers who bid and purchase in RWF.',
    metric: '185 RWF/kg',
    metricLabel: 'Avg. verified PET value',
    image: '/3.png',
  },
  {
    step: '04',
    tag: 'REMA & District Governance',
    title: 'Automate Statutory Compliance',
    description:
      'Generate audit-ready REMA environmental reports at month end while district officers track sector collection SLAs and household fees.',
    metric: '100%',
    metricLabel: 'Audit-ready REMA logs',
    image: '/2.png',
  },
];

const PORTAL_SHOWCASE = [
  {
    id: 'organization',
    badge: 'Commercial Generators',
    title: 'Organization Portal',
    audience: 'Hotels, Hospitals, Factories, Schools & Offices',
    href: '/organization',
    summary:
      'Monitor station-by-station waste generation, flag AI misclassifications for model retraining, download REMA compliance certificates, and list recyclable batches for sale.',
    kpis: [
      { label: 'Monthly Diversion Rate', value: '74.8%', delta: '+6.2% vs last month' },
      { label: 'Marketplace Revenue', value: 'RWF 482,500', delta: '12 verified batches sold' },
      { label: 'REMA Compliance Status', value: '98.4% Ready', delta: 'Auto-generated Q4 PDF' },
    ],
    highlights: [
      'Real-time telemetry from every Smart Bin on premises',
      'One-click ground-truth dispute reporting to the ML pipeline',
      'Direct RWF offers from certified Rwandan recyclers',
      'Automated monthly REMA statutory environmental filings',
    ],
  },
  {
    id: 'buyer',
    badge: 'Circular Supply Chain',
    title: 'Buyer & Recycler Portal',
    audience: 'RDB-Licensed Recyclers, Composters & E-Waste Processors',
    href: '/buyer',
    summary:
      'Source pre-sorted, AI-verified recyclable feedstock directly from commercial generators across all 30 districts with transparent purity grades and weight manifests.',
    kpis: [
      { label: 'Available Verified Feedstock', value: '18.4 Tons', delta: 'Across 42 active listings' },
      { label: 'Avg. Stream Purity', value: '93.2%', delta: 'AI camera verified at bin' },
      { label: 'Active Purchase Orders', value: '14 Batches', delta: 'Escrow & weighbridge tracked' },
    ],
    highlights: [
      'Filter supply by district, material fraction, and minimum tonnage',
      'REMA E-Waste license gating for hazardous & battery streams',
      'Direct negotiation and pickup scheduling with generators',
      'Full chain-of-custody certificates for recycled output',
    ],
  },
  {
    id: 'company',
    badge: 'Licensed Haulers',
    title: 'Collection Company Portal',
    audience: 'Private Waste Collection & Logistics Operators',
    href: '/company',
    summary:
      'Eliminate blind collection runs. View live bin fill levels before dispatch, assign drivers to high-priority sector routes, and reconcile weighbridge tonnage.',
    kpis: [
      { label: 'Fleet Route Efficiency', value: '94.1%', delta: '11 of 12 routes on SLA' },
      { label: 'Active Collection Trucks', value: '18 Vehicles', delta: 'GPS & manifest synced' },
      { label: 'Monthly Tonnage Hauled', value: '312.6 Tons', delta: '+14% route density' },
    ],
    highlights: [
      'Automated fill-level alerts at 80% and 95% bin capacity',
      'Driver assignment, route sequencing, and completion proof',
      'Sector contract SLA tracking with district authorities',
      'Digital collection manifests shared with facilities',
    ],
  },
  {
    id: 'district',
    badge: 'Local Government',
    title: 'District & Sector Portal',
    audience: 'District Environmental Officers & Sector Administrations',
    href: '/district',
    summary:
      'Oversee commercial and household waste fee payers, assign licensed haulers to sectors, monitor smart bin overflow alerts, and audit sector cleanliness.',
    kpis: [
      { label: 'Sector Fee Compliance', value: '88.7%', delta: 'MTN MoMo & Airtel reconciled' },
      { label: 'Assigned Sector Haulers', value: '6 Companies', delta: '96.2% pickup SLA met' },
      { label: 'Active Smart Bin Zones', value: '42 Zones', delta: 'Zero unresolved overflows' },
    ],
    highlights: [
      'Household & commercial payer registry with mobile money status',
      'Sector-level hauler assignment and schedule enforcement',
      'Real-time overflow and illegal dumping incident alerts',
      'Exportable district performance reports for MININFRA & REMA',
    ],
  },
  {
    id: 'admin',
    badge: 'National Governance',
    title: 'Platform Admin Portal',
    audience: 'Wastrica Operations & National System Administrators',
    href: '/admin',
    summary:
      'Centralized governance across all 30 Rwandan districts: verify collection companies and recyclers, provision district officers, and manage smart bin zones.',
    kpis: [
      { label: 'Districts Connected', value: '30 / 30', delta: 'Nationwide coverage' },
      { label: 'Verified Organizations', value: '156+ Entities', delta: 'Hotels, hospitals & buyers' },
      { label: 'Platform Uptime SLA', value: '99.94%', delta: 'All gateways operational' },
    ],
    highlights: [
      'Role-based provisioning for District, Company, and Buyer accounts',
      'RDB & REMA license verification before marketplace activation',
      'Smart bin hardware registration and sector boundary mapping',
      'Complete immutable audit log of platform governance actions',
    ],
  },
  {
    id: 'developer',
    badge: 'ML & Platform Engineering',
    title: 'Developer & AI Portal',
    audience: 'Machine Learning Engineers & SRE Infrastructure Teams',
    href: '/developer',
    summary:
      'Inspect the 7×7 waste classification confusion matrix, compare Edge INT8 vs. Cloud ViT latency, review facility misclassification disputes, and manage APIs.',
    kpis: [
      { label: 'Field Classification Accuracy', value: '88.6%', delta: '+3.6% above 85% SLA target' },
      { label: 'Edge INT8 Latency (p50)', value: '198 ms', delta: 'p95 at 412 ms (<500ms SLA)' },
      { label: 'Active Model Checkpoint', value: 'v2.4.0-prod', delta: 'MobileNetV3 + ViT-B/16' },
    ],
    highlights: [
      'Live 7×7 waste stream confusion matrix with cell-level telemetry',
      'Human-in-the-loop retraining queue from Organization disputes',
      'Smart bin camera calibration & optical sensor drift detection',
      '90-day uptime monitoring for MTN SMS, Mapbox & Payment APIs',
    ],
  },
];

const AI_PRECISION_STREAMS = [
  { name: 'Organic & Food Compost', accuracy: 90.0, events: '18,420 scans' },
  { name: 'Plastic (PET / HDPE)', accuracy: 87.0, events: '9,310 scans' },
  { name: 'Paper & Corrugated Board', accuracy: 86.5, events: '7,260 scans' },
  { name: 'Glass Cullet', accuracy: 85.0, events: '3,980 scans' },
  { name: 'Scrap Metal & Aluminum', accuracy: 83.0, events: '2,870 scans' },
  { name: 'E-Waste & Lithium Cells', accuracy: 78.0, events: '1,060 scans' },
];

const MARKETPLACE_LISTINGS = [
  {
    stream: 'Clear PET Bottle Flakes',
    generator: 'Kigali Marriott Hotel',
    location: 'Nyarutarama · Gasabo',
    volume: '420 kg / mo',
    purity: '96% AI Verified',
    price: '185 RWF / kg',
    status: '3 Active Offers',
  },
  {
    stream: 'Baled Corrugated Cardboard',
    generator: 'Nyungwe Hypermarket',
    location: 'Kimironko · Gasabo',
    volume: '310 kg / mo',
    purity: '94% AI Verified',
    price: '120 RWF / kg',
    status: '2 Active Offers',
  },
  {
    stream: 'Kitchen Organic Compost Stock',
    generator: 'Serena Hotel Kigali',
    location: 'Kiyovu · Nyarugenge',
    volume: '650 kg / mo',
    purity: '97% AI Verified',
    price: '60 RWF / kg',
    status: '5 Active Offers',
  },
  {
    stream: 'Sorted Aluminum & Ferrous Scrap',
    generator: 'Inyange Agro Processing',
    location: 'Masaka · Kicukiro',
    volume: '290 kg / mo',
    purity: '92% AI Verified',
    price: '310 RWF / kg',
    status: '4 Active Offers',
  },
];

const HOME_PRICING_TIERS = [
  {
    name: 'Basic',
    monthlyPrice: 'RWF 50,000',
    annualPrice: 'RWF 40,000',
    description:
      '1 Smart Bin gateway, automated waste reports, and email alerts for single-site businesses.',
    features: [
      '1 Edge AI Smart Bin device',
      'Real-time waste classification',
      'Monthly REMA summary export',
      'Email fill-level alerts',
    ],
    highlighted: false,
  },
  {
    name: 'Standard',
    monthlyPrice: 'RWF 150,000',
    annualPrice: 'RWF 120,000',
    description:
      'Up to 5 Smart Bins, automated REMA compliance PDFs, SMS alerts, and full Circular Marketplace access.',
    features: [
      'Up to 5 Edge AI Smart Bin devices',
      'Automated REMA compliance certificates',
      'Direct Circular Marketplace selling',
      'MTN MoMo & Airtel SMS alerts',
      'Station-level contamination analytics',
    ],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    monthlyPrice: 'RWF 400,000+',
    annualPrice: 'RWF 320,000+',
    description:
      'Unlimited Smart Bins, multi-site governance, custom webhooks, and dedicated SLA support.',
    features: [
      'Unlimited Smart Bin gateways',
      'Multi-branch & district-wide rollups',
      'REST API & webhook integrations',
      'Dedicated ML calibration & SLA',
      'Custom ERP & weighbridge sync',
    ],
    highlighted: false,
  },
];

const EDITORIAL_ARTICLES = [
  {
    category: 'AI & Telemetry',
    readTime: '4 min read',
    title: 'The New Era of Intelligent Commercial Waste Management',
    excerpt:
      'How sub-250ms Edge AI cameras eliminate manual sorting logs across Kigali hotels, hospitals, and industrial zones.',
    href: '/how-it-works',
  },
  {
    category: 'Circular Economy',
    readTime: '5 min read',
    title: 'How to Build a Facility Recycling System That Actually Works',
    excerpt:
      'Connecting segregated PET, paper, and organic streams directly to RDB-licensed recyclers turns disposal fees into revenue.',
    href: '/about',
  },
  {
    category: 'Regulatory Governance',
    readTime: '3 min read',
    title: 'Why Real-Time Waste Visibility Matters More Than Ever',
    excerpt:
      'Automated chain-of-custody manifests make monthly REMA environmental reporting effortless and audit-ready.',
    href: '/faq',
  },
];

const WHY_WASTRICA_PILLS = [
  {
    pain: 'Manual waste sorting is a mess',
    feature: 'Edge AI (<250ms) Classification',
    pos: 'lg:top-[5%] lg:left-[35%]',
    rotate: 'rotate-[2deg]',
    delay: 0.05,
  },
  {
    pain: 'Where did our hauling budget go?',
    feature: 'Station-Level Cost Analytics',
    pos: 'lg:top-[15%] lg:left-[9%]',
    rotate: '-rotate-[4deg]',
    delay: 0.1,
  },
  {
    pain: 'Are our REMA logs even compliant?',
    feature: '1-Click REMA Compliance PDFs',
    pos: 'lg:top-[35%] lg:left-[2%]',
    rotate: 'rotate-[1deg]',
    delay: 0.15,
  },
  {
    pain: 'Too many disconnected portals',
    feature: '6 Unified Stakeholder Portals',
    pos: 'lg:top-[56%] lg:left-[5%]',
    rotate: 'rotate-[4.5deg]',
    delay: 0.2,
  },
  {
    pain: 'Missed pickups, overflowing bins',
    feature: '80% Ultrasonic Fill Auto-Dispatch',
    pos: 'lg:bottom-[13%] lg:left-[15%]',
    rotate: '-rotate-[2.5deg]',
    delay: 0.25,
  },
  {
    pain: 'Spreadsheets nobody ever updates',
    feature: 'Automated Load-Cell Weight Logs',
    pos: 'lg:bottom-[4%] lg:left-[37%]',
    rotate: '-rotate-[3.5deg]',
    delay: 0.3,
  },
  {
    pain: 'Recyclables lost to landfill',
    feature: 'Direct RWF Circular Marketplace',
    pos: 'lg:bottom-[14%] lg:right-[11%]',
    rotate: 'rotate-[4.5deg]',
    delay: 0.35,
  },
  {
    pain: 'Who keeps weighbridge receipts?',
    feature: 'Digital Chain-of-Custody Ledger',
    pos: 'lg:top-[61%] lg:right-[3%]',
    rotate: 'rotate-[2deg]',
    delay: 0.4,
  },
  {
    pain: 'Our diversion rate never grows',
    feature: 'Verified RDB Recycler Bidding',
    pos: 'lg:top-[40%] lg:right-[6%]',
    rotate: '-rotate-[5deg]',
    delay: 0.45,
  },
  {
    pain: 'Missed household fee collections',
    feature: 'MTN MoMo & Airtel Auto-Receipts',
    pos: 'lg:top-[16%] lg:right-[11%]',
    rotate: 'rotate-[4deg]',
    delay: 0.5,
  },
];

const HOME_FAQS = [
  {
    q: 'How does the Smart Bin classify waste so quickly?',
    a: 'Each Wastrica Smart Bin runs an quantized MobileNetV3 INT8 vision model directly on its edge gateway, classifying waste in ~198ms. If confidence drops below 70%, the frame automatically escalates to our Cloud Vision Transformer (ViT) for secondary verification.',
  },
  {
    q: 'Does Wastrica generate official REMA compliance reports?',
    a: 'Yes. Every classification event, hauler manifest, and recycler transfer is logged with timestamps and weights, allowing facilities to export REMA-formatted environmental compliance PDFs and CSVs in one click.',
  },
  {
    q: 'Who can buy waste on the Wastrica Marketplace?',
    a: 'RDB-registered recyclers, composters, and upcyclers can register on the Buyer Portal. Streams classified as E-Waste or Hazardous are strictly gated to operators holding valid REMA hazardous-handling licenses.',
  },
  {
    q: 'How do households and businesses pay for waste collection?',
    a: 'Through the Wastrica Collect mobile app and Organization Portal using MTN MoMo or Airtel Money, with real-time payment reconciliation visible to both the collection company and sector officers.',
  },
];

export default function HomePage() {
  const [phoneScreen, setPhoneScreen] = useState<'workspace' | 'pickup'>('workspace');
  const [selectedPortalId, setSelectedPortalId] = useState<string>('organization');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const activePortal =
    PORTAL_SHOWCASE.find((p) => p.id === selectedPortalId) ?? PORTAL_SHOWCASE[0];

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-white font-sans text-[#0C221B] overflow-x-hidden selection:bg-[#134A3C] selection:text-white">
          {/* ================================================================
              1. HERO SECTION — EXACT VAYNEX CENTERED ARCH + IPHONE + 4 FLOATING CARDS
             ================================================================ */}
          <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0D4030_0%,#15513E_36%,#3A7865_64%,#CDE0D8_83%,#FFFFFF_98%)] pt-[122px] pb-12 lg:pt-[138px] lg:pb-16">
            {/* Soft radial center spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_26%,rgba(67,148,122,0.36),transparent_70%)]"
            />

            <div className="relative z-10 mx-auto max-w-[1220px] px-6">
              {/* Centered Hero Text Stack */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="relative z-20 mx-auto max-w-[760px] text-center"
              >
                {/* White Pill Eyebrow Badge */}
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#134A3C]" />
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#134A3C]">
                    THE SMARTER WAY TO MANAGE WASTE
                  </span>
                </div>

                {/* 2-Line Headline: Bold Sans + Italic Instrument Serif */}
                <h1 className="mt-6">
                  <span className="block text-[48px] sm:text-[64px] lg:text-[74px] font-bold tracking-[-0.03em] text-white leading-[1.03]">
                    Your Waste,
                  </span>
                  <span
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                    className="font-serif-editorial block text-[54px] sm:text-[72px] lg:text-[84px] italic font-normal text-white leading-[1.02] tracking-[-0.01em]"
                  >
                    Smarter by Design.
                  </span>
                </h1>

                {/* Centered Subheadline */}
                <p className="mx-auto mt-5 max-w-[530px] text-[14.5px] sm:text-[16px] leading-[1.6] text-white/85 font-normal">
                  Wastrica brings waste classification, payments, compliance, and recycling into one
                  intelligent workspace—giving you the clarity to make better decisions every day.
                </p>

                {/* Dual Centered Pill Buttons */}
                <div className="relative z-20 mt-8 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    href="/auth/register"
                    className="rounded-full bg-white px-7 py-3 text-[13.5px] font-semibold text-[#0E4333] shadow-sm transition hover:bg-emerald-50 hover:scale-[1.02]"
                  >
                    Start for Free
                  </Link>
                  <Link
                    href="#features"
                    className="rounded-full border border-white/35 bg-white/15 px-7 py-3 text-[13.5px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25 hover:scale-[1.02]"
                  >
                    Explore Wastrica
                  </Link>
                </div>
              </motion.div>

              {/* Visual Stage: True VAYNEX Circle Anchored Right Below Buttons + 4 Floating Cards + Center iPhone */}
              <div className="relative mx-auto mt-10 sm:mt-12 max-w-[1060px]">
                {/* Signature VAYNEX True Round Circle Dome — Apex touches right behind the bottom of the buttons */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -top-[62px] sm:-top-[68px] h-[940px] w-[940px] sm:h-[1060px] sm:w-[1060px] -translate-x-1/2 rounded-full border border-white/25 bg-[radial-gradient(50%_42%_at_50%_0%,rgba(255,255,255,0.16),transparent_65%)]"
                />

                <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-4">
                  {/* LEFT FLOATING CARDS COLUMN */}
                  <div className="flex flex-col gap-6 lg:col-span-4 lg:pr-2">
                    {/* Top-Left Card: Payment Received */}
                    <motion.div
                      initial={{ opacity: 0, x: -24, y: 10 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.15 }}
                      whileHover={{ y: -3 }}
                      className="mx-auto w-full max-w-[300px] lg:ml-auto lg:mr-0 rounded-[20px] border border-white/65 bg-[#DCECE6]/95 px-5 py-4 shadow-[0_18px_45px_rgba(14,67,51,0.14)] backdrop-blur-md flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C4DFD5] text-[#134A3C]">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 5L5 19M5 19h10M5 19V9" />
                          </svg>
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-[#0C221B] leading-tight">
                            Payment received
                          </div>
                          <div className="text-[11px] text-[#536B62] mt-0.5">
                            From Isoko Recyclers
                          </div>
                        </div>
                      </div>
                      <span className="text-[13.5px] font-bold text-[#134A3C] tabular-nums shrink-0">
                        +RWF 185,000
                      </span>
                    </motion.div>

                    {/* Bottom-Left Card: AI Insight */}
                    <motion.div
                      initial={{ opacity: 0, x: -24, y: 16 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.28 }}
                      whileHover={{ y: -3 }}
                      className="mx-auto w-full max-w-[300px] lg:mr-auto lg:ml-0 lg:mt-10 rounded-[22px] border border-[#E6EFEA] bg-white p-5 shadow-[0_20px_50px_rgba(14,67,51,0.09)]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1C5846] text-white">
                            <Sparkles className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5B7068]">
                            AI INSIGHT
                          </span>
                        </div>
                        <span className="text-[11px] text-[#8FA19A]">Just now</span>
                      </div>
                      <p className="mt-3.5 text-[14.5px] font-medium leading-snug text-[#0C221B]">
                        You diverted 18% more recyclable plastic this month.
                      </p>
                    </motion.div>
                  </div>

                  {/* CENTER COLUMN: IPHONE MOCKUP */}
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.1 }}
                    className="lg:col-span-4 flex justify-center"
                  >
                    <div className="relative w-[312px] sm:w-[326px] rounded-t-[50px] border-[10px] border-b-0 border-[#1A1D1C] bg-white pt-3 px-4 pb-8 shadow-[0_24px_65px_rgba(10,38,29,0.28)] overflow-hidden">
                      {/* Phone Status Bar + Dynamic Island */}
                      <div className="relative flex items-center justify-between px-2 pt-0.5 pb-4">
                        <span className="text-[11px] font-semibold text-[#0C221B]">9:41</span>
                        <div className="mx-auto h-[22px] w-[82px] rounded-full bg-[#0A0C0B]" />
                        <div className="flex items-center gap-1 text-[#0C221B]">
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                          </svg>
                          <div className="h-2.5 w-4 rounded-xs border border-[#0C221B] p-0.5">
                            <div className="h-full w-full bg-[#0C221B]" />
                          </div>
                        </div>
                      </div>

                      {phoneScreen === 'workspace' ? (
                        <div>
                          {/* User Header Row — Directly under Dynamic Island just like VAYNEX */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C5846] text-[11.5px] font-bold text-white">
                                AI
                              </div>
                              <div>
                                <div className="text-[10px] text-[#758A82]">Good morning</div>
                                <div className="text-[13px] font-bold text-[#0C221B]">
                                  Amina Ingabire
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPhoneScreen('pickup')}
                              title="View pickup alert"
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F4] text-[#0C221B]"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                              </svg>
                            </button>
                          </div>

                          {/* Total Balance / Value Card */}
                          <div className="mt-4 rounded-[20px] bg-[#E3EFEA] p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-[#536B62]">Total waste value</span>
                              <span className="rounded-full bg-[#C8E2D8] px-2 py-0.5 text-[9.5px] font-bold text-[#134A3C]">
                                ↗ +12.4%
                              </span>
                            </div>
                            <div className="mt-0.5 text-[24px] font-extrabold tracking-tight text-[#0C221B] tabular-nums">
                              RWF 482,500
                            </div>

                            {/* 11-Bar Mini Chart */}
                            <div className="mt-3 flex h-12 items-end justify-between gap-1.5">
                              {[38, 46, 42, 55, 48, 62, 58, 70, 64, 76, 95].map((h, i) => (
                                <div
                                  key={i}
                                  style={{ height: `${h}%` }}
                                  className={`flex-1 rounded-t-full ${
                                    i === 10 ? 'bg-[#1C5846]' : 'bg-[#C7DDD4]'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* 4 Circular Action Buttons */}
                          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                            {[
                              { label: 'Dispatch', active: true, icon: '↗' },
                              { label: 'Scan Bin', active: false, icon: '↙' },
                              { label: 'Sell Lot', active: false, icon: '+' },
                              { label: 'REMA PDF', active: false, icon: '▤' },
                            ].map((btn) => (
                              <div key={btn.label} className="flex flex-col items-center gap-1">
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold ${
                                    btn.active
                                      ? 'bg-[#1C5846] text-white'
                                      : 'bg-[#F2F6F4] text-[#0C221B]'
                                  }`}
                                >
                                  {btn.icon}
                                </div>
                                <span className="text-[10px] font-medium text-[#5B7068]">
                                  {btn.label}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Recent Activity List */}
                          <div className="mt-5">
                            <div className="flex items-center justify-between mb-2.5">
                              <span className="text-[12px] font-bold text-[#0C221B]">
                                Recent activity
                              </span>
                              <span className="text-[10.5px] font-medium text-[#758A82]">
                                See all
                              </span>
                            </div>

                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between py-1">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E3EFEA] text-[11px] font-bold text-[#134A3C]">
                                    ♻
                                  </div>
                                  <div>
                                    <div className="text-[11.5px] font-semibold text-[#0C221B]">
                                      PET Plastic Batch
                                    </div>
                                    <div className="text-[9.5px] text-[#8FA19A]">
                                      AI Classified · Today
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[11px] font-semibold text-[#0C221B] tabular-nums">
                                  +42.6 kg
                                </span>
                              </div>

                              <div className="flex items-center justify-between py-1">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E3EFEA] text-[11px] font-bold text-[#134A3C]">
                                    ↙
                                  </div>
                                  <div>
                                    <div className="text-[11.5px] font-semibold text-[#0C221B]">
                                      Isoko Recyclers
                                    </div>
                                    <div className="text-[9.5px] text-[#8FA19A]">
                                      Marketplace Payout · Yesterday
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold text-[#1C5846] tabular-nums">
                                  +RWF 185,000
                                </span>
                              </div>

                              <div className="flex items-center justify-between py-1 opacity-55">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F6F4] text-[11px] font-bold text-[#5B7068]">
                                    ✓
                                  </div>
                                  <div>
                                    <div className="text-[11.5px] font-semibold text-[#0C221B]">
                                      COPED Pickup
                                    </div>
                                    <div className="text-[9.5px] text-[#8FA19A]">
                                      Sector Route · Completed
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[11px] font-semibold text-[#5B7068] tabular-nums">
                                  -RWF 15,000
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Second Phone View: "Never Miss a Pickup" from User's Uploaded Image 2 */
                        <div className="rounded-[24px] bg-[#D5D9DC] overflow-hidden pb-5">
                          <div className="relative h-[185px] w-full overflow-hidden rounded-b-[100%] bg-[#0B261F]">
                            <video
                              src="/login-video.mp4"
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="px-5 pt-6 text-center">
                            <h3 className="text-[19px] font-extrabold text-[#063726]">
                              Never Miss a Pickup
                            </h3>
                            <p className="mt-2 text-[11.5px] leading-relaxed text-[#465650]">
                              Get instant alerts when your bin is almost full, overflowing, or
                              needs attention.
                            </p>
                            <div className="mt-4 flex items-center justify-center gap-1">
                              <span className="h-1.5 w-5 rounded-full bg-[#063726]" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#063726]/25" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#063726]/25" />
                            </div>
                            <button
                              type="button"
                              onClick={() => setPhoneScreen('workspace')}
                              className="mt-5 w-full rounded-full bg-[#063726] py-2.5 text-[12px] font-semibold text-white"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Bottom White Dissolve Gradient (matches VAYNEX hero bottom fade) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/85 to-transparent"
                      />
                    </div>
                  </motion.div>

                  {/* RIGHT FLOATING CARDS COLUMN */}
                  <div className="flex flex-col gap-6 lg:col-span-4 lg:pl-2">
                    {/* Top-Right Card: Diversion Goal */}
                    <motion.div
                      initial={{ opacity: 0, x: 24, y: 10 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      whileHover={{ y: -3 }}
                      className="mx-auto w-full max-w-[290px] lg:mr-auto lg:ml-0 rounded-[22px] border border-white/65 bg-[#DCECE6]/95 p-5 shadow-[0_18px_45px_rgba(14,67,51,0.14)] backdrop-blur-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4E685F]">
                          DIVERSION GOAL
                        </span>
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C4DFD5] text-[#134A3C]">
                          <Recycle className="h-3.5 w-3.5" />
                        </div>
                      </div>
                      <div className="mt-1.5 text-[19px] font-bold text-[#0C221B]">
                        Zero-Landfill Q4
                      </div>
                      <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/80">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '75%' }}
                          transition={{ duration: 0.7, delay: 0.35 }}
                          className="h-full rounded-full bg-[#1C5846]"
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[#4E685F] tabular-nums">
                        <span>750 kg of 1,000 kg</span>
                        <span>75%</span>
                      </div>
                    </motion.div>

                    {/* Bottom-Right Card: Collected This Week */}
                    <motion.div
                      initial={{ opacity: 0, x: 24, y: 16 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.32 }}
                      whileHover={{ y: -3 }}
                      className="mx-auto w-full max-w-[290px] lg:ml-auto lg:mr-0 lg:mt-8 rounded-[22px] border border-[#E6EFEA] bg-white p-5 shadow-[0_20px_50px_rgba(14,67,51,0.09)]"
                    >
                      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5B7068]">
                        COLLECTED THIS WEEK
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-[25px] font-extrabold tracking-tight text-[#0C221B] tabular-nums">
                          642.18 kg
                        </span>
                        <span className="rounded-full bg-[#DCECE6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#134A3C]">
                          ↘ -8%
                        </span>
                      </div>

                      {/* 7-Day Mini Bar Chart (M T W T F S S) */}
                      <div className="mt-4 grid grid-cols-7 items-end gap-2 h-14">
                        {[
                          { day: 'M', h: 42, active: false },
                          { day: 'T', h: 58, active: false },
                          { day: 'W', h: 48, active: false },
                          { day: 'T', h: 68, active: false },
                          { day: 'F', h: 52, active: false },
                          { day: 'S', h: 92, active: true },
                          { day: 'S', h: 45, active: false },
                        ].map((bar, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                            <div
                              style={{ height: `${bar.h}%` }}
                              className={`w-full rounded-md ${
                                bar.active ? 'bg-[#346B5C]' : 'bg-[#ECF2EF]'
                              }`}
                            />
                            <span className="text-[9.5px] font-medium text-[#8FA19A]">
                              {bar.day}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              2. WHY WASTRICA — ORBITAL FLOATING PILLS ("Sound familiar?")
             ================================================================ */}
          <section className="relative overflow-hidden bg-white py-20 lg:py-28">
            {/* Soft radial sage-emerald aura in the center */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_42%_at_50%_50%,rgba(19,74,60,0.11)_0%,rgba(220,236,230,0.45)_45%,transparent_75%)]"
            />

            <div className="relative z-10 mx-auto max-w-[1280px] px-6">
              {/* Orbital Stage */}
              <div className="relative flex min-h-[420px] lg:min-h-[600px] flex-col items-center justify-center">
                {/* Center Eyebrow + Heading (Clean, matching reference 1:1) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55 }}
                  className="relative z-20 mx-auto max-w-[560px] text-center my-8 lg:my-0"
                >
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#134A3C]">
                    <span className="h-2 w-2 rounded-full bg-[#134A3C]" />
                    <span>Why Wastrica</span>
                  </div>

                  <h2 className="mt-3 text-[44px] sm:text-[62px] lg:text-[74px] font-bold tracking-[-0.03em] text-[#0C221B] leading-[1.02]">
                    Sound familiar?
                  </h2>
                </motion.div>

                {/* 10 Floating Orbital Pills (360° Ring on Desktop, Wrapped Cloud on Mobile) */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:mt-0 lg:block lg:inset-0 lg:absolute">
                  {WHY_WASTRICA_PILLS.map((pill, idx) => (
                    <motion.div
                      key={pill.pain}
                      initial={{ opacity: 0, y: 16, scale: 0.94 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: pill.delay }}
                      whileHover={{ scale: 1.04, y: -3 }}
                      className={`group lg:absolute ${pill.pos} ${pill.rotate} select-none rounded-full border border-[#D5E3DD] bg-white/95 px-5 py-3 text-[#0C221B] shadow-[0_14px_34px_-8px_rgba(19,74,60,0.12)] backdrop-blur-md transition-all duration-300 hover:border-[#134A3C]/40`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#134A3C] text-[12px] font-bold">
                          {idx % 3 === 0 ? (
                            <Cpu className="h-3.5 w-3.5" />
                          ) : idx % 3 === 1 ? (
                            <Recycle className="h-3.5 w-3.5" />
                          ) : (
                            <FileCheck2 className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                          {pill.pain}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              3. FEATURES SECTION — 5-CARD ASYMMETRIC BENTO (3 TOP + 2 BOTTOM, LIGHT MODE)
             ================================================================ */}
          <section
            id="features"
            className="relative overflow-hidden bg-[radial-gradient(55%_38%_at_50%_0%,rgba(19,74,60,0.09)_0%,rgba(236,242,239,0.45)_45%,#FFFFFF_100%)] py-24 border-t border-[#E4EDE8]"
          >
            <div className="relative z-10 mx-auto max-w-[1160px] px-6">
              {/* Centered Header Block */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
                className="mx-auto max-w-[640px] text-center mb-14"
              >
                <span className="inline-block rounded-full border border-[#134A3C]/20 bg-[#ECF2EF]/90 px-4 py-1 text-[12px] font-medium text-[#134A3C] shadow-2xs">
                  Features
                </span>

                <h2 className="mt-5 text-[40px] sm:text-[50px] lg:text-[56px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0C221B]">
                  What capabilities do
                  <br />
                  we provide?
                </h2>

                <p className="mx-auto mt-4 max-w-[500px] text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#4E635B]">
                  From disposal point to circular marketplace, we follow a clear and structured
                  process to deliver verified, execution-ready results.
                </p>
              </motion.div>

              {/* 5-Card Bento Grid: 3 Cards Top Row (col-span-4) + 2 Cards Bottom Row (col-span-6) */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {[
                  {
                    span: 'lg:col-span-4',
                    title: 'Edge AI Waste Classification',
                    description:
                      'We design sub-250ms computer vision gateways that turn mixed disposal points into clear, accurately sorted waste streams across 7 fractions.',
                    icon: (
                      <svg className="h-6 w-6 text-[#134A3C]" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h16M4 15h16M9 4v16M15 4v16" />
                      </svg>
                    ),
                  },
                  {
                    span: 'lg:col-span-4',
                    title: 'Smart Fleet & Route Dispatch',
                    description:
                      'We build automated, fill-triggered collection workflows using ultrasonic sensors to ensure optimal fleet speed, route density, and zero overflows.',
                    icon: (
                      <svg className="h-6 w-6 text-[#134A3C]" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <rect x="4" y="4" width="6" height="6" rx="1.5" />
                        <rect x="14" y="14" width="6" height="6" rx="1.5" />
                        <circle cx="17" cy="7" r="3" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 14l-2 3 2 3 2-3-2-3z" />
                      </svg>
                    ),
                  },
                  {
                    span: 'lg:col-span-4',
                    title: 'Circular Waste Marketplace',
                    description:
                      'We create transparent trading channels that directly align commercial waste generators with RDB-licensed recyclers across every district.',
                    icon: (
                      <svg className="h-6 w-6 text-[#134A3C]" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.2 4.5L19 9.7l-3.5 3.4.8 4.9L12 15.7 7.7 18l.8-4.9L5 9.7l4.8-2.2L12 3z" />
                      </svg>
                    ),
                  },
                  {
                    span: 'lg:col-span-6',
                    title: 'Automated REMA Compliance',
                    description:
                      'We support facilities and district officers through automated monthly environmental compliance reports and audit-ready manifests without manual overhead.',
                    icon: (
                      <svg className="h-6 w-6 text-[#134A3C]" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 13a8 8 0 0116 0v3a2 2 0 01-2 2h-1a1 1 0 01-1-1v-4a1 1 0 011-1h2M4 13v3a2 2 0 002 2h1a1 1 0 001-1v-4a1 1 0 00-1-1H5" />
                      </svg>
                    ),
                  },
                  {
                    span: 'lg:col-span-6',
                    title: 'Optimization & Fee Reconciliation',
                    description:
                      'We continuously refine collection routes, calibrate edge AI models, and reconcile MTN MoMo & Airtel Money household fees with real-time sector metrics.',
                    icon: (
                      <svg className="h-6 w-6 text-[#134A3C]" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6L3 12l9 6 9-6-9-6z" />
                      </svg>
                    ),
                  },
                ].map((card, idx) => (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: idx * 0.07 }}
                    whileHover={{ y: -4 }}
                    className={`${card.span} group relative overflow-hidden rounded-[20px] border border-[#D4E3DC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F8F5_100%)] p-7 sm:p-8 shadow-[0_12px_32px_-12px_rgba(19,74,60,0.08)] transition-all duration-300 hover:border-[#134A3C]/45 hover:shadow-[0_20px_48px_-14px_rgba(19,74,60,0.16)]`}
                  >
                    {/* Top-right soft radial corner glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#134A3C]/[0.06] blur-2xl transition-opacity group-hover:opacity-100"
                    />

                    {/* Signature Top-Right Decorative Dot-Matrix Pattern (matching reference image) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-5 top-4 h-12 w-24 opacity-35"
                      style={{
                        backgroundImage: 'radial-gradient(#134A3C 1.25px, transparent 1.25px)',
                        backgroundSize: '10px 10px',
                      }}
                    />

                    {/* Top-Left Minimal Line Icon */}
                    <div className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8E2] bg-white shadow-2xs">
                      {card.icon}
                    </div>

                    {/* Title & Description */}
                    <h3 className="relative z-10 mt-7 text-[19px] sm:text-[20px] font-bold tracking-[-0.015em] text-[#0C221B]">
                      {card.title}
                    </h3>
                    <p className="relative z-10 mt-2.5 text-[14px] leading-[1.65] text-[#4E635B]">
                      {card.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================
              4. FOUR-STAGE CLOSED-LOOP PROCESS (2-Column Contained Card + 01–04 Horizontal List)
             ================================================================ */}
          <section className="py-24 bg-[#F6F8F7] border-t border-[#E4EDE8]">
            <div className="mx-auto max-w-[1160px] px-6">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
                className="relative overflow-hidden rounded-[34px] border border-[#D4E3DC] bg-[radial-gradient(60%_70%_at_18%_25%,rgba(19,74,60,0.08)_0%,rgba(244,249,246,0.6)_48%,#FFFFFF_100%)] p-8 sm:p-12 lg:p-16 shadow-[0_24px_65px_-20px_rgba(19,74,60,0.1)]"
              >
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10 items-start">
                  {/* Left Column: Glowing Medallion + Pill + Bold 2-Line Heading + Subtext */}
                  <div className="lg:col-span-5 flex flex-col items-start">
                    {/* Glowing Circular Medallion */}
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#134A3C]/20 bg-[radial-gradient(circle_at_center,rgba(19,74,60,0.18)_0%,rgba(19,74,60,0.04)_65%,transparent_100%)] shadow-[0_0_40px_rgba(19,74,60,0.12)]">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#134A3C] text-white shadow-sm">
                        <Recycle className="h-6 w-6" />
                      </div>
                    </div>

                    {/* Small Pill Badge */}
                    <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#D4E3DC] bg-white px-3.5 py-1 text-[11.5px] font-semibold text-[#134A3C] shadow-2xs">
                      <span className="h-2 w-2 rounded-xs bg-[#134A3C]" />
                      <span>Closed-Loop Process</span>
                    </div>

                    {/* 2-Line Heading */}
                    <h2 className="mt-5 text-[36px] sm:text-[44px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0C221B]">
                      Your waste,
                      <br />
                      tracked end to end.
                    </h2>

                    {/* Supporting Copy */}
                    <p className="mt-4 max-w-[360px] text-[14.5px] leading-[1.65] text-[#4E635B]">
                      We built Wastrica as a closed-loop operating system, not a manual logbook.
                      Every kilogram is classified, routed, traded, and reported automatically.
                    </p>
                  </div>

                  {/* Right Column: 01–04 Horizontal Divider Rows with Right Circular Icon */}
                  <div className="lg:col-span-7 border-t border-[#DCE8E2]">
                    {CLOSED_LOOP_STAGES.map((item, idx) => (
                      <motion.div
                        key={item.step}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: idx * 0.07 }}
                        className="group flex items-start justify-between gap-6 border-b border-[#DCE8E2] py-7 transition-colors hover:bg-[#F3F8F5]/60 px-2 rounded-xl"
                      >
                        <div className="flex items-start gap-6 sm:gap-9">
                          {/* Step Number */}
                          <span className="mt-1 text-[13px] font-bold tracking-wider text-[#134A3C] tabular-nums">
                            {item.step}
                          </span>

                          {/* Title & Description */}
                          <div className="max-w-[430px]">
                            <h3 className="text-[18px] sm:text-[19px] font-bold tracking-[-0.015em] text-[#0C221B] group-hover:text-[#134A3C] transition-colors">
                              {item.title}
                            </h3>
                            <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#4E635B]">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        {/* Right Circular Outlined Icon */}
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CFDFD8] bg-white text-[#134A3C] shadow-2xs transition-all group-hover:border-[#134A3C] group-hover:bg-[#134A3C] group-hover:text-white">
                          {idx === 0 ? (
                            <Cpu className="h-4 w-4" />
                          ) : idx === 1 ? (
                            <Layers className="h-4 w-4" />
                          ) : idx === 2 ? (
                            <Recycle className="h-4 w-4" />
                          ) : (
                            <FileCheck2 className="h-4 w-4" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* ================================================================
              4. INTERACTIVE SIX-PORTAL PRODUCT SHOWCASE (Vaynex Tabbed SaaS Preview)
             ================================================================ */}
          <section id="portals" className="py-24 bg-white border-t border-[#E4EDE8]">
            <div className="mx-auto max-w-[1360px] px-6">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="inline-block px-4 py-1.5 bg-white text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#DCE7E1] mb-4">
                  Unified Role Architecture
                </span>
                <h2 className="text-[36px] md:text-[48px] font-black leading-[1.08] text-[#102A22] tracking-tight mb-4">
                  One ecosystem. Six specialized portals.
                </h2>
                <p className="text-[#5F6F68] text-[16px] leading-relaxed">
                  Every stakeholder in Rwanda&apos;s waste value chain operates from a dedicated,
                  real-time workspace synchronized over a shared data bus.
                </p>
              </div>

              {/* Role Switcher Tabs */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
                {PORTAL_SHOWCASE.map((portal) => {
                  const isSelected = portal.id === activePortal.id;
                  return (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => setSelectedPortalId(portal.id)}
                      className={`rounded-full px-5 py-2.5 text-[13.5px] font-bold transition-all ${
                        isSelected
                          ? 'bg-[#113222] text-white shadow-md scale-[1.02]'
                          : 'bg-white text-[#4A5D55] border border-[#DCE7E1] hover:border-[#113222]/40 hover:text-[#102A22]'
                      }`}
                    >
                      {portal.title}
                    </button>
                  );
                })}
              </div>

              {/* Active Portal Interactive Preview Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePortal.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                  className="rounded-[28px] border border-[#DCE7E1] bg-white p-6 sm:p-10 shadow-[0_20px_60px_-20px_rgba(16,42,34,0.12)]"
                >
                  <div className="grid gap-10 lg:grid-cols-12 items-center">
                    {/* Left Description & Capabilities */}
                    <div className="lg:col-span-6 space-y-5">
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#E6F4EE] px-3.5 py-1 text-[12px] font-bold text-[#0E7A4F]">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{activePortal.badge}</span>
                      </div>

                      <div>
                        <h3 className="text-[28px] sm:text-[34px] font-black text-[#102A22] tracking-tight">
                          {activePortal.title}
                        </h3>
                        <p className="text-[13px] font-bold text-[#0E7A4F] mt-1">
                          Built for: {activePortal.audience}
                        </p>
                      </div>

                      <p className="text-[15px] text-[#4A5D55] leading-relaxed">
                        {activePortal.summary}
                      </p>

                      <ul className="space-y-2.5 pt-1">
                        {activePortal.highlights.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5 text-[13.5px] text-[#102A22]">
                            <CheckCircle2 className="w-4 h-4 text-[#0E7A4F] shrink-0 mt-0.5" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-3 pt-3">
                        <Link
                          href="/auth/login"
                          className="inline-flex items-center gap-2 rounded-full bg-[#113222] px-6 py-3 text-[13.5px] font-bold text-white transition hover:bg-[#0A2317]"
                        >
                          <span>Sign In to {activePortal.title}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          href={activePortal.href}
                          className="inline-flex items-center gap-2 rounded-full border border-[#CEDCD5] bg-white px-5 py-3 text-[13.5px] font-bold text-[#102A22] transition hover:border-[#113222]"
                        >
                          <span>Preview Live Workspace</span>
                        </Link>
                      </div>
                    </div>

                    {/* Right Telemetry Mockup Panel */}
                    <div className="lg:col-span-6">
                      <div className="rounded-2xl border border-[#E4EDE8] bg-[#F8FBF9] p-5 sm:p-6">
                        <div className="flex items-center justify-between border-b border-[#E4EDE8] pb-3.5 mb-5">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#0E7A4F]" />
                            <span className="text-[12.5px] font-bold text-[#102A22]">
                              {activePortal.title} · Live Workspace Snapshot
                            </span>
                          </div>
                          <span className="rounded-md bg-white border border-[#E4EDE8] px-2.5 py-0.5 text-[11px] font-bold text-[#5F6F68]">
                            Synced Real-Time
                          </span>
                        </div>

                        <div className="grid gap-3.5">
                          {activePortal.kpis.map((kpi) => (
                            <div
                              key={kpi.label}
                              className="flex items-center justify-between rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-2xs"
                            >
                              <div>
                                <div className="text-[12px] font-semibold text-[#5F6F68]">
                                  {kpi.label}
                                </div>
                                <div className="text-[22px] font-black text-[#102A22] tracking-tight tabular-nums mt-0.5">
                                  {kpi.value}
                                </div>
                              </div>
                              <span className="rounded-full bg-[#E6F4EE] px-3 py-1 text-[11.5px] font-bold text-[#0E7A4F]">
                                {kpi.delta}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#113222] px-4 py-3 text-white">
                          <span className="text-[12px] font-medium text-white/85">
                            Cross-portal event bus active across all 6 roles
                          </span>
                          <span className="text-[11.5px] font-bold text-emerald-300">
                            &lt; 250ms Sync
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* ================================================================
              4. SINGLE DARK SECTION: AI & HARDWARE INTELLIGENCE SPOTLIGHT
             ================================================================ */}
          <section className="relative overflow-hidden bg-[#061A13] py-24 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.14),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(1,64,46,0.35),transparent_55%)]"
            />

            <div className="relative z-10 mx-auto max-w-[1360px] px-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
                <div>
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 text-emerald-300 text-xs font-bold uppercase tracking-wider rounded-full border border-white/15 mb-4">
                    <Cpu className="w-3.5 h-3.5" />
                    Edge AI & IoT Hardware Architecture
                  </span>
                  <h2 className="text-[36px] md:text-[48px] font-black leading-[1.08] tracking-tight text-white">
                    Inside the Wastrica Smart Bin
                  </h2>
                </div>
                <p className="text-white/70 text-[15.5px] max-w-md leading-relaxed">
                  Dual-tier computer vision paired with industrial ultrasonic and load-cell
                  telemetry, engineered for commercial facilities across East Africa.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Left Column: 7-Stream Field Precision & Dual-Tier Pipeline */}
                <div className="lg:col-span-7 rounded-3xl border border-white/12 bg-white/[0.04] p-6 sm:p-8 backdrop-blur-md flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                      <div>
                        <h3 className="text-[20px] font-bold text-white">
                          Multi-Fraction Computer Vision Fidelity
                        </h3>
                        <p className="text-[13px] text-white/65">
                          Production v2.4.0 field precision benchmarked against 85.0% statutory SLA
                        </p>
                      </div>
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11.5px] font-bold text-emerald-300">
                        88.6% Overall Accuracy
                      </span>
                    </div>

                    <div className="space-y-4">
                      {AI_PRECISION_STREAMS.map((stream) => (
                        <div key={stream.name}>
                          <div className="flex items-center justify-between text-[13px] mb-1.5">
                            <span className="font-semibold text-white/90">{stream.name}</span>
                            <div className="flex items-center gap-3 tabular-nums">
                              <span className="text-[11.5px] text-white/50">{stream.events}</span>
                              <span className="font-bold text-emerald-300">
                                {stream.accuracy.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${stream.accuracy}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.6 }}
                              className="h-full rounded-full bg-gradient-to-r from-[#0E7A4F] to-emerald-400"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/10 pt-6">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        Tier 1 · Edge Gateway
                      </div>
                      <div className="mt-1 text-[16px] font-black text-white">
                        MobileNetV3 INT8
                      </div>
                      <div className="mt-0.5 text-[12px] text-emerald-300">198ms p50 latency</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        Tier 2 · Cloud Fallback
                      </div>
                      <div className="mt-1 text-[16px] font-black text-white">
                        ViT-B/16 Escalation
                      </div>
                      <div className="mt-0.5 text-[12px] text-emerald-300">
                        Triggers if conf &lt; 70%
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        Tier 3 · Human Loop
                      </div>
                      <div className="mt-1 text-[16px] font-black text-white">
                        Facility Verification
                      </div>
                      <div className="mt-0.5 text-[12px] text-emerald-300">
                        Feeds next checkpoint
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Hardware Sensor Suite & Live Environmental Video */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  <div className="relative h-[250px] overflow-hidden rounded-3xl border border-white/15 bg-[#04120D]">
                    <video
                      src="/login-video.mp4"
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04120D] via-transparent to-black/30" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          Environmental Protection
                        </p>
                        <p className="text-[15px] font-bold text-white">
                          Zero-landfill intelligence for cleaner ecosystems
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 rounded-3xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <h3 className="text-[18px] font-bold text-white mb-2">
                        Industrial IoT Sensor Array
                      </h3>
                      <p className="text-[13px] text-white/70 leading-relaxed mb-5">
                        Every Smart Bin combines optical classification with physical mass and
                        volume verification to prevent manifest tampering.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Ultrasonic Radar', val: '±1 cm Fill Precision' },
                        { label: 'Strain Load Cell', val: '±0.1 kg Mass Weighing' },
                        { label: 'Offline Edge Buffer', val: '72-Hr Local Queue' },
                        { label: 'Gateway Uptime', val: '99.88% (4G + Wi-Fi)' },
                      ].map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                        >
                          <div className="text-[11px] text-white/55">{spec.label}</div>
                          <div className="text-[13.5px] font-bold text-white mt-0.5">
                            {spec.val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              5. CIRCULAR WASTE MARKETPLACE & REMA GOVERNANCE SECTION
             ================================================================ */}
          <section className="py-24 bg-white">
            <div className="mx-auto max-w-[1360px] px-6">
              <div className="grid gap-12 lg:grid-cols-12 items-center">
                {/* Left Column: Marketplace Live Feed */}
                <div className="lg:col-span-7">
                  <div className="rounded-3xl border border-[#DCE7E1] bg-[#F7FAF8] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E7A4F]">
                          Live Circular Marketplace
                        </span>
                        <h3 className="text-[22px] font-black text-[#102A22]">
                          Verified Recyclable Feedstock Batches
                        </h3>
                      </div>
                      <Link
                        href="/buyer"
                        className="rounded-full bg-[#113222] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#0A2317]"
                      >
                        Browse All Listings →
                      </Link>
                    </div>

                    <div className="space-y-3">
                      {MARKETPLACE_LISTINGS.map((item) => (
                        <div
                          key={item.stream}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E4EDE8] bg-white p-4 transition hover:border-[#113222]/35 hover:shadow-sm"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[15px] font-bold text-[#102A22]">
                                {item.stream}
                              </span>
                              <span className="rounded-md bg-[#E6F4EE] px-2 py-0.5 text-[11px] font-bold text-[#0E7A4F]">
                                {item.purity}
                              </span>
                            </div>
                            <p className="text-[12.5px] text-[#5F6F68] mt-0.5">
                              {item.generator} · {item.location} ·{' '}
                              <strong className="text-[#102A22]">{item.volume}</strong>
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                            <span className="text-[15px] font-black text-[#113222] tabular-nums">
                              {item.price}
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#0E7A4F]">
                              {item.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Circular Value & REMA Compliance */}
                <div className="lg:col-span-5 space-y-6">
                  <span className="inline-block px-4 py-1.5 bg-[#113222]/10 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#113222]/15">
                    Circular Economy & Compliance
                  </span>

                  <h2 className="text-[34px] sm:text-[42px] font-black leading-[1.1] text-[#102A22] tracking-tight">
                    Turn disposal costs into verified revenue and instant REMA compliance.
                  </h2>

                  <p className="text-[15.5px] text-[#4A5D55] leading-relaxed">
                    Instead of paying to haul mixed waste to Nduba landfill, commercial facilities
                    monetize segregated plastics, paper, metal, and organics while automating
                    environmental audits.
                  </p>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="rounded-2xl border border-[#E4EDE8] bg-[#FAFBF9] p-4">
                      <FileCheck2 className="w-6 h-6 text-[#0E7A4F] mb-2" />
                      <div className="text-[22px] font-black text-[#102A22]">Zero Manual</div>
                      <p className="text-[12.5px] text-[#5F6F68] mt-0.5">
                        Monthly REMA environmental compliance reports generated automatically
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E4EDE8] bg-[#FAFBF9] p-4">
                      <Recycle className="w-6 h-6 text-[#0E7A4F] mb-2" />
                      <div className="text-[22px] font-black text-[#102A22]">Up to 40%</div>
                      <p className="text-[12.5px] text-[#5F6F68] mt-0.5">
                        Reduction in net waste management costs for partner hotels & factories
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      href="#pricing"
                      className="inline-flex items-center gap-2 text-[14px] font-bold text-[#134A3C] hover:text-[#0C221B]"
                    >
                      <span>Compare Basic, Standard & Enterprise Plans</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              7. VAYNEX INTERACTIVE PRICING SECTION (Monthly / Annual Toggle)
             ================================================================ */}
          <section id="pricing" className="py-24 bg-[#F6F8F7] border-t border-[#E4EDE8]">
            <div className="mx-auto max-w-[1320px] px-6">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="inline-block px-4 py-1.5 bg-white text-[#134A3C] text-xs font-bold uppercase tracking-wider rounded-full border border-[#DCE6E1] mb-4">
                  Pricing Plans
                </span>
                <h2 className="text-[36px] md:text-[48px] font-black leading-[1.08] text-[#0C221B] tracking-tight mb-4">
                  Simple, transparent pricing
                </h2>
                <p className="text-[#4E635B] text-[16px] leading-relaxed mb-7">
                  Choose a plan that fits your facility&apos;s Smart Bin deployment and compliance
                  needs.
                </p>

                {/* Monthly / Annual Billing Toggle */}
                <div className="inline-flex items-center gap-1 rounded-full border border-[#DCE6E1] bg-white p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`rounded-full px-5 py-2 text-[13px] font-bold transition-all ${
                      billingCycle === 'monthly'
                        ? 'bg-[#134A3C] text-white'
                        : 'text-[#4E635B] hover:text-[#0C221B]'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-bold transition-all ${
                      billingCycle === 'annual'
                        ? 'bg-[#134A3C] text-white'
                        : 'text-[#4E635B] hover:text-[#0C221B]'
                    }`}
                  >
                    <span>Annual</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                        billingCycle === 'annual'
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-[#ECF2EF] text-[#134A3C]'
                      }`}
                    >
                      Save 20%
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid gap-7 md:grid-cols-3">
                {HOME_PRICING_TIERS.map((tier) => (
                  <motion.div
                    key={tier.name}
                    whileHover={{ y: -4 }}
                    className={`relative flex flex-col justify-between rounded-[28px] border p-8 transition-all ${
                      tier.highlighted
                        ? 'border-[#134A3C] bg-[#134A3C] text-white shadow-[0_24px_60px_-15px_rgba(19,74,60,0.4)]'
                        : 'border-[#DCE6E1] bg-white text-[#0C221B] hover:border-[#134A3C]/40 hover:shadow-lg'
                    }`}
                  >
                    {tier.highlighted && (
                      <span className="absolute -top-3.5 left-8 rounded-full bg-emerald-400 px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#07221A]">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <h3
                        className={`text-[22px] font-black ${
                          tier.highlighted ? 'text-white' : 'text-[#0C221B]'
                        }`}
                      >
                        {tier.name}
                      </h3>
                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span
                          className={`text-[36px] font-black tracking-tight tabular-nums ${
                            tier.highlighted ? 'text-white' : 'text-[#134A3C]'
                          }`}
                        >
                          {billingCycle === 'monthly' ? tier.monthlyPrice : tier.annualPrice}
                        </span>
                        <span
                          className={`text-[13px] font-medium ${
                            tier.highlighted ? 'text-white/70' : 'text-[#758A82]'
                          }`}
                        >
                          / month
                        </span>
                      </div>
                      <p
                        className={`mt-3 text-[13.5px] leading-relaxed ${
                          tier.highlighted ? 'text-white/80' : 'text-[#4E635B]'
                        }`}
                      >
                        {tier.description}
                      </p>

                      <ul className="mt-6 space-y-3 border-t border-current/10 pt-6">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5 text-[13.5px]">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                tier.highlighted ? 'text-emerald-300' : 'text-[#134A3C]'
                              }`}
                            />
                            <span className={tier.highlighted ? 'text-white/90' : 'text-[#0C221B]'}>
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/auth/register"
                      className={`mt-8 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[13.5px] font-bold transition-all ${
                        tier.highlighted
                          ? 'bg-white text-[#134A3C] hover:bg-emerald-50'
                          : 'bg-[#134A3C] text-white hover:bg-[#0D352B]'
                      }`}
                    >
                      <span>Start with {tier.name}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================
              8. PARTNER TESTIMONIALS (Preserved & Refined from Original Template)
             ================================================================ */}
          <section className="py-24 bg-white border-t border-[#E4EDE8]">
            <div className="max-w-[1360px] mx-auto px-6">
              <motion.div
                className="text-center mb-14"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-4 py-1.5 bg-white text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#DCE7E1] mb-4">
                  Partner Testimonials
                </span>
                <h2 className="text-[36px] md:text-[46px] font-black leading-[1.1] text-[#102A22] mb-3 tracking-tight">
                  Trusted by Rwanda&apos;s waste leaders
                </h2>
                <p className="text-[#5F6F68] text-[16px] max-w-2xl mx-auto">
                  Licensed waste collection operators and commercial facilities rely on Wastrica
                  for daily route intelligence and fee reconciliation.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-8">
                <motion.div
                  className="bg-white p-8 rounded-3xl border border-[#DCE7E1] hover:border-[#113222]/50 transition-all hover:shadow-xl"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -4 }}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#113222] to-emerald-600 flex items-center justify-center text-white text-2xl font-black shrink-0 overflow-hidden">
                      <img src="/coped_ceo.png" alt="COPED LTD" className="w-full h-full object-cover rounded-full" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[#102A22] mb-0.5">COPED LTD</h3>
                      <p className="text-sm text-[#5F6F68] font-medium">
                        Licensed Waste Management Partner · Kigali
                      </p>
                    </div>
                  </div>
                  <p className="text-[#2C4239] leading-relaxed mb-6 text-[15px]">
                    &ldquo;Wastrica has transformed how we manage waste collection in Rwanda. Their
                    platform makes it easy to track collections, manage routes, and serve our
                    customers better. The real-time data helps us optimize operations and reduce
                    costs significantly.&rdquo;
                  </p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="w-5 h-5 text-[#113222]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  className="bg-white p-8 rounded-3xl border border-[#DCE7E1] hover:border-[#113222]/50 transition-all hover:shadow-xl"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  whileHover={{ y: -4 }}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-600 to-[#113222] flex items-center justify-center text-white text-2xl font-black shrink-0 overflow-hidden">
                      <img src="/agruni_ceo.png" alt="AGRUNI LTD" className="rounded-full h-10 w-auto object-contain" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[#102A22] mb-0.5">AGRUNI LTD</h3>
                      <p className="text-sm text-[#5F6F68] font-medium">
                        Sector Waste Collection Operator · Kigali
                      </p>
                    </div>
                  </div>
                  <p className="text-[#2C4239] leading-relaxed mb-6 text-[15px]">
                    &ldquo;As a waste collecting company, the mobile app and sector portal from
                    Wastrica help us manage payments collected from households in an efficient,
                    transparent way—preventing conflicts and reducing administrative workload for
                    our area managers.&rdquo;
                  </p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="w-5 h-5 text-[#113222]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================================================================
              9. VAYNEX EDITORIAL / INSIGHTS SECTION ("Wastrica Editorial")
             ================================================================ */}
          <section className="py-24 bg-[#F6F8F7] border-t border-[#E4EDE8]">
            <div className="max-w-[1320px] mx-auto px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                  <span className="inline-block px-4 py-1.5 bg-white text-[#134A3C] text-xs font-bold uppercase tracking-wider rounded-full border border-[#DCE6E1] mb-4">
                    Wastrica Editorial
                  </span>
                  <h2 className="text-[36px] md:text-[46px] font-black leading-[1.08] text-[#0C221B] tracking-tight">
                    Practical ideas on waste intelligence &amp; circular economy
                  </h2>
                </div>
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-2 text-[14px] font-bold text-[#134A3C] hover:text-[#0C221B]"
                >
                  <span>Keep Reading · All Guides</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {EDITORIAL_ARTICLES.map((article, idx) => (
                  <motion.div
                    key={article.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    whileHover={{ y: -4 }}
                    className="group flex flex-col justify-between rounded-3xl border border-[#DCE6E1] bg-white p-7 transition-all hover:border-[#134A3C]/45 hover:shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11.5px] font-bold mb-4">
                        <span className="rounded-full bg-[#ECF2EF] px-3 py-1 text-[#134A3C]">
                          {article.category}
                        </span>
                        <span className="text-[#758A82]">{article.readTime}</span>
                      </div>
                      <h3 className="text-[20px] font-black text-[#0C221B] leading-snug mb-3 group-hover:text-[#134A3C] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-[13.5px] text-[#4E635B] leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    <Link
                      href={article.href}
                      className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#134A3C] group-hover:gap-2.5 transition-all"
                    >
                      <span>Read article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================
              10. STICKY 2-COLUMN FAQ SECTION (Adapted from Vaynex / FAQ Template)
             ================================================================ */}
          <section className="py-24 bg-white border-t border-[#EBF1EE]">
            <div className="max-w-[1260px] mx-auto px-6">
              <div className="grid lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-32">
                  <span className="inline-block px-4 py-1.5 bg-[#113222]/10 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#113222]/15 mb-4">
                    Common Questions
                  </span>
                  <h2 className="text-[36px] md:text-[44px] font-black leading-[1.1] text-[#102A22] mb-4 tracking-tight">
                    Frequently asked questions
                  </h2>
                  <p className="text-[#5F6F68] text-[15.5px] leading-relaxed mb-8">
                    Everything you need to know about deploying Wastrica Smart Bins, automating REMA
                    compliance, and trading on the marketplace.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/faq"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#113222] hover:bg-[#0A2317] text-white text-[13.5px] font-bold rounded-full transition-all"
                    >
                      <span>View All FAQs</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 px-6 py-3 border border-[#CEDCD5] hover:border-[#113222] text-[#102A22] text-[13.5px] font-bold rounded-full transition-all"
                    >
                      <span>Contact Team</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3.5">
                  {HOME_FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={item.q}
                        className="rounded-2xl border border-[#DCE7E1] bg-[#FAFBF9] overflow-hidden transition hover:border-[#113222]/35"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full px-6 py-5 flex items-center justify-between text-left"
                        >
                          <span className="text-[16px] font-bold text-[#102A22] pr-4">
                            {item.q}
                          </span>
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#113222] text-white transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </span>
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="px-6 pb-5 pt-1 text-[14px] text-[#4A5D55] leading-relaxed">
                                {item.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              11. VAYNEX FINAL CONVERSION BANNER ("Put These Ideas Into Practice") & NEWSLETTER FOOTER
             ================================================================ */}
          <section className="py-16 pb-20 bg-white">
            <div className="max-w-[1320px] mx-auto px-6">
              <motion.div
                className="bg-gradient-to-br from-[#134A3C] to-[#08221B] rounded-[32px] p-8 md:p-14 text-white shadow-[0_28px_80px_-20px_rgba(19,74,60,0.45)]"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                {/* Top Conversion Banner: "Put These Ideas Into Practice" */}
                <div className="grid lg:grid-cols-12 gap-8 items-center pb-12 border-b border-white/15">
                  <div className="lg:col-span-7">
                    <span className="inline-block px-3.5 py-1 bg-white/10 text-emerald-300 text-[11px] font-bold uppercase tracking-wider rounded-full mb-4">
                      Put These Ideas Into Practice
                    </span>
                    <h2 className="text-[32px] md:text-[42px] font-black leading-[1.08] tracking-tight mb-3">
                      Start building a cleaner, more accountable waste operation today.
                    </h2>
                    <p className="text-white/75 text-[15px] max-w-xl leading-relaxed">
                      Deploy Wastrica Smart Bins or register your facility to automate REMA
                      compliance and trade verified recyclables across Rwanda.
                    </p>
                  </div>

                  <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3.5">
                    <Link
                      href="/auth/register"
                      className="inline-flex items-center gap-2 px-7 py-4 bg-white text-[#134A3C] hover:bg-emerald-50 text-[14px] font-bold rounded-full transition-all hover:scale-[1.02]"
                    >
                      <span>Start for Free</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/auth/login"
                      className="inline-flex items-center gap-2 px-7 py-4 border border-white/25 bg-white/10 hover:bg-white/15 text-white text-[14px] font-bold rounded-full transition-all"
                    >
                      <span>Portal Sign In</span>
                    </Link>
                  </div>
                </div>

                {/* Middle Newsletter Row: "Smarter waste insights, delivered" */}
                <div className="grid lg:grid-cols-12 gap-6 items-center py-9 border-b border-white/15">
                  <div className="lg:col-span-6">
                    <h3 className="text-[20px] font-bold text-white">
                      Smarter waste insights, delivered
                    </h3>
                    <p className="text-white/70 text-[13.5px] mt-1">
                      Get practical circular-economy ideas, REMA compliance updates, and product
                      releases in your inbox.
                    </p>
                  </div>
                  <div className="lg:col-span-6">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newsletterEmail.trim()) {
                          setNewsletterSubscribed(true);
                          setNewsletterEmail('');
                        }
                      }}
                      className="flex flex-col sm:flex-row gap-2.5"
                    >
                      <input
                        type="email"
                        required
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="Enter your work email"
                        style={{ color: '#FFFFFF' }}
                        className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-[13.5px] text-white placeholder-white/50 outline-none focus:border-emerald-300"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-white px-6 py-3 text-[13.5px] font-bold text-[#134A3C] transition hover:bg-emerald-50"
                      >
                        {newsletterSubscribed ? 'Subscribed ✓' : 'Subscribe'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Bottom 4-Column Footer Navigation */}
                <div className="grid md:grid-cols-5 gap-8 pt-10">
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2.5 mb-3">
                      <Image
                        src="/logo_main.png"
                        alt="Wastrica"
                        width={26}
                        height={26}
                        style={{ width: 'auto', height: 'auto' }}
                        className="brightness-0 invert"
                      />
                      <span className="text-xl font-black text-white tracking-tight">
                        Wastrica
                      </span>
                    </div>
                    <p className="text-white/65 text-[13px] max-w-xs leading-relaxed">
                      AI-powered waste identification, automated REMA compliance reporting, and
                      circular waste marketplace for Rwanda and East Africa.
                    </p>
                    <p className="text-white/45 text-xs mt-4">
                      © 2026 Wastrica. All rights reserved · Kigali, Rwanda.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-white text-sm font-bold mb-3.5">Platform</h3>
                    <ul className="space-y-2">
                      <li>
                        <Link href="/how-it-works" className="text-white/65 hover:text-white text-xs transition-colors">
                          How It Works
                        </Link>
                      </li>
                      <li>
                        <Link href="/pricing" className="text-white/65 hover:text-white text-xs transition-colors">
                          Pricing Plans
                        </Link>
                      </li>
                      <li>
                        <Link href="/download" className="text-white/65 hover:text-white text-xs transition-colors">
                          Wastrica Collect App
                        </Link>
                      </li>
                      <li>
                        <Link href="/about" className="text-white/65 hover:text-white text-xs transition-colors">
                          About Us
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-white text-sm font-bold mb-3.5">Portals</h3>
                    <ul className="space-y-2">
                      <li>
                        <Link href="/auth/login" className="text-white/65 hover:text-white text-xs transition-colors">
                          Organization Portal
                        </Link>
                      </li>
                      <li>
                        <Link href="/auth/login" className="text-white/65 hover:text-white text-xs transition-colors">
                          Buyer & Recycler Portal
                        </Link>
                      </li>
                      <li>
                        <Link href="/auth/login" className="text-white/65 hover:text-white text-xs transition-colors">
                          District & Company Portals
                        </Link>
                      </li>
                      <li>
                        <Link href="/auth/register" className="text-white/65 hover:text-white text-xs transition-colors">
                          Facility Registration
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-white text-sm font-bold mb-3.5">Support & Legal</h3>
                    <ul className="space-y-2">
                      <li>
                        <Link href="/faq" className="text-white/65 hover:text-white text-xs transition-colors">
                          FAQ
                        </Link>
                      </li>
                      <li>
                        <Link href="/contact" className="text-white/65 hover:text-white text-xs transition-colors">
                          Contact & Pilot Request
                        </Link>
                      </li>
                      <li>
                        <Link href="/about" className="text-white/65 hover:text-white text-xs transition-colors">
                          REMA Compliance Policy
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </div>
      </PageTransition>
    </>
  );
}
