"use client";

import React from "react";
import { motion } from "framer-motion";
import { FiStar } from "react-icons/fi";
import { fadeInUp } from "./animations";

export default function TestimonialsSection() {
  const testimonials = [
    {
      stars: 5,
      quote:
        "Managing four independent saree collections used to mean hours of tedious re-keying into Zoho Books. With this platform, our catalog updates in real time and invoices are automatic.",
      name: "Gajendra V.",
      role: "Founder, Gajendra Fashion Network",
      avatarLetter: "G",
      avatarBg: "bg-[#111B3C]",
    },
    {
      stars: 5,
      quote:
        "The custom theme switcher and banner management give each of our hardware sub-brands a tailored look while our warehouse staff works from one single Zoho Inventory ledger.",
      name: "Marcus Vance",
      role: "Operations Director, SonicWave Audio",
      avatarLetter: "M",
      avatarBg: "bg-[#7957FF]",
    },
    {
      stars: 5,
      quote:
        "We expanded from 1 to 5 storefronts in under two weeks. Each brand has its own identity, but our fulfillment team only ever looks at one central screen.",
      name: "Elena Rostova",
      role: "E-Commerce Head, Vanguard Living",
      avatarLetter: "E",
      avatarBg: "bg-[#FF6B35]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E8EF] text-xs font-bold text-[#111B3C] shadow-2xs">
        <FiStar className="text-amber-400" />
        <span>Verified Retail Feedback</span>
      </div>

      <h2 className="text-3xl sm:text-4xl font-black text-[#111B3C] tracking-tight leading-tight">
        Trusted by Fast-Moving <br />
        Multi-Store Sellers.
      </h2>

      <p className="text-base text-[#737B8C] leading-relaxed">
        Hear how omnichannel retailers cut manual catalog updates and unified their physical and online operations.
      </p>

      {/* Testimonial Cards */}
      <div className="space-y-4 pt-2">
        {testimonials.map((item, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E5E8EF] shadow-2xs space-y-3"
          >
            <div className="flex text-amber-400 text-xs gap-1">
              {[...Array(item.stars)].map((_, i) => (
                <FiStar key={i} className="fill-amber-400" />
              ))}
            </div>

            <p className="text-xs sm:text-sm text-[#111B3C] leading-relaxed italic">
              &ldquo;{item.quote}&rdquo;
            </p>

            <div className="flex items-center gap-3 pt-3 border-t border-[#E5E8EF]">
              <div
                className={`w-9 h-9 rounded-xl ${item.avatarBg} text-white flex items-center justify-center font-bold text-xs shadow-2xs`}
              >
                {item.avatarLetter}
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111B3C]">{item.name}</h4>
                <p className="text-[11px] text-[#737B8C]">{item.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

