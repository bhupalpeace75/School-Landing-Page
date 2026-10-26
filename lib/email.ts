import { createSmtpTransport } from "./smtp";
import type { Order, Mailer } from "./order";
import { school, money } from "./school";
export const escapeHtml = (value: unknown) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function emailContent(o: Order, kind: "admin" | "customer") {
  const e = escapeHtml;
  const brand = process.env.BRAND_NAME || school.name;
  const support =
    process.env.EMAIL_REPLY_TO || process.env.BUSINESS_EMAIL || school.email;
  const heading =
    kind === "admin"
      ? "A new little beginning."
      : "Thank you for getting in touch!";
  const intro =
    kind === "admin"
      ? "A parent has registered interest in your school."
      : `Hi ${o.name}, we have received your enquiry successfully. We look forward to learning more about your family.`;
  const rows: [string, unknown][] = [
    ["Enquiry reference", o.id],
    [
      "Received",
      new Date(o.createdAt).toLocaleString("en-GB", {
        timeZone: "Asia/Kathmandu",
      }) + " (Nepal time)",
    ],
    ["School", o.product],
    ["Request", o.requestType],
    ["Number of children", o.quantity],
    ["Monthly fee per child (proposed)", money(o.unitPrice)],
    ["Monthly total (proposed)", money(o.monthlyTotal)],
    ["Annual fee total (proposed)", money(o.annualTotal)],
    ["First month + annual fee (estimate)", money(o.total)],
    ["Payment", o.payment],
    ["Status", o.status],
  ];
  if (kind === "admin")
    rows.push(
      ["Parent / guardian", o.name],
      ["Phone", o.phone],
      ["Email", o.email],
      ["Location", o.location],
      ["Transport interest", o.transport ? "Yes — discuss availability" : "No"],
      ["Consent", "Parent agreed to be contacted about this enquiry"],
    );
  const callout =
    kind === "admin"
      ? "Please call the parent soon to discuss their enquiry and confirm visit or trial availability."
      : "Our school representative will call you soon to discuss your enquiry. Your visit or trial session is not booked until we confirm availability.";
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#FFF8EC;font-family:Arial,sans-serif;color:#263238"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:auto;background:white;border-radius:16px;overflow:hidden"><tr><td style="padding:28px;background:#2E6B4F;color:white;font-size:23px;font-weight:bold">${e(brand)}<div style="font-size:12px;font-weight:normal;margin-top:8px">Small steps. Confident beginnings. Lifelong learning.</div></td></tr><tr><td style="padding:28px"><span style="background:#FFF8EC;color:#2E6B4F;padding:6px 10px;border-radius:20px;font-size:12px">ENQUIRY RECEIVED</span><h1 style="font-family:Georgia,serif;font-size:29px;line-height:1.2;color:#2E6B4F">${e(heading)}</h1><p style="line-height:1.7">${e(intro)}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([k, v]) => `<tr><td style="padding:12px 6px;border-bottom:1px solid #eee;font-size:13px;vertical-align:top;width:45%">${e(k)}</td><td style="padding:12px 6px;border-bottom:1px solid #eee;font-size:13px;font-weight:bold;word-break:break-word">${e(v)}</td></tr>`).join("")}</table><p style="padding:18px;background:#FFF8EC;border-left:4px solid #F4C95D;line-height:1.6">${e(callout)}</p><p style="font-size:13px;line-height:1.7">No payment has been collected. Fees, admission ages, school hours, offers, and transport are subject to confirmation before enrollment.</p><p style="line-height:1.7;font-size:13px">Questions? Reply to this email or contact ${e(support)}.</p><p>Warmly,<br/>${e(brand)}</p></td></tr></table><p style="text-align:center;font-size:12px;color:#5e6d63">Phungling, Taplejung, Nepal · Proposed Montessori-based school</p></td></tr></table></body></html>`;
  return {
    subject:
      kind === "admin"
        ? `New School Enquiry Received - ${o.id}`
        : `Your Enquiry Has Been Received - ${brand}`,
    html,
    text: [
      heading,
      intro,
      ...rows.map(([k, v]) => `${k}: ${v}`),
      callout,
      `Support: ${support}`,
    ].join("\n\n"),
  };
}
export const smtpMailer: Mailer = {
  async send(order, kind) {
    const transport = await createSmtpTransport();
    const content = emailContent(order, kind);
    const result = await transport.sendMail({
      from: {
        name: process.env.BRAND_NAME || school.name,
        address: process.env.EMAIL_FROM!,
      },
      to: kind === "admin" ? process.env.BUSINESS_EMAIL : order.email,
      replyTo:
        kind === "admin"
          ? order.email
          : process.env.EMAIL_REPLY_TO || process.env.BUSINESS_EMAIL,
      ...content,
    });
    if (!result.accepted?.length || result.rejected?.length)
      throw new Error("EMAIL_NOT_ACCEPTED");
  },
};
