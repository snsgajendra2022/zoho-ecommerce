// *********************
// Role of the component: Checkbox input component
// Name of the component: Checkbox.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <Checkbox text={text} stateValue={stateValue} setStateValue={setStateValue} />
// Input parameters: { text: string, stateValue: any, setStateValue: any }
// Output: checkbox input with label
// *********************
import React from "react";

const Checkbox = ({ text, stateValue, setStateValue } : { text: string, stateValue: any, setStateValue: any }) => {
  return (
    <div className="flex items-center">
      <label className="cursor-pointer flex items-center gap-2">
        <input
          type="checkbox"
          defaultChecked
          className="w-4 h-4 rounded border-[#E5E5E5] text-[#171717] focus:ring-[#171717] accent-[#171717] cursor-pointer"
        />
        <span className="text-xs font-semibold text-[#171717]">{ text }</span>
      </label>
    </div>
  );
};

export default Checkbox;
