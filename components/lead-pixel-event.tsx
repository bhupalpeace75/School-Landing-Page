"use client";

import { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function LeadPixelEvent({ reference }: { reference: string }) {
  useEffect(() => {
    const key = `pm-meta-lead-${reference}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "sent");
    window.fbq?.("track", "Lead");
  }, [reference]);

  return (
    <Script
      id="meta-pixel-lead"
      strategy="afterInteractive"
      onReady={() => {
        const key = `pm-meta-lead-${reference}`;
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "sent");
        window.fbq?.("track", "Lead");
      }}
    >
      {""}
    </Script>
  );
}
