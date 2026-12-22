"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import apiClient from "@/lib/api";
import { fadeInUp, defaultViewport } from "./animations";

interface StatItemData {
  key: string;
  value: number;
  label?: string;
  title?: string;
}

interface NormalizedStats {
  totalStoresLaunched: StatItemData;
  productsManaged: StatItemData;
  activeSellers: StatItemData;
  successfulOrders: StatItemData;
}

function useCounter(end: number, duration = 1600, start = false) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!start) return;
    setDone(false);
    let rafId = 0;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCount(end);
        setDone(true);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [end, duration, start]);

  return { count, done };
}

function extractStat(
  payload: any,
  key: string,
  fallbackTitle: string
): StatItemData {
  const arrItem = Array.isArray(payload?.stats)
    ? payload.stats.find((s: any) => s?.key === key)
    : null;

  const rawVal = arrItem?.value ?? payload?.[key];
  const value = typeof rawVal === "number" ? rawVal : Number(rawVal ?? 0);

  return {
    key,
    value: Number.isFinite(value) ? value : 0,
    label: arrItem?.label || payload?.[`${key}Label`] || undefined,
    title: arrItem?.title || payload?.[`${key}Title`] || fallbackTitle,
  };
}

export default function StatsSection() {
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<NormalizedStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/stats", { redirectOn401: false, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const json = await res.json().catch(() => null);
        const payload = json?.data ?? json;
        if (!payload || cancelled) return;

        setData({
          totalStoresLaunched: extractStat(payload, "totalStoresLaunched", "Total Stores Launched"),
          productsManaged: extractStat(payload, "productsManaged", "Products Managed"),
          activeSellers: extractStat(payload, "activeSellers", "Active Sellers"),
          successfulOrders: extractStat(payload, "successfulOrders", "Successful Orders"),
        });
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const start = inView && data !== null;
  const totalStores = useCounter(data?.totalStoresLaunched.value ?? 0, 1600, start);
  const productsManaged = useCounter(data?.productsManaged.value ?? 0, 1800, start);
  const activeSellers = useCounter(data?.activeSellers.value ?? 0, 1500, start);
  const successfulOrders = useCounter(data?.successfulOrders.value ?? 0, 2000, start);

  const formatStatValue = (
    counter: { count: number; done: boolean },
    item?: StatItemData
  ) => {
    if (!data || !item) return "—";
    if (counter.done && item.label) return item.label;
    return counter.count.toLocaleString("en-US");
  };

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
    {
      value: formatStatValue(totalStores, data?.totalStoresLaunched),
      label: data?.totalStoresLaunched.title || "Total Stores Launched",
      color: "text-white",
    },
    {
      value: formatStatValue(productsManaged, data?.productsManaged),
      label: data?.productsManaged.title || "Products Managed",
      color: "text-[#FF6B35]",
    },
    {
      value: formatStatValue(activeSellers, data?.activeSellers),
      label: data?.activeSellers.title || "Active Sellers",
      color: "text-[#7957FF]",
    },
    {
      value: formatStatValue(successfulOrders, data?.successfulOrders),
      label: data?.successfulOrders.title || "Successful Orders",
      color: "text-emerald-400",
    },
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
