import Image from "next/image";
import Link from "next/link";
import { VisitLink } from "@/components/selection";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Leaf,
  MapPin,
  Mountain,
  Sprout,
  Sparkles,
  MessageCircle,
  Gift,
  Users,
  BookOpen,
  Check,
} from "lucide-react";
import { Header, Footer } from "@/components/brand";
import { Showcase } from "@/components/showcase";
import { benefits, faqs, testimonials } from "@/lib/school";
const icons = [Sparkles, Sprout, Heart, Mountain];
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero campus-hero">
          <Image
            src="/images/montessori-garden-campus.png"
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="campus-background"
          />
          <div className="campus-overlay" aria-hidden="true" />
          <div className="wrap campus-content">
            <div className="hero-copy">
              <span className="location-pill">
                <span /> ROOTED IN PHUNGLING, TAPLEJUNG
              </span>
              <h1>
                Small steps.
                <br />
                Confident
                <br />
                <em>beginnings.</em>
                <svg viewBox="0 0 340 15" aria-hidden="true">
                  <path
                    d="M5 10Q160 -2 335 7"
                    fill="none"
                    stroke="#F4C95D"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </h1>
              <p>
                A little curiosity today. A world of possibility tomorrow.
                <br className="desktop-br" /> A caring, Montessori-based
                beginning that helps your child learn, discover, and grow — one
                small step at a time.
              </p>
              <div className="hero-actions">
                <VisitLink className="button">
                  Let’s plan a school visit <ArrowUpRight size={19} />
                </VisitLink>
                <a className="text-link" href="#approach">
                  Discover our approach <ArrowRight size={17} />
                </a>
              </div>
              <div className="hero-reassurance">
                <span>
                  <Check size={15} /> Free parent consultation
                </span>
                <span>
                  <Check size={15} /> No payment required
                </span>
              </div>
            </div>
          </div>
          <p className="campus-caption">
            AI-generated school concept · Illustrative setting
          </p>
        </section>
        <div className="values-strip">
          <div className="wrap">
            <span>
              <Leaf /> Child-led discovery
            </span>
            <i />
            <span>
              <Heart /> Caring guidance
            </span>
            <i />
            <span>
              <Mountain /> Local roots, open minds
            </span>
            <i />
            <span>
              <Users /> Growing with families
            </span>
          </div>
        </div>
        <section className="section wrap approach" id="approach">
          <div className="section-intro">
            <span className="eyebrow">A CHILDHOOD FULL OF WONDER</span>
            <h2>
              Learning begins
              <br />
              with a little <em>curiosity.</em>
            </h2>
          </div>
          <div className="approach-story">
            <p>
              We believe childhood is a time to explore, not rush. Our proposed
              school creates room for purposeful play, hands-on activities, and
              the joy of figuring things out.
            </p>
            <p>
              Rooted in the culture and surroundings of Phungling, we’ll nurture
              independence, creativity, and confidence — with patient teachers
              and parents by our side.
            </p>
            <a href="#learning" className="text-link">
              See what a thoughtful start looks like <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
        <div className="wrap approach-cards">
          {benefits.map((b, i) => {
            const Icon = icons[i];
            return (
              <article key={b.title}>
                <span className={`benefit-icon color-${i}`}>
                  <Icon size={25} />
                </span>
                <span className="card-number">0{i + 1}</span>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </article>
            );
          })}
        </div>
        <Showcase />
        <section className="offer-section">
          <div className="wrap offer-inner">
            <div>
              <span className="eyebrow">COME SAY HELLO</span>
              <h2>
                The best first step?
                <br />
                <em>A little visit.</em>
              </h2>
              <p>
                Meet the approach. Ask your questions.
                <br />
                Imagine your child’s next chapter.
              </p>
              <VisitLink className="button">
                Arrange a free consultation <ArrowUpRight size={18} />
              </VisitLink>
            </div>
            <div className="offers">
              <article>
                <span>
                  <MessageCircle />
                </span>
                <div>
                  <h3>A conversation, on us</h3>
                  <p>
                    Free parent consultation and a school visit when the school
                    is ready to welcome families.
                  </p>
                </div>
              </article>
              <article>
                <span>
                  <BookOpen />
                </span>
                <div>
                  <h3>A chance to try & explore</h3>
                  <p>
                    A complimentary trial session and parent workshops to
                    support learning at home.
                  </p>
                </div>
              </article>
              <article>
                <span>
                  <Gift />
                </span>
                <div>
                  <h3>A warm welcome for your family</h3>
                  <p>
                    Planned early admission and sibling offers, plus a starter
                    kit with selected learning materials.
                  </p>
                </div>
              </article>
              <p className="offer-terms">
                Offer dates, eligibility, discount amounts, and session
                availability will be confirmed before enrollment.
              </p>
            </div>
          </div>
        </section>
        <section className="section wrap voices" id="families">
          <div className="center-intro">
            <span className="eyebrow">FAMILIES AT THE HEART</span>
            <h2>
              Growing is better, <em>together.</em>
            </h2>
            <p>The kind of experience we hope to create for every family.</p>
          </div>
          <div className="testimonial-grid">
            {testimonials.map((t) => (
              <figure key={t.name}>
                <span className="quote-mark" aria-hidden="true">
                  “
                </span>
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <span className="testimonial-portrait">
                    <Image
                      src={t.photo}
                      alt={t.name}
                      width={t.width}
                      height={t.height}
                      sizes="180px"
                      style={t.framing}
                    />
                  </span>
                  <span>
                    <strong className="testimonial-name">{t.name}</strong>
                    <small>Parent perspective</small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section className="section wrap faq-section" id="faq">
          <div>
            <span className="eyebrow">A FEW THINGS YOU MAY WONDER</span>
            <h2>
              Little questions.
              <br />
              <em>Thoughtful answers.</em>
            </h2>
            <p>
              Choosing a first school is a big step.
              <br />
              We’re here to help you feel informed.
            </p>
            <a className="text-link" href="mailto:bhupal.peace75@gmail.com">
              Ask us something else <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a], i) => (
              <details key={q}>
                <summary>
                  <span className="faq-number">0{i + 1}</span>
                  <span>{q}</span>
                  <span className="faq-plus">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="final-cta wrap">
          <span className="cta-flower" aria-hidden="true">
            ✳
          </span>
          <span className="eyebrow">THEIR NEXT CHAPTER STARTS WITH YOU</span>
          <h2>
            Big possibilities.
            <br />
            One small first step.
          </h2>
          <p>Let’s talk about a joyful beginning for your little learner.</p>
          <VisitLink className="button button-yellow">
            Book a free school visit <ArrowUpRight size={19} />
          </VisitLink>
          <span className="cta-location">
            <MapPin size={15} /> Phungling, Taplejung · Proposed school
          </span>
        </section>
      </main>
      <Footer />
    </>
  );
}
