// *********************
// Role of the component: Page section title banner
// Name of the component: SectionTitle.tsx
// Version: 3.0 – Light theme
// *********************

import React from "react";

const SectionTitle = ({ title, path }: { title: string; path: string }) => {
  return (
    <div className="bg-[var(--bg-surface)] border-b border-[var(--border-color)] py-8 text-center">
      <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-1.5">{title}</h1>
      <p className="text-xs text-[var(--text-secondary)] font-medium tracking-wide">{path}</p>
    </div>
  );
};

export default SectionTitle;