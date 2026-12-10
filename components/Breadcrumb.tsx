// *********************
// Role of the component: Breadcrumb navigation
// Name of the component: Breadcrumb.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 2.0 (Premium Upgrade)
// *********************

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { FiHome, FiChevronRight } from "react-icons/fi";

const Breadcrumb = () => {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);

  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted py-2" aria-label="Breadcrumb">
      <Link href="/" className="flex items-center gap-1 hover:text-brand-600 transition-colors">
        <FiHome className="text-xs" />
        <span>Home</span>
      </Link>

      {parts.map((part, idx) => {
        const href = "/" + parts.slice(0, idx + 1).join("/");
        const label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");
        const isLast = idx === parts.length - 1;
        return (
          <React.Fragment key={href}>
            <FiChevronRight className="text-slate-300 text-xs" />
            {isLast ? (
              <span className="font-medium text-[var(--text-secondary)]">{label}</span>
            ) : (
              <Link href={href} className="hover:text-brand-600 transition-colors">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
