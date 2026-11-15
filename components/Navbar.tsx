'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'How It Works', href: '/how-it-works' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="fixed top-0 w-full z-50 pt-6 px-6">
      <div className="max-w-[1400px] mx-auto bg-white/80 backdrop-blur-md shadow-lg rounded-full border border-gray-200/50 px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image
            src="/logo_main.png"
            alt="wastrica"
            width={28}
            height={28}
            style={{ width: 'auto', height: 'auto' }}
            className="transition-transform group-hover:scale-110"
          />
          <span className="text-[22px] font-extrabold text-[#113222] tracking-tight">
            Wastrica
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`text-[14px] font-bold transition-all relative group ${
                isActive(item.href)
                  ? 'text-emerald-600'
                  : 'text-[#113222] hover:text-emerald-600'
              }`}
            >
              {item.name}
              <span
                className={`absolute -bottom-1 left-0 h-0.5 bg-emerald-600 transition-all ${
                  isActive(item.href) ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </Link>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/contact"
            className="px-6 py-2.5 bg-[#113222] hover:bg-emerald-600 text-white text-[13px] font-bold rounded-full transition-all hover:scale-105 shadow-sm"
          >
            Request a Pilot
          </Link>
          <Link
            href="/auth/login"
            className="px-6 py-2.5 border-2 border-[#113222] hover:bg-[#113222] text-[#113222] hover:text-white text-[13px] font-bold rounded-full transition-all hover:scale-105"
          >
            Log In
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-[#113222] hover:text-emerald-600 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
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
        <div className="md:hidden mt-4 mx-6 bg-white/90 backdrop-blur-md shadow-xl rounded-3xl py-6 px-6 flex flex-col gap-4 animate-slideDown border border-gray-200/50">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`text-[16px] font-bold transition-colors ${
                isActive(item.href) ? 'text-emerald-600' : 'text-[#113222] hover:text-emerald-600'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          <div className="flex flex-col gap-2 mt-4">
            <Link
              href="/contact"
              className="text-center py-3 bg-[#113222] hover:bg-emerald-600 text-white text-[14px] font-bold rounded-full transition-colors"
            >
              Request a Pilot
            </Link>
            <Link
              href="/auth/login"
              className="text-center py-3 border-2 border-[#113222] hover:bg-[#113222] text-[#113222] hover:text-white text-[14px] font-bold rounded-full transition-colors"
            >
              Log In
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
