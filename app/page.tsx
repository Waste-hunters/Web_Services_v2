'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const featureCards = [
    {
      bg: 'bg-[#f4f9fd]', // light blue
      image: '/feature-smartbins.png',
      title: 'Smart Bins',
      description: 'AI-powered fill-level monitoring',
    },
    {
      bg: 'bg-[#f0fcf2]', // light green
      image: '/feature-routes.png',
      title: 'Route Optimization',
      description: 'Efficient collection scheduling',
    },
    {
      bg: 'bg-[#f0fbfb]', // light cyan
      image: '/feature-analytics.png',
      title: 'Data Analytics',
      description: 'Real-time waste insights',
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white">
      {/* ─────────── NAVBAR ─────────── */}
      <nav className="absolute top-0 w-full z-50 pt-8 pb-4">
        <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo-green.png" alt="GreenIQ" width={28} height={28} />
            <span className="text-[22px] font-extrabold text-[#113222] tracking-tight">
              GreenIQ
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {['Home', 'About Us', 'Features', 'Our Work', 'Contact'].map((item) => (
              <a
                key={item}
                href={item === 'Contact' ? '/contact' : `#${item.toLowerCase().replace(' ', '-')}`}
                className="text-[14px] font-bold text-[#113222] hover:text-[#2e7d32] transition-colors"
              >
                {item}
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/contact"
              className="px-6 py-2.5 bg-[#113222] hover:bg-[#1a4a33] text-white text-[13px] font-bold rounded-full transition-colors"
            >
              Get App
            </Link>
            <Link
              href="/auth/login"
              className="px-6 py-2.5 bg-[#113222] hover:bg-[#1a4a33] text-white text-[13px] font-bold rounded-full transition-colors"
            >
              Log In
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 text-[#113222]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl py-6 px-6 flex flex-col gap-4 z-50">
            {['Home', 'About Us', 'Features', 'Our Work', 'Contact'].map((item) => (
              <a
                key={item}
                href={item === 'Contact' ? '/contact' : `#${item.toLowerCase().replace(' ', '-')}`}
                className="text-[16px] font-bold text-[#113222]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            <div className="flex flex-col gap-2 mt-4">
              <Link href="/contact" className="text-center py-3 bg-[#113222] hover:bg-[#1a4a33] text-white text-[14px] font-bold rounded-full transition-colors">
                Get App
              </Link>
              <Link href="/auth/login" className="text-center py-3 bg-[#113222] hover:bg-[#1a4a33] text-white text-[14px] font-bold rounded-full transition-colors">
                Log In
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ─────────── HERO SECTION ─────────── */}
      <section className="relative pt-[160px] pb-[180px] lg:pt-[200px] lg:pb-[240px] bg-white overflow-hidden">
        {/* Background Image & Gradients */}
        <div className="absolute right-0 top-0 w-full md:w-[85%] lg:w-[75%] h-full pointer-events-none z-0">
          <Image
            src="/home.png"
            alt="Hero Background"
            fill
            className="object-cover object-right-top md:object-right opacity-95"
            priority
          />
          {/* Fade left side to white so text is readable */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent w-full md:w-[60%]"></div>
          {/* Fade bottom to white so cards blend perfectly */}
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-white via-white/80 to-transparent"></div>
          <div className="absolute inset-x-0 bottom-0 h-[10%] bg-white"></div>
        </div>

        {/* Hero Text Content */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-6">
          <div className="max-w-[600px]">
            <h1 className="text-[56px] md:text-[72px] lg:text-[84px] leading-[1.05] font-black text-[#113222] tracking-tight mb-6">
              Smart Waste,<br />
              Cleaner Cities
            </h1>
            <p className="text-[15px] md:text-[16px] font-semibold text-[#333] leading-relaxed mb-8 max-w-[420px]">
              Every smart bin deployed creates a ripple of positive change for Rwanda&apos;s waste management future
            </p>
            <a
              href="#mission"
              className="inline-block px-8 py-3.5 bg-[#113222] hover:bg-[#1a4a33] text-white text-[15px] font-extrabold rounded-full transition-all hover:scale-105 shadow-sm"
            >
              Our Approach
            </a>
          </div>
        </div>
      </section>

      {/* ─────────── FEATURE CARDS ─────────── */}
      <section id="features" className="relative z-20 max-w-[1100px] mx-auto px-6 -mt-[140px] lg:-mt-[180px] pb-24">
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {featureCards.map((card, idx) => (
            <div
              key={idx}
              className={`${card.bg} rounded-[32px] p-8 md:p-10 flex flex-col items-center text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform hover:-translate-y-2 duration-300`}
            >
              <div className="w-[140px] h-[90px] md:w-[160px] md:h-[100px] rounded-2xl overflow-hidden mb-6 shadow-sm">
                <Image
                  src={card.image}
                  alt={card.title}
                  width={160}
                  height={100}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-[22px] font-extrabold text-[#113222] mb-2 tracking-tight">
                {card.title}
              </h3>
              <p className="text-[14px] text-[#444] font-semibold leading-snug">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────── MISSION SECTION ─────────── */}
      <section id="mission" className="py-16 md:py-24 bg-white relative">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid lg:grid-cols-[280px_1fr_280px] gap-12 lg:gap-16 items-center">
            
            {/* Left Image */}
            <div className="hidden lg:block w-full aspect-[4/5] rounded-[24px] overflow-hidden shadow-lg">
              <Image
                src="/mission-left.png"
                alt="Smart waste bins"
                width={280}
                height={350}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Center Text */}
            <div className="text-center">
              <h2 className="text-[36px] md:text-[44px] font-black leading-[1.1] text-[#113222] mb-6 tracking-tight">
                Leading the Way for<br />Ecological Change
              </h2>
              <p className="text-[15px] font-semibold text-[#555] leading-relaxed mb-8 max-w-[480px] mx-auto">
                We are passionate environmental advocates committed to protecting our planet and promoting sustainable living through intelligent infrastructure.
              </p>
              <Link
                href="/contact"
                className="inline-block px-8 py-3.5 bg-[#113222] hover:bg-[#1a4a33] text-white text-[15px] font-extrabold rounded-full transition-all"
              >
                Learn More
              </Link>
            </div>

            {/* Right Image */}
            <div className="hidden lg:block w-full aspect-[4/5] rounded-[24px] overflow-hidden shadow-lg">
              <Image
                src="/mission-right.png"
                alt="Clean city"
                width={280}
                height={350}
                className="w-full h-full object-cover"
              />
            </div>

          </div>
        </div>
      </section>

      {/* ─────────── IMPACT SECTION (Keeping it clean and compact) ─────────── */}
      <section id="our-work" className="py-24 bg-[#f8fafc]">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <h2 className="text-[36px] md:text-[44px] font-black leading-[1.1] text-[#113222] mb-12 tracking-tight">
            Making an Impact,<br />One Feature at a Time
          </h2>
          
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { title: 'Real-time Data', desc: 'IoT bins transmit live fill-levels.' },
              { title: 'Smart Routes', desc: 'AI reduces collection fuel by 40%.' },
              { title: 'Reporting', desc: 'Instant visibility for authorities.' },
              { title: 'Engagement', desc: 'Transparent data for citizens.' }
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-8 rounded-[24px] shadow-sm flex flex-col items-center">
                <h3 className="text-[18px] font-extrabold text-[#113222] mb-3">{item.title}</h3>
                <p className="text-[14px] text-[#555] font-semibold">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────── FOOTER ─────────── */}
      <footer className="bg-white pt-20 pb-10 border-t border-gray-100">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
            <div className="flex items-center gap-2.5">
              <Image src="/logo-green.png" alt="GreenIQ" width={32} height={32} />
              <span className="text-[24px] font-black text-[#113222] tracking-tight">GreenIQ</span>
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              {['Home', 'About Us', 'Features', 'Contact'].map((item) => (
                <a key={item} href="#" className="text-[14px] font-bold text-[#113222] hover:text-[#2e7d32]">
                  {item}
                </a>
              ))}
            </div>
          </div>
          <div className="text-center text-[13px] font-semibold text-[#888]">
            © {new Date().getFullYear()} GreenIQ. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
