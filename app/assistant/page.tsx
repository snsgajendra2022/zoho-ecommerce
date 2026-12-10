import React from "react";
import AssistantClient from "@/components/AssistantClient";

export const metadata = {
  title: "AI Assistant | Zoho Multi-Commerce",
  description: "OM WhatsApp AI Assistant",
};

export default function Assistant() {
  return (
    <div className="min-h-[calc(100vh-80px)] w-full bg-[#FAFAFA] py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-screen-2xl mx-auto">
        <AssistantClient />
      </div>
    </div>
  );
}
