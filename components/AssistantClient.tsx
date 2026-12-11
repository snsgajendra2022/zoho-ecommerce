"use client";

import React from "react";
import dynamic from "next/dynamic";

/**
 * Zero-config: only <OM />.
 * OM auto-discovers project, logged-in user, theme, menus, APIs, and WhatsApp.
 * Do not pass apiUrl / authToken / projectId / userId / role.
 */
const OM = dynamic(
  () => import("om-ai-assistant/react").then((mod) => mod.OM),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-4 border-[#E5E5E5] border-t-[#171717] rounded-full animate-spin" />
          <p className="text-xs font-semibold text-[#737373]">
            Loading AI Assistant...
          </p>
        </div>
      </div>
    ),
  }
);

export default function AssistantClient() {
  return (
    <div className="whatsapp-ai-host min-h-[70vh]">
      <OM />
    </div>
  );
}
