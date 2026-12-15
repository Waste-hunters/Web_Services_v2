"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import { backend } from "@/lib/backend/client";
import { useToast } from "@/providers/ToastProvider";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  FileCheck2,
  Layers,
  Mail,
  MapPin,
  Phone,
  Recycle,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
} from "lucide-react";

// Clean, Elegantly-Calibrated Diagonal Technical Blueprint Grid with Subtle Intersecting Dots
const DIAGONAL_GRID_BG = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 20 L20 0 L40 20 L20 40 Z' fill='none' stroke='%23134A3C' stroke-width='0.65' stroke-opacity='0.075'/%3E%3Ccircle cx='20' cy='20' r='1.35' fill='%23134A3C' fill-opacity='0.17'/%3E%3Ccircle cx='0' cy='0' r='1.35' fill='%23134A3C' fill-opacity='0.17'/%3E%3Ccircle cx='40' cy='0' r='1.35' fill='%23134A3C' fill-opacity='0.17'/%3E%3Ccircle cx='0' cy='40' r='1.35' fill='%23134A3C' fill-opacity='0.17'/%3E%3Ccircle cx='40' cy='40' r='1.35' fill='%23134A3C' fill-opacity='0.17'/%3E%3C/svg%3E")`;

function DiagonalTechnicalGridOverlay({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: DIAGONAL_GRID_BG,
        backgroundSize: "40px 40px",
        backgroundRepeat: "repeat",
      }}
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}

const HERO_STREAMS = [
  {
    id: "plastic",
    name: "PET & HDPE Plastic",
    confidence: "94.8%",
    latency: "184 ms",
    tier: "Edge INT8",
    weight: "42.6 kg",
    fill: 78,
    price: "185 RWF / kg",
    buyer: "Isoko Recycling Ltd",
    binCode: "BIN-KIM-0014",
    facility: "Umutuzo Grand Hotel · Gasabo",
  },
  {
    id: "organic",
    name: "Organic & Food Prep",
    confidence: "96.2%",
    latency: "172 ms",
    tier: "Edge INT8",
    weight: "118.4 kg",
    fill: 84,
    price: "60 RWF / kg",
    buyer: "Kigali Compost Works",
    binCode: "BIN-GAS-0008",
    facility: "Serena Hotel Kigali · Nyarugenge",
  },
  {
    id: "paper",
    name: "Paper & Cardboard",
    confidence: "91.5%",
    latency: "196 ms",
    tier: "Edge INT8",
    weight: "64.0 kg",
    fill: 62,
    price: "120 RWF / kg",
    buyer: "EcoPaper East Africa",
    binCode: "BIN-KIC-0021",
    facility: "Kigali Heights Complex · Gasabo",
  },
  {
    id: "ewaste",
    name: "E-Waste & Batteries",
    confidence: "89.4%",
    latency: "340 ms",
    tier: "Cloud ViT Verified",
    weight: "14.2 kg",
    fill: 45,
    price: "420 RWF / kg",
    buyer: "EnviroServe Rwanda (REMA Licensed)",
    binCode: "BIN-NYA-0003",
    facility: "CHUK University Hospital · Nyarugenge",
  },
];

const CLOSED_LOOP_STAGES = [
  {
    step: "01",
    tag: "Edge AI + IoT Smart Bins",
    title: "Classify at the Disposal Point",
    description:
      "Smart bins equipped with Edge AI cameras and load cells identify 7 waste fractions in under 250ms, logging exact weight and fill level automatically.",
    metric: "< 250ms",
    metricLabel: "Edge inference latency",
    image: "/1.png",
  },
  {
    step: "02",
    tag: "Fleet & Route Automation",
    title: "Dispatch Collectors on Demand",
    description:
      "When bin fill levels cross 80%, licensed collection companies receive automated route dispatches, composition previews, and driver manifests.",
    metric: "38% Less",
    metricLabel: "Unnecessary truck trips",
    image: "/2.png",
  },
  {
    step: "03",
    tag: "Circular Marketplace",
    title: "Monetize Segregated Recyclables",
    description:
      "Clean plastic, paper, metal, and organic streams are published directly to RDB-licensed recyclers who bid and purchase in RWF.",
    metric: "185 RWF/kg",
    metricLabel: "Avg. verified PET value",
    image: "/3.png",
  },
  {
    step: "04",
    tag: "REMA & District Governance",
    title: "Automate Statutory Compliance",
    description:
      "Generate audit-ready REMA environmental reports at month end while district officers track sector collection SLAs and household fees.",
    metric: "100%",
    metricLabel: "Audit-ready REMA logs",
    image: "/2.png",
  },
];

const HOME_PRICING_TIERS = [
  {
    tierLabel: "FREE",
    name: "Free",
    price: "$0",
    annualPrice: "$0",
    description: "For getting started.",
    features: [
      "1 Connected Smart Bin",
      "Basic Waste Classification",
      "Monthly REMA Summary Export",
      "Basic Fill Alerts",
      "Secure Operator Dashboard",
    ],
    buttonText: "Get Started",
    buttonHref: "/register",
    highlighted: false,
  },
  {
    tierLabel: "PLUS",
    name: "Plus",
    price: "$8.99",
    annualPrice: "$7.19",
    description: "For smarter everyday operations.",
    features: [
      "Up to 5 Connected Smart Bins",
      "Advanced Waste Insights",
      "Automated Route Dispatches",
      "Custom SMS & Fill Alerts",
      "Circular Marketplace Access",
      "Wastenet Edge Intelligence",
    ],
    buttonText: "Start Plus",
    buttonHref: "/register?plan=plus",
    highlighted: false,
  },
  {
    tierLabel: "PRO",
    name: "Pro",
    popularBadge: "MOST POPULAR",
    price: "$19.99",
    annualPrice: "$15.99",
    description: "For complete enterprise waste control.",
    features: [
      "Everything in Plus",
      "Unlimited Smart Bin Gateways",
      "Verified RDB Recycler Bidding",
      "1-Click REMA Compliance PDFs",
      "Priority 24/7 Operations Support",
      "Custom ERP & Weighbridge Sync",
    ],
    buttonText: "Go Pro",
    buttonHref: "/register?plan=pro",
    highlighted: true,
  },
];

const WHY_WASTENET_PILLS = [
  {
    pain: "Manual waste sorting is a mess",
    feature: "Edge AI (<250ms) Classification",
    pos: "lg:top-[5%] lg:left-[35%]",
    rotate: "rotate-[2deg]",
    delay: 0.05,
  },
  {
    pain: "Where did our hauling budget go?",
    feature: "Station-Level Cost Analytics",
    pos: "lg:top-[15%] lg:left-[9%]",
    rotate: "-rotate-[4deg]",
    delay: 0.1,
  },
  {
    pain: "Are our REMA logs even compliant?",
    feature: "1-Click REMA Compliance PDFs",
    pos: "lg:top-[35%] lg:left-[2%]",
    rotate: "rotate-[1deg]",
    delay: 0.15,
  },
  {
    pain: "Too many disconnected portals",
    feature: "6 Unified Stakeholder Portals",
    pos: "lg:top-[56%] lg:left-[5%]",
    rotate: "rotate-[4.5deg]",
    delay: 0.2,
  },
  {
    pain: "Missed pickups, overflowing bins",
    feature: "80% Ultrasonic Fill Auto-Dispatch",
    pos: "lg:bottom-[13%] lg:left-[15%]",
    rotate: "-rotate-[2.5deg]",
    delay: 0.25,
  },
  {
    pain: "Spreadsheets nobody ever updates",
    feature: "Automated Load-Cell Weight Logs",
    pos: "lg:bottom-[4%] lg:left-[37%]",
    rotate: "-rotate-[3.5deg]",
    delay: 0.3,
  },
  {
    pain: "Recyclables lost to landfill",
    feature: "Direct RWF Circular Marketplace",
    pos: "lg:bottom-[14%] lg:right-[11%]",
    rotate: "rotate-[4.5deg]",
    delay: 0.35,
  },
  {
    pain: "Who keeps weighbridge receipts?",
    feature: "Digital Chain-of-Custody Ledger",
    pos: "lg:top-[61%] lg:right-[3%]",
    rotate: "rotate-[2deg]",
    delay: 0.4,
  },
  {
    pain: "Our diversion rate never grows",
    feature: "Verified RDB Recycler Bidding",
    pos: "lg:top-[40%] lg:right-[6%]",
    rotate: "-rotate-[5deg]",
    delay: 0.45,
  },
  {
    pain: "Missed household fee collections",
    feature: "MTN MoMo & Airtel Auto-Receipts",
    pos: "lg:top-[16%] lg:right-[11%]",
    rotate: "rotate-[4deg]",
    delay: 0.5,
  },
];

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  handle: string;
  avatar?: string;
  initials: string;
  widthClass: string;
  /**
   * false = Genuine verified partner testimonial & photo from original Wastenet landing page.
   * true  = Ecosystem stakeholder slot derived from existing Wastenet project seed data (lib/mock/buyerSeed.ts);
   *         replace with additional live customer quotes as they are collected.
   */
  requiresLiveQuoteReplacement?: boolean;
}

const TESTIMONIAL_WALL_ROW_1: TestimonialItem[] = [
  {
    id: "kigali-heights",
    quote:
      "Automated 80% fill alerts keep our loading bay spotless. Every pickup is logged automatically without a single manual spreadsheet.",
    name: "Emmanuel Gasana",
    handle: "@kigali_heights",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "EG",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
  {
    id: "coped-ltd",
    quote:
      "Wastenet transformed how we track collections and manage routes in Rwanda. Our daily fleet operations are faster and far more cost-effective.",
    name: "COPED LTD",
    handle: "@coped_rwanda",
    avatar: "/coped_ceo.png",
    initials: "CP",
    widthClass: "w-[340px] sm:w-[385px] shrink-0",
    requiresLiveQuoteReplacement: false,
  },
  {
    id: "isoko-recycling",
    quote:
      "Every recyclable batch arrives with AI-verified purity grades. The smart bin weights match our facility scales every single time.",
    name: "Jean Paul Nkurunziza",
    handle: "@isoko_recycling",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "JN",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
  {
    id: "king-faisal",
    quote:
      "One-click REMA compliance reports replaced days of manual paperwork. Our hospital environmental audits are now effortless.",
    name: "Dr. Sandrine Mukamana",
    handle: "@king_faisal_rw",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "SM",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
];

const TESTIMONIAL_WALL_ROW_2: TestimonialItem[] = [
  {
    id: "umutuzo-hotel",
    quote:
      "Smart bins helped our hotel kitchens separate organics from clean PET—turning monthly hauling costs into steady recycling revenue.",
    name: "Amina Ingabire",
    handle: "@umutuzo_hotel",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "AI",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
  {
    id: "agruni-ltd",
    quote:
      "The mobile app makes household fee collection completely transparent. It prevented payment disputes and cut our admin workload in half.",
    name: "AGRUNI LTD",
    handle: "@agruni_kigali",
    avatar: "/agruni_ceo.png",
    initials: "AG",
    widthClass: "w-[340px] sm:w-[385px] shrink-0",
    requiresLiveQuoteReplacement: false,
  },
  {
    id: "inyange-industries",
    quote:
      "Listing our food-grade HDPE scrap on the Wastenet Marketplace connected our Masaka plant with licensed recyclers in record time.",
    name: "Chantal Uwase",
    handle: "@inyange_masaka",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "CU",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
  {
    id: "bralirwa-brewery",
    quote:
      "Real-time glass and packaging telemetry across our weighbridge gives our team complete diversion visibility right from day one.",
    name: "Claude Hakizimana",
    handle: "@bralirwa_rw",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=80",
    initials: "CH",
    widthClass: "w-[330px] sm:w-[370px] shrink-0",
    requiresLiveQuoteReplacement: true,
  },
];

const HOME_FAQS = [
  {
    q: "How does the Smart Bin classify waste so quickly?",
    a: "Each Wastenet Smart Bin runs an quantized MobileNetV3 INT8 vision model directly on its edge gateway, classifying waste in ~198ms. If confidence drops below 70%, the frame automatically escalates to our Cloud Vision Transformer (ViT) for secondary verification.",
  },
  {
    q: "Does Wastenet generate official REMA compliance reports?",
    a: "Yes. Every classification event, hauler manifest, and recycler transfer is logged with timestamps and weights, allowing facilities to export REMA-formatted environmental compliance PDFs and CSVs in one click.",
  },
  {
    q: "Who can buy waste on the Wastenet Marketplace?",
    a: "RDB-registered recyclers, composters, and upcyclers can register on the Buyer Portal. Streams classified as E-Waste or Hazardous are strictly gated to operators holding valid REMA hazardous-handling licenses.",
  },
  {
    q: "How do households and businesses pay for waste collection?",
    a: "Through the Wastenet Collect mobile app and Organization Portal using MTN MoMo or Airtel Money, with real-time payment reconciliation visible to both the collection company and sector officers.",
  },
  {
    q: "Can existing bins and dumpsters be retrofitted with Wastenet sensors?",
    a: "Yes. Our modular Edge Gateway and ultrasonic fill telemetry pucks mount to standard commercial wheeled bins, underground skips, and compactors within 15 minutes, requiring zero structural modifications or external power wiring.",
  },
  {
    q: "How does automated route dispatch work for collection fleets?",
    a: "When smart bins cross the 80% fill threshold or scheduled pickup windows arrive, Wastenet dynamically generates optimized turn-by-turn collection manifests in the Hauler App, cutting unnecessary truck trips by up to 38%.",
  },
  {
    q: "What connectivity is supported in remote or underground loading bays?",
    a: "Wastenet IoT gateways support multi-carrier cellular (4G/LTE-M) with automatic fallback and offline store-and-forward. Even in basement loading docks without signal, bins log up to 14 days of events and sync immediately upon reconnecting.",
  },
];

function OurProcess3DSection() {
  const containerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth spring interpolation for forward & backward scroll
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 28,
    restDelta: 0.001,
  });

  // Center Intro Heading ("How Wastenet Works?") — starts front-and-center, recedes cleanly before Card 1 locks in
  const introOpacity = useTransform(smoothProgress, [0, 0.06, 0.16], [1, 1, 0]);
  const introScale = useTransform(
    smoothProgress,
    [0, 0.06, 0.16],
    [1, 1, 0.86],
  );
  const introY = useTransform(smoothProgress, [0, 0.06, 0.16], [0, 0, -48]);

  // Bottom progress bar visibility
  const stageChromeOpacity = useTransform(
    smoothProgress,
    [0.12, 0.2, 0.94, 1],
    [0, 1, 1, 0.9],
  );

  // ==========================================================================
  // DISCRETE 3D STACKING CHOREOGRAPHY (NO PLANE INTERSECTION, 100% OPAQUE CARDS)
  // Each card enters with 3D perspective, settles front-and-center at y = +38px,
  // and then tucks discreetly upward into its own stacked tier (-24px, -74px, -118px)
  // so only its top header strip (icon + step number) peeks out behind the active card.
  // ==========================================================================

  // Card 1 (zIndex: 10)
  const c1X = useTransform(
    smoothProgress,
    [0, 0.07, 0.22, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [-340, -340, 0, 0, -14, -14, -16, -16, -20, -20],
  );
  const c1Y = useTransform(
    smoothProgress,
    [0, 0.07, 0.22, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [220, 220, 38, 38, -24, -24, -74, -74, -118, -118],
  );
  const c1Scale = useTransform(
    smoothProgress,
    [0, 0.07, 0.22, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [0.9, 0.9, 1, 1, 0.95, 0.95, 0.9, 0.9, 0.85, 0.85],
  );
  const c1RotateZ = useTransform(
    smoothProgress,
    [0, 0.07, 0.22, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [-9, -9, -1.4, -1.4, -2.6, -2.6, -3.2, -3.2, -3.8, -3.8],
  );
  const c1Opacity = useTransform(
    smoothProgress,
    [0, 0.07, 0.14, 1],
    [0, 0, 1, 1],
  );
  const c1Filter = useTransform(
    smoothProgress,
    [0, 0.28, 0.46, 0.68, 0.9],
    [
      "brightness(1)",
      "brightness(1)",
      "brightness(0.975)",
      "brightness(0.95)",
      "brightness(0.925)",
    ],
  );

  // Card 2 (zIndex: 20) — Sweeps in from the right over Card 1
  const c2X = useTransform(
    smoothProgress,
    [0, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [420, 420, 0, 0, 14, 14, -10, -10],
  );
  const c2Y = useTransform(
    smoothProgress,
    [0, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [140, 140, 38, 38, -24, -24, -74, -74],
  );
  const c2Scale = useTransform(
    smoothProgress,
    [0, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [0.9, 0.9, 1, 1, 0.95, 0.95, 0.9, 0.9],
  );
  const c2RotateZ = useTransform(
    smoothProgress,
    [0, 0.28, 0.46, 0.52, 0.68, 0.74, 0.9, 1],
    [8, 8, 1.4, 1.4, 2.2, 2.2, 2.8, 2.8],
  );
  const c2Opacity = useTransform(
    smoothProgress,
    [0, 0.28, 0.34, 1],
    [0, 0, 1, 1],
  );
  const c2Filter = useTransform(
    smoothProgress,
    [0, 0.52, 0.68, 0.9],
    ["brightness(1)", "brightness(1)", "brightness(0.975)", "brightness(0.95)"],
  );

  // Card 3 (zIndex: 30) — Rises into foreground over Card 2, then tucks discreetly as Card 4 arrives
  const c3X = useTransform(
    smoothProgress,
    [0, 0.52, 0.68, 0.74, 0.9, 1],
    [280, 280, 0, 0, 16, 16],
  );
  const c3Y = useTransform(
    smoothProgress,
    [0, 0.52, 0.68, 0.74, 0.9, 1],
    [220, 220, 38, 38, -24, -24],
  );
  const c3Scale = useTransform(
    smoothProgress,
    [0, 0.52, 0.68, 0.74, 0.9, 1],
    [0.9, 0.9, 1, 1, 0.95, 0.95],
  );
  const c3RotateZ = useTransform(
    smoothProgress,
    [0, 0.52, 0.68, 0.74, 0.9, 1],
    [-6, -6, -1.2, -1.2, 2.0, 2.0],
  );
  const c3Opacity = useTransform(
    smoothProgress,
    [0, 0.52, 0.58, 1],
    [0, 0, 1, 1],
  );
  const c3Filter = useTransform(
    smoothProgress,
    [0, 0.74, 0.9],
    ["brightness(1)", "brightness(1)", "brightness(0.975)"],
  );

  // Card 4 (zIndex: 40) — Sweeps in from the left over Card 3 and settles front-and-center
  const c4X = useTransform(
    smoothProgress,
    [0, 0.74, 0.9, 1],
    [-420, -420, 0, 0],
  );
  const c4Y = useTransform(
    smoothProgress,
    [0, 0.74, 0.9, 1],
    [160, 160, 38, 38],
  );
  const c4Scale = useTransform(
    smoothProgress,
    [0, 0.74, 0.9, 1],
    [0.9, 0.9, 1, 1],
  );
  const c4RotateZ = useTransform(
    smoothProgress,
    [0, 0.74, 0.9, 1],
    [-7, -7, 1.2, 1.2],
  );
  const c4Opacity = useTransform(
    smoothProgress,
    [0, 0.74, 0.8, 1],
    [0, 0, 1, 1],
  );

  // Progress bar fill for bottom indicator
  const progressFillWidth = useTransform(
    smoothProgress,
    [0.08, 0.92],
    ["0%", "100%"],
  );

  const cardTransforms = [
    {
      x: c1X,
      y: c1Y,
      scale: c1Scale,
      rotateZ: c1RotateZ,
      opacity: c1Opacity,
      filter: c1Filter,
      zIndex: 10,
    },
    {
      x: c2X,
      y: c2Y,
      scale: c2Scale,
      rotateZ: c2RotateZ,
      opacity: c2Opacity,
      filter: c2Filter,
      zIndex: 20,
    },
    {
      x: c3X,
      y: c3Y,
      scale: c3Scale,
      rotateZ: c3RotateZ,
      opacity: c3Opacity,
      filter: c3Filter,
      zIndex: 30,
    },
    {
      x: c4X,
      y: c4Y,
      scale: c4Scale,
      rotateZ: c4RotateZ,
      opacity: c4Opacity,
      filter: undefined,
      zIndex: 40,
    },
  ];

  const scrollToStage = (stageIdx: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollableDistance =
      containerRef.current.offsetHeight - window.innerHeight;
    const targetProgress = [0.24, 0.48, 0.7, 0.92][stageIdx] ?? 0.24;
    window.scrollTo({
      top: sectionTop + scrollableDistance * targetProgress,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={containerRef}
      id="how-it-works"
      className="relative h-[390vh] bg-white border-t border-[#E8EFEA]"
    >
      <span id="process" className="sr-only" />
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden">
        {/* Soft Ambient Light-Mode Radial Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(52%_48%_at_50%_50%,rgba(19,74,60,0.05)_0%,transparent_75%)]"
        />

        {/* Precision Diagonal Technical Blueprint Grid Background */}
        <DiagonalTechnicalGridOverlay />

        {/* Stage Container */}
        <div className="relative z-10 flex h-full w-full max-w-[1160px] items-center justify-center px-6">
          {/* Phase 0: Center Intro Headline ("How Wastenet Works?") */}
          <motion.div
            style={{
              opacity: introOpacity,
              scale: introScale,
              y: introY,
            }}
            className="pointer-events-none absolute inset-x-6 mx-auto max-w-[680px] text-center z-0"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#134A3C]/20 bg-white px-4 py-1.5 text-[12px] font-semibold text-[#134A3C] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#134A3C]" />
              <span>Closed-Loop Process</span>
            </span>

            <h2 className="mt-5 text-[42px] sm:text-[58px] lg:text-[68px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0C221B]">
              How Wastenet{" "}
              <span
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                className="italic font-normal text-[#134A3C]"
              >
                Works?
              </span>
            </h2>

            <p className="mx-auto mt-4 max-w-[500px] text-[15px] sm:text-[16px] leading-[1.65] text-[#4E635B]">
              We built Wastenet as a closed-loop operating system, not a manual
              logbook. Every kilogram is classified, routed, traded, and
              reported automatically.
            </p>
          </motion.div>

          {/* Phases 1–4: Discrete Layered Process Cards (Solid Opaque White, Strict Z-Order, Zero Intersection) */}
          <div className="relative flex h-[390px] sm:h-[410px] w-full max-w-[600px] items-center justify-center">
            {CLOSED_LOOP_STAGES.map((stage, idx) => {
              const t = cardTransforms[idx];
              const stepNumber = String(idx + 1);

              return (
                <motion.article
                  key={stage.step}
                  style={{
                    x: t.x,
                    y: t.y,
                    scale: t.scale,
                    rotateZ: t.rotateZ,
                    opacity: t.opacity,
                    filter: t.filter,
                    zIndex: t.zIndex,
                    transformOrigin: "top center",
                  }}
                  className="
                    absolute w-full max-w-[580px]
                    rounded-[28px] border border-[#CFE0D9]
                    bg-white
                    p-7 sm:p-10
                    shadow-[0_24px_60px_-15px_rgba(12,34,27,0.14),0_6px_18px_-4px_rgba(12,34,27,0.06)]
                    will-change-transform
                  "
                >
                  {/* Subtle Top-Right Decorative Dot Matrix */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-20 top-7 h-10 w-24 opacity-25"
                    style={{
                      backgroundImage:
                        "radial-gradient(#134A3C 1.2px, transparent 1.2px)",
                      backgroundSize: "10px 10px",
                    }}
                  />

                  {/* Top Row: Wastenet Teal/Emerald Icon Badge (Left) + Large Step Number (Right) */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#CFE2D9] bg-[#EAF3EE] text-[#134A3C] shadow-2xs">
                      {idx === 0 ? (
                        <Cpu className="h-5 w-5" />
                      ) : idx === 1 ? (
                        <Layers className="h-5 w-5" />
                      ) : idx === 2 ? (
                        <Recycle className="h-5 w-5" />
                      ) : (
                        <FileCheck2 className="h-5 w-5" />
                      )}
                    </div>

                    <span className="text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] text-[#134A3C] tabular-nums select-none">
                      {stepNumber}
                    </span>
                  </div>

                  {/* Step Title */}
                  <h3 className="relative z-10 mt-6 sm:mt-7 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0C221B] leading-[1.2]">
                    {stage.title}
                  </h3>

                  {/* Clean Architectural Divider Line */}
                  <div
                    aria-hidden="true"
                    className="my-5 sm:my-6 h-[1px] w-full bg-gradient-to-r from-[#DCE8E2] via-[#E4EDE8] to-transparent"
                  />

                  {/* Step Description */}
                  <p className="relative z-10 text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[#4E635B]">
                    {stage.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Bottom Interactive Step Progress Bar (01 – 04) */}
        <motion.div
          style={{ opacity: stageChromeOpacity }}
          className="absolute bottom-8 z-30 flex items-center gap-3 rounded-full border border-[#D4E3DC] bg-white/95 px-4 py-2 shadow-[0_10px_30px_rgba(12,34,27,0.08)] backdrop-blur-md"
        >
          {CLOSED_LOOP_STAGES.map((stage, idx) => (
            <button
              key={stage.step}
              type="button"
              onClick={() => scrollToStage(idx)}
              className="group flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-[#4E635B] transition-colors hover:bg-[#EAF3EE] hover:text-[#134A3C]"
            >
              <span className="font-bold text-[#134A3C] tabular-nums">
                {stage.step}
              </span>
              <span className="hidden sm:inline text-[#0C221B]/80 group-hover:text-[#134A3C]">
                {stage.title.split(" ")[0]}
              </span>
            </button>
          ))}
          <div className="ml-1 hidden sm:block h-1.5 w-20 overflow-hidden rounded-full bg-[#E6EFEA]">
            <motion.div
              style={{ width: progressFillWidth }}
              className="h-full rounded-full bg-[#134A3C]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={`${item.widthClass} group flex flex-col rounded-[18px] border border-[#E5EAE7] bg-white p-6 shadow-[0_4px_16px_-8px_rgba(12,34,27,0.06)] transition-all duration-300 hover:border-[#134A3C]/35 hover:shadow-[0_12px_28px_-10px_rgba(19,74,60,0.12)]`}
    >
      {/* Top Row: Circular Avatar + Name with Blue Verified Checkmark Badge + @handle */}
      <div className="flex items-center gap-3">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DCE6E1] bg-[#EFF4F1] text-[12.5px] font-bold text-[#134A3C]">
          {item.avatar ? (
            <Image
              src={item.avatar}
              alt={item.name}
              width={44}
              height={44}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{item.initials}</span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-bold leading-tight text-[#0C221B]">
              {item.name}
            </span>
            {/* Vibrant Twitter-Blue Verified Badge matching reference image */}
            <svg
              className="h-4 w-4 shrink-0 text-[#1D9BF0]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10.5213 2.62368C11.3147 1.75255 12.6853 1.75255 13.4787 2.62368L14.4989 3.74391C14.8998 4.18418 15.4761 4.42288 16.071 4.39508L17.5845 4.32435C18.7614 4.26934 19.7307 5.23857 19.6757 6.41553L19.6049 7.92905C19.5771 8.52388 19.8158 9.10016 20.2561 9.50111L21.3763 10.5213C22.2475 11.3147 22.2475 12.6853 21.3763 13.4787L20.2561 14.4989C19.8158 14.8998 19.5771 15.4761 19.6049 16.071L19.6757 17.5845C19.7307 18.7614 18.7614 19.7307 17.5845 19.6757L16.071 19.6049C15.4761 19.5771 14.8998 19.8158 14.4989 20.2561L13.4787 21.3763C12.6853 22.2475 11.3147 22.2475 10.5213 21.3763L9.50111 20.2561C9.10016 19.8158 8.52388 19.5771 7.92905 19.6049L6.41553 19.6757C5.23857 19.7307 4.26934 18.7614 4.32435 17.5845L4.39508 16.071C4.42288 15.4761 4.18418 14.8998 3.74391 14.4989L2.62368 13.4787C1.75255 12.6853 1.75255 11.3147 2.62368 10.5213L3.74391 9.50111C4.18418 9.10016 4.42288 8.52388 4.39508 7.92905L4.32435 6.41553C4.26934 5.23857 5.23857 4.26934 6.41553 4.32435L7.92905 4.39508C8.52388 4.42288 9.10016 4.18418 9.50111 3.74391L10.5213 2.62368ZM15.7071 9.70711C16.0976 9.31658 16.0976 8.68342 15.7071 8.29289C15.3166 7.90237 14.6834 7.90237 14.2929 8.29289L11 11.5858L9.70711 10.2929C9.31658 9.90237 8.68342 9.90237 8.29289 10.2929C7.90237 10.6834 7.90237 11.3166 8.29289 11.7071L10.2929 13.7071C10.6834 14.0976 11.3166 14.0976 11.7071 13.7071L15.7071 9.70711Z" />
            </svg>
          </div>
          <div className="truncate text-[13px] font-normal text-[#6B7E76] mt-0.5">
            {item.handle}
          </div>
        </div>
      </div>

      {/* Bottom Row: Concise 2-3 Line Customer Quote */}
      <p className="mt-4 text-[14px] font-normal leading-[1.58] tracking-[-0.005em] text-[#223931]">
        {item.quote}
      </p>
    </motion.article>
  );
}

function TestimonialWallSection() {
  const row1Loop = [...TESTIMONIAL_WALL_ROW_1, ...TESTIMONIAL_WALL_ROW_1];
  const row2Loop = [...TESTIMONIAL_WALL_ROW_2, ...TESTIMONIAL_WALL_ROW_2];

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative overflow-hidden bg-white py-24 lg:py-28 border-t border-[#E8EFEA]"
    >
      {/* Precision Diagonal Technical Blueprint Grid Background */}
      <DiagonalTechnicalGridOverlay />

      {/* Keyframes for Continuous Smooth Horizontal Wall Movement (matches reference video) */}
      <style>{`
        @keyframes wastenetTestimonialGlide {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .wastenet-marquee-row-1 {
          animation: wastenetTestimonialGlide 42s linear infinite;
        }
        .wastenet-marquee-row-2 {
          animation: wastenetTestimonialGlide 48s linear infinite;
          animation-delay: -19s;
        }
        .wastenet-marquee-row-1:hover,
        .wastenet-marquee-row-2:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Subtle top center ambient sage glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(19,74,60,0.06)_0%,transparent_75%)]"
      />

      {/* Centered Introductory Header */}
      <div className="relative z-10 mx-auto max-w-[1220px] px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-[680px] text-center mb-14 lg:mb-16"
        >
          <span className="inline-block rounded-full border border-[#134A3C]/20 bg-[#ECF2EF]/90 px-4 py-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#134A3C] shadow-2xs">
            TESTIMONIALS
          </span>

          <h2
            id="testimonials-heading"
            className="mt-5 text-[36px] sm:text-[46px] lg:text-[52px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0C221B]"
          >
            Trusted by the people shaping a cleaner future.
          </h2>

          <p className="mx-auto mt-4 max-w-[580px] text-[15px] sm:text-[16px] leading-[1.65] text-[#4E635B]">
            Commercial generators, licensed waste collection operators, and
            recycling partners on what changed after connecting their operations
            to Wastenet.
          </p>
        </motion.div>
      </div>

      {/* ====================================================================
          CONTINUOUSLY GLIDING TWO-ROW STAGGERED TESTIMONIAL WALL
         ==================================================================== */}
      <div className="relative mx-auto max-w-[1720px] overflow-hidden">
        {/* Deliberate Left & Right Edge Soft Dissolve Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-12 sm:w-24 xl:w-36 bg-gradient-to-r from-white via-white/85 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-12 sm:w-24 xl:w-36 bg-gradient-to-l from-white via-white/85 to-transparent"
        />

        <div className="flex flex-col gap-5 py-2">
          {/* Row 1 — Continuous smooth glide left (42s cycle), pauses on hover */}
          <div className="flex w-max items-stretch wastenet-marquee-row-1 will-change-transform">
            {row1Loop.map((item, idx) => (
              <div key={`${item.id}-r1-${idx}`} className="pr-5 flex">
                <TestimonialCard item={item} />
              </div>
            ))}
          </div>

          {/* Row 2 — Staggered phase offset (-19s) & 48s cycle for organic multi-row drift, pauses on hover */}
          <div className="flex w-max items-stretch wastenet-marquee-row-2 will-change-transform">
            {row2Loop.map((item, idx) => (
              <div key={`${item.id}-r2-${idx}`} className="pr-5 flex">
                <TestimonialCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ConnectedEcosystemCTASection() {
  const nodes = [
    {
      id: "iot",
      label: "Smart Bins & IoT",
      icon: <Cpu className="h-4 w-4" />,
      pos: "top-[16%] left-[10%] sm:left-[16%]",
      floatDelay: 0,
    },
    {
      id: "haulers",
      label: "Licensed Haulers",
      icon: <Truck className="h-4 w-4" />,
      pos: "top-[18%] right-[8%] sm:right-[16%]",
      floatDelay: 1.2,
    },
    {
      id: "facilities",
      label: "Commercial Facilities",
      icon: <Building2 className="h-4 w-4" />,
      pos: "top-[44%] left-[2%] sm:left-[6%]",
      floatDelay: 2.1,
    },
    {
      id: "recyclers",
      label: "RDB Recyclers",
      icon: <Recycle className="h-4 w-4" />,
      pos: "top-[42%] right-[2%] sm:right-[7%]",
      floatDelay: 0.9,
    },
    {
      id: "wallets",
      label: "MTN MoMo & Airtel",
      icon: <Wallet className="h-4 w-4" />,
      pos: "bottom-[18%] left-[12%] sm:left-[20%]",
      floatDelay: 2.8,
    },
    {
      id: "rema",
      label: "REMA Compliance",
      icon: <FileCheck2 className="h-4 w-4" />,
      pos: "bottom-[15%] right-[10%] sm:right-[18%]",
      floatDelay: 1.6,
    },
  ];

  return (
    <section
      id="ecosystem"
      aria-labelledby="connected-ecosystem-heading"
      className="relative overflow-hidden bg-white py-24 lg:py-32 border-t border-[#E8EFEA]"
    >
      {/* Precision Diagonal Technical Blueprint Grid Background */}
      <DiagonalTechnicalGridOverlay />

      <div className="relative z-10 mx-auto max-w-[1260px] px-6">
        {/* Centered Introductory Header matching reference image 1:1 */}
        <div className="mx-auto max-w-2xl text-center mb-10 lg:mb-12">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D5E3DD] bg-white px-4 py-1.5 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#134A3C]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#134A3C]">
              CONNECTED ECOSYSTEM
            </span>
          </div>

          {/* Heading: Bold Sans + Editorial Italic Serif */}
          <h2
            id="connected-ecosystem-heading"
            className="mt-6 text-[40px] sm:text-[54px] lg:text-[62px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0C221B]"
          >
            Your Waste Ecosystem,{" "}
            <span
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              className="italic font-normal text-[#0C221B]"
            >
              Connected.
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mx-auto mt-4 max-w-[620px] text-[15px] sm:text-[16.5px] leading-[1.65] text-[#4E635B]">
            Bring facilities, licensed waste haulers, RDB recyclers, and
            statutory compliance into one streamlined workspace. Connect the
            operations you already run and keep every stream in sync.
          </p>
        </div>

        {/* ==================================================================
            ORBITAL STAGE WITH CONCENTRIC TRACKS & FLOATING INTERACTIVE NODES
           ================================================================== */}
        <div className="relative mx-auto flex h-[420px] sm:h-[470px] lg:h-[520px] max-w-[960px] items-center justify-center">
          {/* Outer Dashed Orbit Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[390px] w-[390px] sm:h-[450px] sm:w-[450px] lg:h-[500px] lg:w-[500px] rounded-full border border-dashed border-[#D2E2DB]"
          />

          {/* Middle Dashed Orbit Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[260px] w-[260px] sm:h-[310px] sm:w-[310px] lg:h-[360px] lg:w-[360px] rounded-full border border-dashed border-[#CFE0D9]"
          />

          {/* Inner Pulsing Radar Pulse Wave 1 */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [1, 1.45, 1],
              opacity: [0.35, 0.08, 0.35],
            }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute h-[160px] w-[160px] sm:h-[190px] sm:w-[190px] rounded-full border border-[#134A3C]/25 bg-[#134A3C]/[0.02]"
          />

          {/* Inner Pulsing Radar Pulse Wave 2 (offset) */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.2, 0, 0.2],
            }}
            transition={{
              duration: 4.5,
              delay: 1.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute h-[160px] w-[160px] sm:h-[190px] sm:w-[190px] rounded-full border border-[#134A3C]/15"
          />

          {/* ==============================================================
              CENTER CORE SQUIRCLE HUB (With Green Wastenet Icon)
             ============================================================== */}
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 350, damping: 20 }}
            className="relative z-20 flex h-[105px] w-[105px] sm:h-[120px] sm:w-[120px] items-center justify-center rounded-[32px] sm:rounded-[36px] bg-gradient-to-br from-[#1E5D4B] via-[#134A3C] to-[#0A261E] p-2 shadow-[0_20px_55px_-10px_rgba(19,74,60,0.48)] ring-1 ring-white/25"
          >
            {/* Inner Squircle with Green Wastenet Icon */}
            <div className="flex h-full w-full items-center justify-center rounded-[24px] sm:rounded-[28px] bg-white p-3.5 sm:p-4 shadow-inner">
              <Image
                src="/logo_main.png"
                alt="Wastenet"
                width={64}
                height={64}
                className="h-11 sm:h-13 w-auto object-contain select-none"
                priority
              />
            </div>

            {/* Core Radial Glow Ambient Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-[#134A3C]/25 blur-xl"
            />
          </motion.div>

          {/* ==============================================================
              CONNECTED FLOATING ECOSYSTEM NODES (Animated Floating Pills)
             ============================================================== */}
          {nodes.map((node) => (
            <motion.div
              key={node.id}
              animate={{
                y: [-5, 5, -5],
              }}
              transition={{
                duration: 4,
                delay: node.floatDelay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={{ scale: 1.07, y: -2 }}
              className={`absolute ${node.pos} z-20 cursor-pointer select-none`}
            >
              <div className="flex items-center gap-2.5 rounded-full border border-[#DCE7E2] bg-white/95 py-2 pl-2 pr-4 shadow-[0_10px_30px_rgba(12,34,27,0.08)] backdrop-blur-md transition-all duration-300 hover:border-[#134A3C]/40 hover:shadow-[0_16px_36px_rgba(19,74,60,0.16)]">
                {/* Circular Emerald Node Icon */}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#134A3C] text-white shadow-2xs">
                  {node.icon}
                </span>
                <span className="text-[13px] sm:text-[13.5px] font-semibold text-[#0C221B] whitespace-nowrap">
                  {node.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ==================================================================
            CALL TO ACTION ACTION BUTTONS ROW (Prominently Placed Below Orbit)
           ================================================================== */}
        <div className="mt-6 lg:mt-8 flex flex-col items-center justify-center gap-3 relative z-20">
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/register"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#134A3C] px-8 py-4 text-[14.5px] font-bold text-white shadow-[0_14px_32px_rgba(19,74,60,0.28)] transition-all hover:bg-[#0B352A] hover:scale-[1.02]"
            >
              <span>Start for Free</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#CCDCD4] bg-white px-8 py-4 text-[14.5px] font-bold text-[#0C221B] shadow-2xs transition-all hover:bg-[#F2F7F4] hover:border-[#134A3C]/40"
            >
              <span>Schedule a Walkthrough</span>
            </Link>
          </div>

          <p className="text-[12px] text-[#6E827A] mt-1">
            No credit card required · Instant setup in 15 minutes · REMA audit
            ready
          </p>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    website: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await backend("/v1/public/contact-messages", {
        method: "POST",
        body: JSON.stringify({
          full_name: formData.name,
          email: formData.email,
          subject: "Website enquiry",
          message: formData.message,
          ...(formData.website.trim()
            ? { website: formData.website.trim() }
            : {}),
        }),
      });
      setSubmitted(true);
      toast.success(
        "Application received",
        "Your enquiry has been saved for the Wastenet team.",
      );
    } catch (failure) {
      const message =
        failure instanceof Error ? failure.message : "Please try again.";
      setError(message);
      toast.error("Could not send application", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-white py-24 lg:py-32 border-t border-[#E8EFEA]"
    >
      {/* Precision Diagonal Technical Blueprint Grid Background */}
      <DiagonalTechnicalGridOverlay />

      <div className="relative z-10 mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
          {/* LEFT COLUMN: Clean Editorial Presentation & Contacts/Headquarters */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-8">
            <div>
              {/* Embossed Pill Badge */}
              <div className="inline-flex items-center gap-2 rounded-md border border-[#D0DDD5] bg-white px-3 py-1 shadow-2xs">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-xs bg-[#134A3C]/10 text-[#134A3C]">
                  <Sparkles className="h-2.5 w-2.5" />
                </span>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0C221B]">
                  CONTACT &amp; HEADQUARTERS
                </span>
              </div>

              {/* Clean Large Headline */}
              <h2
                id="contact-heading"
                className="mt-6 text-[40px] sm:text-[48px] lg:text-[54px] font-bold tracking-[-0.03em] text-[#0C221B] leading-[1.06]"
              >
                Talk to our sales team
              </h2>

              {/* Subheadline */}
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-[#4E635B] max-w-[440px]">
                Get a custom demo. See what Wastenet can do with your
                facility&apos;s data, and explore automated deployment plans
                built for your team.
              </p>
            </div>

            {/* Contacts & Headquarters Info Cards (Replacing Previous Quote) */}
            <div className="space-y-3.5 pt-2">
              {/* Headquarters Card */}
              <div className="rounded-2xl border border-[#D7E2DC] bg-white/95 p-4 sm:p-5 shadow-2xs backdrop-blur-xs transition hover:border-[#134A3C]/35">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EE] border border-[#CFE2D9] text-[#134A3C]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold text-[#0C221B]">
                        Headquarters (Kigali, Rwanda)
                      </span>
                      <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#134A3C]">
                        HQ
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#4E635B] leading-snug">
                      Norrsken House Kigali, 1 KN 78 St, Nyarugenge District
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#7A8C84]">
                      Kigali, Rwanda · Central Command &amp; Hardware Labs
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Contacts: Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Email */}
                <a
                  href="mailto:sales@wastenet.com"
                  className="group rounded-2xl border border-[#D7E2DC] bg-white/95 p-4 shadow-2xs transition hover:border-[#134A3C]/40 hover:bg-[#F7FAF8]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EE] border border-[#CFE2D9] text-[#134A3C] group-hover:bg-[#134A3C] group-hover:text-white transition-colors">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A8C84]">
                        Email Us
                      </div>
                      <div className="text-[13px] font-bold text-[#0C221B] group-hover:text-[#134A3C] transition-colors truncate">
                        sales@wastenet.com
                      </div>
                    </div>
                  </div>
                </a>

                {/* Phone */}
                <a
                  href="tel:+250788123456"
                  className="group rounded-2xl border border-[#D7E2DC] bg-white/95 p-4 shadow-2xs transition hover:border-[#134A3C]/40 hover:bg-[#F7FAF8]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EE] border border-[#CFE2D9] text-[#134A3C] group-hover:bg-[#134A3C] group-hover:text-white transition-colors">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A8C84]">
                        Call / WhatsApp
                      </div>
                      <div className="text-[13px] font-bold text-[#0C221B] group-hover:text-[#134A3C] transition-colors truncate">
                        +250 788 123 456
                      </div>
                    </div>
                  </div>
                </a>
              </div>

              {/* Operating Hours / Response Time Badge */}
              <div className="flex items-center justify-between rounded-xl border border-[#E1ECE6] bg-[#F7FAF8] px-4 py-3 text-[12px] text-[#4E635B]">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#134A3C]" />
                  <span>
                    <strong className="text-[#0C221B]">Hours:</strong> Mon–Fri,
                    8:00 AM – 6:00 PM CAT
                  </span>
                </div>
                <span className="flex items-center gap-1.5 font-semibold text-[#134A3C]">
                  <span className="h-2 w-2 rounded-full bg-[#134A3C] animate-pulse" />
                  &lt; 2h Response
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Precise, Uncluttered Form matching Screenshot 4 */}
          <div className="lg:col-span-7">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-[#D5E1DB] bg-white p-10 text-center shadow-xs"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF5EF] text-[#134A3C]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-[22px] font-bold text-[#0C221B]">
                  Application Received
                </h3>
                <p className="mx-auto mt-2 text-[14px] text-[#4E635B] max-w-sm leading-relaxed">
                  Thank you! Our sales and partnerships team has received your
                  details and will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      name: "",
                      email: "",
                      website: "",
                      message: "",
                    });
                  }}
                  className="mt-6 rounded-lg border border-[#D0DDD5] bg-[#F7FAF8] px-5 py-2 text-[13px] font-semibold text-[#0C221B] hover:bg-[#EAF3EE] transition-colors"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
                  >
                    {error}
                  </p>
                )}
                {/* Full name * */}
                <div>
                  <label className="block text-[13px] font-medium text-[#0C221B] mb-1.5">
                    Full name <span className="text-[#0C221B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    minLength={2}
                    maxLength={255}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Amara Okonkwo"
                    className="w-full rounded-md border border-[#D7E2DC] bg-white px-4 py-3 text-[14.5px] text-[#0C221B] placeholder-[#9AA9A1] focus:border-[#0C221B] focus:outline-none transition-colors shadow-2xs"
                  />
                </div>

                {/* Email * */}
                <div>
                  <label className="block text-[13px] font-medium text-[#0C221B] mb-1.5">
                    Email <span className="text-[#0C221B]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    maxLength={255}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-md border border-[#D7E2DC] bg-white px-4 py-3 text-[14.5px] text-[#0C221B] placeholder-[#9AA9A1] focus:border-[#0C221B] focus:outline-none transition-colors shadow-2xs"
                  />
                </div>

                {/* Company website optional */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[13px] font-medium text-[#0C221B]">
                      Company website
                    </label>
                    <span className="text-[12px] text-[#7A8C84]">optional</span>
                  </div>
                  <input
                    type="url"
                    value={formData.website}
                    maxLength={500}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    placeholder="https://www.example.com"
                    className="w-full rounded-md border border-[#D7E2DC] bg-white px-4 py-3 text-[14.5px] text-[#0C221B] placeholder-[#9AA9A1] focus:border-[#0C221B] focus:outline-none transition-colors shadow-2xs"
                  />
                </div>

                {/* How can we help you? optional */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[13px] font-medium text-[#0C221B]">
                      How can we help you? *
                    </label>
                  </div>
                  <textarea
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={4}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Tell us about your company how we can help with it"
                    className="w-full rounded-md border border-[#D7E2DC] bg-white px-4 py-3 text-[14.5px] text-[#0C221B] placeholder-[#9AA9A1] focus:border-[#0C221B] focus:outline-none transition-colors resize-none shadow-2xs"
                  />
                </div>

                {/* Big Solid Dark Button matching Screenshot 4 */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-[#0C221B] hover:bg-[#134A3C] py-3.5 sm:py-4 text-[13px] font-bold uppercase tracking-[0.06em] text-white transition-all shadow-sm disabled:opacity-70 mt-2 cursor-pointer"
                >
                  {submitting ? "Submitting..." : "SEND APPLICATION"}
                </button>

                {/* Fine print legal disclaimer */}
                <p className="text-center text-[12px] text-[#6E8078] pt-1">
                  By submitting this form you agree to our{" "}
                  <Link
                    href="/terms"
                    className="underline hover:text-[#0C221B]"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="underline hover:text-[#0C221B]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const [phoneScreen, setPhoneScreen] = useState<"workspace" | "pickup">(
    "workspace",
  );
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly",
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-white font-sans text-[#0C221B] overflow-x-clip selection:bg-[#134A3C] selection:text-white">
          {/* ================================================================
              1. HERO SECTION — EXACT VAYNEX CENTERED ARCH + IPHONE + 4 FLOATING CARDS
             ================================================================ */}
          <section
            id="hero"
            className="relative overflow-hidden bg-[linear-gradient(180deg,#0D4030_0%,#15513E_36%,#3A7865_64%,#CDE0D8_83%,#FFFFFF_98%)] pt-[122px] pb-12 lg:pt-[138px] lg:pb-16"
          >
            {/* Soft radial center spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_26%,rgba(67,148,122,0.36),transparent_70%)]"
            />

            {/* Precision Diagonal Technical Blueprint Grid Background */}
            <DiagonalTechnicalGridOverlay className="opacity-20" />

            <div className="relative z-10 mx-auto max-w-[1220px] px-6">
              {/* Centered Hero Text Stack */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="relative z-20 mx-auto max-w-[760px] text-center"
              >
                {/* 2-Line Headline: Bold Sans + Italic Instrument Serif */}
                <h1 className="mt-2 sm:mt-4">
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
                  Wastenet brings waste classification, payments, compliance,
                  and recycling into one intelligent workspace—giving you the
                  clarity to make better decisions every day.
                </p>

                {/* Dual Centered Pill Buttons */}
                <div className="relative z-20 mt-8 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    href="/register"
                    className="rounded-full bg-white px-7 py-3 text-[13.5px] font-semibold text-[#0E4333] shadow-sm transition hover:bg-emerald-50 hover:scale-[1.02]"
                  >
                    Start for Free
                  </Link>
                  <Link
                    href="#features"
                    className="rounded-full border border-white/35 bg-white/15 px-7 py-3 text-[13.5px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25 hover:scale-[1.02]"
                  >
                    Explore Wastenet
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
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.2}
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 5L5 19M5 19h10M5 19V9"
                            />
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
                        <span className="text-[11px] text-[#8FA19A]">
                          Just now
                        </span>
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
                        <span className="text-[11px] font-semibold text-[#0C221B]">
                          9:41
                        </span>
                        <div className="mx-auto h-[22px] w-[82px] rounded-full bg-[#0A0C0B]" />
                        <div className="flex items-center gap-1 text-[#0C221B]">
                          <svg
                            className="h-3 w-3"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                          </svg>
                          <div className="h-2.5 w-4 rounded-xs border border-[#0C221B] p-0.5">
                            <div className="h-full w-full bg-[#0C221B]" />
                          </div>
                        </div>
                      </div>

                      {phoneScreen === "workspace" ? (
                        <div>
                          {/* User Header Row — Directly under Dynamic Island just like VAYNEX */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C5846] text-[11.5px] font-bold text-white">
                                AI
                              </div>
                              <div>
                                <div className="text-[10px] text-[#758A82]">
                                  Good morning
                                </div>
                                <div className="text-[13px] font-bold text-[#0C221B]">
                                  Amina Ingabire
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPhoneScreen("pickup")}
                              title="View pickup alert"
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F4] text-[#0C221B]"
                            >
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.8}
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                                />
                              </svg>
                            </button>
                          </div>

                          {/* Total Balance / Value Card */}
                          <div className="mt-4 rounded-[20px] bg-[#E3EFEA] p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-[#536B62]">
                                Total waste value
                              </span>
                              <span className="rounded-full bg-[#C8E2D8] px-2 py-0.5 text-[9.5px] font-bold text-[#134A3C]">
                                ↗ +12.4%
                              </span>
                            </div>
                            <div className="mt-0.5 text-[24px] font-extrabold tracking-tight text-[#0C221B] tabular-nums">
                              RWF 482,500
                            </div>

                            {/* 11-Bar Mini Chart */}
                            <div className="mt-3 flex h-12 items-end justify-between gap-1.5">
                              {[38, 46, 42, 55, 48, 62, 58, 70, 64, 76, 95].map(
                                (h, i) => (
                                  <div
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className={`flex-1 rounded-t-full ${
                                      i === 10 ? "bg-[#1C5846]" : "bg-[#C7DDD4]"
                                    }`}
                                  />
                                ),
                              )}
                            </div>
                          </div>

                          {/* 4 Circular Action Buttons */}
                          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                            {[
                              { label: "Dispatch", active: true, icon: "↗" },
                              { label: "Scan Bin", active: false, icon: "↙" },
                              { label: "Sell Lot", active: false, icon: "+" },
                              { label: "REMA PDF", active: false, icon: "▤" },
                            ].map((btn) => (
                              <div
                                key={btn.label}
                                className="flex flex-col items-center gap-1"
                              >
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold ${
                                    btn.active
                                      ? "bg-[#1C5846] text-white"
                                      : "bg-[#F2F6F4] text-[#0C221B]"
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
                              Get instant alerts when your bin is almost full,
                              overflowing, or needs attention.
                            </p>
                            <div className="mt-4 flex items-center justify-center gap-1">
                              <span className="h-1.5 w-5 rounded-full bg-[#063726]" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#063726]/25" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#063726]/25" />
                            </div>
                            <button
                              type="button"
                              onClick={() => setPhoneScreen("workspace")}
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
                          animate={{ width: "75%" }}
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
                          { day: "M", h: 42, active: false },
                          { day: "T", h: 58, active: false },
                          { day: "W", h: 48, active: false },
                          { day: "T", h: 68, active: false },
                          { day: "F", h: 52, active: false },
                          { day: "S", h: 92, active: true },
                          { day: "S", h: 45, active: false },
                        ].map((bar, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col items-center gap-1.5 h-full justify-end"
                          >
                            <div
                              style={{ height: `${bar.h}%` }}
                              className={`w-full rounded-md ${
                                bar.active ? "bg-[#346B5C]" : "bg-[#ECF2EF]"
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
              2. WHY WASTENET — ORBITAL FLOATING PILLS ("Sound familiar?")
             ================================================================ */}
          <section
            id="about"
            className="relative overflow-hidden bg-white py-20 lg:py-28"
          >
            {/* Precision Diagonal Technical Blueprint Grid Background */}
            <DiagonalTechnicalGridOverlay />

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
                    <span>Why Wastenet</span>
                  </div>

                  <h2 className="mt-3 text-[44px] sm:text-[62px] lg:text-[74px] font-bold tracking-[-0.03em] text-[#0C221B] leading-[1.02]">
                    Sound familiar?
                  </h2>
                </motion.div>

                {/* 10 Floating Orbital Pills (360° Ring on Desktop, Wrapped Cloud on Mobile) */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:mt-0 lg:block lg:inset-0 lg:absolute">
                  {WHY_WASTENET_PILLS.map((pill, idx) => (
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
            className="relative overflow-hidden bg-white py-24 border-t border-[#E8EFEA]"
          >
            {/* Precision Diagonal Technical Blueprint Grid Background */}
            <DiagonalTechnicalGridOverlay />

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
                  From disposal point to circular marketplace, we follow a clear
                  and structured process to deliver verified, execution-ready
                  results.
                </p>
              </motion.div>

              {/* 5-Card Bento Grid: 3 Cards Top Row (col-span-4) + 2 Cards Bottom Row (col-span-6) */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {[
                  {
                    span: "lg:col-span-4",
                    title: "Edge AI Waste Classification",
                    description:
                      "We design sub-250ms computer vision gateways that turn mixed disposal points into clear, accurately sorted waste streams across 7 fractions.",
                    icon: (
                      <svg
                        className="h-6 w-6 text-[#134A3C]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 9h16M4 15h16M9 4v16M15 4v16"
                        />
                      </svg>
                    ),
                  },
                  {
                    span: "lg:col-span-4",
                    title: "Smart Fleet & Route Dispatch",
                    description:
                      "We build automated, fill-triggered collection workflows using ultrasonic sensors to ensure optimal fleet speed, route density, and zero overflows.",
                    icon: (
                      <svg
                        className="h-6 w-6 text-[#134A3C]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        viewBox="0 0 24 24"
                      >
                        <rect x="4" y="4" width="6" height="6" rx="1.5" />
                        <rect x="14" y="14" width="6" height="6" rx="1.5" />
                        <circle cx="17" cy="7" r="3" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7 14l-2 3 2 3 2-3-2-3z"
                        />
                      </svg>
                    ),
                  },
                  {
                    span: "lg:col-span-4",
                    title: "Circular Waste Marketplace",
                    description:
                      "We create transparent trading channels that directly align commercial waste generators with RDB-licensed recyclers across every district.",
                    icon: (
                      <svg
                        className="h-6 w-6 text-[#134A3C]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 3l2.2 4.5L19 9.7l-3.5 3.4.8 4.9L12 15.7 7.7 18l.8-4.9L5 9.7l4.8-2.2L12 3z"
                        />
                      </svg>
                    ),
                  },
                  {
                    span: "lg:col-span-6",
                    title: "Automated REMA Compliance",
                    description:
                      "We support facilities and district officers through automated monthly environmental compliance reports and audit-ready manifests without manual overhead.",
                    icon: (
                      <svg
                        className="h-6 w-6 text-[#134A3C]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 13a8 8 0 0116 0v3a2 2 0 01-2 2h-1a1 1 0 01-1-1v-4a1 1 0 011-1h2M4 13v3a2 2 0 002 2h1a1 1 0 001-1v-4a1 1 0 00-1-1H5"
                        />
                      </svg>
                    ),
                  },
                  {
                    span: "lg:col-span-6",
                    title: "Optimization & Fee Reconciliation",
                    description:
                      "We continuously refine collection routes, calibrate edge AI models, and reconcile MTN MoMo & Airtel Money household fees with real-time sector metrics.",
                    icon: (
                      <svg
                        className="h-6 w-6 text-[#134A3C]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6L3 12l9 6 9-6-9-6z"
                        />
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
                        backgroundImage:
                          "radial-gradient(#134A3C 1.25px, transparent 1.25px)",
                        backgroundSize: "10px 10px",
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
              4. FOUR-STAGE CLOSED-LOOP PROCESS (3D Sticky Scroll Overlapping Card Deck — Light Mode)
             ================================================================ */}
          <OurProcess3DSection />

          {/* ================================================================
              5. EDITORIAL MULTI-ROW TESTIMONIAL WALL (Light Mode — Placed Above Pricing)
             ================================================================ */}
          <TestimonialWallSection />

          {/* ================================================================
              7. VAYNEX CHOOSE WHAT WORKS FOR YOU PRICING SECTION
             ================================================================ */}
          <section
            id="pricing"
            className="relative overflow-hidden py-24 lg:py-28 bg-white border-t border-[#E8EFEA]"
          >
            {/* Precision Diagonal Technical Blueprint Grid Background */}
            <DiagonalTechnicalGridOverlay />

            <div className="relative z-10 mx-auto max-w-[1240px] px-6">
              {/* Centered Headline matching reference image 1:1 */}
              <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-16">
                <h2 className="text-[40px] sm:text-[52px] lg:text-[60px] font-bold text-[#0C221B] tracking-[-0.03em] leading-[1.06]">
                  Choose What{" "}
                  <span
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                    className="italic font-normal text-[#0C221B]"
                  >
                    Works for You.
                  </span>
                </h2>

                <p className="mt-4 text-[15px] sm:text-[16px] text-[#4E635B] max-w-xl mx-auto leading-relaxed">
                  Start free and unlock more powerful waste intelligence and
                  compliance tools as your needs grow.
                </p>

                {/* Monthly / Annual Billing Toggle */}
                <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-[#D8E4DE] bg-white p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setBillingCycle("monthly")}
                    className={`rounded-full px-5 py-1.5 text-[12.5px] font-bold transition-all ${
                      billingCycle === "monthly"
                        ? "bg-[#134A3C] text-white shadow-2xs"
                        : "text-[#4E635B] hover:text-[#0C221B]"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle("annual")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-[12.5px] font-bold transition-all ${
                      billingCycle === "annual"
                        ? "bg-[#134A3C] text-white shadow-2xs"
                        : "text-[#4E635B] hover:text-[#0C221B]"
                    }`}
                  >
                    <span>Annual</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        billingCycle === "annual"
                          ? "bg-emerald-400/25 text-emerald-200"
                          : "bg-[#ECF2EF] text-[#134A3C]"
                      }`}
                    >
                      Save 20%
                    </span>
                  </button>
                </div>
              </div>

              {/* 3 Pricing Cards Grid */}
              <div className="grid gap-6 md:grid-cols-3 lg:gap-7 items-stretch">
                {HOME_PRICING_TIERS.map((tier) => {
                  const isPro = tier.highlighted;
                  const currentPrice =
                    billingCycle === "monthly" ? tier.price : tier.annualPrice;

                  return (
                    <motion.div
                      key={tier.name}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.25 }}
                      className={`relative flex flex-col justify-between rounded-[28px] p-8 lg:p-9 transition-all duration-300 ${
                        isPro
                          ? "bg-[#124B3B] text-white shadow-[0_24px_55px_-12px_rgba(18,75,59,0.36)]"
                          : "bg-white border border-[#E1EAE5] text-[#0C221B] shadow-[0_4px_24px_rgba(12,34,27,0.04)] hover:border-[#134A3C]/35 hover:shadow-[0_12px_32px_rgba(12,34,27,0.08)]"
                      }`}
                    >
                      <div>
                        {/* Top Row: Tier Label ("FREE" / "PLUS" / "PRO") + Optional "MOST POPULAR" Badge */}
                        <div className="flex items-center justify-between min-h-[28px]">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-[0.15em] ${
                              isPro ? "text-[#9FE2D1]" : "text-[#6B7E76]"
                            }`}
                          >
                            {tier.tierLabel}
                          </span>

                          {tier.popularBadge && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-bold tracking-[0.08em] uppercase text-[#0C2E24] shadow-xs">
                              <svg
                                className="h-2.5 w-2.5 fill-current"
                                viewBox="0 0 24 24"
                              >
                                <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
                              </svg>
                              <span>{tier.popularBadge}</span>
                            </span>
                          )}
                        </div>

                        {/* Price Row: $X / month */}
                        <div className="mt-5 flex items-baseline gap-1.5">
                          <span
                            className={`text-[46px] font-bold tracking-tight tabular-nums leading-none ${
                              isPro ? "text-white" : "text-[#0C221B]"
                            }`}
                          >
                            {currentPrice}
                          </span>
                          <span
                            className={`text-[13px] font-normal ${
                              isPro ? "text-white/70" : "text-[#6B7E76]"
                            }`}
                          >
                            / month
                          </span>
                        </div>

                        {/* Tagline / Subtitle */}
                        <p
                          className={`mt-2.5 text-[13.5px] font-normal ${
                            isPro ? "text-white/80" : "text-[#556961]"
                          }`}
                        >
                          {tier.description}
                        </p>

                        {/* Clean Architectural Divider */}
                        <div
                          aria-hidden="true"
                          className={`my-6 h-[1px] w-full ${
                            isPro ? "bg-white/15" : "bg-[#E8EFEA]"
                          }`}
                        />

                        {/* Feature List with Circular Soft-Check Badges */}
                        <ul className="space-y-3.5">
                          {tier.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-center gap-3 text-[13.5px]"
                            >
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                  isPro
                                    ? "bg-white/15 text-[#8AE6CC]"
                                    : "bg-[#E6F0EB] text-[#134A3C]"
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
                                  isPro ? "text-white/90" : "text-[#2C3E37]"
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
                            ? "bg-white text-[#0F3D30] hover:bg-[#EBF7F2] shadow-sm font-bold"
                            : "border border-[#D5E2DB] bg-white text-[#0C221B] hover:bg-[#F2F7F4] hover:border-[#134A3C]/30 shadow-2xs"
                        }`}
                      >
                        <span>{tier.buttonText}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ================================================================
              9. STICKY 2-COLUMN FAQ SECTION (Adapted from Vaynex / FAQ Template)
             ================================================================ */}
          <section
            id="faq"
            className="relative overflow-hidden py-24 bg-white border-t border-[#E8EFEA]"
          >
            {/* Precision Diagonal Technical Blueprint Grid Background */}
            <DiagonalTechnicalGridOverlay />

            <div className="relative z-10 max-w-[1260px] mx-auto px-6">
              <div className="grid lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-32">
                  <span className="inline-block px-4 py-1.5 bg-[#113222]/10 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#113222]/15 mb-4">
                    Common Questions
                  </span>
                  <h2 className="text-[36px] md:text-[44px] font-black leading-[1.1] text-[#102A22] mb-4 tracking-tight">
                    Frequently asked questions
                  </h2>
                  <p className="text-[#5F6F68] text-[15.5px] leading-relaxed mb-8">
                    Everything you need to know about deploying Wastenet Smart
                    Bins, automating REMA compliance, and trading on the
                    marketplace.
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
                              isOpen ? "rotate-180" : ""
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </span>
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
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
              10. VAYNEX CONNECTED ECOSYSTEM INTERACTIVE ORBITAL CTA (Follows FAQs)
             ================================================================ */}
          <ConnectedEcosystemCTASection />

          {/* ================================================================
              11. INTEGRATED CONTACT US SECTION (Single-Page Anchor #contact)
             ================================================================ */}
          <ContactSection />

          {/* ================================================================
              12. FULL-BLEED EDGE-TO-EDGE EDITORIAL FOOTER (Reflex / Accrue Shimmering Architecture)
             ================================================================ */}
          <footer className="relative w-full overflow-hidden bg-[#061812] text-white border-t border-[#134A3C]/40 pt-16 lg:pt-20">
            {/* Top Ambient Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-80 w-[700px] rounded-full bg-emerald-400/[0.08] blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-12">
              {/* 5-Column Grid: Brand Statement on Left + 4 Navigation Columns on Right (Matches Reflex 1:1) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 pb-12">
                {/* Brand Column (Col-span 4) */}
                <div className="md:col-span-4 space-y-4">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2.5 group"
                  >
                    <Image
                      src="/logo_main.png"
                      alt="Wastenet"
                      width={28}
                      height={28}
                      style={{ width: "auto", height: "auto" }}
                      className="brightness-0 invert"
                    />
                    <span className="text-[22px] font-black tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                      Wastenet
                    </span>
                  </Link>

                  <p className="text-white/65 text-[13.5px] leading-relaxed max-w-sm">
                    We design, build and deploy AI-driven waste infrastructure
                    that takes the busywork off your team&apos;s plate.
                  </p>

                  {/* 4 Social Outline Buttons (Matching Reflex Screenshot) */}
                  <div className="flex items-center gap-2.5 pt-2">
                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/25 hover:bg-white/[0.08] transition-all"
                      aria-label="X (Twitter)"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/25 hover:bg-white/[0.08] transition-all"
                      aria-label="LinkedIn"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </a>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/25 hover:bg-white/[0.08] transition-all"
                      aria-label="GitHub"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                        />
                      </svg>
                    </a>
                    <a
                      href="https://youtube.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/25 hover:bg-white/[0.08] transition-all"
                      aria-label="YouTube"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </a>
                  </div>
                </div>

                {/* 4 Right Columns (Col-span 8) */}
                <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
                  {/* Company Column */}
                  <div>
                    <h4 className="text-white text-[13px] font-bold tracking-tight mb-4">
                      Company
                    </h4>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href="/#features"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Features
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#how-it-works"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          How It Works
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#testimonials"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Testimonials
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#pricing"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Pricing Plans
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#faq"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          FAQ & Support
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#contact"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Contact Us
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Services Column */}
                  <div>
                    <h4 className="text-white text-[13px] font-bold tracking-tight mb-4">
                      Services
                    </h4>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href="/#features"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          AI Smart Bins
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#features"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Fleet Automation
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#features"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Customer Support
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#features"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Data & Reporting
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/contact"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Custom Builds
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Resources Column */}
                  <div>
                    <h4 className="text-white text-[13px] font-bold tracking-tight mb-4">
                      Resources
                    </h4>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href="/#ecosystem"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Integrations
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#how-it-works"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          How We Work
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#faq"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          FAQ
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#pricing"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Pricing
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#contact"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Schedule Walkthrough
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Legal Column */}
                  <div>
                    <h4 className="text-white text-[13px] font-bold tracking-tight mb-4">
                      Legal
                    </h4>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href="/about"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Privacy Policy
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/about"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Terms of Service
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/about"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          Cookie Policy
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/about"
                          className="text-white/60 hover:text-white text-[13px] transition-colors"
                        >
                          REMA Compliance
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Status & Copyright Bar (Matching Reflex Screenshot) */}
              <div className="border-t border-white/10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
                <div>© 2026 Wastenet AI. All rights reserved.</div>

                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-white/70 font-medium">
                    All agents operational
                  </span>
                </div>
              </div>
            </div>

            {/* ================================================================
                THE GRAND SHIMMERING WORDMARK (Edge-to-Edge Accrue Shimmer Animation)
               ================================================================ */}
            <div className="relative w-full overflow-hidden select-none pointer-events-none pt-4 pb-2 flex justify-center items-center">
              <svg
                viewBox="0 0 1300 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto max-h-[140px] sm:max-h-[200px] lg:max-h-[260px]"
              >
                <defs>
                  {/* Infinite Sweeping Shimmer Beam Gradient */}
                  <linearGradient
                    id="wastenetShimmerBeam"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#1B4D3E" stopOpacity="0.25" />
                    <stop offset="30%" stopColor="#1B4D3E" stopOpacity="0.25" />
                    <stop offset="46%" stopColor="#34D399" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="54%" stopColor="#34D399" stopOpacity="0.85" />
                    <stop offset="70%" stopColor="#1B4D3E" stopOpacity="0.25" />
                    <stop
                      offset="100%"
                      stopColor="#1B4D3E"
                      stopOpacity="0.25"
                    />
                    <animate
                      attributeName="x1"
                      from="-100%"
                      to="100%"
                      dur="5.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="x2"
                      from="0%"
                      to="200%"
                      dur="5.5s"
                      repeatCount="indefinite"
                    />
                  </linearGradient>

                  {/* Subtle Faint Base Outline */}
                  <linearGradient
                    id="wastenetBaseOutline"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
                  </linearGradient>
                </defs>

                {/* Base outline text */}
                <text
                  x="50%"
                  y="65%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="none"
                  stroke="url(#wastenetBaseOutline)"
                  strokeWidth="1.2"
                  letterSpacing="0.08em"
                  className="font-black text-[155px] sm:text-[185px] uppercase"
                  style={{
                    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
                  }}
                >
                  WASTENET
                </text>

                {/* Radiant Shimmer Stroke layer */}
                <text
                  x="50%"
                  y="65%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="none"
                  stroke="url(#wastenetShimmerBeam)"
                  strokeWidth="1.6"
                  letterSpacing="0.08em"
                  className="font-black text-[155px] sm:text-[185px] uppercase"
                  style={{
                    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
                  }}
                >
                  WASTENET
                </text>
              </svg>
            </div>
          </footer>
        </div>
      </PageTransition>
    </>
  );
}
