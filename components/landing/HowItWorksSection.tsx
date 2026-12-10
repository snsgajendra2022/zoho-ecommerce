"use client";

import React from "react";
import { FiCheckSquare, FiZap, FiLayout, FiBarChart2 } from "react-icons/fi";
import { motion } from "framer-motion";
import { fadeInUp, defaultViewport } from "./animations";

export default function HowItWorksSection() {
  const steps = [
    {
      num: "01",
      icon: FiZap,
      iconBg: "bg-[#111B3C]",
      iconColor: "text-[#FF6B35]",
      title: "Connect Your Zoho Account",
      desc: "Provide your Zoho Commerce or Zoho Inventory API credentials. Real-time webhooks establish instant data connectivity.",
    },
    {
      num: "02",
      icon: FiLayout,
      iconBg: "bg-[#FF6B35]",
      iconColor: "text-white",
      title: "Create Your Storefronts",
      desc: "Choose store slug handles, customize theme palettes, upload brand banners, and map specific catalog segments.",
    },
    {
      num: "03",
      icon: FiBarChart2,
      iconBg: "bg-[#7957FF]",
      iconColor: "text-white",
      title: "Manage Everything Centrally",
      desc: "Monitor incoming orders, track warehouse inventory, analyze merchant velocity, and export fiscal CSV reports.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 lg:py-32 bg-[#FFFFFF] border-b border-[#E5E8EF]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF1F7] border border-[#E5E8EF] text-xs font-bold text-[#111B3C]">
            <FiCheckSquare className="text-[#10B981]" />
            <span>3-Step Onboarding</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111B3C] tracking-tight">
            From Setup to Live Sales in Minutes
          </h2>
          <p className="text-base text-[#737B8C]">
            No technical friction. Connect your existing Zoho credentials, deploy your independent
            storefronts, and fulfill orders smoothly.
          </p>
        </motion.div>

        {/* 3-Step Timeline with 2D connecting progress line */}
        <div className="relative">
          {/* Subtle Horizontal progress line across desktop */}
          <div className="hidden md:block absolute top-1/2 left-16 right-16 h-0.5 bg-[#E5E8EF] -translate-y-8 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={defaultViewport}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="p-7 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] shadow-2xs hover:shadow-md hover:border-[#111B3C] transition-all relative flex flex-col justify-between"
                >
                  <div>
                    <span className="text-3xl font-black text-[#111B3C]/20 font-display block mb-3">
                      {step.num}
                    </span>
                    <div className={`w-10 h-10 rounded-xl ${step.iconBg} text-white flex items-center justify-center font-bold mb-4 shadow-2xs`}>
                      <Icon className={`text-lg ${step.iconColor}`} />
                    </div>
                    <h3 className="text-base font-bold text-[#111B3C] mb-2">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-[#737B8C] leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

