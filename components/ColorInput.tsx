// *********************
// Role of the component: Color chooser on single product page component
// Name of the component: ColorInput.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <ColorInput />
// Input parameters: no input parameters
// Output: color chooser
// *********************

import React from "react";
import { FaCheck } from "react-icons/fa6";

const ColorInput = () => {
  return (
    <div className="flex flex-col gap-y-2 max-[500px]:items-center">
      <p className="text-sm font-semibold text-[#171717]">
        Finish: <span className="font-normal text-[#737373]">Space Gray</span>
      </p>
      <div className="flex gap-2">
        <div className="bg-[#171717] w-7 h-7 rounded-full cursor-pointer flex justify-center items-center ring-2 ring-offset-2 ring-[#171717]">
          <FaCheck className="text-white text-xs" />
        </div>
        <div className="bg-[#737373] w-7 h-7 rounded-full cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-[#737373] transition-all"></div>
        <div className="bg-[#E5E5E5] w-7 h-7 rounded-full cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-[#E5E5E5] border border-[#D4D4D4] transition-all"></div>
      </div>
    </div>
  );
};

export default ColorInput;
