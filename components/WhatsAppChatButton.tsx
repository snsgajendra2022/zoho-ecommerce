"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { isReservedSlug } from "@/lib/storeUrl";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

type Contact = { number: string; message: string } | null;

// A store is looked up again after a minute, so a number the seller just changed shows up
// without the shopper having to reload
const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; contact: Contact }>();

// Pages without the store in their address belong to the store the visitor was last on
const LAST_STORE_PAGES = /^\/(cart|checkout|orders|wishlist|profile)(\/|$)/;
const HIDDEN_PAGES = /\/(login|register|forgot-password|reset-password|invoice)(\/|$)/;

function currentSlug(pathname: string): string {
  const first = pathname.split("/")[1] || "";
  if (first && !isReservedSlug(first)) return first;
  if (LAST_STORE_PAGES.test(pathname)) {
    try {
      return JSON.parse(localStorage.getItem("last_store") || "null")?.slug || "";
    } catch {
      return "";
    }
  }
  return "";
}

/**
 * Floating WhatsApp enquiry bubble for the store the shopper is on.
 * The seller sets the number and the opening message under Seller Settings.
 */
export default function WhatsAppChatButton() {
  const pathname = usePathname() || "";
  const [contact, setContact] = useState<Contact>(null);

  const hidden = HIDDEN_PAGES.test(pathname) || pathname.startsWith("/admin");

  useEffect(() => {
    if (hidden) {
      setContact(null);
      return;
    }
    const slug = currentSlug(pathname);
    if (!slug) {
      setContact(null);
      return;
    }
    const hit = cache.get(slug);
    if (hit && Date.now() - hit.at < CACHE_MS) {
      setContact(hit.contact);
      return;
    }
    let cancelled = false;
    fetch(`/rest/sellers/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const data = json?.data || json || {};
        const seller = data.seller || data;
        const number = normalizeWhatsappNumber(seller.whatsappNumber ?? data.whatsappNumber);
        const found: Contact = number
          ? { number, message: String(seller.whatsappMessage ?? data.whatsappMessage ?? "") }
          : null;
        cache.set(slug, { at: Date.now(), contact: found });
        if (!cancelled) setContact(found);
      })
      .catch(() => {
        if (!cancelled) setContact(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, hidden]);

  if (hidden || !contact) return null;

  return (
    <a
      href={buildWhatsappUrl(contact.number, contact.message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with the seller on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/70 transition-transform hover:scale-110 active:scale-95 print:hidden"
    >
      <FaWhatsapp className="text-3xl" />
    </a>
  );
}
