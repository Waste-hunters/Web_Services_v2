'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export interface NavSubItem {
  name: string;
  href: string;
  id: string;
  description: string;
}

export interface NavCategoryConfig {
  name: string;
  href?: string;
  id: string;
  children?: NavSubItem[];
}

const NAV_CATEGORIES: NavCategoryConfig[] = [
  { name: 'Home', href: '/#hero', id: 'hero' },
  {
    name: 'Platform',
    id: 'platform',
    children: [
      {
        name: 'Features & Capabilities',
        href: '/#features',
        id: 'features',
        description: 'Edge AI computer vision, smart bins & fleet routing',
      },
      {
        name: 'How It Works',
        href: '/#how-it-works',
        id: 'how-it-works',
        description: '4-stage closed loop automated waste workflow',
      },
    ],
  },
  { name: 'Pricing', href: '/#pricing', id: 'pricing' },
  {
    name: 'Resources',
    id: 'resources',
    children: [
      {
        name: 'Testimonials',
        href: '/#testimonials',
        id: 'testimonials',
        description: 'What commercial facilities and haulers say',
      },
      {
        name: 'FAQ & Support',
        href: '/#faq',
        id: 'faq',
        description: 'REMA compliance, telemetry pucks & billing',
      },
    ],
  },
  { name: 'Contact', href: '/#contact', id: 'contact' },
];

const NOTCH_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

const TEXT_ROLL_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 28,
  mass: 0.6,
};

function KnotchNavItem({
  name,
  href,
  active,
  hoveredItem,
  setHoveredItem,
  onClick,
}: {
  name: string;
  href: string;
  active: boolean;
  hoveredItem: string | null;
  setHoveredItem: (name: string | null) => void;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const isHovered = hoveredItem === name;

  return (
    <Link
      href={href}
      onClick={onClick}
      onMouseEnter={() => setHoveredItem(name)}
      onFocus={() => setHoveredItem(name)}
      className="relative px-3 py-1.5 select-none group"
    >
      {/* Sliding Magnetic Hover Pill */}
      {isHovered && !active && (
        <motion.span
          layoutId="knotch-nav-hover-pill"
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="absolute inset-0 rounded-full bg-[#EAF3EE] border border-[#CFE2D9]/80"
        />
      )}

      <motion.div
        whileTap={{ scale: 0.94 }}
        className="relative z-10 flex flex-col items-center justify-center"
      >
        <span className="relative block h-[18px] overflow-hidden text-[13.5px] leading-[18px] tracking-[-0.01em]">
          <motion.span
            animate={{ y: isHovered ? '-100%' : '0%' }}
            transition={TEXT_ROLL_SPRING}
            className={`block ${
              active
                ? 'text-[#0E6245] font-bold'
                : 'text-[#0C221B] font-semibold group-hover:text-[#0E6245]'
            }`}
          >
            {name}
          </motion.span>
          <motion.span
            animate={{ y: isHovered ? '-100%' : '0%' }}
            transition={TEXT_ROLL_SPRING}
            aria-hidden="true"
            className="block font-bold text-[#0E6245]"
          >
            {name}
          </motion.span>
        </span>

        {active && (
          <motion.span
            layoutId="knotch-active-underline"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute -bottom-1.5 left-1 right-1 h-[2.5px] rounded-full bg-[#0E6245]"
          />
        )}
      </motion.div>
    </Link>
  );
}

function KnotchNavCategoryItem({
  category,
  active,
  hoveredCategory,
  setHoveredCategory,
  onSubItemClick,
  onItemClick,
}: {
  category: NavCategoryConfig;
  active: boolean;
  hoveredCategory: string | null;
  setHoveredCategory: (name: string | null) => void;
  onSubItemClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string, id: string) => void;
  onItemClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string, id: string) => void;
}) {
  const isHovered = hoveredCategory === category.name;
  const hasChildren = Boolean(category.children && category.children.length > 0);

  if (!hasChildren && category.href) {
    return (
      <Link
        href={category.href}
        onClick={(e) => onItemClick?.(e, category.href!, category.id)}
        onMouseEnter={() => setHoveredCategory(category.name)}
        onFocus={() => setHoveredCategory(category.name)}
        className="relative px-3 py-1.5 select-none group"
      >
        {isHovered && !active && (
          <motion.span
            layoutId="knotch-nav-hover-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-[#EAF3EE] border border-[#CFE2D9]/80"
          />
        )}

        <motion.div
          whileTap={{ scale: 0.94 }}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          <span className="relative block h-[18px] overflow-hidden text-[13.5px] leading-[18px] tracking-[-0.01em]">
            <motion.span
              animate={{ y: isHovered ? '-100%' : '0%' }}
              transition={TEXT_ROLL_SPRING}
              className={`block ${
                active
                  ? 'text-[#0E6245] font-bold'
                  : 'text-[#0C221B] font-semibold group-hover:text-[#0E6245]'
              }`}
            >
              {category.name}
            </motion.span>
            <motion.span
              animate={{ y: isHovered ? '-100%' : '0%' }}
              transition={TEXT_ROLL_SPRING}
              aria-hidden="true"
              className="block font-bold text-[#0E6245]"
            >
              {category.name}
            </motion.span>
          </span>

          {active && (
            <motion.span
              layoutId="knotch-active-underline"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute -bottom-1.5 left-1 right-1 h-[2.5px] rounded-full bg-[#0E6245]"
            />
          )}
        </motion.div>
      </Link>
    );
  }

  return (
    <div
      onMouseEnter={() => setHoveredCategory(category.name)}
      onMouseLeave={() => setHoveredCategory(null)}
      className="relative"
    >
      <button
        type="button"
        onClick={() => setHoveredCategory(isHovered ? null : category.name)}
        className="relative px-3 py-1.5 select-none group flex items-center gap-1.5 outline-none cursor-pointer"
      >
        {isHovered && !active && (
          <motion.span
            layoutId="knotch-nav-hover-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-[#EAF3EE] border border-[#CFE2D9]/80"
          />
        )}

        <div className="relative z-10 flex flex-col items-center justify-center">
          <div className="flex items-center gap-1">
            <span
              className={`text-[13.5px] leading-[18px] tracking-[-0.01em] transition-colors ${
                active
                  ? 'text-[#0E6245] font-bold'
                  : 'text-[#0C221B] font-semibold group-hover:text-[#0E6245]'
              }`}
            >
              {category.name}
            </span>
            <svg
              className={`h-3 w-3 text-[#556D63] transition-transform duration-200 ${
                isHovered ? 'rotate-180 text-[#0E6245]' : ''
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {active && (
            <motion.span
              layoutId="knotch-active-underline"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute -bottom-1.5 left-1 right-1 h-[2.5px] rounded-full bg-[#0E6245]"
            />
          )}
        </div>
      </button>

      {/* Floating Popover Dropdown */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 440, damping: 30 }}
            className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50 min-w-[275px]"
          >
            <div className="rounded-2xl border border-[#DCE7E1] bg-white p-2 shadow-[0_18px_40px_rgba(12,34,27,0.14)] backdrop-blur-md">
              <div className="flex flex-col gap-1">
                {category.children?.map((sub) => (
                  <Link
                    key={sub.name}
                    href={sub.href}
                    onClick={(e) => {
                      onSubItemClick(e, sub.href, sub.id);
                      setHoveredCategory(null);
                    }}
                    className="group/sub flex flex-col rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-[#EAF3EE]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-bold text-[#0C221B] group-hover/sub:text-[#0E6245] transition-colors">
                        {sub.name}
                      </span>
                      <span className="text-[11px] text-[#0E6245] opacity-0 group-hover/sub:opacity-100 transition-opacity">
                        ↗
                      </span>
                    </div>
                    <span className="text-[11.5px] text-[#6E827A] leading-snug mt-0.5">
                      {sub.description}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Smooth scroll handler for single page experience
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    sectionId: string
  ) => {
    if (pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(sectionId);
      if (el) {
        const topOffset = 82;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - topOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
        setActiveSection(sectionId);
        window.history.pushState(null, '', `#${sectionId}`);
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 90);
      if (y <= 90) {
        setIsPinnedOpen(false);
      }

      // Dynamic scroll-spy for single page sections
      if (pathname === '/') {
        const sectionIds = [
          'hero',
          'features',
          'how-it-works',
          'testimonials',
          'pricing',
          'faq',
          'contact',
        ];
        const scrollPosition = y + 150;

        for (let i = sectionIds.length - 1; i >= 0; i--) {
          const section = document.getElementById(sectionIds[i]);
          if (section) {
            const top = section.offsetTop;
            if (scrollPosition >= top) {
              setActiveSection(sectionIds[i]);
              return;
            }
          }
        }
        setActiveSection('hero');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Handle direct hash navigation on initial landing
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.replace('#', '');
      const validSections = [
        'hero',
        'features',
        'how-it-works',
        'testimonials',
        'pricing',
        'faq',
        'contact',
      ];
      if (validSections.includes(hash)) {
        setActiveSection(hash);
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            const topOffset = 82;
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - topOffset;
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth',
            });
          }
        }, 300);
      }
    }
  }, []);

  // Expanded when at top of page, or when hovered/clicked while scrolled down
  const isExpanded = !isScrolled || isHovered || isPinnedOpen;

  const isCategoryActive = (category: NavCategoryConfig) => {
    if (pathname !== '/') return pathname === category.href;
    if (category.id === 'hero' || category.id === 'home') {
      return activeSection === 'hero';
    }
    if (category.id === 'platform') {
      return activeSection === 'features' || activeSection === 'how-it-works';
    }
    if (category.id === 'pricing') {
      return activeSection === 'pricing';
    }
    if (category.id === 'resources') {
      return activeSection === 'testimonials' || activeSection === 'faq';
    }
    if (category.id === 'contact') {
      return activeSection === 'contact';
    }
    return false;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none">
      {/* ====================================================================
          DESKTOP KNOTCH DYNAMIC NOTCH NAVIGATION (SEAMLESS SOLID WHITE + UNIFIED DROP SHADOW)
         ==================================================================== */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setHoveredItem(null);
        }}
        className="hidden md:flex items-start justify-center pointer-events-auto relative drop-shadow-[0_12px_28px_rgba(12,34,27,0.12)]"
      >
        {/* Left Inverted Concave SVG Ear — Seamless Solid White, No Border Seam */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0 -mr-[1px] select-none pointer-events-none"
        >
          <path
            d="M24 0H0C13.2548 0 24 10.7452 24 24V0Z"
            fill="#FFFFFF"
          />
        </svg>

        {/* Main Morphing Notch Body */}
        <motion.nav
          layout
          transition={NOTCH_SPRING}
          onClick={() => {
            if (isScrolled && !isExpanded) {
              setIsPinnedOpen(true);
            }
          }}
          aria-label="Main Navigation"
          className={`relative flex items-center bg-white rounded-b-[26px] ${
            isExpanded
              ? 'justify-between px-5 py-2.5 gap-6'
              : 'justify-center px-8 py-2.5 cursor-pointer'
          }`}
        >
          {/* Green Wastrica Logo (Centered when collapsed, Left-aligned with brand name when expanded) */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2.5 group shrink-0"
          >
            <motion.div
              layout="position"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              transition={TEXT_ROLL_SPRING}
              className="flex items-center justify-center"
            >
              <Image
                src="/logo_main.png"
                alt="Wastrica"
                width={28}
                height={28}
                style={{ width: 'auto', height: 'auto' }}
                className="h-6 w-auto object-contain"
              />
            </motion.div>

            <AnimatePresence mode="popLayout" initial={false}>
              {isExpanded && (
                <motion.span
                  key="brand-wordmark"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.18 }}
                  className="text-[15px] font-extrabold uppercase tracking-[0.04em] text-[#0C221B] group-hover:text-[#134A3C] transition-colors whitespace-nowrap"
                >
                  WASTRICA
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {/* Center & Right Dynamic Content: Expands on Top of Page or on Hover */}
          <AnimatePresence mode="popLayout" initial={false}>
            {isExpanded && (
              <motion.div
                key="expanded-nav"
                initial={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                  mass: 0.75,
                }}
                className="flex items-center gap-5"
              >
                {/* Divider */}
                <span
                  aria-hidden="true"
                  className="h-4 w-[1px] bg-[#DCE8E2]"
                />

                {/* Center Categorized Navigation Links (Home, Platform ▾, Pricing, Resources ▾, Contact) */}
                <div
                  onMouseLeave={() => setHoveredCategory(null)}
                  className="flex items-center gap-0.5 sm:gap-1"
                >
                  {NAV_CATEGORIES.map((cat) => (
                    <KnotchNavCategoryItem
                      key={cat.name}
                      category={cat}
                      active={isCategoryActive(cat)}
                      hoveredCategory={hoveredCategory}
                      setHoveredCategory={setHoveredCategory}
                      onSubItemClick={handleNavClick}
                      onItemClick={handleNavClick}
                    />
                  ))}
                </div>

                {/* Divider */}
                <span
                  aria-hidden="true"
                  className="h-4 w-[1px] bg-[#DCE8E2]"
                />

                {/* Right CTA Actions: Log in + Animated Knotch CTA Button */}
                <div className="flex items-center gap-2">
                  <KnotchNavItem
                    name="Log in"
                    href="/auth/login"
                    active={pathname === '/auth/login'}
                    hoveredItem={hoveredItem}
                    setHoveredItem={setHoveredItem}
                  />

                  <Link
                    href="/auth/register"
                    onMouseEnter={() => setCtaHovered(true)}
                    onMouseLeave={() => setCtaHovered(false)}
                    className="group relative inline-flex items-center gap-2.5 rounded-full bg-[#134A3C] pl-4 pr-2 py-1.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(19,74,60,0.22)] transition-shadow hover:shadow-[0_10px_26px_rgba(19,74,60,0.34)]"
                  >
                    <motion.div
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-2.5"
                    >
                      {/* Rolling CTA Label */}
                      <span className="relative block h-[18px] overflow-hidden leading-[18px]">
                        <motion.span
                          animate={{ y: ctaHovered ? '-100%' : '0%' }}
                          transition={TEXT_ROLL_SPRING}
                          className="block"
                        >
                          Get Started
                        </motion.span>
                        <motion.span
                          animate={{ y: ctaHovered ? '-100%' : '0%' }}
                          transition={TEXT_ROLL_SPRING}
                          aria-hidden="true"
                          className="block text-emerald-200"
                        >
                          Get Started
                        </motion.span>
                      </span>

                      {/* Knotch Diagonal Arrow Swap Badge */}
                      <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#134A3C] overflow-hidden">
                        <motion.svg
                          animate={{
                            x: ctaHovered ? 18 : 0,
                            y: ctaHovered ? -18 : 0,
                          }}
                          transition={TEXT_ROLL_SPRING}
                          className="h-3.5 w-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.3}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 17L17 7M17 7H8M17 7V16"
                          />
                        </motion.svg>
                        <motion.svg
                          initial={{ x: -18, y: 18 }}
                          animate={{
                            x: ctaHovered ? 0 : -18,
                            y: ctaHovered ? 0 : 18,
                          }}
                          transition={TEXT_ROLL_SPRING}
                          aria-hidden="true"
                          className="absolute h-3.5 w-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.3}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 17L17 7M17 7H8M17 7V16"
                          />
                        </motion.svg>
                      </span>
                    </motion.div>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>

        {/* Right Inverted Concave SVG Ear — Seamless Solid White, No Border Seam */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0 -ml-[1px] select-none pointer-events-none"
        >
          <path
            d="M0 0H24C10.7452 0 0 10.7452 0 24V0Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* ====================================================================
          MOBILE / TABLET KNOTCH NOTCH NAVIGATION
         ==================================================================== */}
      <div className="flex md:hidden flex-col items-center w-full pointer-events-auto drop-shadow-[0_12px_28px_rgba(12,34,27,0.12)]">
        <div className="flex items-start justify-center">
          {/* Left Mobile SVG Ear */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="shrink-0 -mr-[1px]"
          >
            <path
              d="M20 0H0C11.0457 0 20 8.95431 20 20V0Z"
              fill="#FFFFFF"
            />
          </svg>

          <motion.div
            layout
            transition={NOTCH_SPRING}
            className="bg-white rounded-b-[24px] px-4 py-2.5 min-w-[270px] sm:min-w-[330px]"
          >
            <div className="flex items-center justify-between gap-6">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <Image
                  src="/logo_main.png"
                  alt="Wastrica"
                  width={24}
                  height={24}
                  style={{ width: 'auto', height: 'auto' }}
                  className="h-5 w-auto object-contain"
                />
                <span className="text-[14px] font-extrabold uppercase tracking-[0.04em] text-[#0C221B]">
                  WASTRICA
                </span>
              </Link>

              {/* Animated Morphing Hamburger Button */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECF4F0] border border-[#CFE2D9] text-[#134A3C]"
              >
                <div className="relative flex h-3.5 w-4 flex-col justify-between">
                  <motion.span
                    animate={
                      mobileMenuOpen
                        ? { rotate: 45, y: 6 }
                        : { rotate: 0, y: 0 }
                    }
                    transition={TEXT_ROLL_SPRING}
                    className="block h-[1.8px] w-full rounded-full bg-[#134A3C] origin-center"
                  />
                  <motion.span
                    animate={
                      mobileMenuOpen ? { opacity: 0, x: -6 } : { opacity: 1, x: 0 }
                    }
                    transition={{ duration: 0.15 }}
                    className="block h-[1.8px] w-3 rounded-full bg-[#134A3C] self-end"
                  />
                  <motion.span
                    animate={
                      mobileMenuOpen
                        ? { rotate: -45, y: -6 }
                        : { rotate: 0, y: 0 }
                    }
                    transition={TEXT_ROLL_SPRING}
                    className="block h-[1.8px] w-full rounded-full bg-[#134A3C] origin-center"
                  />
                </div>
              </motion.button>
            </div>

            {/* Expandable Mobile Notch Drawer */}
            <AnimatePresence initial={false}>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={NOTCH_SPRING}
                  className="overflow-hidden"
                >
                  <div className="pt-4 pb-2 mt-3 border-t border-[#E4EDE8] flex flex-col gap-1.5">
                    {NAV_CATEGORIES.map((cat, idx) => (
                      <motion.div
                        key={cat.name}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className="flex flex-col"
                      >
                        {cat.children && cat.children.length > 0 ? (
                          <div className="flex flex-col gap-1 py-1">
                            <span className="px-3.5 pt-1.5 pb-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#73887F]">
                              {cat.name}
                            </span>
                            {cat.children.map((sub) => {
                              const isSubActive = activeSection === sub.id;
                              return (
                                <Link
                                  key={sub.name}
                                  href={sub.href}
                                  onClick={(e) => {
                                    handleNavClick(e, sub.href, sub.id);
                                    setMobileMenuOpen(false);
                                  }}
                                  className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                                    isSubActive
                                      ? 'bg-[#EAF3EE] text-[#0E6245] font-bold border-l-4 border-[#0E6245]'
                                      : 'text-[#3F554D] hover:bg-[#F3F8F5] hover:text-[#0C221B]'
                                  }`}
                                >
                                  <span>{sub.name}</span>
                                  <span className="text-[11px] text-[#0E6245]">↘</span>
                                </Link>
                              );
                            })}
                          </div>
                        ) : (
                          <Link
                            href={cat.href || '/'}
                            onClick={(e) => {
                              if (cat.href) handleNavClick(e, cat.href, cat.id);
                              setMobileMenuOpen(false);
                            }}
                            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition-colors ${
                              isCategoryActive(cat)
                                ? 'bg-[#EAF3EE] text-[#0E6245] font-bold border-l-4 border-[#0E6245]'
                                : 'text-[#3F554D] hover:bg-[#F3F8F5] hover:text-[#0C221B]'
                            }`}
                          >
                            <span>{cat.name}</span>
                            <span className="text-[12px] text-[#0E6245]">↘</span>
                          </Link>
                        )}
                      </motion.div>
                    ))}

                    <div className="mt-2 pt-3 border-t border-[#E4EDE8] grid grid-cols-2 gap-2">
                      <Link
                        href="/auth/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-full border border-[#CFE2D9] bg-[#F7FAF8] py-2.5 text-center text-[13px] font-semibold text-[#0C221B] hover:bg-[#EAF3EE] transition-colors"
                      >
                        Log in
                      </Link>
                      <Link
                        href="/auth/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-full bg-[#134A3C] py-2.5 text-center text-[13px] font-semibold text-white hover:bg-[#0D352B] transition-colors"
                      >
                        Get Started
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Mobile SVG Ear */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="shrink-0 -ml-[1px]"
          >
            <path
              d="M0 0H20C8.95431 0 0 8.95431 0 20V0Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </div>
    </header>
  );
}

