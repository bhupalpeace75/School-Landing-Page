import type { Metadata } from "next";
import { Header, Footer } from "@/components/brand";
import { EnquiryForm } from "@/components/enquiry-form";
import { school } from "@/lib/school";
export const metadata: Metadata = {
  title: "Arrange a free visit",
  robots: { index: false, follow: true },
};
export default async function Checkout({
  searchParams,
}: {
  searchParams: Promise<{ quantity?: string }>;
}) {
  const query = await searchParams;
  const raw = Number(query.quantity || 1);
  const quantity =
    Number.isInteger(raw) && raw >= 1 && raw <= school.maxChildren ? raw : 1;
  return (
    <>
      <Header simple />
      <EnquiryForm quantity={quantity} />
      <Footer />
    </>
  );
}
