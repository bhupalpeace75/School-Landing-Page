"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { fees, money, school } from "@/lib/school";
import { useSelection } from "./selection";
const images = [
  {
    src: "/images/learning.png",
    alt: "Children exploring letters and art through hands-on activities",
    label: "Little hands. Meaningful discoveries.",
  },
  {
    src: "/images/classroom.png",
    alt: "Illustrative preschool classroom with children playing together",
    label: "A little space to learn, play, and belong.",
  },
];
export function Showcase() {
  const [slide, setSlide] = useState(0);
  const { quantity, setQuantity } = useSelection();
  const price = fees(quantity);
  return (
    <section id="learning" className="section wrap showcase">
      <div className="gallery">
        <div className="gallery-image">
          <Image
            src={images[slide].src}
            alt={images[slide].alt}
            fill
            sizes="(max-width: 800px) 100vw, 50vw"
          />
          <span className="gallery-counter">0{slide + 1} / 02</span>
        </div>
        <div className="gallery-caption">
          <span aria-live="polite">{images[slide].label}</span>
          <div>
            <button
              className="icon-button"
              aria-label="Previous classroom image"
              onClick={() => setSlide((slide + 1) % 2)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="icon-button"
              aria-label="Next classroom image"
              onClick={() => setSlide((slide + 1) % 2)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <div className="thumbnails">
          {images.map((img, i) => (
            <button
              key={img.src}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={slide === i}
              onClick={() => setSlide(i)}
              className={slide === i ? "selected" : ""}
            >
              <Image src={img.src} alt="" width={78} height={56} />
            </button>
          ))}
          <p>
            Illustrative images.
            <br />
            Our actual school photos are coming soon.
          </p>
        </div>
      </div>
      <div className="showcase-copy">
        <span className="eyebrow">A THOUGHTFUL START</span>
        <h2>
          A place to be little.
          <br />A space to grow big.
        </h2>
        <p>
          Our proposed Montessori-based program brings purposeful play,
          practical life skills, and joyful exploration together — at your
          child’s own pace.
        </p>
        <ul className="check-list">
          {[
            "Early language & mathematics",
            "Art, music, movement & nature",
            "Patient guidance & regular parent updates",
          ].map((t) => (
            <li key={t}>
              <Check size={17} />
              {t}
            </li>
          ))}
        </ul>
        <div className="price-line">
          <strong>{money(school.monthlyFee)}</strong>
          <span>/ child / month</span>
          <span className="fee-label">PROPOSED FEE</span>
        </div>
        <p className="fee-note">
          Plus {money(school.annualFee)} per child, once each year.
          <br />
          Final fees and included services confirmed before enrollment.
        </p>
        <div className="quantity-row">
          <label id="quantity-label">Little learners</label>
          <div
            className="stepper"
            role="group"
            aria-labelledby="quantity-label"
          >
            <button
              aria-label="One fewer child"
              disabled={quantity === 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              <Minus size={15} />
            </button>
            <output aria-live="polite">{quantity}</output>
            <button
              aria-label="One more child"
              disabled={quantity === school.maxChildren}
              onClick={() => setQuantity(quantity + 1)}
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
        <div className="estimate-row">
          <span>First month + annual fee</span>
          <strong aria-live="polite">{money(price.total)}</strong>
        </div>
        <Link
          className="button button-wide"
          href={`/checkout?quantity=${quantity}`}
        >
          Book a free school visit <ArrowRight size={18} />
        </Link>
        <p className="no-payment">
          <ShieldCheck size={15} /> No payment today. Just a conversation.
        </p>
      </div>
    </section>
  );
}
