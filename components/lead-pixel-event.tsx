"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function LeadPixelEvent({ reference }: { reference: string }) {
  const sent = useRef(false);

  function trackPurchase() {
    const key = `pm-meta-purchase-${reference}`;
    if (sent.current || !window.fbq || sessionStorage.getItem(key)) return;
    window.fbq("track", "Purchase");
    sessionStorage.setItem(key, "sent");
    sent.current = true;
  }

  useEffect(() => {
    trackPurchase();
  }, [reference]);

  return (
    <Script
      id="meta-pixel-purchase"
      strategy="afterInteractive"
      onReady={trackPurchase}
    >
      {""}
    </Script>
  );
}
