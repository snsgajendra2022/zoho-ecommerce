"use client";

import React from "react";
import { FEATURES } from "@/lib/features";

function Bone({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-[#E5E8EF]/70 animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}

export function DashboardSkeleton({ showUsers = FEATURES.users }: { showUsers?: boolean }) {
  const statCardCount = showUsers ? 6 : 5;
  const barHeights = ["35%", "62%", "48%", "80%", "55%", "90%", "68%"];

  return (
    <div aria-busy="true" aria-label="Loading dashboard data">
      {/* KPI Stat Cards */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
          showUsers ? "xl:grid-cols-6" : "xl:grid-cols-5"
        } gap-4 mb-8`}
      >
        {Array.from({ length: statCardCount }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-5 border border-[#E5E8EF] shadow-xs"
          >
            <div className="flex items-center justify-between mb-3">
              <Bone className="w-9 h-9 rounded-xl" />
              <Bone className="w-14 h-5 rounded" />
            </div>
            <Bone className="h-7 w-24 mb-2" />
            <Bone className="h-3 w-28" />
          </div>
        ))}
      </div>

      {/* Revenue Chart & Category Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <Bone className="h-5 w-40" />
            <div className="flex items-center gap-3">
              <Bone className="h-3.5 w-20" />
              <Bone className="h-3.5 w-24" />
            </div>
          </div>

          <div className="h-64 flex items-end justify-between gap-3 pt-6 px-2 border-b border-[#E5E8EF]">
            {barHeights.map((h, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1.5 h-full max-h-48">
                  <div
                    className="w-full max-w-[28px] rounded-t-lg bg-[#E5E8EF]/80 animate-pulse motion-reduce:animate-none"
                    style={{ height: h }}
                  />
                  <div
                    className="w-full max-w-[14px] rounded-t-lg bg-[#E5E8EF]/50 animate-pulse motion-reduce:animate-none"
                    style={{ height: "35%" }}
                  />
                </div>
                <Bone className="h-3 w-7 mt-2" />
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-4 pt-2">
            <Bone className="h-3.5 w-44" />
            <Bone className="h-3.5 w-40" />
          </div>
        </div>

        {/* Category Panel (1 Col) */}
        <div className="bg-white rounded-2xl p-6 border border-[#E5E8EF] shadow-xs flex flex-col justify-between">
          <div>
            <Bone className="h-5 w-44 mb-5" />
            <div className="space-y-4">
              {["78%", "56%", "42%", "28%"].map((w, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-1.5">
                    <Bone className="h-3.5 w-28" />
                    <Bone className="h-3 w-20" />
                  </div>
                  <div className="w-full h-2 bg-[#F6F8FC] rounded-full overflow-hidden border border-[#E5E8EF]">
                    <div
                      className="h-full bg-[#E5E8EF]/80 rounded-full animate-pulse motion-reduce:animate-none"
                      style={{ width: w }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E8EF] mt-6 flex items-center justify-between">
            <Bone className="h-3.5 w-28" />
            <Bone className="h-3.5 w-28" />
          </div>
        </div>
      </div>

      {/* Optional Users Overview Card */}
      {showUsers && (
        <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E8EF]">
            <div className="space-y-2">
              <Bone className="h-5 w-56" />
              <Bone className="h-3 w-72" />
            </div>
            <Bone className="h-9 w-56 rounded-xl" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-[#E5E8EF] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <Bone className="w-9 h-9 rounded-full" />
                  <div className="space-y-1.5">
                    <Bone className="h-3.5 w-32" />
                    <Bone className="h-3 w-44" />
                  </div>
                </div>
                <Bone className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom List: Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, colIdx) => (
          <div
            key={colIdx}
            className="bg-white rounded-2xl border border-[#E5E8EF] shadow-xs p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <Bone className="h-5 w-36" />
              <Bone className="h-3.5 w-20" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((__, rowIdx) => (
                <div
                  key={rowIdx}
                  className="p-3.5 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC]/50 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <Bone className="h-3.5 w-24" />
                      <Bone className="h-4 w-16 rounded" />
                    </div>
                    <Bone className="h-3 w-36" />
                  </div>
                  <div className="space-y-1.5 text-right">
                    <Bone className="h-4 w-16 ml-auto" />
                    <Bone className="h-3 w-12 ml-auto" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SellerProfileSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading seller profile"
      className="grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      {/* Left 2 Cols: Form Cards */}
      <div className="lg:col-span-2 space-y-6">
        {/* Card 1: Storefront Details */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
            <div className="space-y-2">
              <Bone className="h-5 w-40" />
              <Bone className="h-3 w-64" />
            </div>
            <Bone className="h-5 w-16 rounded-full" />
          </div>

          <div className="space-y-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Bone className="h-3.5 w-28" />
                  <Bone className="h-3 w-36" />
                </div>
                <Bone className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Account Information */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E8EF]">
            <div className="space-y-2">
              <Bone className="h-5 w-44" />
              <Bone className="h-3 w-56" />
            </div>
            <Bone className="h-5 w-20 rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <Bone className="h-3.5 w-24" />
                <Bone className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5E8EF] flex justify-end">
            <Bone className="h-10 w-36 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Right Column: Profile Summary Card */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-xs">
          <div className="text-center pb-5 border-b border-[#E5E8EF] flex flex-col items-center">
            <Bone className="w-16 h-16 rounded-2xl mb-3" />
            <Bone className="h-5 w-36 mb-1.5" />
            <Bone className="h-3 w-44 mb-3" />
            <Bone className="h-6 w-28 rounded-full" />
          </div>

          <div className="py-4 space-y-3.5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <Bone className="h-3.5 w-24" />
                <Bone className="h-5 w-20 rounded-md" />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E5E8EF]">
            <Bone className="h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
