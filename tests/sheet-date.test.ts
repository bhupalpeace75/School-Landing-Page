import { test } from "node:test";
import assert from "node:assert/strict";
import { toSheetDate, fromSheetDate } from "../lib/sheet-date";
test("Nepal sheet timestamps round-trip across local midnight", () => {
  for (const iso of [
    "2026-10-26T00:00:00.000Z",
    "2026-10-26T19:00:00.123Z",
    "2026-12-31T23:59:59.999Z",
  ])
    assert.equal(fromSheetDate(toSheetDate(iso)), iso);
});
test("legacy ISO timestamps remain compatible", () => {
  assert.equal(
    fromSheetDate("2026-10-26T00:00:00.000Z"),
    "2026-10-26T00:00:00.000Z",
  );
});
