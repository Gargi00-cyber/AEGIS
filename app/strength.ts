import zxcvbn from "zxcvbn";

// Return only general feedback. Never return the input or matched substrings.
export function estimate(value: string) {
  const size = Array.from(value).length;
  if (!size || size > 128)
    throw new Error(
      "Use a candidate between 1 and 128 characters. Nothing is truncated.",
    );
  const result = zxcvbn(value);
  const labels: Record<string, string> = {
    dictionary: "Common word or name",
    repeat: "Repeated text",
    sequence: "Predictable sequence",
    spatial: "Keyboard pattern",
    date: "Date",
    regex: "Recognizable pattern",
  };
  const patterns = [
    ...new Set(result.sequence.map((s) => labels[s.pattern]).filter(Boolean)),
  ];
  return {
    size,
    score: result.score,
    patterns,
    description: [
      "Very weak",
      "Weak",
      "Fair",
      "Strong estimate",
      "Very strong estimate",
    ][result.score],
  };
}
