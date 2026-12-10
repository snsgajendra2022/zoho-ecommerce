"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

export interface DriftTileItem {
  id: string;
  title: string;
  category: string;
  brand: string;
  badge?: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  price?: string;
  image?: string;
  storeSlug?: string;
}

export interface DriftWallProps {
  items?: DriftTileItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  tilt?: number; // deg around X axis
  turn?: number; // deg around Y axis
  perspective?: number; // px
  depth?: number; // translateZ
  speed?: number; // px/sec or duration multiplier
  direction?: "up" | "down";
  variance?: number; // column speed difference
  parallax?: number;
  lift?: number; // hover translateY / Z
  fade?: number; // edge fade opacity
  dim?: number; // unhovered dim factor
  radius?: number; // border radius in px
  className?: string;
}

// Built-in high-quality sample storefront cards for the showcase
const defaultDriftItems: DriftTileItem[] = [
  {
    id: "tile-1",
    title: "Minimal Audio Store",
    category: "Electronics & Audio",
    brand: "SonicWave Co.",
    badge: "Zoho Synced",
    bgColor: "#0F172A",
    textColor: "#FFFFFF",
    accentColor: "#38BDF8",
    price: "$249.00",
    storeSlug: "sonicwave",
  },
  {
    id: "tile-2",
    title: "Artisanal Silk & Handloom",
    category: "Fashion & Couture",
    brand: "Gajendra Fashion",
    badge: "Top Seller",
    bgColor: "#831843",
    textColor: "#FFFFFF",
    accentColor: "#F472B6",
    price: "₹4,499",
    storeSlug: "gajendra",
  },
  {
    id: "tile-3",
    title: "Nordic Living Essentials",
    category: "Home & Furniture",
    brand: "Vanguard Studio",
    badge: "New Store",
    bgColor: "#1E293B",
    textColor: "#FFFFFF",
    accentColor: "#34D399",
    price: "$180.00",
    storeSlug: "vanguard",
  },
  {
    id: "tile-4",
    title: "Apex Gaming Hardware",
    category: "Computers & Gaming",
    brand: "Apex Peripherals",
    badge: "Multi-Store",
    bgColor: "#18181B",
    textColor: "#FFFFFF",
    accentColor: "#FF6B35",
    price: "$599.00",
    storeSlug: "apex",
  },
  {
    id: "tile-5",
    title: "Organic Harvest Market",
    category: "Health & Gourmet",
    brand: "Terra Organics",
    badge: "Auto-GST",
    bgColor: "#064E3B",
    textColor: "#FFFFFF",
    accentColor: "#A7F3D0",
    price: "$34.50",
    storeSlug: "terra",
  },
  {
    id: "tile-6",
    title: "Velvet Luxe Footwear",
    category: "Footwear & Leather",
    brand: "Milano Walk",
    badge: "Zoho Books",
    bgColor: "#451A03",
    textColor: "#FFFFFF",
    accentColor: "#FBBF24",
    price: "$149.00",
    storeSlug: "milanowalk",
  },
  {
    id: "tile-7",
    title: "Precision Timepieces",
    category: "Luxury Watches",
    brand: "Chronos Swiss",
    badge: "Verified",
    bgColor: "#0B132B",
    textColor: "#FFFFFF",
    accentColor: "#7957FF",
    price: "$1,250",
    storeSlug: "chronos",
  },
  {
    id: "tile-8",
    title: "Aura Skincare Labs",
    category: "Beauty & Wellness",
    brand: "Aura Botanical",
    badge: "Warehouse Sync",
    bgColor: "#4C0519",
    textColor: "#FFFFFF",
    accentColor: "#FDA4AF",
    price: "$68.00",
    storeSlug: "aura",
  },
  {
    id: "tile-9",
    title: "Quantum Keyboards",
    category: "Mechanical Peripherals",
    brand: "Keycraft Labs",
    badge: "Custom Theme",
    bgColor: "#1E1B4B",
    textColor: "#FFFFFF",
    accentColor: "#A78BFA",
    price: "$189.00",
    storeSlug: "keycraft",
  },
  {
    id: "tile-10",
    title: "Urban Nomad Gear",
    category: "Bags & Travel Tech",
    brand: "Nomadix Pro",
    badge: "Global Orders",
    bgColor: "#172554",
    textColor: "#FFFFFF",
    accentColor: "#60A5FA",
    price: "$119.00",
    storeSlug: "nomadix",
  },
  {
    id: "tile-11",
    title: "Lumina Smart Lighting",
    category: "Smart Home",
    brand: "Lumina Grid",
    badge: "Zoho Inventory",
    bgColor: "#1C1917",
    textColor: "#FFFFFF",
    accentColor: "#F59E0B",
    price: "$89.99",
    storeSlug: "lumina",
  },
  {
    id: "tile-12",
    title: "Roast & Bean Roastery",
    category: "Specialty Coffee",
    brand: "Single Origin Co.",
    badge: "Instant Setup",
    bgColor: "#292524",
    textColor: "#FFFFFF",
    accentColor: "#F97316",
    price: "$22.00",
    storeSlug: "singleorigin",
  },
  {
    id: "tile-13",
    title: "Aero Drone Solutions",
    category: "Photography & Aerial",
    brand: "SkyView Dynamics",
    badge: "B2B & Retail",
    bgColor: "#0C4A6E",
    textColor: "#FFFFFF",
    accentColor: "#38BDF8",
    price: "$899.00",
    storeSlug: "skyview",
  },
  {
    id: "tile-14",
    title: "Studio Sound Pro",
    category: "Pro Audio & Studio",
    brand: "Acoustic Craft",
    badge: "Live Catalog",
    bgColor: "#111827",
    textColor: "#FFFFFF",
    accentColor: "#818CF8",
    price: "$349.00",
    storeSlug: "acoustic",
  },
  {
    id: "tile-15",
    title: "Heritage Ceramic Co.",
    category: "Art & Pottery",
    brand: "Clay & Kiln",
    badge: "Zoho CRM",
    bgColor: "#312E81",
    textColor: "#FFFFFF",
    accentColor: "#C7D2FE",
    price: "$45.00",
    storeSlug: "claykiln",
  },
];

export default function DriftWall({
  items = defaultDriftItems,
  columns = 5,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  tilt = 16,
  turn = -14,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = "up",
  variance = 0.45,
  lift = 64,
  fade = 0.6,
  radius = 14,
  className = "",
}: DriftWallProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredTile, setHoveredTile] = useState<string | null>(null);

  // Group items into columns
  const columnItems = Array.from({ length: columns }, (_, colIdx) => {
    // Distribute items across columns, repeating so columns have ample items for seamless loop
    const slice = items.filter((_, i) => i % columns === colIdx);
    // Duplicate 3x to ensure continuous infinite drift
    return [...slice, ...slice, ...slice];
  });

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${className}`}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: "50% 50%",
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoveredTile(null);
      }}
    >
      {/* Top & Bottom Vignette Gradient Masks */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 z-20"
        style={{
          background: `linear-gradient(to bottom, #111B3C 0%, rgba(17, 27, 60, ${fade}) 60%, transparent 100%)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-20"
        style={{
          background: `linear-gradient(to top, #111B3C 0%, rgba(17, 27, 60, ${fade}) 60%, transparent 100%)`,
        }}
      />

      {/* 3D Tilted Grid Stage */}
      <div
        className="flex justify-center items-center py-8"
        style={{
          transform: `rotateX(${tilt}deg) rotateY(${turn}deg) translateZ(${depth}px)`,
          transformStyle: "preserve-3d",
          gap: `${gap}px`,
          willChange: "transform",
        }}
      >
        {columnItems.map((col, colIdx) => {
          // Variance calculation for varying speeds per column
          const colSpeedFactor = 1 + (colIdx - Math.floor(columns / 2)) * variance * 0.25;
          const colDuration = Math.max(16, speed * colSpeedFactor);
          const isReverse = direction === "down" ? colIdx % 2 === 0 : colIdx % 2 !== 0;

          return (
            <div
              key={`col-${colIdx}`}
              className="flex flex-col flex-shrink-0"
              style={{
                gap: `${gap}px`,
                transformStyle: "preserve-3d",
              }}
            >
              <div
                className="flex flex-col"
                style={{
                  gap: `${gap}px`,
                  animation: `driftScroll ${colDuration}s linear infinite`,
                  animationDirection: isReverse ? "reverse" : "normal",
                  animationPlayState: isPaused ? "paused" : "running",
                }}
              >
                {col.map((item, tileIdx) => {
                  const isHovered = hoveredTile === `${item.id}-${colIdx}-${tileIdx}`;

                  return (
                    <div
                      key={`${item.id}-${colIdx}-${tileIdx}`}
                      onMouseEnter={() => setHoveredTile(`${item.id}-${colIdx}-${tileIdx}`)}
                      onMouseLeave={() => setHoveredTile(null)}
                      className="group relative cursor-pointer transition-all duration-300"
                      style={{
                        width: `${tileWidth}px`,
                        height: `${tileHeight}px`,
                        borderRadius: `${radius}px`,
                        backgroundColor: item.bgColor || "#1E293B",
                        transform: isHovered
                          ? `translateZ(${lift}px) scale(1.05)`
                          : "translateZ(0px) scale(1)",
                        boxShadow: isHovered
                          ? "0 24px 38px -10px rgba(0,0,0,0.5), 0 0 20px rgba(121,87,255,0.3)"
                          : "0 10px 20px -5px rgba(0,0,0,0.35)",
                        border: isHovered
                          ? "1px solid rgba(255,255,255,0.4)"
                          : "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {/* Storefront Card Header */}
                      <div className="p-3.5 h-full flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1.5">
                            <span
                              className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: "rgba(255,255,255,0.15)",
                                color: item.accentColor || "#FF6B35",
                              }}
                            >
                              {item.badge || "Live Store"}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          </div>
                          <h4
                            className="text-xs font-bold truncate leading-tight"
                            style={{ color: item.textColor || "#FFFFFF" }}
                          >
                            {item.brand}
                          </h4>
                          <p className="text-[10px] text-white/60 truncate mt-0.5">
                            {item.title}
                          </p>
                        </div>

                        {/* Storefront Card Footer */}
                        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[10px] font-mono text-white/50">
                            /{item.storeSlug}
                          </span>
                          <span
                            className="text-[10px] font-black"
                            style={{ color: item.accentColor || "#FF6B35" }}
                          >
                            {item.price}
                          </span>
                        </div>
                      </div>

                      {/* Glass Shimmer on hover */}
                      <div
                        className={`absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300 ${
                          isHovered ? "opacity-100" : "opacity-0"
                        }`}
                        style={{
                          background:
                            "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)",
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        @keyframes driftScroll {
          0% {
            transform: translateY(0%);
          }
          100% {
            transform: translateY(-50%);
          }
        }
      `}</style>
    </div>
  );
}

