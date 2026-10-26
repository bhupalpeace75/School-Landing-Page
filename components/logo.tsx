import Image from "next/image";
import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand${compact ? " brand-compact" : ""}`}
      aria-label="Pathivara Montessori home"
    >
      <Image
        src="/images/pathivara-logo.svg"
        alt="Pathivara Montessori"
        width={276}
        height={78}
        className="brand-image"
        unoptimized
      />
    </Link>
  );
}
