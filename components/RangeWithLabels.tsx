// *********************
// Role of the component: Range with labels for price intented to be on the shop page
// Name of the component: RangeWithLabels.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <RangeWithLabels />
// Input parameters: no input parameters
// Output: range input with the labels
// *********************

"use client";

import React, { useState } from "react";

const RangeWithLabels = () => {
  const [currentRangeWLabelsValue, setCurrentRangeWLabelsValue] =
    useState<number>(0);

  // function for handling range change
  const handleRangeWLabelsValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentRangeWLabelsValue(parseInt(e.target.value));
  };

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-[#171717]">Price filter:</span>
      <input
        type="range"
        min={0}
        max="1000"
        value={currentRangeWLabelsValue}
        onChange={(e) => handleRangeWLabelsValue(e)}
        className="w-full accent-[#171717] cursor-pointer"
        step="200"
      />
      <div className="w-full flex justify-between text-[11px] text-[#737373] px-1 font-medium">
        <span>₹0</span>
        <span>₹200</span>
        <span>₹400</span>
        <span>₹600</span>
        <span>₹1,000</span>
      </div>
    </div>
  );
};

export default RangeWithLabels;
