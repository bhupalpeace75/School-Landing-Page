"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, Mail, Phone, CalendarHeart } from "lucide-react";
import { money, school } from "@/lib/school";
type Receipt = {
  id: string;
  product: string;
  quantity: number;
  monthlyTotal: number;
  annualTotal: number;
  total: number;
  payment: string;
  requestType: string;
};
export function Receipt({ reference }: { reference?: string }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const r = JSON.parse(sessionStorage.getItem("pm-receipt") || "null");
      if (r && r.id === reference && Number.isFinite(r.total)) setReceipt(r);
    } catch {}
    setReady(true);
  }, [reference]);
  return (
    <main className="thank-you wrap">
      <div className="success-seal">
        <Check size={36} />
      </div>
      <span className="eyebrow">
        {reference ? "YOUR NEXT CHAPTER" : "A JOYFUL BEGINNING"}
      </span>
      <h1>
        {reference ? (
          <>
            Thank you for
            <br />
            <em>your enquiry!</em>
          </>
        ) : (
          <>
            Let’s start with
            <br />
            <em>a conversation.</em>
          </>
        )}
      </h1>
      <p>
        {reference
          ? "Our school representative will call you soon to discuss your enquiry and confirm the next step."
          : "Arrange a free parent consultation and learn more about our proposed school."}
      </p>
      {receipt ? (
        <div className="receipt-card">
          <div className="receipt-title">
            <span>ENQUIRY RECEIVED</span>
            <strong>{receipt.id}</strong>
          </div>
          <dl>
            <div>
              <dt>School</dt>
              <dd>{receipt.product}</dd>
            </div>
            <div>
              <dt>Request</dt>
              <dd>{receipt.requestType}</dd>
            </div>
            <div>
              <dt>Children</dt>
              <dd>{receipt.quantity}</dd>
            </div>
            <div>
              <dt>Monthly fee total</dt>
              <dd>{money(receipt.monthlyTotal)}</dd>
            </div>
            <div>
              <dt>Annual fee total</dt>
              <dd>{money(receipt.annualTotal)}</dd>
            </div>
            <div>
              <dt>First month + annual fee estimate</dt>
              <dd>{money(receipt.total)}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{receipt.payment}</dd>
            </div>
          </dl>
          <p>
            No payment collected. Fees are proposed and will be confirmed before
            enrollment.
          </p>
        </div>
      ) : ready && reference ? (
        <div className="receipt-card">
          <p>
            Reference: <strong>{reference}</strong>
          </p>
          <p>
            For your full confirmation, please check your inbox or contact the
            school. A reference displayed here alone does not confirm a
            scheduled visit or enrollment.
          </p>
        </div>
      ) : null}
      {reference && (
        <div className="next-steps">
          <span>
            <Mail size={20} /> Check your inbox for your enquiry summary.
          </span>
          <span>
            <Phone size={20} /> We’ll call to understand your family’s needs.
          </span>
          <span>
            <CalendarHeart size={20} /> Together, we’ll confirm a visit or
            trial.
          </span>
        </div>
      )}
      <Link className="button" href={reference ? "/" : "/checkout"}>
        {reference ? "Back to home" : "Arrange a free visit"}
        <ArrowRight size={18} />
      </Link>
      <a className="receipt-support" href={`mailto:${school.email}`}>
        Questions? {school.email}
      </a>
    </main>
  );
}
