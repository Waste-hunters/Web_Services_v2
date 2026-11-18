'use client';

import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';

export default function DownloadPage() {
  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white pt-32 pb-20">
          {/* Hero Section */}
          <section className="py-12 md:py-20">
            <div className="max-w-[1400px] mx-auto px-6">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="inline-block mb-6">
                    <span className="px-4 py-2 bg-[#113222] text-white text-xs font-bold uppercase tracking-wider rounded-full">
                      MOBILE APP
                    </span>
                  </div>

                  <h1 className="text-[42px] md:text-[56px] font-black leading-[1.1] text-gray-900 mb-6 tracking-tight">
                    Wastrica Collect
                    <span className="block text-[#113222]">Household Waste Payments</span>
                  </h1>

                  <p className="text-[16px] text-gray-600 leading-relaxed mb-8 max-w-lg">
                    Pay for your household waste collection service directly from your phone. Track payments, view history, and never miss a collection day.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 mb-12">
                    <a
                      href="#"
                      className="px-8 py-4 bg-[#113222] hover:bg-[#0d2b1e] text-white text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md flex items-center justify-center gap-3"
                    >
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                      </svg>
                      Download on App Store
                    </a>
                    <a
                      href="#"
                      className="px-8 py-4 bg-[#113222] hover:bg-[#0d2b1e] text-white text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md flex items-center justify-center gap-3"
                    >
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                      </svg>
                      Get it on Google Play
                    </a>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <div className="text-3xl font-black text-[#113222] mb-1">MTN</div>
                      <div className="text-sm text-gray-500 font-medium">MoMo Payment</div>
                    </div>
                    <div>
                      <div className="text-3xl font-black text-[#113222] mb-1">Airtel</div>
                      <div className="text-sm text-gray-500 font-medium">Money Payment</div>
                    </div>
                    <div>
                      <div className="text-3xl font-black text-[#113222] mb-1">24/7</div>
                      <div className="text-sm text-gray-500 font-medium">Access</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="relative h-[600px] rounded-3xl bg-gradient-to-br from-[#113222] to-[#0d2b1e] flex items-center justify-center overflow-hidden"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10" />
                  <div className="relative z-10">
                    <div className="w-72 rounded-[2.5rem] border-4 border-white/20 bg-white p-5 shadow-2xl text-[#0C221B]">
                      <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-gray-200" />
                      <div className="rounded-2xl bg-[#134A3C] p-4 text-white mb-4">
                        <div className="text-[11px] font-semibold text-emerald-200">
                          Kimironko Sector · Gasabo
                        </div>
                        <div className="mt-1 text-xl font-black">RWF 3,500</div>
                        <div className="mt-0.5 text-[11px] text-white/75">
                          Monthly Household Collection · Paid ✓
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                          <div className="text-xs font-bold text-[#0C221B]">Next Pickup</div>
                          <div className="text-[11px] text-gray-500">
                            Saturday, 08:30 AM · Agruni Ltd
                          </div>
                        </div>
                        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                          <div className="text-xs font-bold text-[#0C221B]">Payment Method</div>
                          <div className="text-[11px] text-gray-500">
                            MTN MoMo · Instant Receipt
                          </div>
                        </div>
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                          <div className="text-xs font-bold text-[#134A3C]">6-Month On-Time Streak</div>
                          <div className="text-[11px] text-[#134A3C]/80">
                            Sector Green Citizen Verified
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 bg-white">
            <div className="max-w-[1400px] mx-auto px-6">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-gray-900 mb-4 tracking-tight">
                  Everything you need
                </h2>
                <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                  Simple, fast, and secure waste payment app for Rwandan households
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    icon: '',
                    title: 'Easy Onboarding',
                    description: 'Quick phone verification with OTP. Set up your profile in minutes.',
                  },
                  {
                    icon: '',
                    title: 'Multiple Payments',
                    description: 'Pay with MTN MoMo or Airtel Money. Safe and secure transactions.',
                  },
                  {
                    icon: '',
                    title: 'Payment History',
                    description: 'Track all your payments and download receipts anytime.',
                  },
                  {
                    icon: '',
                    title: 'Smart Reminders',
                    description: 'Never miss a payment. Get timely notifications before due dates.',
                  },
                  {
                    icon: '',
                    title: 'Payment Streak',
                    description: 'Build your streak with on-time payments and earn rewards.',
                  },
                  {
                    icon: '',
                    title: 'Multi-Language',
                    description: 'Available in Kinyarwanda, English, French, and Swahili.',
                  },
                  {
                    icon: '',
                    title: 'Learn Section',
                    description: 'Tips on proper waste sorting and environmental impact.',
                  },
                  {
                    icon: '',
                    title: 'Tracking Consent',
                    description: 'Full control over your data and privacy preferences.',
                  },
                ].map((feature, idx) => (
                  <motion.div
                    key={idx}
                    className="p-6 rounded-2xl border border-gray-200 hover:border-[#113222] bg-white transition-all hover:shadow-lg"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <div className="text-4xl mb-4">{feature.icon}</div>
                    <h3 className="text-lg font-black mb-2 text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* App Flow Section */}
          <section className="py-20 bg-gray-50">
            <div className="max-w-[1400px] mx-auto px-6">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-gray-900 mb-4 tracking-tight">
                  How it works
                </h2>
                <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                  Get started in 4 simple steps
                </p>
              </motion.div>

              <div className="grid md:grid-cols-4 gap-6">
                {[
                  {
                    step: '1',
                    title: 'Download & Register',
                    description: 'Download the app and register with your phone number.',
                  },
                  {
                    step: '2',
                    title: 'Verify & Setup',
                    description: 'Enter OTP code, complete your profile, and set password.',
                  },
                  {
                    step: '3',
                    title: 'View Payments',
                    description: 'See your upcoming and overdue payments on the dashboard.',
                  },
                  {
                    step: '4',
                    title: 'Pay Instantly',
                    description: 'Choose MTN or Airtel and complete payment in seconds.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    className="relative"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                  >
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-[#113222] transition-all hover:shadow-lg">
                      <div className="w-12 h-12 bg-[#113222] text-white rounded-full flex items-center justify-center text-xl font-black mb-4">
                        {item.step}
                      </div>
                      <h3 className="text-lg font-black mb-2 text-gray-900">{item.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                    </div>
                    {idx < 3 && (
                      <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-[#113222]/20" />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-16">
            <div className="max-w-[1200px] mx-auto px-6">
              <motion.div
                className="bg-gradient-to-br from-[#113222] to-[#0d2b1e] rounded-3xl p-8 md:p-12 text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-[28px] md:text-[36px] font-black mb-3 text-white">
                  Ready to simplify your waste payments?
                </h2>
                <p className="text-white/70 text-sm mb-8">
                  Download Wastrica Collect today and never miss a payment again
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a
                    href="#"
                    className="px-8 py-4 bg-white text-[#113222] text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md flex items-center justify-center gap-3"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                    </svg>
                    App Store
                  </a>
                  <a
                    href="#"
                    className="px-8 py-4 bg-white text-[#113222] text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md flex items-center justify-center gap-3"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                    </svg>
                    Google Play
                  </a>
                </div>
              </motion.div>
            </div>
          </section>
        </div>
      </PageTransition>
    </>
  );
}
