// *********************
// Role of the component: Custom button component
// Name of the component: CustomButton.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 2.0 (Premium Upgrade)
// *********************

import React from "react";

interface CustomButtonProps {
  paddingX: number;
  paddingY: number;
  text: string;
  buttonType: "submit" | "reset" | "button";
  customWidth: string;
  textSize: string;
}

const CustomButton = ({
  paddingX,
  paddingY,
  text,
  buttonType,
  customWidth,
  textSize,
}: CustomButtonProps) => {
  return (
    <button
      type={buttonType}
      className={`
        ${customWidth !== "no" ? `w-${customWidth}` : ""}
        bg-[#171717] hover:bg-[#000000] text-white
        px-${paddingX} py-${paddingY}
        text-${textSize}
        font-semibold tracking-wide
        rounded-xl
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[#171717] focus:ring-offset-2
      `}
    >
      {text}
    </button>
  );
};

export default CustomButton;
