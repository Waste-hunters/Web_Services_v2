'use client';

import Image from 'next/image';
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
              {/* Fade bottom to white */}
              <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-white via-white/80 to-transparent"></div>
              <div className="absolute inset-x-0 bottom-0 h-[10%] bg-white"></div>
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
                  <h1 className="text-[56px] md:text-[72px] lg:text-[92px] leading-[1.05] font-black text-[#113222] tracking-tight mb-6">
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
                  Wastrica automatically identifies, tracks, and reports your waste — so you never have to do it manually again.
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
        </div>
      </PageTransition>
    </>
  );
}
