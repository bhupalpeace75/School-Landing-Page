import Link from "next/link";
import { Header, Footer } from "@/components/brand";
export default function NotFound() {
  return (
    <>
      <Header simple />
      <main className="thank-you wrap">
        <span className="eyebrow">A LITTLE DETOUR</span>
        <h1>
          Let’s find our way
          <br />
          <em>back home.</em>
        </h1>
        <p>This page couldn’t be found.</p>
        <Link className="button" href="/">
          Back to home
        </Link>
      </main>
      <Footer />
    </>
  );
}
