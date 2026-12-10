"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown, FiHelpCircle } from "react-icons/fi";
import TestimonialsSection from "./TestimonialsSection";
import { fadeInUp, defaultViewport, accordionVariants } from "./animations";

interface FAQItem {
  q: string;
  a: string;
}

const faqItems: FAQItem[] = [
  {
    q: "What is Zoho Multi-Commerce?",
    a: "Zoho Multi-Commerce is an enterprise-grade multi-tenant platform that empowers businesses to spin up and manage multiple independent, fully branded ecommerce storefronts powered by a single centralized Zoho Commerce backend.",
  },
  {
    q: "Can I manage multiple stores from one admin login?",
    a: "Yes. From a single administrator portal, you can monitor and manage every individual store, including each merchant's dedicated URL, catalog, theme colors, banners, and incoming orders.",
  },
  {
    q: "How does Zoho synchronization work?",
    a: "Our platform connects directly via authorized Zoho Commerce and Zoho Inventory REST APIs. Whenever a product is added or an order is placed, stock quantities and transaction details synchronize seamlessly.",
  },
  {
    q: "Can every seller customize their storefront?",
    a: "Absolutely. Each storefront can be customized with its own distinct logo, color palette, typography, hero banners, and category showcase styles, ensuring independent brand identity.",
  },
  {
    q: "How are orders managed?",
    a: "Orders are tracked in real time. Administrators and sellers can inspect line items, update shipment fulfillment statuses, generate tax-compliant invoices, and notify buyers automatically.",
  },
  {
    q: "Can I manage inventory centrally?",
    a: "Yes. Inventory is synchronized across all active storefronts and warehouse channels, preventing overselling and ensuring stock availability is always accurate.",
  },
  {
    q: "How do I get started?",
    a: "You can click 'Create Your Store' to register your administrator account, connect your Zoho Commerce credentials in the integration panel, and have your first branded storefront live in minutes.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 lg:py-32 bg-[#F6F8FC] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Testimonials & Trust */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:col-span-5"
          >
            <TestimonialsSection />
          </motion.div>

          {/* Right Column: FAQ Accordion */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:col-span-7 space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-white border border-[#E5E8EF] flex items-center justify-center text-[#7957FF] text-sm">
                <FiHelpCircle />
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-[#111B3C]">
                Frequently Asked Questions
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mb-6">
              Everything you need to know about setting up multi-store networks and connecting Zoho Cloud APIs.
            </p>

            <div className="space-y-3">
              {faqItems.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-[#E5E8EF] overflow-hidden shadow-2xs transition-all hover:border-[#111B3C]/30"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between text-left text-xs sm:text-sm font-bold text-[#111B3C] hover:bg-[#F6F8FC]/60 transition-colors cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span className="pr-4">{item.q}</span>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0 text-[#737B8C]"
                      >
                        <FiChevronDown className="w-4 h-4" />
                      </motion.div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          variants={accordionVariants}
                          initial="collapsed"
                          animate="open"
                          exit="collapsed"
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#737B8C] leading-relaxed border-t border-[#E5E8EF]">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

