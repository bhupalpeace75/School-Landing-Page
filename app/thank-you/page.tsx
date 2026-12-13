import { Header, Footer } from "@/components/brand";
import { Receipt } from "@/components/receipt";
import { LeadPixelEvent } from "@/components/lead-pixel-event";
export const metadata = {
  title: "Your next chapter",
  robots: { index: false, follow: false },
};
export default async function ThankYou({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  const safe =
    reference && /^PM-[A-F0-9]{16}$/.test(reference) ? reference : undefined;
  return (
    <>
      <Header simple />
      <Receipt reference={safe} />
      <Footer />
      {safe && <LeadPixelEvent reference={safe} />}
    </>
  );
}
