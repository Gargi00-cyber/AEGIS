export const sample = `From: Example Billing <billing@example.org>
Reply-To: billing@example.net
Subject: Your invoice
Authentication-Results: mx.example.org;
 spf=pass smtp.mailfrom=example.org;
 dkim=pass header.d=example.org;
 dmarc=pass header.from=example.org
Received: from mail.example.org
 by mx.example.org; Sat, 26 Dec 2026 10:00:00 +0000`;

export const methods = ["spf", "dkim", "dmarc"] as const;
type Field = { name: string; value: string; start: number; end: number };
export const limit = 65536;
export function headerOnly(raw: string) {
  return raw.replace(/\r\n?/g, "\n").split("\n\n", 1)[0];
}

// Accept one simple ASCII mailbox, optionally preceded by a plain display name.
// Leave lists, comments, encoded names and quoted local parts for manual review.
function mailbox(value: string) {
  const text = value.trim();
  const address = text.match(/^[^<>@,;()"]*<([^<>]+)>$/)?.[1] ?? text;
  if (address.length > 254) return null;
  const parts = address.split("@");
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (
    !/^[a-z0-9_+.%'-]{1,64}$/i.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  )
    return null;
  const labels = domain.split(".");
  if (
    labels.length < 2 ||
    labels.some((s) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))
  )
    return null;
  return { local, domain: domain.toLowerCase() };
}

export function analyze(raw: string) {
  if (raw.length > limit) throw Error("Use at most 65,536 characters.");
  const lines = headerOnly(raw).split("\n");
  const fields: Field[] = [];
  for (const [i, line] of lines.entries()) {
    const before = fields.at(-1);
    if (before && /^[ \t]/.test(line)) {
      before.value += " " + line.trim();
      before.end = i + 1;
      continue;
    }
    const match = line.match(/^([!-9;-~]+):(.*)$/);
    if (!match)
      throw Error(
        "Line " +
          (i + 1) +
          " needs a field name and colon. Paste only the header block.",
      );
    fields.push({
      name: match[1].toLowerCase(),
      value: match[2].trim(),
      start: i + 1,
      end: i + 1,
    });
  }
  const find = (name: string) => fields.filter((f) => f.name === name);
  const from = find("from"),
    reply = find("reply-to"),
    auth = find("authentication-results"),
    received = find("received");
  if (
    !from.length &&
    !reply.length &&
    !auth.length &&
    !received.length &&
    !find("subject").length
  )
    throw Error("No recognizable email headers. Try the sample first.");
  const a = mailbox(from[0]?.value ?? ""),
    b = mailbox(reply[0]?.value ?? "");
  const results = auth.map((field) => {
    const [receiver, ...clauses] = field.value.split(";");
    const checks = methods.map((method) => {
      const values = clauses
        .map((part) =>
          part.trim().match(/^(spf|dkim|dmarc)\s*=\s*([a-z]+)(?:\s|$)/i),
        )
        .filter((m) => m?.[1].toLowerCase() === method)
        .map((m) => m![2].toLowerCase());
      return { method, values };
    });
    return { field, receiver, checks };
  });
  const notes: string[] = [];
  let ambiguous = false;
  if (from.length > 1 || reply.length > 1) {
    ambiguous = true;
    notes.push("Repeated address fields. Review each source line manually.");
  } else if (!a || (reply.length && !b)) {
    ambiguous = true;
    notes.push(
      "Missing or unsupported address. Use a single simple mailbox per field.",
    );
  } else if (b && a.domain !== b.domain)
    notes.push(
      "Reply-To uses a different domain from From. Confirm the destination through a known contact.",
    );
  else if (b && a.local !== b.local)
    notes.push(
      "The reply mailbox differs within the same domain. Check whether this is expected.",
    );
  if (
    results.some((r) =>
      r.checks.some((c) =>
        c.values.some((v) =>
          ["fail", "softfail", "permerror", "temperror"].includes(v),
        ),
      ),
    )
  )
    notes.push(
      "A header reports an authentication issue. Check the receiving system’s original report.",
    );
  if (auth.length > 1)
    notes.push(
      "Multiple authentication reports. Identify which receiver you trust before using them.",
    );
  const verdict = ambiguous
    ? "Manual review"
    : notes.length
      ? "Needs review"
      : "Limited evidence";
  if (!notes.length)
    notes.push(
      reply.length
        ? "The two supported addresses match. This does not establish sender identity."
        : "No Reply-To field. There is no separate reply address to compare.",
    );
  return { lines, from, reply, results, received, notes, verdict };
}
