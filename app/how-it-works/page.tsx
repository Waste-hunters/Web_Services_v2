'use client';

import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion } from 'framer-motion';

export default function HowItWorksPage() {
  const steps = [
    {
      number: '1',
      title: 'Smart Bin Deployment',
      description: 'IoT-enabled bins are strategically placed across sectors with real-time monitoring capabilities. Solar-powered sensors track fill levels, waste composition, and temperature, transmitting data instantly to your dashboard.',
      image: '/1.png',
      alignment: 'right', // image left, content right
    },
    {
      number: '2',
      title: 'Real-Time Monitoring',
      description: 'District dashboards provide comprehensive visibility into all bins across sectors. Receive instant alerts when bins reach capacity, monitor waste patterns, and track collection efficiency 24/7 from any device.',
      image: '/2.png',
      alignment: 'left', // content left, image right
    },
    {
      number: '3',
      title: 'AI Route Optimization',
      description: 'Smart algorithms analyze fill levels, traffic patterns, and historical data to create the most efficient collection routes. Reduce fuel costs by 40%, minimize carbon emissions, and optimize driver schedules automatically.',
      image: '/3.png',
      alignment: 'right', // image left, content right
    },
    {
      number: '4',
      title: 'Company Assignment',
      description: 'Automatically assign collection tasks to registered waste management companies based on sector, waste type, and availability. Track driver locations in real-time and monitor collection progress across all assignments.',
      image: '/1.png',
      alignment: 'left', // content left, image right
    },
    {
      number: '5',
      title: 'Data Analytics',
      description: 'Generate comprehensive reports on waste patterns, collection efficiency, and environmental impact. Use data-driven insights to continuously improve operations, reduce costs, and enhance sustainability across your district.',
      image: '/2.png',
      alignment: 'right', // image left, content right
    },
  ];

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white pt-32 pb-20">
          {/* Hero Section */}
          <section className="py-12 relative">
            <div className="max-w-[1200px] mx-auto px-6">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h1 className="text-[48px] md:text-[64px] font-black leading-[1.1] text-[#113222] mb-6 tracking-tight">
                  How It Works
                </h1>
                <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                  wastenet makes waste management easy & profitable. We have often seen very confused or frustrated people in companies about the complexities.
                </p>
              </motion.div>

              {/* Animated Scroll Indicator */}
              <motion.div
                className="flex flex-col items-center gap-3 mb-32"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Scroll to explore</span>
                <motion.div
                  className="w-8 h-12 border-2 border-gray-300 rounded-full p-1.5 cursor-pointer"
                  whileHover={{ scale: 1.1 }}
                >
                  <motion.div
                    className="w-1.5 h-3 bg-[#113222] rounded-full mx-auto"
                    animate={{
                      y: [0, 16, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </motion.div>
              </motion.div>

              {/* Steps - Vertical Scrollable Layout */}
              <div className="space-y-24">
                {steps.map((step, idx) => (
                  <motion.div
                    key={idx}
                    className="relative"
                    initial={{ opacity: 0, y: 100 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8 }}
                  >
                    <div className={`grid lg:grid-cols-2 gap-12 items-center ${step.alignment === 'left' ? 'lg:flex-row-reverse' : ''}`}>
                      {/* Content Side */}
                      <motion.div
                        className={`${step.alignment === 'left' ? 'lg:order-2' : ''}`}
                        initial={{ opacity: 0, x: step.alignment === 'left' ? 50 : -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                      >
                        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
                          {/* Icon Badge - Circular */}
                          <motion.div
                            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#113222] mb-4"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                          >
                            <span className="text-2xl font-black text-white">{step.number}</span>
                          </motion.div>

                          <h2 className="text-[22px] md:text-[28px] font-black text-[#113222] mb-3 leading-tight">
                            {step.title}
                          </h2>
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </motion.div>

                      {/* Image Side */}
                      <motion.div
                        className={`relative ${step.alignment === 'left' ? 'lg:order-1' : ''}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                      >
                        <div className="relative">
                          {/* Background Circle */}
                          <div className="absolute inset-0 bg-gray-100 rounded-full blur-3xl opacity-40" />
                          
                          {/* Illustration */}
                          <div className="relative h-[280px] flex items-center justify-center">
                            <Image
                              src={step.image}
                              alt={step.title}
                              width={320}
                              height={280}
                              className="object-contain drop-shadow-lg"
                            />
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Bottom CTA */}
              <motion.div
                className="text-center mt-32"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h3 className="text-3xl font-black text-[#113222] mb-4">
                  Ready to Transform Your District?
                </h3>
                <p className="text-gray-600 mb-8 max-w-xl mx-auto">
                  Join districts across Rwanda using wastenet for smarter waste management
                </p>
                <Link
                  href="/contact"
                  className="inline-block px-10 py-4 bg-[#113222] hover:bg-[#0d2b1e] text-white text-[15px] font-bold rounded-full transition-all shadow-lg hover:shadow-xl hover:scale-105"
                >
                  Get Started Today
                </Link>
              </motion.div>
            </div>
          </section>

          {/* Newsletter Section */}
          <section className="py-16 mt-16">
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
                      Get insights, updates, and expert tips on waste management.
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
                      <Image src="/logo-green.png" alt="wastenet" width={24} height={24} className="brightness-0 invert" />
                      <span className="text-lg font-black text-white">wastenet</span>
                    </div>
                    <p className="text-white/50 text-xs">
                      Make waste management simple
                    </p>
                  </div>

                  <div>
                    <h3 className="text-white text-sm font-bold mb-3">Quick Links</h3>
                    <ul className="space-y-1.5">
                      <li><Link href="/about" className="text-white/50 hover:text-white text-xs transition-colors">About Us</Link></li>
                      <li><Link href="/how-it-works" className="text-white/50 hover:text-white text-xs transition-colors">How It Works</Link></li>
                      <li><Link href="/faq" className="text-white/50 hover:text-white text-xs transition-colors">FAQ</Link></li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-white text-sm font-bold mb-3">Support</h3>
                    <ul className="space-y-1.5">
                      <li><Link href="/contact" className="text-white/50 hover:text-white text-xs transition-colors">Help</Link></li>
                      <li><Link href="/contact" className="text-white/50 hover:text-white text-xs transition-colors">FAQ</Link></li>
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
