import { createHash } from "node:crypto";
import { fees, school } from "./school";
import type { EnquiryInput } from "./validation";
export type Order = EnquiryInput &
  ReturnType<typeof fees> & {
    id: string;
    createdAt: string;
    product: string;
    payment: string;
    status: string;
    key: string;
    fingerprint: string;
    adminSent: boolean;
    customerSent: boolean;
    row?: number;
  };
export function createOrder(input: EnquiryInput, key: string): Order {
  return {
    ...input,
    ...fees(input.quantity),
    id: `PM-${createHash("sha256").update(key).digest("hex").slice(0, 16).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    product: school.name,
    payment: "Pay at school — no payment collected",
    status: "New Enquiry",
    key,
    fingerprint: createHash("sha256")
      .update(JSON.stringify(input))
      .digest("hex"),
    adminSent: false,
    customerSent: false,
  };
}
export interface OrderRepository {
  find(
    key: string,
  ): Promise<{
    fingerprint: string;
    row: number;
    adminSent: boolean;
    customerSent: boolean;
    id: string;
    createdAt: string;
  } | null>;
  save(order: Order): Promise<number>;
  markSent(row: number, kind: "admin" | "customer"): Promise<void>;
}
export interface Mailer {
  send(order: Order, kind: "admin" | "customer"): Promise<void>;
}
export async function submitOrder(
  input: EnquiryInput,
  key: string,
  repo: OrderRepository,
  mailer: Mailer,
) {
  const order = createOrder(input, key);
  const existing = await repo.find(key);
  if (existing && existing.fingerprint !== order.fingerprint)
    throw new SubmissionError(
      "This request has changed. Please refresh the form before submitting again.",
      409,
    );
  if (existing) Object.assign(order, existing);
  else order.row = await repo.save(order);
  // Persist each delivery separately so a failed customer email does not resend the school email.
  if (!order.adminSent) {
    await mailer.send(order, "admin");
    await repo.markSent(order.row!, "admin");
    order.adminSent = true;
  }
  if (!order.customerSent) {
    await mailer.send(order, "customer");
    await repo.markSent(order.row!, "customer");
    order.customerSent = true;
  }
  return {
    id: order.id,
    createdAt: order.createdAt,
    product: order.product,
    quantity: order.quantity,
    monthlyTotal: order.monthlyTotal,
    annualTotal: order.annualTotal,
    total: order.total,
    payment: order.payment,
    requestType: order.requestType,
  };
}
export class SubmissionError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
