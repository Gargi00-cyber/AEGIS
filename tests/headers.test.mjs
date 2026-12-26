import test from "node:test";
import assert from "node:assert/strict";
import { sample, analyze, headerOnly } from "../app/headers.ts";
test("Different domain with reported passes", () => {
  const r = analyze(sample);
  assert.equal(r.verdict, "Needs review");
  assert.deepEqual(
    r.results[0].checks.map((c) => c.values),
    [["pass"], ["pass"], ["pass"]],
  );
  assert.equal(r.results[0].field.end, 7);
});
test("Preserves repeated fields", () =>
  assert.equal(
    analyze(sample + "\nFrom: another@example.org").verdict,
    "Manual review",
  ));
test("Addresses can be folded and domain case differs", () =>
  assert.equal(
    analyze("from: Example\r\n <x@EXAMPLE.org>\r\nreply-to: x@example.org")
      .verdict,
    "Limited evidence",
  ));
test("Missing from", () =>
  assert.equal(analyze("Subject: Missing").verdict, "Manual review"));
test("Body discarded", () =>
  assert.equal(
    headerOnly("From: x@example.net\r\n\r\nsecret"),
    "From: x@example.net",
  ));
test("Untrusted reports kept separate", () =>
  assert.equal(
    analyze(sample + "\nAuthentication-Results: second; dkim=fail").results
      .length,
    2,
  ));
test("No synthesized passes", () =>
  assert.deepEqual(analyze("From: x@example.org").results, []));
test("No address guessing on lists", () =>
  assert.equal(
    analyze("From: a@example.net,b@example.net").verdict,
    "Manual review",
  ));
test("Malformed input rejected", () =>
  assert.throws(() => analyze("not a header")));
test("Size capped", () =>
  assert.throws(() => analyze("Subject: " + "x".repeat(65536))));
test("Delivery path is unfolded", () =>
  assert.match(analyze(sample).received[0].value, /org by mx/));
