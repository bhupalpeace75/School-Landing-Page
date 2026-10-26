import { GoogleAuth } from "google-auth-library";
import type { Order, OrderRepository } from "./order";
import { toSheetDate, fromSheetDate } from "./sheet-date";
export const HEADERS = [
  "Order ID",
  "Date & Time",
  "Customer Name",
  "Phone Number",
  "Email Address",
  "Exact Location",
  "Product Name",
  "Quantity",
  "Price Per Piece",
  "Total Price",
  "Payment Method",
  "Order Status",
  "Notes",
  "Request Key",
  "Payload Hash",
  "School Email Sent",
  "Parent Email Sent",
  "Request Type",
  "Transport Interest",
  "Contact Consent",
];
export function assertConfig() {
  const required = [
    "GOOGLE_SHEET_ID",
    "GOOGLE_SERVICE_ACCOUNT_EMAIL",
    "GOOGLE_PRIVATE_KEY",
    "GOOGLE_SHEET_TAB_NAME",
    "BUSINESS_EMAIL",
    "EMAIL_FROM",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
  ];
  if (required.some((k) => !process.env[k]?.trim()))
    throw new Error("CONFIG_MISSING");
  const port = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("CONFIG_INVALID");
}
export const tabRange = (cells: string) =>
  `'${process.env.GOOGLE_SHEET_TAB_NAME!.replace(/'/g, "''")}'!${cells}`;
export async function sheetsRequest(
  path: string,
  method = "GET",
  body?: unknown,
) {
  const auth = new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const client = await auth.getClient();
  const { token } = await client.getAccessToken();
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error(`SHEETS_${res.status}`);
  return res.json();
}
export const sheetRepository: OrderRepository = {
  async find(key) {
    const data = await sheetsRequest(
      `/values/${encodeURIComponent(tabRange("A:T"))}?valueRenderOption=UNFORMATTED_VALUE`,
    );
    const values: (string | number)[][] = data.values ?? [];
    if (HEADERS.some((h, i) => values[0]?.[i] !== h))
      throw new Error("SHEET_HEADERS_INVALID");
    const index = values.findIndex((r, i) => i > 0 && r[13] === key);
    if (index < 0) return null;
    const r = values[index];
    return {
      row: index + 1,
      id: String(r[0]),
      createdAt: fromSheetDate(r[1]),
      fingerprint: String(r[14]),
      adminSent: r[15] === "sent",
      customerSent: r[16] === "sent",
    };
  },
  async save(o: Order) {
    const notes = `Proposed annual fee: Rs. ${o.annualTotal}. No payment collected. Fees and offers subject to confirmation.`;
    const row = [
      o.id,
      toSheetDate(o.createdAt),
      o.name,
      o.phone,
      o.email,
      o.location,
      o.product,
      o.quantity,
      o.unitPrice,
      o.total,
      o.payment,
      o.status,
      notes,
      o.key,
      o.fingerprint,
      "pending",
      "pending",
      o.requestType,
      o.transport ? "Yes — availability to be confirmed" : "No",
      o.consent ? "Agreed" : "",
    ];
    const data = await sheetsRequest(
      // Append into the preformatted empty rows. INSERT_ROWS can copy the
      // header's white font and erase the target row's date/currency formats.
      `/values/${encodeURIComponent(tabRange("A:T"))}:append?valueInputOption=RAW&insertDataOption=OVERWRITE`,
      "POST",
      { values: [row] },
    );
    const match = /:?[A-Z]+(\d+):[A-Z]+\d+$/.exec(
      data.updates?.updatedRange ?? "",
    );
    if (!match) throw new Error("SHEET_ROW_UNKNOWN");
    return Number(match[1]);
  },
  async markSent(row, kind) {
    const range = tabRange(`${kind === "admin" ? "P" : "Q"}${row}`);
    await sheetsRequest(
      `/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
      "PUT",
      { values: [["sent"]] },
    );
  },
};
