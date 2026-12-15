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
      question: 'What is Wastenet?',
      answer:
        'Wastenet is an AI-powered waste intelligence platform that helps businesses automatically identify, classify, and monetize their waste. We provide real-time waste data, compliance automation, and a waste marketplace for businesses in Rwanda and East Africa.',
    },
    {
      question: 'How does Wastenet work?',
      answer:
        'Wastenet uses edge AI cameras and IoT sensors at your disposal points to identify and classify waste in under 500ms. Data flows to your live dashboard in real time, where you can track waste generation, generate automated REMA compliance reports, and connect with verified recyclers through our marketplace.',
    },
    {
      question: 'Is Wastenet secure?',
      answer:
        'Yes, Wastenet is built with enterprise-grade security. All data is encrypted in transit and at rest. We use secure authentication, role-based access control, and comply with international data protection standards to ensure your information is safe.',
    },
    {
      question: 'Can Wastenet integrate with existing systems?',
      answer:
        'Absolutely! Wastenet provides REST APIs and webhooks that allow seamless integration with existing business management systems, accounting software, and third-party applications. Enterprise plans include full API access and custom integrations.',
    },
    {
      question: 'What types of waste can Wastenet identify?',
      answer:
        'Wastenet automatically classifies plastic, organic, paper, metal, e-waste, and hazardous waste. Our edge AI cameras provide detailed composition analytics directly at your disposal point.',
    },
    {
      question: 'How much does Wastenet cost?',
      answer:
        'Wastenet offers three plans: Basic at RWF 50,000/month, Standard at RWF 150,000/month, and Enterprise starting at RWF 400,000/month. Visit our pricing page or contact isaprecieux112@gmail.com for a customized quote.',
    },
    {
      question: 'Do I need special equipment to use Wastenet?',
      answer:
        'Wastenet provides the edge AI devices and sensors as part of your plan. The platform is accessible via any web browser on desktop, tablet, or mobile devices. No additional software installation is required.',
    },
    {
      question: 'How long does implementation take?',
      answer:
        'Implementation typically takes 2-4 weeks depending on the number of devices and locations. This includes device installation, system configuration, staff training, and initial data setup. Our team handles the entire process.',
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
                    Choose a plan that fits your waste intelligence needs and budget. No hidden fees, no surprises — just straightforward pricing for powerful waste data and compliance automation.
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
