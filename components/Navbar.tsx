'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: 'Features', href: '/#features' },
    { name: 'Solutions', href: '/#portals' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'About', href: '/about' },
    { name: 'Resources', href: '/faq' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 pt-5 px-4 sm:px-6">
      <div className="max-w-[1120px] mx-auto bg-white rounded-full shadow-[0_10px_35px_rgba(0,0,0,0.08)] border border-black/[0.04] pl-3.5 pr-2.5 py-2 flex items-center justify-between">
        {/* Left Brand Logo (Rounded square icon + Uppercase Brand Name) */}
        <Link href="/" className="flex items-center gap-2.5 group pl-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-gradient-to-b from-[#1B5E4B] to-[#0F3D30] text-white shadow-2xs transition-transform group-hover:scale-105">
            <Image
              src="/logo_main.png"
              alt="Wastrica"
              width={18}
              height={18}
              style={{ width: 'auto', height: 'auto' }}
              className="h-4 w-auto object-contain brightness-0 invert"
            />
          </div>
          <span className="text-[15.5px] font-extrabold uppercase tracking-[0.04em] text-[#0D261E]">
            WASTRICA
          </span>
        </Link>

        {/* Center Plain Navigation Links (Exact VAYNEX 5-link row) */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`text-[13.5px] font-medium transition-colors ${
                  active
                    ? 'text-[#0D261E] font-semibold'
                    : 'text-[#5A6B65] hover:text-[#0D261E]'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Right CTA Actions: Plain "Log in" + Pill "Get Started" */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            href="/auth/login"
            className="text-[13.5px] font-medium text-[#5A6B65] hover:text-[#0D261E] transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/auth/register"
            className="px-5 py-2.5 bg-[#124B3B] hover:bg-[#0C362A] text-white text-[13.5px] font-semibold rounded-full transition-all hover:scale-[1.02] shadow-2xs"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-[#0D261E] hover:text-[#124B3B] transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={mobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 mx-2 bg-white shadow-xl rounded-3xl py-5 px-6 flex flex-col gap-3 animate-slideDown border border-[#DCE6E1]">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`text-[15px] font-medium transition-colors py-1 ${
                isActive(item.href) ? 'text-[#124B3B] font-semibold' : 'text-[#5A6B65] hover:text-[#0D261E]'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          <div className="flex flex-col gap-2.5 mt-3 pt-3 border-t border-[#E4EDE8]">
            <Link
              href="/auth/register"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-3 bg-[#124B3B] hover:bg-[#0C362A] text-white text-[14px] font-semibold rounded-full transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-3 border border-[#DCE6E1] text-[#0D261E] text-[14px] font-semibold rounded-full transition-colors"
            >
              Log in
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
