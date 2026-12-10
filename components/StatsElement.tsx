// *********************
// Role of the component: Stats card for admin dashboard
// Name of the component: StatsElement.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 2.0 (Premium Upgrade)
// *********************

import React from "react";
import { FiArrowUpRight, FiPackage } from "react-icons/fi";

interface StatsElementProps {
  label?: string;
  value?: string | number;
  change?: string;
  positive?: boolean;
}

const StatsElement = ({
  label = "New Products",
  value = "2,230",
  change = "+12.5%",
  positive = true,
}: StatsElementProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-card p-6 flex flex-col gap-3 hover:shadow-card-hover transition-all duration-300 border border-slate-100">
      {/* Icon */}
      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <FiPackage className="text-lg" />
      </div>

      {/* Value */}
      <div>
        <div className="font-display text-3xl font-black text-dark">{value}</div>
        <div className="text-sm text-muted font-medium mt-0.5">{label}</div>
      </div>

      {/* Change */}
      <div className={`flex items-center gap-1 text-xs font-semibold ${positive ? "text-emerald-600" : "text-red-500"}`}>
        <FiArrowUpRight className={`${!positive && "rotate-180"}`} />
        <span>{change} since last month</span>
      </div>
    </div>
  );
};

export default StatsElement;
