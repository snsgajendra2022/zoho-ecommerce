"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  OM_API_URL,
  OM_PROJECT_ID,
  OM_PROJECT_NAME,
  useOmHostIdentity,
} from "@/hooks/useOmAuthToken";

/**
 * Same pattern as garden-booking `WhatsAppAiPanel`:
 * - apiUrl is always same-origin `/om-api`
 * - Next route proxies to OM_PROXY_TARGET and injects OM_AUTH_TOKEN
 * - Stable projectId/projectName prevent origin-lock 403s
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
  const { authToken, userId, role } = useOmHostIdentity();

  return (
    <div className="whatsapp-ai-host">
      <OM
        apiUrl={OM_API_URL}
        authToken={authToken}
        projectId={OM_PROJECT_ID}
        projectName={OM_PROJECT_NAME}
        userId={userId}
        role={role}
      />
    </div>
  );
}
