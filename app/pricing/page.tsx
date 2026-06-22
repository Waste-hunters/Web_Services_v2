'use client';

import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export default function PricingPage() {
  const tiers = [
    {
      name: 'Basic',
      price: 'RWF 50,000',
      period: '/month',
      description:
        '1 device, waste reports, email alerts. Perfect for small businesses starting their waste intelligence journey.',
      features: ['1 device', 'Waste reports', 'Email alerts', 'Basic dashboard'],
      highlighted: false,
    },
    {
      name: 'Standard',
      price: 'RWF 150,000',
      period: '/month',
      description:
        'Up to 5 devices, automated compliance reports, SMS alerts, full dashboard. Ideal for hotels and hospitals.',
      features: [
        'Up to 5 devices',
        'Automated compliance reports',
        'SMS alerts',
        'Full dashboard',
        'Waste marketplace access',
      ],
      highlighted: true,
    },
    {
      name: 'Enterprise',
      price: 'RWF 400,000+',
      period: '/month',
      description:
        'Unlimited devices, custom reports, API access, dedicated support and SLA. Built for large facilities and multi-location businesses.',
      features: [
        'Unlimited devices',
        'Custom reports',
        'API access',
        'Dedicated support & SLA',
        'Multi-location management',
      ],
      highlighted: false,
    },
  ];

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white pt-32 pb-20">
          <section className="py-12">
            <div className="max-w-[1200px] mx-auto px-6">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-block mb-6">
                  <span className="px-4 py-2 bg-[#113222]/10 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#113222]/20">
                    PRICING
                  </span>
                </div>
                <h1 className="text-[48px] md:text-[64px] font-black leading-[1.1] text-[#113222] mb-6 tracking-tight">
                  Simple, transparent pricing
                </h1>
                <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                  Choose a plan that fits your waste intelligence needs. Know your waste, grow your value.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-8">
                {tiers.map((tier, idx) => (
                  <motion.div
                    key={tier.name}
                    className={`relative rounded-3xl p-8 border transition-all hover:shadow-xl ${
                      tier.highlighted
                        ? 'bg-[#113222] text-white border-[#113222] scale-105 shadow-xl'
                        : 'bg-white text-gray-900 border-gray-200 hover:border-[#113222]'
                    }`}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                  >
                    {tier.highlighted && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                        Most Popular
                      </span>
                    )}
                    <h2 className={`text-2xl font-black mb-2 ${tier.highlighted ? 'text-white' : 'text-gray-900'}`}>
                      {tier.name}
                    </h2>
                    <div className="mb-4">
                      <span className={`text-4xl font-black ${tier.highlighted ? 'text-white' : 'text-[#113222]'}`}>
                        {tier.price}
                      </span>
                      <span className={`text-sm ${tier.highlighted ? 'text-white/70' : 'text-gray-500'}`}>
                        {tier.period}
                      </span>
                    </div>
                    <p className={`text-sm leading-relaxed mb-6 ${tier.highlighted ? 'text-white/80' : 'text-gray-600'}`}>
                      {tier.description}
                    </p>
                    <ul className="space-y-3 mb-8">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm">
                          <Check className={`w-4 h-4 shrink-0 ${tier.highlighted ? 'text-emerald-300' : 'text-[#113222]'}`} />
                          <span className={tier.highlighted ? 'text-white/90' : 'text-gray-700'}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/contact"
                      className={`block text-center py-3 rounded-full text-sm font-bold transition-all hover:scale-105 ${
                        tier.highlighted
                          ? 'bg-white text-[#113222] hover:bg-gray-100'
                          : 'bg-[#113222] text-white hover:bg-[#0d2b1e]'
                      }`}
                    >
                      Request a Pilot
                    </Link>
                  </motion.div>
                ))}
              </div>

              <motion.p
                className="text-center text-gray-500 text-sm mt-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                All plans include onboarding support. Contact us at{' '}
                <a href="mailto:isaprecieux112@gmail.com" className="text-[#113222] font-semibold hover:underline">
                  isaprecieux112@gmail.com
                </a>{' '}
                for custom enterprise pricing.
              </motion.p>
            </div>
          </section>

          <section className="py-16">
            <div className="max-w-[1200px] mx-auto px-6">
              <motion.div
                className="bg-gradient-to-br from-[#113222] to-[#0d2b1e] rounded-3xl p-8 md:p-12"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="grid md:grid-cols-4 gap-6 pt-4">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Image src="/logo-green.png" alt="Wastrica" width={24} height={24} className="brightness-0 invert" />
                      <span className="text-lg font-black text-white">Wastrica</span>
                    </div>
                    <p className="text-white/50 text-xs">Waste intelligence, built to scale.</p>
                    <p className="text-white/40 text-xs mt-2">© 2025 Wastrica. All rights reserved.</p>
                  </div>
                  <div>
                    <h3 className="text-white text-sm font-bold mb-3">Quick Links</h3>
                    <ul className="space-y-1.5">
                      <li><Link href="/about" className="text-white/50 hover:text-white text-xs transition-colors">About Us</Link></li>
                      <li><Link href="/how-it-works" className="text-white/50 hover:text-white text-xs transition-colors">How It Works</Link></li>
                      <li><Link href="/pricing" className="text-white/50 hover:text-white text-xs transition-colors">Pricing</Link></li>
                      <li><Link href="/faq" className="text-white/50 hover:text-white text-xs transition-colors">FAQ</Link></li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-white text-sm font-bold mb-3">Support</h3>
                    <ul className="space-y-1.5">
                      <li><Link href="/contact" className="text-white/50 hover:text-white text-xs transition-colors">Help</Link></li>
                      <li><Link href="/faq" className="text-white/50 hover:text-white text-xs transition-colors">FAQ</Link></li>
                      <li><Link href="/contact" className="text-white/50 hover:text-white text-xs transition-colors">Contact</Link></li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-white text-sm font-bold mb-3">Legal</h3>
                    <ul className="space-y-1.5">
                      <li><a href="#" className="text-white/50 hover:text-white text-xs transition-colors">Privacy Policy</a></li>
                      <li><a href="#" className="text-white/50 hover:text-white text-xs transition-colors">Terms of Services</a></li>
                      <li><a href="#" className="text-white/50 hover:text-white text-xs transition-colors">Cookies</a></li>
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
