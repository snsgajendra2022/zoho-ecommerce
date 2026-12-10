"use client";

import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import AssistantClient from "@/components/AssistantClient";

export default function AdminAssistantPage() {
  return (
    <div className="bg-[#FAFAFA] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <AssistantClient />
      </div>
    </div>
  );
}
