"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { fadeInUp, defaultViewport } from "./animations";

function useCounter(end: number, duration = 1600, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration, start]);
  return count;
}

export default function StatsSection() {
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalStores = useCounter(1250, 1600, inView);
  const productsManaged = useCounter(86400, 1800, inView);
  const activeSellers = useCounter(420, 1500, inView);
  const successfulOrders = useCounter(154000, 2000, inView);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const stats = [
    { value: totalStores.toLocaleString() + "+", label: "Total Stores Launched", color: "text-white" },
    { value: productsManaged.toLocaleString() + "+", label: "Products Managed", color: "text-[#FF6B35]" },
    { value: activeSellers.toLocaleString() + "+", label: "Active Sellers", color: "text-[#7957FF]" },
    { value: successfulOrders.toLocaleString() + "+", label: "Successful Orders", color: "text-emerald-400" },
  ];

  return (
    <section ref={containerRef} className="py-14 bg-[#111B3C] text-white border-y border-[#111B3C]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center"
        >
          {stats.map((stat, idx) => {
            const delayClass = `delay-stagger-${idx + 1}`;
            return (
              <motion.div
                key={idx}
                variants={fadeInUp}
                custom={idx}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className={`p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/10 saas-flicker-card saas-flicker-card-dark saas-flicker-border-dark ${delayClass}`}
              >
                <span className={`text-3xl sm:text-4xl lg:text-5xl font-black ${stat.color} font-display block mb-1.5`}>
                  {stat.value}
                </span>
                <p className="text-[11px] sm:text-xs text-white/70 font-semibold uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

