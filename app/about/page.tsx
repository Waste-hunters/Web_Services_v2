'use client';

import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';

export default function AboutPage() {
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
                    <span className="px-4 py-2 bg-gray-100 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-gray-200">
                      ABOUT US
                    </span>
                  </div>

                  <h1 className="text-[42px] md:text-[56px] font-black leading-[1.1] text-gray-900 mb-6 tracking-tight">
                    About Wastenet
                  </h1>

                  <p className="text-[16px] text-gray-600 leading-relaxed mb-8 max-w-lg">
                    Wastenet is an AI-powered waste intelligence platform that helps businesses automatically identify, classify, and monetize their waste. We use computer vision and IoT sensors to give hotels, hospitals, factories, and offices real-time visibility into their waste generation.
                  </p>

                  <div className="flex gap-4 mb-12">
                    <Link
                      href="/contact"
                      className="px-8 py-3 bg-[#113222] hover:bg-[#0d2b1e] text-white text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md flex items-center gap-2"
                    >
                      Request a Pilot
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                    <Link
                      href="/how-it-works"
                      className="px-8 py-3 border-2 border-gray-300 hover:border-[#113222] text-gray-700 hover:text-[#113222] text-sm font-bold rounded-full transition-all hover:scale-105"
                    >
                      How It Works
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-8">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      <div className="text-4xl font-black text-[#113222] mb-1">2025</div>
                      <div className="text-sm text-gray-500 font-medium">Founded in Rwanda</div>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                    >
                      <div className="text-4xl font-black text-[#113222] mb-1">40%</div>
                      <div className="text-sm text-gray-500 font-medium">Cost reduction achieved</div>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 }}
                    >
                      <div className="text-4xl font-black text-[#113222] mb-1">24/7</div>
                      <div className="text-sm text-gray-500 font-medium">Real-time waste data</div>
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div
                  className="relative h-[460px] rounded-3xl border border-[#DCE6E1] bg-[#0B261F] overflow-hidden shadow-xl flex flex-col justify-between p-8 text-white"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <video
                    src="/login-video.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover opacity-75"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061A13]/90 via-[#061A13]/30 to-black/30" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-md">
                      Kigali, Rwanda
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                      30 Districts Connected
                    </span>
                  </div>
                  <div className="relative z-10 rounded-2xl border border-white/15 bg-black/40 p-6 backdrop-blur-xl">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                      Circular Economy Infrastructure
                    </p>
                    <h3 className="text-2xl font-black text-white leading-snug mb-2">
                      Built in Rwanda for East Africa&apos;s sustainable cities.
                    </h3>
                    <p className="text-sm text-white/80 leading-relaxed">
                      Connecting Edge AI Smart Bins, commercial generators, licensed haulers, and
                      RDB-certified recyclers on a single real-time platform.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Mission Section */}
          <section className="py-20 bg-white">
            <div className="max-w-[1400px] mx-auto px-6">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <motion.div
                  className="rounded-3xl border border-[#DCE6E1] bg-[#F6F8F7] p-8 flex flex-col justify-between gap-6"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="flex items-center justify-center rounded-2xl bg-white border border-[#E4EDE8] p-6">
                    <Image
                      src="/2.png"
                      alt="Wastenet Platform"
                      width={280}
                      height={220}
                      className="h-[200px] w-auto object-contain"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#DCE6E1] bg-white p-5">
                      <div className="text-2xl font-black text-[#134A3C] mb-1">88.6%</div>
                      <div className="text-xs font-semibold text-gray-600">
                        Field AI Classification Precision Across 7 Waste Fractions
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#DCE6E1] bg-white p-5">
                      <div className="text-2xl font-black text-[#134A3C] mb-1">100%</div>
                      <div className="text-xs font-semibold text-gray-600">
                        Automated REMA Environmental Compliance Reporting
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="inline-block mb-6">
                    <span className="px-4 py-2 bg-gray-100 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-gray-200">
                      OUR MISSION
                    </span>
                  </div>

                  <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-gray-900 mb-6 tracking-tight">
                    Know your waste, grow your value
                  </h2>

                  <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
                    To give every business in Rwanda and beyond real-time visibility into their waste — making compliance effortless, costs transparent, and waste a source of value.
                  </p>

                  <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
                    A team of student innovators from Rwanda Coding Academy building Africa&apos;s first AI-powered waste intelligence platform.
                  </p>

                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      { title: 'Automatic waste classification' },
                      { title: 'Live waste dashboard' },
                      { title: 'Automated REMA reports' },
                      { title: 'Waste marketplace' },
                      { title: 'Compliance automation' },
                      { title: 'Real-time waste data' },
                    ].map((feature, idx) => (
                      <motion.div
                        key={idx}
                        className="flex items-center gap-3"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: idx * 0.1 }}
                      >
                        <div className="w-6 h-6 rounded-full bg-[#113222] flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">{feature.title}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Milestones Section */}
          <section className="py-20 bg-gradient-to-b from-white to-gray-50">
            <div className="max-w-[1400px] mx-auto px-6">
              <motion.div
                className="mb-16"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-block mb-6">
                  <span className="px-4 py-2 bg-gray-100 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-gray-200">
                    MILESTONES
                  </span>
                </div>
                <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-gray-900 mb-4 tracking-tight">
                  Our journey: key milestones<br />and achievements
                </h2>
                <p className="text-gray-600 text-lg max-w-2xl">
                  From our founding in Rwanda to building Africa&apos;s first waste intelligence platform — discover the milestones that shaped Wastenet&apos;s mission.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Founded in Rwanda (2025)',
                    description: 'Wastenet was founded by student innovators from Rwanda Coding Academy with a vision to transform business waste management.',
                  },
                  {
                    title: 'AI Waste Identification',
                    description: 'Developed edge AI cameras that classify waste types — plastic, organic, paper, metal, e-waste, and hazardous — in under 500ms.',
                  },
                  {
                    title: 'First Business Pilots',
                    description: 'Partnered with hotels and hospitals to deploy our waste intelligence platform and validate real-world impact.',
                  },
                  {
                    title: 'Compliance Automation',
                    description: 'Launched automated REMA report generation, eliminating manual tracking and hours of administrative work.',
                  },
                  {
                    title: 'Waste Marketplace',
                    description: 'Connected businesses with verified recyclers and waste buyers, turning disposal costs into revenue streams.',
                  },
                  {
                    title: 'East Africa Expansion',
                    description: 'Scaling our waste intelligence platform across Rwanda and into East African markets.',
                  },
                ].map((milestone, idx) => (
                  <motion.div
                    key={idx}
                    className={`p-8 rounded-3xl border transition-all hover:shadow-xl ${
                      idx === 0
                        ? 'bg-[#113222] text-white border-[#113222]'
                        : 'bg-white text-gray-900 border-gray-200 hover:border-[#113222]'
                    }`}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-6 ${
                        idx === 0 ? 'bg-white/20' : 'bg-[#113222]'
                      }`}
                    >
                      <svg
                        className="w-6 h-6 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h3 className={`text-xl font-black mb-3 ${idx === 0 ? 'text-white' : 'text-gray-900'}`}>
                      {milestone.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${idx === 0 ? 'text-white/80' : 'text-gray-600'}`}>
                      {milestone.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Newsletter Section */}
          <section className="py-16">
            <div className="max-w-[1200px] mx-auto px-6">
              <motion.div
                className="bg-gradient-to-br from-[#113222] to-[#0d2b1e] rounded-3xl p-8 md:p-12"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="grid lg:grid-cols-2 gap-8 items-center mb-8">
                  <div className="text-white">
                    <h2 className="text-[28px] md:text-[36px] font-black mb-3">
                      Subscribe our newsletter
                    </h2>
                    <p className="text-white/70 text-sm">
                      Get insights, updates, and expert tips on waste intelligence.
                    </p>
                  </div>

                  <div>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        placeholder="Enter your email"
                        className="flex-1 px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white text-sm placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#113222]"
                      />
                      <button className="px-6 py-3 bg-[#113222] hover:bg-[#0d2b1e] text-white text-sm font-bold rounded-full transition-all hover:scale-105 whitespace-nowrap">
                        Subscribe
                      </button>
                    </div>
                    <p className="text-white/40 text-xs mt-2">
                      By subscribing you agree to our Privacy Policy
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-6 pt-8 border-t border-white/10">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Image src="/logo-green.png" alt="Wastenet" width={24} height={24} className="brightness-0 invert" />
                      <span className="text-lg font-black text-white">Wastenet</span>
                    </div>
                    <p className="text-white/50 text-xs">
                      Waste intelligence, built to scale.
                    </p>
                    <p className="text-white/40 text-xs mt-2">
                      © 2025 Wastenet. All rights reserved.
                    </p>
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
