"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef } from "react";

// Production timeout: 15 minutes
const SESSION_TIMEOUT = 15 * 60 * 1000;
/** Don't reset the idle timer more than once per this window (avoids mousemove jank). */
const ACTIVITY_THROTTLE_MS = 30_000;

export function useSessionTimeout() {
  const { data: session, status } = useSession();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResetRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (status !== "authenticated" || !session) return;

    const startTimeout = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        signOut({
          callbackUrl: "/login?expired=true",
          redirect: true,
        });
      }, SESSION_TIMEOUT);
    };

    startTimeout();

    const resetTimeout = () => {
      const now = Date.now();
      if (now - lastResetRef.current < ACTIVITY_THROTTLE_MS) return;
      lastResetRef.current = now;
      startTimeout();
    };

    // Avoid mousemove/scroll — they fire constantly and block the main thread.
    const events = ["mousedown", "keydown", "touchstart", "click"] as const;
    events.forEach((event) => {
      document.addEventListener(event, resetTimeout, { capture: true, passive: true });
    });

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      events.forEach((event) => {
        document.removeEventListener(event, resetTimeout, true);
      });
    };
  }, [session, status]);
}
