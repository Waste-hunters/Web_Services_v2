'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'What is wastenet?',
      answer: 'wastenet is an all-in-one smart waste management platform designed to simplify waste collection, automate route optimization, track bin fill levels in real-time, and ensure efficient operations for districts and waste management companies across Rwanda.',
    },
    {
      question: 'How does wastenet work?',
      answer: 'wastenet uses IoT-enabled smart bins with sensors that monitor fill levels and waste composition. The data is transmitted to our cloud platform where AI algorithms optimize collection routes, automatically assign tasks to companies, and provide real-time analytics to district administrators.',
    },
    {
      question: 'Is wastenet secure?',
      answer: 'Yes, wastenet is built with enterprise-grade security. All data is encrypted in transit and at rest. We use secure authentication, role-based access control, and comply with international data protection standards to ensure your information is safe.',
    },
    {
      question: 'Can wastenet integrate with existing systems?',
      answer: 'Absolutely! wastenet provides REST APIs and webhooks that allow seamless integration with existing district management systems, accounting software, and third-party applications. Our technical team can assist with custom integrations.',
    },
    {
      question: 'What types of waste can wastenet monitor?',
      answer: 'wastenet smart bins can monitor all waste types including biodegradable, non-biodegradable, recyclable, sewage, and other waste categories. Our sensors can differentiate between waste types and provide detailed composition analytics.',
    },
    {
      question: 'How much does wastenet cost?',
      answer: 'wastenet offers flexible pricing plans based on the number of smart bins, districts covered, and features required. Contact our sales team for a customized quote that fits your budget and operational needs.',
    },
    {
      question: 'Do I need special equipment to use wastenet?',
      answer: 'You only need our IoT-enabled smart bins which come with solar-powered sensors. The platform is accessible via any web browser on desktop, tablet, or mobile devices. No additional hardware or software installation is required.',
    },
    {
      question: 'How long does implementation take?',
      answer: 'Implementation typically takes 2-4 weeks depending on the number of bins and districts. This includes bin installation, system configuration, staff training, and initial data setup. Our team handles the entire process.',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <>
      <Navbar />
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white font-sans overflow-x-hidden selection:bg-[#113222] selection:text-white pt-32 pb-20">
          <section className="py-12">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="grid lg:grid-cols-2 gap-16 items-start">
                {/* Left Side - Title */}
                <motion.div
                  className="lg:sticky lg:top-32"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  <div className="inline-block mb-6">
                    <span className="px-4 py-2 bg-[#113222]/10 text-[#113222] text-xs font-bold uppercase tracking-wider rounded-full border border-[#113222]/20">
                      Frequently asked questions
                    </span>
                  </div>

                  <h1 className="text-[42px] md:text-[56px] font-black leading-[1.1] mb-6 tracking-tight">
                    Frequently asked <span className="text-[#113222]">questions</span>
                  </h1>

                  <p className="text-gray-600 text-lg leading-relaxed mb-8">
                    Choose a plan that fits your waste management needs and budget. No hidden fees, no surprises - just straightforward pricing for powerful waste management solutions.
                  </p>

                  <Link
                    href="/contact"
                    className="inline-block px-8 py-3 bg-[#113222] hover:bg-[#0d2b1e] text-white text-sm font-bold rounded-full transition-all hover:scale-105 shadow-md"
                  >
                    Still have questions? Contact us
                  </Link>
                </motion.div>

                {/* Right Side - FAQ Accordion */}
                <motion.div
                  className="space-y-4"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  {faqs.map((faq, index) => (
                    <motion.div
                      key={index}
                      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <button
                        onClick={() => toggleFAQ(index)}
                        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="text-[16px] md:text-[18px] font-bold text-gray-900 pr-4">
                          {faq.question}
                        </span>
                        <motion.div
                          animate={{ rotate: openIndex === index ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex-shrink-0"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#113222] flex items-center justify-center">
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </div>
                        </motion.div>
                      </button>

                      <AnimatePresence>
                        {openIndex === index && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-5 pt-2">
                              <p className="text-gray-600 text-sm leading-relaxed">
                                {faq.answer}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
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
