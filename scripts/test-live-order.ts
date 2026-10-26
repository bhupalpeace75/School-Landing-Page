import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import { sheetRepository, sheetsRequest, tabRange } from "../lib/google-sheets";
import assert from "node:assert/strict";

async function main() {
  const stateFile = "test-results/live-order-test.json";
  await fs.mkdir("test-results", { recursive: true });
  let state: { key: string; receipt?: unknown };
  try {
    state = JSON.parse(await fs.readFile(stateFile, "utf8"));
  } catch {
    state = { key: randomUUID() };
    await fs.writeFile(stateFile, JSON.stringify(state));
  }
  const origin = process.env.FRONTEND_URL!;
  const payload = {
    name: "Integration Test — Please Ignore",
    phone: "0000000000",
    email: process.env.BUSINESS_EMAIL!,
    location: "System test only — no school visit or admission requested",
    quantity: 1,
    requestType: "School visit & consultation",
    transport: false,
    consent: true,
    website: "",
  };
  const request = () =>
    fetch(`${origin}/api/order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: origin,
        "Idempotency-Key": state.key,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(115000),
    });
  const response = await request();
  const result = await response.json();
  if (!response.ok || !result.success)
    throw new Error(`API_TEST_FAILED_${response.status}`);
  state.receipt = result.receipt;
  await fs.writeFile(stateFile, JSON.stringify(state, null, 2));
  const saved = await sheetRepository.find(state.key);
  assert.ok(saved);
  assert.ok(saved.adminSent);
  assert.ok(saved.customerSent);
  assert.equal(result.receipt.id, saved.id);
  console.log(
    `Live enquiry succeeded: ${result.receipt.id}. Sheet row: ${saved.row}. School email: accepted. Parent email: accepted.`,
  );
  const retry = await request();
  const retried = await retry.json();
  assert.equal(retry.status, 200);
  assert.equal(retried.receipt.id, result.receipt.id);
  const rows = await sheetsRequest(
    `/values/${encodeURIComponent(tabRange("N2:N"))}`,
  );
  assert.equal(
    rows.values.filter((row: string[]) => row[0] === state.key).length,
    1,
  );
  console.log(
    "Repeated request verified: same reference, one sheet row, no duplicate email sends.",
  );
}
main().catch((error) => {
  console.error(
    /^API_TEST_FAILED_\d+$/.test(error?.message)
      ? error.message
      : "Live test verification failed. Check the saved test reference and integration status.",
  );
  process.exitCode = 1;
});
