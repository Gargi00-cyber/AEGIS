import { useRef, useState } from "react";
import { LockKeyhole, ArrowRight } from "lucide-react";
import { analyze, headerOnly, limit, methods } from "./headers";

import { practice } from "./review";
export default function EmailReview({
  training,
  save,
}: {
  training: boolean;
  save: (review: boolean) => void;
}) {
  const sample = training ? practice[4][0] : "";
  const [text, edit] = useState(sample);
  const [report, setReport] = useState<ReturnType<typeof analyze> | null>(null);
  const [error, warn] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  function update(value: string) {
    const headers = headerOnly(value);
    edit(headers.length > limit ? "" : headers);
    setReport(null);
    warn(
      headers.length > limit
        ? "Header too large. Paste a smaller redacted example."
        : "",
    );
  }
  function review(value: string) {
    try {
      const output = analyze(value);
      setReport(output);
      save(output.verdict !== "Limited evidence");
      warn("");
    } catch (e) {
      setReport(null);
      warn((e as Error).message);
    }
  }
  function source(field: { start: number; end: number }) {
    const { start, end } = field;
    return (
      <button
        className="lineLink"
        onClick={() => {
          const area = input.current!;
          const lines = text.split("\n");
          const offset =
            start === 1 ? 0 : lines.slice(0, start - 1).join("\n").length + 1;
          area.focus();
          area.setSelectionRange(offset, lines.slice(0, end).join("\n").length);
          area.scrollTop = Math.max(0, (start - 2) * 22);
        }}
      >
        L{start}
        {end > start ? "–" + end : ""}
      </button>
    );
  }
  return (
    <div className="split email">
      <section className="box">
        <div className="row">
          <label htmlFor="headerText">Original header</label>
          {training && (
            <select
              aria-label="Practice example"
              value={text}
              onChange={(e) => update(e.target.value)}
            >
              {practice[4].map((v, j) => (
                <option key={j} value={v}>
                  Example {j + 1}
                </option>
              ))}
            </select>
          )}
        </div>
        <p>
          <LockKeyhole size={15} /> Local only · Use redacted examples. Leaving
          this page clears your input.
        </p>
        <textarea
          id="headerText"
          readOnly={training}
          spellCheck={false}
          autoComplete="off"
          ref={input}
          value={text}
          placeholder="From: sender@example.org"
          onChange={(e) => update(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") review(text);
          }}
        />
        <div className="row">
          <span>{text.length.toLocaleString("en-US")} / 65,536</span>
          <button
            onClick={() => {
              update(training ? sample : "");
              input.current?.focus();
            }}
          >
            {training ? "Reset" : "Clear"}
          </button>
        </div>
        <button
          className="primary"
          disabled={!text.trim()}
          onClick={() => review(text)}
        >
          Analyze header <ArrowRight size={18} />
        </button>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="box" aria-live="polite">
        {!report ? (
          <>
            <h3>Ready for review</h3>
            <p>
              Select Analyze header or press Ctrl + Enter. Include continuation
              lines. Text after the first blank line is discarded.
            </p>
          </>
        ) : (
          <>
            <small>
              {training ? "SAMPLE" : "LOCAL REVIEW"} · {report.lines.length}{" "}
              LINES
            </small>
            <div
              className={
                "finding " +
                (report.verdict === "Limited evidence" ? "neutral" : "")
              }
            >
              <h3>{report.verdict}</h3>
              {report.notes.map((n) => (
                <div key={n}>{n}</div>
              ))}
            </div>
            <h3>Address comparison</h3>
            {[report.from, report.reply].map((fields, i) => (
              <div key={i} className="row">
                <b>{i ? "Reply-To" : "From"}</b>
                <div>
                  {fields.length
                    ? fields.map((f) => (
                        <div key={f.start}>
                          <code>{f.value || "Empty"}</code> {source(f)}
                        </div>
                      ))
                    : "Not reported"}
                </div>
              </div>
            ))}
            <button onClick={() => window.print()}>Print / Save PDF</button>{" "}
            <details open>
              <summary>Reported authentication</summary>
              {report.results.length
                ? report.results.map(({ field, receiver, checks }) => (
                    <div key={field.start}>
                      <code>{receiver}</code> {source(field)}
                      {checks.map((c) => (
                        <div className="row" key={c.method}>
                          <b>{c.method.toUpperCase()}</b>
                          <span>{c.values.join(", ") || "Not reported"}</span>
                        </div>
                      ))}
                    </div>
                  ))
                : methods.map((m) => (
                    <div key={m} className="row">
                      {m.toUpperCase()}
                      <span>Not reported</span>
                    </div>
                  ))}
              <p>
                These are claims in the pasted text. AEGIS cannot verify the
                sender or signatures. Select a line number to highlight the
                source.
              </p>
            </details>
            <details>
              <summary>Received fields · {report.received.length}</summary>
              {report.received.map((f) => (
                <p key={f.start}>
                  {source(f)} {f.value}
                </p>
              ))}
              <p>
                Shown in header order. The original sender cannot be established
                from these lines alone.
              </p>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
