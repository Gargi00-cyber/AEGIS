export const practice = [
  [
    "AEGIS training note\n",
    "%PDF- This is plain training text with a PDF prefix.",
  ],
  ["https://example.org/invoice?month=May", "http://example.net/notice"],
  ["192.0.2.14", "10.20.30.40"],
  [
    "example.org. 300 IN MX 10 mail.example.org.",
    'example.net. 600 IN TXT "v=spf1 -all"',
  ],
  [
    "From: Example Billing <billing@example.org>\nReply-To: billing@example.net\nSubject: Your invoice\nAuthentication-Results: mx.example.org;\n spf=pass smtp.mailfrom=example.org;\n dkim=pass header.d=example.org;\n dmarc=pass header.from=example.org\nReceived: from mail.example.org\n by mx.example.org; Sat, 26 Dec 2026 10:00:00 +0000",
    "From: team@example.org\nReply-To: team@example.org\nSubject: Schedule",
    "From: team@example.org\nFrom: admin@example.net\nSubject: Duplicate sender",
  ],
  ["Password123!", "marigold axis orbit finch beacon"],
  [
    '{"id":"CVE-2099-10001","score":7.4,"product":"Training App"}',
    '{"id":"CVE-2099-10002","product":"Training App"}',
  ],
];
export type Result = { review: boolean; items: [string, string][] };
export function readText(i: number, raw: string): Result {
  const v = raw.trim();
  if (!v || v.length > 8192) throw Error("Enter up to 8,192 characters.");
  if (i === 1) {
    const url = new URL(v);
    if (!["https:", "http:"].includes(url.protocol) || !/^https?:\/\//i.test(v))
      throw Error("Use an absolute HTTP or HTTPS link.");
    const issue = url.protocol === "http:" || !!(url.username || url.password);
    return {
      review: issue,
      items: [
        ["Hostname", url.hostname],
        ["Scheme", url.protocol.slice(0, -1)],
        [
          "Embedded login details",
          url.username || url.password ? "Present (hidden)" : "Absent",
        ],
        ["Query fields", String(url.searchParams.size)],
        ["Scope", "Structure only. No destination or reputation check."],
      ],
    };
  }
  if (i === 2) {
    const bytes = v.split(".");
    if (
      bytes.length !== 4 ||
      bytes.some((n) => !/^(0|[1-9][0-9]{0,2})$/.test(n) || +n > 255)
    )
      throw Error("Enter four decimal IPv4 octets.");
    const [a, b, c] = bytes.map(Number);
    const category =
      a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
        ? "Private"
        : a === 127
          ? "Loopback"
          : a === 169 && b === 254
            ? "Link-local"
            : ["192.0.2", "198.51.100", "203.0.113"].includes(
                  [a, b, c].join("."),
                )
              ? "Documentation"
              : "Outside the listed groups";
    return {
      review: false,
      items: [
        ["IPv4 address", v],
        ["Local classification", category],
        [
          "Next step",
          category === "Private"
            ? "Compare this address with your own device or DHCP records for the event time. It does not identify a public sender."
            : category === "Documentation"
              ? "This range is reserved for examples. Check whether your data is anonymized."
              : "Compare the address with the original timestamped log and verified owner records. An address alone does not prove abuse.",
        ],
        ["Scope", "Selected ranges only. No location or reputation lookup."],
      ],
    };
  }
  if (i === 3) {
    const match = v.match(
      /^([\w.-]+)\s+(?:(\d+)\s+)?(?:IN\s+)?(A|AAAA|MX|NS|TXT|CNAME)\s+([^\r\n]+)$/i,
    );
    if (!match)
      throw Error(
        "Paste one record, for example example.org. 300 IN A 192.0.2.2",
      );
    if (match[3].toUpperCase() === "A") readText(2, match[4]);
    return {
      review: false,
      items: [
        ["Owner", match[1]],
        ["TTL (seconds)", match[2] || "Not supplied"],
        ["Type", match[3].toUpperCase()],
        ["Supplied value", match[4]],
        [
          "What it means",
          (
            {
              MX: "Mail routing. A lower preference number is preferred.",
              TXT: "Text published by the domain owner. A v=spf1 value describes a sender policy.",
              A: "Maps a name to IPv4.",
              AAAA: "Maps a name to IPv6.",
              NS: "Delegates DNS service to a name server.",
              CNAME: "Aliases this name to another name.",
            } as Record<string, string>
          )[match[3].toUpperCase()],
        ],
        [
          "Next step",
          "Compare this line with your approved DNS settings and export date. A single line cannot confirm the domain is trustworthy.",
        ],
        ["Scope", "Record reader only. No DNS query or value verification."],
      ],
    };
  }
  if (i !== 6) throw Error("Unsupported review");
  const data = JSON.parse(v);
  if (
    typeof data?.id !== "string" ||
    !/^CVE-\d{4}-\d{4,}$/i.test(data.id) ||
    (data.score != null &&
      (typeof data.score !== "number" || data.score < 0 || data.score > 10))
  )
    throw Error(
      "Use an id like CVE-2099-10001 and an optional score from 0 to 10.",
    );
  return {
    review: data.score >= 7,
    items: [
      ["Identifier", data.id],
      [
        "Product",
        typeof data.product === "string" ? data.product : "Not supplied",
      ],
      ["Supplied score", String(data.score ?? "Unknown")],
      [
        "Scope",
        "Local summary only. Scores ≥7 prompt review. No advisory verification or system check.",
      ],
    ],
  };
}
export async function readFile(file: File): Promise<Result> {
  if (file.size > 10 * 1024 * 1024)
    throw Error("Choose a file of at most 10 MiB.");
  const bytes = await file.arrayBuffer();
  const head = new Uint8Array(bytes);
  const signatures: Record<string, number[]> = {
    pdf: [37, 80, 68, 70, 45],
    png: [137, 80, 78, 71, 13, 10, 26, 10],
    zip: [80, 75, 3, 4],
    jpg: [255, 216, 255],
    gif: [71, 73, 70, 56],
    exe: [77, 90],
    elf: [127, 69, 76, 70],
    ole: [208, 207, 17, 224, 161, 177, 26, 225],
    gz: [31, 139],
  };
  const kind = Object.keys(signatures).find((k) =>
    signatures[k].every((b, i) => head[i] === b),
  );
  const ext = file.name.includes(".")
    ? file.name
        .split(".")
        .pop()!
        .toLowerCase()
        .replace(/^jpeg$/, "jpg")
    : "";
  const cleanName = file.name.replace(
    /[\u202a-\u202e\u2066-\u2069]/gu,
    "[direction mark]",
  );
  const executable =
    [
      "exe",
      "msi",
      "scr",
      "bat",
      "cmd",
      "ps1",
      "vbs",
      "js",
      "jse",
      "lnk",
      "hta",
      "com",
      "dll",
      "sh",
      "jar",
      "py",
      "reg",
      "wsf",
      "cpl",
    ].includes(ext) ||
    kind === "exe" ||
    kind === "elf";
  const container =
    kind === "zip" &&
    [
      "docx",
      "xlsx",
      "pptx",
      "docm",
      "xlsm",
      "pptm",
      "jar",
      "odt",
      "ods",
      "odp",
      "apk",
      "epub",
    ].includes(ext);
  const legacy =
    kind === "ole" && ["doc", "xls", "ppt", "msi", "msg"].includes(ext);
  const mismatch = kind
    ? kind !== ext &&
      !container &&
      !legacy &&
      !(kind === "exe" && ["dll", "scr", "cpl"].includes(ext))
    : Object.hasOwn(signatures, ext);
  const disguised =
    /\.(pdf|docx?|xlsx?|png|jpe?g|txt|csv)\.[^.]+$/i.test(file.name) &&
    executable;
  const evidence: [string, string][] = [];
  const flags: string[] = [];
  let detected = kind?.toUpperCase() || "Unknown format";
  let finding = "No supported format identified.";
  let risk =
    "AEGIS cannot assess this format. A checksum and byte distribution alone do not establish safety.";
  let action =
    "Keep it closed. Confirm the file type with the sender and scan it with your security software.";
  if (!file.size) {
    flags.push("The file is empty.");
    risk = "There is no content to review. The transfer may be incomplete.";
    action = "Request a fresh copy from the original source.";
  } else if (kind) {
    finding =
      "Detected a " +
      kind.toUpperCase() +
      " prefix. This only identifies a possible format.";
    risk =
      "A matching prefix cannot rule out harmful content or a damaged file.";
    action =
      "Check that you expected this file and scan it with your security software before opening.";
  }
  if (ext === "json" && !kind && file.size) {
    if (file.size <= 1024 * 1024) {
      try {
        const json = JSON.parse(
          new TextDecoder("utf-8", { fatal: true }).decode(bytes),
        );
        detected = "JSON · valid syntax";
        const object =
          json !== null && typeof json === "object" && !Array.isArray(json);
        const advisory =
          object &&
          typeof json.id === "string" &&
          /^CVE-\d{4}-\d{4,}$/i.test(json.id);
        finding = advisory
          ? "Valid JSON containing an advisory ID" +
            (json.score == null ? " without a score." : ".")
          : "Valid JSON. No syntax issue found.";
        risk =
          "JSON is structured text. It can contain misleading data or unsafe instructions for an importing app. Syntax does not authenticate its source.";
        action = advisory
          ? "Use CVE advisory in local JSON mode to read the supplied fields. An absent score is unknown. Verify real IDs separately with NVD."
          : "Confirm the expected fields and source before importing. Do not run commands or follow links from untrusted data.";
        evidence.push([
          "Structure",
          object
            ? Object.keys(json).length + " top-level fields"
            : Array.isArray(json)
              ? "Array"
              : json === null
                ? "Null"
                : typeof json,
        ]);
      } catch {
        flags.push("Invalid JSON or unsupported text encoding.");
        risk =
          "The data may be incomplete, corrupt or incorrectly named. This alone is not evidence of malware.";
        action = "Do not import it. Ask for a complete UTF-8 JSON export.";
      }
    } else flags.push("JSON syntax check skipped above 1 MiB.");
  } else if (!kind && ["txt", "csv", "log", "md"].includes(ext) && file.size) {
    try {
      const preview = new TextDecoder("utf-8", { fatal: true }).decode(
        head.subarray(0, 65536),
        { stream: file.size > 65536 },
      );
      if (!preview.includes("\0")) {
        detected = "Likely UTF-8 text";
        finding = "The initial bytes look like text.";
        risk = "Text may include untrusted links, formulas or commands.";
        action =
          "Review as plain text. Avoid running commands or enabling spreadsheet formulas.";
      } else flags.push("Binary bytes in a text file.");
    } catch {
      flags.push("Not recognizable as UTF-8 text.");
    }
  }
  if (kind === "zip" || kind === "gz" || kind === "ole") {
    risk =
      "The contents of this container were not inspected. It may contain active files.";
    action =
      "Verify who sent it. Scan before extracting and keep macros disabled.";
  }
  if (["docm", "xlsm", "pptm"].includes(ext))
    flags.push("The extension supports macros. Do not enable macros.");
  if (mismatch) {
    flags.push("The file extension and detected prefix do not agree.");
    risk =
      "This could be a renamed or damaged file. The apparent type may mislead you.";
    action =
      "Keep it closed. Verify the original name with the sender and scan it before use.";
  }
  if (disguised || cleanName !== file.name)
    flags.push("The filename may hide the actual file type.");
  if (executable) {
    flags.push("Possible executable or script.");
    risk =
      "Opening this type can run code with your permissions. This check cannot tell whether the code is malicious.";
    action =
      "Do not launch it. Confirm the origin independently and ask IT to review unexpected attachments.";
  }
  if (!flags.length && detected === "Unknown format") flags.push(finding);
  const counts = new Uint32Array(256);
  for (const b of head) counts[b]++;
  let entropy = 0;
  for (const count of counts)
    if (count) {
      const p = count / head.length;
      entropy -= p * Math.log2(p);
    }
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return {
    review: flags.length > 0,
    items: [
      ["Finding", flags.length ? flags.join(" ") : finding],
      ["Why it matters", risk],
      ["What to do", action],
      ["File", cleanName],
      ["Detected format", detected],
      ...evidence,
      [
        "Extension comparison",
        mismatch
          ? "Possible mismatch"
          : container || legacy
            ? "Compatible container"
            : kind
              ? "Matches prefix"
              : "No signature comparison",
      ],
      ["Bytes", String(file.size)],
      [
        "Byte entropy",
        file.size
          ? entropy.toFixed(3) + " bits per byte · descriptive only"
          : "Empty",
      ],
      [
        "SHA-256",
        Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join(""),
      ],
      [
        "Limits",
        "Static review only. No execution, antivirus scan, archive extraction or automatic upload.",
      ],
    ],
  };
}
export type Entry = {
  tool: number;
  at: number;
  review: boolean;
  practice: boolean;
};
export function series(rows: Entry[], count: number, now = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - count + 1 + i,
    );
    const end = new Date(date);
    end.setDate(date.getDate() + 1);
    return {
      date,
      rows: rows.filter((r) => r.at >= date.getTime() && r.at < end.getTime()),
    };
  });
}
