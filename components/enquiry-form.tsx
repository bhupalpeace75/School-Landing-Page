"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  ShieldCheck,
  Leaf,
  Mail,
} from "lucide-react";
import { fees, money, school } from "@/lib/school";
import { enquirySchema } from "@/lib/validation";
import { Brand } from "@/components/logo";
type Fields = Record<string, string[] | undefined>;
export function EnquiryForm({ quantity }: { quantity: number }) {
  const price = fees(quantity);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const busy = useRef(false);
  const key = useRef("");
  const snapshot = useRef("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || ""),
      location: String(data.get("location") || ""),
      quantity,
      requestType: String(data.get("requestType")),
      transport: data.get("transport") === "on",
      consent: data.get("consent") === "on",
      website: String(data.get("website") || ""),
    };
    const parsed = enquirySchema.safeParse(payload);
    setError("");
    setFields({});
    if (!parsed.success) {
      setFields(parsed.error.flatten().fieldErrors);
      setError("Please check your details below.");
      return;
    }
    const value = JSON.stringify(parsed.data);
    if (!key.current || snapshot.current !== value) {
      key.current = crypto.randomUUID();
      snapshot.current = value;
      try {
        const saved = JSON.parse(
          sessionStorage.getItem("pm-pending") || "null",
        );
        if (saved?.value === value && saved?.key) key.current = saved.key;
        sessionStorage.setItem(
          "pm-pending",
          JSON.stringify({ key: key.current, value }),
        );
      } catch {
        /* Current-tab retry still uses the same key. */
      }
    }
    busy.current = true;
    setPending(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key.current,
        },
        body: JSON.stringify(parsed.data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setFields(result.fields || {});
        throw new Error(result.error || "Please try again in a moment.");
      }
      // Receipt has no parent contact details. Storage failure still lands on a truthful confirmation URL.
      try {
        sessionStorage.setItem("pm-receipt", JSON.stringify(result.receipt));
        sessionStorage.removeItem("pm-pending");
      } catch {}
      router.push(
        `/thank-you?reference=${encodeURIComponent(result.receipt.id)}`,
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "We could not connect. Please check your connection and retry using this form.",
      );
      setPending(false);
      busy.current = false;
    }
  }
  const fieldError = (name: string) =>
    fields[name] ? (
      <span className="field-error" id={`${name}-error`}>
        {fields[name]![0]}
      </span>
    ) : null;
  return (
    <main className="checkout-main wrap">
      <Link className="text-link back-link" href="/#learning">
        <ArrowLeft size={16} /> Back to our school
      </Link>
      <div className="checkout-intro">
        <span className="eyebrow">A SMALL FIRST STEP</span>
        <h1>
          Let’s get to know
          <br />
          <em>your little learner.</em>
        </h1>
        <p>
          Arrange a free consultation, ask about a trial, or register your
          interest.
          <br />
          Our school representative will be in touch to confirm the next step.
        </p>
      </div>
      <div className="checkout-grid">
        <form onSubmit={submit} noValidate className="enquiry-form">
          <div className="form-heading">
            <span className="round-icon">
              <UsersIcon />
            </span>
            <div>
              <h2>A few details about you</h2>
              <p>Parent or guardian contact information</p>
            </div>
          </div>
          <fieldset disabled={pending}>
            <div className="form-row">
              <label>
                Full name <span>*</span>
                <input
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Parent or guardian’s full name"
                  aria-invalid={!!fields.name}
                  aria-describedby={fields.name ? "name-error" : undefined}
                />
                {fieldError("name")}
              </label>
              <label>
                Phone number <span>*</span>
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={25}
                  placeholder="e.g. +977 98XXXXXXXX"
                  aria-invalid={!!fields.phone}
                  aria-describedby={fields.phone ? "phone-error" : undefined}
                />
                {fieldError("phone")}
              </label>
            </div>
            <label>
              Email address <span>*</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="you@example.com"
                aria-invalid={!!fields.email}
                aria-describedby={fields.email ? "email-error" : undefined}
              />
              {fieldError("email")}
            </label>
            <label>
              Exact location <span>*</span>
              <textarea
                name="location"
                autoComplete="street-address"
                maxLength={500}
                rows={3}
                placeholder="Kindly share your exact location"
                aria-invalid={!!fields.location}
                aria-describedby={
                  fields.location ? "location-error" : undefined
                }
              />
              {fieldError("location")}
            </label>
            <label>
              How can we help?
              <select
                name="requestType"
                defaultValue="School visit & consultation"
              >
                <option>School visit & consultation</option>
                <option>Complimentary trial session</option>
                <option>Admission enquiry</option>
              </select>
            </label>
            <label className="checkbox-label">
              <input type="checkbox" name="transport" />
              <span>
                I’m interested in pickup and drop-off.
                <small>
                  Optional. Routes, availability, and fees will be confirmed.
                </small>
              </span>
            </label>
            <div className="honeypot" aria-hidden="true">
              <label>
                Leave this field empty
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="checkbox-label consent">
              <input
                name="consent"
                type="checkbox"
                aria-invalid={!!fields.consent}
                aria-describedby={fields.consent ? "consent-error" : undefined}
              />
              <span>
                I agree to be contacted by Pathivara Montessori about this
                enquiry. My details will be used to respond and arrange the next
                steps.
              </span>
            </label>
            {fieldError("consent")}
          </fieldset>
          {error && (
            <div role="alert" className="error-box">
              {error}
            </div>
          )}
          <button
            className="button button-wide"
            type="submit"
            disabled={pending}
          >
            {pending ? (
              <>
                <LoaderCircle size={18} className="spin" /> Submitting
                enquiry...
              </>
            ) : (
              <>
                Send my enquiry <ArrowRight size={18} />
              </>
            )}
          </button>
          <p className="no-payment">
            <ShieldCheck size={15} /> Your details stay private. No online
            payment.
          </p>
        </form>
        <aside className="enquiry-summary">
          <span className="eyebrow">YOUR LITTLE BEGINNING</span>
          <h2 className="summary-brand">
            <Brand compact />
          </h2>
          <span className="summary-tag">
            <Leaf size={14} /> Montessori-based learning
          </span>
          <dl>
            <div>
              <dt>Number of children</dt>
              <dd>{quantity}</dd>
            </div>
            <div>
              <dt>Monthly fee per child</dt>
              <dd>{money(price.unitPrice)}</dd>
            </div>
            <div>
              <dt>Monthly fee total</dt>
              <dd>{money(price.monthlyTotal)}</dd>
            </div>
            <div>
              <dt>Annual fee total</dt>
              <dd>{money(price.annualTotal)}</dd>
            </div>
            <div className="summary-total">
              <dt>
                First month + annual fee<small>Proposed estimate</small>
              </dt>
              <dd>{money(price.total)}</dd>
            </div>
            <div className="due-today">
              <dt>Due today</dt>
              <dd>Rs. 0</dd>
            </div>
          </dl>
          <p className="fee-note">
            No payment is collected here. Final fees, discounts, school hours,
            ages, and transport will be confirmed before enrollment.
          </p>
          <Link className="text-link" href="/#learning">
            Change number of children <ArrowRight size={15} />
          </Link>
          <div className="summary-included">
            <h3>A friendly first conversation</h3>
            <span>
              <Check size={15} /> Free parent consultation
            </span>
            <span>
              <Check size={15} /> Discuss a school visit or trial
            </span>
            <span>
              <Check size={15} /> Ask about sibling & early admission offers
            </span>
          </div>
          <a className="summary-contact" href={`mailto:${school.email}`}>
            <Mail size={18} />
            <span>
              Prefer to email us?<small>{school.email}</small>
            </span>
          </a>
        </aside>
      </div>
    </main>
  );
}
function UsersIcon() {
  return <Leaf size={23} />;
}
