import { test } from "node:test";
import assert from "node:assert/strict";
import { enquirySchema } from "../lib/validation";
import {
  submitOrder,
  createOrder,
  type OrderRepository,
  type Order,
  type Mailer,
} from "../lib/order";
import { emailContent } from "../lib/email";
const input = enquirySchema.parse({
  name: "Test Parent",
  phone: "+977 9812345678",
  email: "parent@example.com",
  location: "Phungling ward 4",
  quantity: 2,
  requestType: "School visit & consultation",
  transport: true,
  consent: true,
});
const key = "0cf1aee5-0d61-4ac2-aef2-7e604e1f7102";
function harness() {
  let saved: Order | undefined;
  let appends = 0;
  let failCustomer = false;
  const sent: string[] = [];
  const repo: OrderRepository = {
    async find(k) {
      return saved?.key === k
        ? {
            row: 2,
            id: saved.id,
            createdAt: saved.createdAt,
            fingerprint: saved.fingerprint,
            adminSent: saved.adminSent,
            customerSent: saved.customerSent,
          }
        : null;
    },
    async save(o) {
      saved = { ...o };
      appends++;
      return 2;
    },
    async markSent(_, kind) {
      if (saved) saved[kind === "admin" ? "adminSent" : "customerSent"] = true;
    },
  };
  const mailer: Mailer = {
    async send(_, kind) {
      if (kind === "customer" && failCustomer)
        throw new Error("Simulated SMTP failure");
      sent.push(kind);
    },
  };
  return {
    repo,
    mailer,
    sent,
    get appends() {
      return appends;
    },
    set fail(v: boolean) {
      failCustomer = v;
    },
  };
}
test("calculates proposed school fees on the server", () => {
  const o = createOrder(input, key);
  assert.equal(o.total, 14000);
  assert.equal(o.monthlyTotal, 7000);
  assert.equal(o.annualTotal, 7000);
  assert.equal(o.status, "New Enquiry");
});
test("success requires sheet persistence and both email deliveries", async () => {
  const h = harness();
  const receipt = await submitOrder(input, key, h.repo, h.mailer);
  assert.equal(h.appends, 1);
  assert.deepEqual(h.sent, ["admin", "customer"]);
  assert.equal(receipt.quantity, 2);
  assert.equal("email" in receipt, false);
});
test("retry resumes after partial email failure without duplicating sheet or school mail", async () => {
  const h = harness();
  h.fail = true;
  await assert.rejects(submitOrder(input, key, h.repo, h.mailer));
  assert.equal(h.appends, 1);
  h.fail = false;
  await submitOrder(input, key, h.repo, h.mailer);
  assert.equal(h.appends, 1);
  assert.deepEqual(h.sent, ["admin", "customer"]);
});
test("a completed retry returns same reference without sending again", async () => {
  const h = harness();
  const a = await submitOrder(input, key, h.repo, h.mailer);
  const b = await submitOrder(input, key, h.repo, h.mailer);
  assert.equal(a.id, b.id);
  assert.equal(h.appends, 1);
  assert.equal(h.sent.length, 2);
});
test("reusing request key with different details is rejected", async () => {
  const h = harness();
  await submitOrder(input, key, h.repo, h.mailer);
  await assert.rejects(
    submitOrder({ ...input, quantity: 3 }, key, h.repo, h.mailer),
    /has changed/,
  );
});
test("sheet failure sends no email", async () => {
  const h = harness();
  h.repo.save = async () => {
    throw new Error("Sheet unavailable");
  };
  await assert.rejects(submitOrder(input, key, h.repo, h.mailer));
  assert.deepEqual(h.sent, []);
});
test("rejects tampered prices, invalid quantity, invalid email, missing consent and bot field", () => {
  for (const payload of [
    { ...input, total: 1 },
    { ...input, quantity: 0 },
    { ...input, quantity: 1.5 },
    { ...input, email: "wrong" },
    { ...input, consent: false },
    { ...input, website: "spam" },
    { ...input, location: "" },
  ])
    assert.equal(enquirySchema.safeParse(payload).success, false);
});
test("email escapes untrusted input and includes full fee disclosure", () => {
  const o = createOrder(
    { ...input, name: "<img src=x onerror=alert(1)>" },
    key,
  );
  const mail = emailContent(o, "customer");
  assert.equal(mail.html.includes("<img src=x"), false);
  assert.ok(mail.html.includes("&lt;img"));
  assert.ok(mail.html.includes("No payment has been collected"));
  assert.ok(mail.html.includes("Annual fee total"));
});
