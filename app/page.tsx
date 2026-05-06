'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      <section className="relative pt-[160px] pb-[80px] lg:pt-[200px] lg:pb-[100px] bg-white overflow-hidden">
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

      {/* ─────────── ABOUT US SECTION ─────────── */}
      <section id="about-us" className="py-20 md:py-32 bg-white relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-[400px_1fr_350px] gap-8 items-center">
            
            {/* Left - Text Content */}
            <div className="lg:pr-8">
              <div className="mb-4">
                <span className="text-emerald-600 text-xs font-bold uppercase tracking-wider">
                  Smart Solutions
                </span>
              </div>
              <h2 className="text-[42px] md:text-[56px] font-black leading-[1.05] text-gray-900 mb-6 tracking-tight">
                Smart Waste<br />
                Management<br />
                <span className="bg-emerald-600 text-white px-3 py-1 inline-block">For Rwanda</span>
              </h2>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-8 max-w-sm">
                Transform waste collection with AI-powered smart bins. Real-time monitoring, optimized routes, and data-driven insights for cleaner cities across Rwanda.
              </p>
              <div className="flex gap-4">
                <Link
                  href="/contact"
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-full transition-all shadow-md"
                >
                  Get Started
                </Link>
                <button className="flex items-center gap-2 px-6 py-3 border-2 border-gray-900 text-gray-900 text-sm font-bold rounded-full hover:bg-gray-900 hover:text-white transition-all">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                  </svg>
                  Watch Demo
                </button>
              </div>
              <div className="mt-12 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
                <span className="text-xs text-gray-400 font-medium">Scroll Down</span>
              </div>
            </div>

            {/* Center - Large Plant Image */}
            <div className="relative h-[500px] lg:h-[600px]">
              <Image
                src="/mission-left.png"
                alt="Smart Waste Management"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
                className="object-contain object-center"
                priority
              />
              {/* Decorative curved line */}
              <div className="absolute top-1/4 right-0 w-24 h-24 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full text-gray-300" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M 10,50 Q 30,20 60,30 T 90,50" />
                </svg>
              </div>
            </div>

            {/* Right - Product Card */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
              <div className="mb-6">
                <div className="w-full h-48 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-2xl mb-4 flex items-center justify-center overflow-hidden">
                  <Image
                    src="/mission-right.png"
                    alt="Smart Bin"
                    width={200}
                    height={200}
                    className="object-cover w-full h-full"
                  />
                </div>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">
                Smart Bins
              </h3>
              <p className="text-sm text-emerald-600 font-bold mb-4">
                IoT-Enabled Monitoring
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Real-time fill-level tracking with AI waste categorization. Reduce collection costs by 40% with optimized routes.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-emerald-600 transition-colors"
              >
                Learn More
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────── WE FOLLOW SECTION (Staircase with circular images) ─────────── */}
      <section id="how-it-works" className="py-20 md:py-32 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-6">
          
          {/* Section Header */}
          <div className="text-center mb-20">
            <div className="inline-block mb-3">
              <span className="text-emerald-600 text-xs font-bold uppercase tracking-widest px-4 py-1.5 bg-emerald-50 rounded-full">
                Our Process
              </span>
            </div>
            <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-[#113222] mb-4 tracking-tight">
              We follow a<br />
              <span className="text-emerald-600">proven process</span>
            </h2>
            <p className="text-[15px] font-medium text-gray-600 max-w-2xl mx-auto">
              Our step-by-step approach ensures efficient waste management from deployment to analytics
            </p>
          </div>

          {/* Staircase Flow with Circular Images */}
          <div className="relative max-w-4xl mx-auto">
            
            {/* Curved connecting path */}
            <svg className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 600" preserveAspectRatio="none">
              <path
                d="M 150,100 Q 250,120 350,180 T 550,300 T 650,450"
                stroke="#10b981"
                strokeWidth="3"
                fill="none"
                strokeDasharray="5,5"
                opacity="0.3"
              />
            </svg>

            {/* Step 1 - Bottom Left */}
            <div className="relative mb-16 lg:mb-20">
              <div className="flex flex-col lg:flex-row items-center gap-8 lg:mr-auto lg:max-w-md">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500 shadow-xl">
                    <Image
                      src="/mission-left.png"
                      alt="Smart Bin Deployment"
                      width={128}
                      height={128}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-lg">
                    01
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <h3 className="text-xl font-black text-[#113222] mb-2">Smart Bin Deployment</h3>
                  <p className="text-sm text-gray-600 font-medium">
                    IoT-enabled bins strategically placed across sectors with real-time monitoring
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 - Middle Center */}
            <div className="relative mb-16 lg:mb-20 lg:ml-32">
              <div className="flex flex-col lg:flex-row items-center gap-8 lg:max-w-md">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500 shadow-xl">
                    <Image
                      src="/mission-right.png"
                      alt="Data Collection"
                      width={128}
                      height={128}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-lg">
                    02
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <h3 className="text-xl font-black text-[#113222] mb-2">Real-Time Monitoring</h3>
                  <p className="text-sm text-gray-600 font-medium">
                    District dashboards track fill levels and receive instant collection alerts
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 - Upper Center-Right */}
            <div className="relative mb-16 lg:mb-20 lg:ml-64">
              <div className="flex flex-col lg:flex-row items-center gap-8 lg:max-w-md">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500 shadow-xl">
                    <Image
                      src="/mission-left.png"
                      alt="Route Optimization"
                      width={128}
                      height={128}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-lg">
                    03
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <h3 className="text-xl font-black text-[#113222] mb-2">AI Route Planning</h3>
                  <p className="text-sm text-gray-600 font-medium">
                    Smart algorithms optimize collection routes reducing fuel costs by 40%
                  </p>
                </div>
              </div>
            </div>

            {/* Step 4 - Top Right */}
            <div className="relative lg:ml-auto lg:max-w-md">
              <div className="flex flex-col lg:flex-row items-center gap-8">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500 shadow-xl">
                    <Image
                      src="/mission-right.png"
                      alt="Analytics"
                      width={128}
                      height={128}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-lg">
                    04
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <h3 className="text-xl font-black text-[#113222] mb-2">Data & Analytics</h3>
                  <p className="text-sm text-gray-600 font-medium">
                    Comprehensive insights on waste patterns and environmental impact
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <Link
              href="/contact"
              className="inline-block px-10 py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-bold rounded-full transition-all shadow-lg hover:shadow-xl"
            >
              Transform Your District
            </Link>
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
      <footer className="bg-gradient-to-br from-[#0d2b1e] to-[#113222] text-white pt-16 pb-8">
        <div className="max-w-[1200px] mx-auto px-6">
          
          {/* Main Footer Content */}
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            
            {/* Brand Column */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <Image src="/logo-green.png" alt="GreenIQ" width={36} height={36} className="brightness-0 invert" />
                <span className="text-[26px] font-black tracking-tight">GreenIQ</span>
              </div>
              <p className="text-emerald-100 text-sm font-medium leading-relaxed mb-6">
                Transforming waste management through smart technology for a cleaner, sustainable Rwanda.
              </p>
              {/* Social Links */}
              <div className="flex gap-3">
                {['twitter', 'linkedin', 'facebook'].map((social) => (
                  <a
                    key={social}
                    href="#"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-emerald-600 flex items-center justify-center transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-black mb-4">Quick Links</h3>
              <ul className="space-y-3">
                {['Home', 'About Us', 'Features', 'How It Works'].map((item) => (
                  <li key={item}>
                    <a href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-emerald-100 hover:text-emerald-400 text-sm font-medium transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="text-lg font-black mb-4">Services</h3>
              <ul className="space-y-3">
                {['Smart Bins', 'Route Optimization', 'Data Analytics', 'Real-time Monitoring'].map((item) => (
                  <li key={item}>
                    <a href="#features" className="text-emerald-100 hover:text-emerald-400 text-sm font-medium transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-lg font-black mb-4">Get in Touch</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-emerald-100 text-sm font-medium">Kigali, Rwanda</span>
                </li>
                <li className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="text-emerald-100 text-sm font-medium">info@greeniq.rw</span>
                </li>
                <li className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="text-emerald-100 text-sm font-medium">+250 788 123 456</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-white/10">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-emerald-100 text-sm font-medium">
                © {new Date().getFullYear()} GreenIQ. All rights reserved.
              </p>
              <div className="flex gap-6">
                <a href="#" className="text-emerald-100 hover:text-emerald-400 text-sm font-medium transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="text-emerald-100 hover:text-emerald-400 text-sm font-medium transition-colors">
                  Terms of Service
                </a>
              </div>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}
