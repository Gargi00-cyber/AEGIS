import { useState, useRef } from "react";
import { practice, readText, readFile, type Result } from "./review";
const hints = [
  "Select a file up to 10 MiB. AEGIS reads the bytes locally without opening or running it. Use the findings to decide what to verify next.",
  "Paste an HTTP or HTTPS URL without private tokens. The link stays inert.",
  "Enter an IPv4 address to check selected address groups.",
  "Paste one DNS record from an existing export. Format: owner 300 IN MX 10 mail.example.org.",
  "",
  "Choose a fictional scenario. Never enter a password.",
  "Paste a JSON summary with id, product and optional numeric score. Practice IDs are fictional.",
];
export default function Reader({
  index: i,
  training,
  save,
}: {
  index: number;
  training: boolean;
  save: (review: boolean) => void;
}) {
  const [input, set] = useState(training ? practice[i][0] : "");
  const [sample, pick] = useState(0);
  const [result, show] = useState<Result | null>(null);
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [online, setOnline] = useState(false);
  const [live, setLive] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  function change(v: string) {
    set(v);
    show(null);
    warn("");
  }
  async function run() {
    wait(true);
    setLive(false);
    warn("");
    show(null);
    try {
      let output: Result;
      if (i === 0) {
        const f = training
          ? new File([input], sample ? "prefix.txt" : "note.txt")
          : file.current?.files?.[0];
        if (!f) throw Error("Choose a file first.");
        output = await readFile(f);
      } else if (i === 6 && online && !training) {
        const id = input.trim().toUpperCase();
        if (!/^CVE-\d{4}-\d{4,12}$/.test(id))
          throw Error("Enter a CVE identifier only.");
        const response = await fetch("/api/advisory?id=" + id);
        const result = await response.json();
        if (!response.ok) throw Error(result.error);
        output = result;
        setLive(true);
      } else output = readText(i, input);
      show(output);
      save(output.review);
    } catch (e) {
      warn(
        e instanceof SyntaxError
          ? "Check the JSON formatting."
          : (e as Error).message,
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="split email">
      <section className="box">
        <small>
          {training
            ? "PRACTICE ONLY"
            : online
              ? "PUBLIC LOOKUP"
              : "LOCAL INPUT"}
        </small>
        <p>
          {online
            ? "Enter a public CVE ID, for example CVE-2021-44228. Run review sends that ID to NVD through the app server."
            : hints[i]}
        </p>
        {i === 6 && !training && (
          <>
            <p>
              This product uses data from the NVD API but is not endorsed or
              certified by the NVD.
            </p>
            {document.documentElement.hasAttribute("data-static") ? (
              <p>
                Live CVE lookup requires the Next.js server. Use JSON in this
                version.
              </p>
            ) : (
              <label>
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={online}
                  onChange={(e) => {
                    setOnline(e.target.checked);
                    change("");
                  }}
                />{" "}
                Live NVD lookup
              </label>
            )}
          </>
        )}
        {training && (
          <select
            aria-label="Practice example"
            disabled={busy}
            value={sample}
            onChange={(e) => {
              pick(+e.target.value);
              change(practice[i][+e.target.value]);
            }}
          >
            {practice[i].map((_, j) => (
              <option key={j} value={j}>
                Example {j + 1}
              </option>
            ))}
          </select>
        )}
        {i === 0 && !training ? (
          <input
            type="file"
            aria-label="Local file"
            disabled={busy}
            ref={file}
            onChange={() => change("")}
          />
        ) : (
          <textarea
            aria-label="Review input"
            readOnly={training}
            disabled={busy}
            value={input}
            onChange={(e) => change(e.target.value)}
            spellCheck={false}
          />
        )}
        <button className="primary" disabled={busy} onClick={run}>
          {busy ? "Reading…" : "Run review"}
        </button>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="box" aria-live="polite">
        {result ? (
          <>
            <small>
              {training ? "PRACTICE" : live ? "NVD" : "LOCAL"} · COMPLETED
            </small>
            <h3>{result.review ? "Needs review" : "Information only"}</h3>
            {result.items.map(([k, v]) => (
              <div className="row" key={k}>
                <b>{k}</b>
                <code
                  className={
                    [
                      "Finding",
                      "Why it matters",
                      "What to do",
                      "Next step",
                      "What it means",
                      "Limits",
                    ].includes(k)
                      ? "advice"
                      : ""
                  }
                >
                  {v}
                </code>
              </div>
            ))}
            {i === 0 && (
              <details>
                <summary>Optional VirusTotal report</summary>
                <p>
                  Only for non-sensitive files. Opening this report shares the
                  full SHA-256 with VirusTotal, which may identify the file. It
                  never uploads file bytes. A missing report or zero detections
                  cannot establish safety.
                </p>
                <button
                  onClick={() => {
                    const hash = result.items.find(
                      ([k]) => k === "SHA-256",
                    )?.[1];
                    if (
                      hash &&
                      /^[a-f0-9]{64}$/.test(hash) &&
                      window.confirm(
                        "Share this SHA-256 with VirusTotal and open its report?",
                      )
                    )
                      window.open(
                        "https://www.virustotal.com/gui/file/" + hash,
                        "_blank",
                        "noopener,noreferrer",
                      );
                  }}
                >
                  Open hash report ↗
                </button>
              </details>
            )}
            <p>
              <a href="#dashboard">See activity →</a> ·{" "}
              <button onClick={() => window.print()}>Print / Save PDF</button>
            </p>
          </>
        ) : (
          <>
            <h3>Review details</h3>
            <p>
              {online
                ? "Public advisory lookup. No input other than a CVE ID is accepted."
                : "Results appear here after you run a local review."}
            </p>
          </>
        )}
      </section>
    </div>
  );
}
