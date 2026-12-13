import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SelectionProvider } from "@/components/selection";
export const metadata: Metadata = {
  title: {
    default: "Pathivara Montessori | Small steps. Confident beginnings.",
    template: "%s | Pathivara Montessori",
  },
  description:
    "Discover a proposed Montessori-based school in Phungling, Taplejung. Caring guidance, hands-on learning, and confident beginnings. Register for a free parent consultation and school visit.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SelectionProvider>{children}</SelectionProvider>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', '1315655139475878');fbq('track', 'PageView');`}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1315655139475878&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </body>
    </html>
  );
}
