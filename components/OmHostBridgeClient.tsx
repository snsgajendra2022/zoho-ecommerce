"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { OM_API_URL, useOmAuthToken } from "@/hooks/useOmAuthToken";

const OmHostBridge = dynamic(
  () => import("om-ai-assistant/react").then((mod) => mod.OmHostBridge),
  { ssr: false }
);

export default function OmHostBridgeClient() {
  const router = useRouter();
  const authToken = useOmAuthToken();

  return (
    <OmHostBridge
      apiUrl={OM_API_URL}
      authToken={authToken}
      onNavigate={(route) => {
        if (route && route.startsWith("/")) {
          router.push(route);
        }
      }}
    />
  );
}
