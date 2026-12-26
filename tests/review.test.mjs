import test from "node:test";
import assert from "node:assert/strict";
import { readText, readFile, series, practice } from "../app/review.ts";
import { analyze } from "../app/headers.ts";
test("No seeded activity", () =>
  assert.deepEqual(
    series([], 7).map((d) => d.rows.length),
    Array(7).fill(0),
  ));
test("Calendar buckets include midnight exactly once across years", () => {
  const now = new Date(2026, 0, 1, 15);
  const dates = [new Date(2025, 11, 31, 23, 59), new Date(2026, 0, 1)];
  assert.deepEqual(
    series(
      dates.map((d) => ({ at: +d })),
      2,
      now,
    ).map((d) => d.rows.length),
    [1, 1],
  );
});
test("Review a known text digest", async () => {
  const r = await readFile(new File(["abc"], "hello.txt"));
  assert.equal(
    Object.fromEntries(r.items)["SHA-256"],
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});
test("Mismatched signature", async () =>
  assert.ok((await readFile(new File(["%PDF-"], "note.txt"))).review));
test("Oversize rejected before processing", async () =>
  assert.rejects(readFile({ size: 11000000 })));
test("Invalid inputs cannot complete", () => {
  for (const [i, v] of [
    [1, "javascript:void(0)"],
    [2, "256.0.0.0"],
    [3, "not a record"],
    [6, "{}"],
  ])
    assert.throws(() => readText(i, v));
});
test("Practice inputs have actual results", () => {
  for (const i of [1, 2, 3, 6])
    for (const v of practice[i]) assert.ok(readText(i, v).items.length);
  assert.deepEqual(
    practice[4].map((v) => analyze(v).verdict),
    ["Needs review", "Limited evidence", "Manual review"],
  );
});
test("Advisory score omitted remains unknown", () =>
  assert.equal(
    Object.fromEntries(readText(6, practice[6][1]).items)["Supplied score"],
    "Unknown",
  ));
test("Private address ranges", () =>
  assert.equal(readText(2, "172.31.0.1").items[1][1], "Private"));
test("Link hides embedded login data", () =>
  assert.ok(
    !JSON.stringify(readText(1, "https://demo:fictional@example.org")).includes(
      "fictional",
    ),
  ));
