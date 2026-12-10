// *********************
// Role of the component: Section H2 heading
// Name of the component: Heading.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 2.0 (Premium Upgrade)
// *********************

import React from "react";

const Heading = ({ title }: { title: string }) => {
  return (
    <div className="text-center mb-10">
      <h2 className="text-3xl lg:text-4xl font-extrabold text-[#171717] tracking-tight">{title}</h2>
      <div className="mt-3 mx-auto w-12 h-1 rounded-full bg-[#171717]" />
    </div>
  );
};

export default Heading;