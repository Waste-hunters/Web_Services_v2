'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white">
          {/* HERO SECTION */}
          <section className="relative pt-[120px] pb-[80px] lg:pt-[160px] lg:pb-[120px] min-h-screen flex items-center bg-white overflow-hidden">
            {/* Hero visual placeholder */}
            <div className="absolute right-0 top-0 w-full md:w-[50%] lg:w-[45%] h-full pointer-events-none z-0 flex items-center justify-center p-8">
              <div className="w-full max-w-md aspect-[4/3] rounded-3xl border-2 border-dashed border-[#113222]/20 bg-gradient-to-br from-[#113222]/5 to-emerald-50/80 flex items-center justify-center">
                <p className="text-3xl md:text-4xl font-black text-[#113222]/40 tracking-tight">
                  Coming soon
                </p>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-transparent w-full md:w-[55%] pointer-events-none" />
            </div>

            {/* Animated floating elements */}
            <motion.div
              className="absolute top-1/4 left-10 w-20 h-20 bg-[#113222]/10 rounded-full opacity-20 blur-xl"
              animate={{
                y: [0, -30, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute bottom-1/4 right-20 w-32 h-32 bg-[#113222]/20 rounded-full opacity-20 blur-xl"
              animate={{
                y: [0, 30, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Hero Text Content */}
            <div className="relative z-10 max-w-[1200px] mx-auto px-6 w-full">
              <div className="max-w-[650px]">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <h1 className="text-[56px] md:text-[60px] lg:text-[72px] leading-[1.05] font-black text-[#113222] tracking-tight mb-6">
                    Waste Intelligence<br />
                    <span className="text-[#113222]">for Your Business</span>
                  </h1>
                </motion.div>
                <motion.p
                  className="text-[16px] md:text-[18px] font-semibold text-[#333] leading-relaxed mb-10 max-w-[480px]"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  Wastrica automatically identifies, tracks, and reports your waste so you never have to do it manually again.
                </motion.p>

                <motion.div
                  className="flex flex-wrap gap-4"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  <Link
                    href="/contact"
                    className="inline-block px-10 py-4 bg-[#113222] hover:bg-[#0d2b1e] text-white text-[15px] font-extrabold rounded-full transition-all hover:scale-105 shadow-lg"
                  >
                    Request a Pilot
                  </Link>
                  <Link
                    href="/how-it-works"
                    className="inline-block px-10 py-4 border-2 border-[#113222] hover:bg-[#113222] text-[#113222] hover:text-white text-[15px] font-extrabold rounded-full transition-all hover:scale-105"
                  >
                    Get Started
                  </Link>
                  <Link
                    href="/download"
                    className="inline-block px-10 py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-extrabold rounded-full transition-all hover:scale-105 shadow-lg"
                  >
                     Get Mobile App
                  </Link>
                </motion.div>

                {/* Stats */}
                <motion.div
                  className="mt-16 grid grid-cols-3 gap-8 max-w-[500px]"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                >
                  {[
                    { value: '<500ms', label: 'AI Classification' },
                    { value: '100+', label: 'Businesses Served' },
                    { value: '24/7', label: 'Waste Data' },
                  ].map((stat, idx) => (
                    <div key={idx} className="text-center">
                      <div className="text-3xl font-black text-[#113222] mb-1">{stat.value}</div>
                      <div className="text-sm font-semibold text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section className="py-20 bg-gray-50">
            <div className="max-w-[1400px] mx-auto px-6">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-block mb-6">
                  <span className="px-4 py-2 bg-gray-100 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-gray-200">
                    TESTIMONIALS
                  </span>
                </div>
                <h2 className="text-[38px] md:text-[48px] font-black leading-[1.1] text-gray-900 mb-4 tracking-tight">
                  What our partners say
                </h2>
                <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                  Leading organizations trust Wastrica for intelligent waste management
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-8">
                <motion.div
                  className="bg-white p-8 rounded-3xl border border-gray-200 hover:border-[#113222] transition-all hover:shadow-xl"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#113222] to-emerald-600 flex items-center justify-center text-white text-2xl font-black flex-shrink-0" >
                      <img src="./coped_ceo.png" className="rounded-full"/>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gray-900 mb-1">COPED LTD</h3>
                      <p className="text-sm text-gray-500 font-medium">Waste Management Partner</p>
                    </div>
                  </div>
                  <div className="mb-4">
                    <svg className="w-8 h-8 text-[#113222]/20" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                  </div>
                  <p className="text-gray-700 leading-relaxed mb-6 text-[15px]">
                    Wastrica has transformed how we manage waste collection in Rwanda. Their platform makes it easy to track collections, manage routes, and serve our customers better. The real-time data helps us optimize operations and reduce costs significantly.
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
                  className="bg-white p-8 rounded-3xl border border-gray-200 hover:border-[#113222] transition-all hover:shadow-xl"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-600 to-[#113222] flex items-center justify-center text-white text-2xl font-black flex-shrink-0">
                      <img src="./agruni_ceo.png" className="rounded-full h-10"/>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gray-900 mb-1">AGRUNI LTD</h3>
                      <p className="text-sm text-gray-500 font-medium">Waste collecting company</p>
                    </div>
                  </div>
                  <div className="mb-4">
                    <svg className="w-8 h-8 text-[#113222]/20" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                  </div>
                  <p className="text-gray-700 leading-relaxed mb-6 text-[15px]">
                    As a waste collecting company, the mobile app from Wastrica will help us to manage money collected from households in an efficient way in order to prevent conflicts and prevent overworking for managers in specific areas.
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
        </div>
      </PageTransition>
    </>
  );
}
