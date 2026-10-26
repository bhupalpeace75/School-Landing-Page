import { VisitLink } from "@/components/selection";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Brand } from "./logo";
export { Brand } from "./logo";
export function Header({ simple = false }: { simple?: boolean }) {
  return (
    <>
      <div className="announcement">
        <span>A new beginning for little learners in Phungling</span>
        <span className="announcement-detail">
          A proposed Montessori-based school <span aria-hidden="true">✦</span>
        </span>
      </div>
      <header className="site-header wrap">
        <Brand />
        {!simple && (
          <nav aria-label="Main navigation">
            <a href="/#approach">Our approach</a>
            <a href="/#learning">Learning & fees</a>
            <a href="/#faq">FAQs</a>
          </nav>
        )}
        <VisitLink className="button button-small">
          Book a free visit <ArrowUpRight size={16} />
        </VisitLink>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div>
          <Brand />
          <p>
            Small steps. Confident beginnings.
            <br />
            Lifelong learning.
          </p>
        </div>
        <div>
          <span className="eyebrow">LET’S CONNECT</span>
          <a href="mailto:bhupal.peace75@gmail.com">
            bhupal.peace75@gmail.com <ArrowUpRight size={16} />
          </a>
          <p>
            <MapPin size={15} /> Phungling, Taplejung, Nepal
          </p>
        </div>
        <div className="footer-note">
          A school in the making.
          <br />A community ready to grow.
          <p>
            Exact address, ages, and school hours
            <br />
            will be shared before admissions open.
          </p>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Pathivara Montessori</span>
        <span>Made for little beginnings, and big possibilities.</span>
      </div>
    </footer>
  );
}
