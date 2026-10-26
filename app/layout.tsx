import type { Metadata } from "next";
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
      </body>
    </html>
  );
}
