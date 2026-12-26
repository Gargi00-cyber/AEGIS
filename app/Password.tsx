import { useState, useRef } from "react";
import { estimate } from "./strength";
import { practice } from "./review";

export default function Password({
  training,
  save,
}: {
  training: boolean;
  save: (review: boolean) => void;
}) {
  const field = useRef<HTMLInputElement>(null);
  const [report, setReport] = useState<ReturnType<typeof estimate> | null>(
    null,
  );
  const [error, warn] = useState("");
  const [index, pick] = useState(0);
  function reset() {
    if (field.current && !training) field.current.value = "";
    setReport(null);
    warn("");
  }
  function check() {
    try {
      const result = estimate(field.current!.value);
      setReport(result);
      warn("");
      if (!training) field.current!.value = "";
      else save(result.score < 3 || result.size < 15);
    } catch (e) {
      warn((e as Error).message);
      setReport(null);
    }
  }
  return (
    <div className="split email">
      <section className="box">
        <small>
          {training
            ? "PRACTICE · NEVER REUSE EXAMPLES"
            : "PRIVATE · IN THIS TAB ONLY"}
        </small>
        <h3>Check a candidate</h3>
        <p>
          Use a made-up example or a new candidate. Never paste a password you
          already use. The estimator runs locally. Personal checks are excluded
          from history and reports.
        </p>
        {training && (
          <select
            aria-label="Practice example"
            value={index}
            onChange={(e) => {
              pick(+e.target.value);
              reset();
            }}
          >
            {practice[5].map((v, i) => (
              <option key={i} value={i}>
                Example {i + 1} · {v}
              </option>
            ))}
          </select>
        )}
        <label htmlFor="candidate">Password candidate</label>
        <input
          className="candidate"
          key={index}
          type="password"
          id="candidate"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          ref={field}
          readOnly={training}
          defaultValue={training ? practice[5][index] : ""}
          onChange={() => {
            setReport(null);
            warn("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
        />
        <button className="primary" onClick={check}>
          Check strength
        </button>
        <div className="row">
          <button onClick={reset}>Clear</button> <span>1–128 characters</span>
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="box" aria-live="polite">
        {report ? (
          <>
            <small>LOCAL ESTIMATE</small>
            <h3>
              {report.description} · {report.score}/4
            </h3>
            <div className="strength">
              {[0, 1, 2, 3, 4].map((n) => (
                <i
                  key={n}
                  style={{
                    background:
                      n > report.score
                        ? "#26394c"
                        : report.score < 2
                          ? "#ff878c"
                          : report.score === 2
                            ? "#ffcb74"
                            : "#29e5bf",
                  }}
                />
              ))}
            </div>
            <div className="row">
              <b>Length</b>
              {report.size} characters
            </div>
            <div className="row">
              <b>Patterns</b>
              {report.patterns.join(" · ") || "No listed pattern recognized"}
            </div>
            <p>
              {report.size < 15
                ? "Below the 15-character reference for password-only sign-in. Increase the length."
                : "Meets the 15-character length reference. Length alone cannot establish strength."}
            </p>
            <p>
              {report.score < 3
                ? "Replace predictable parts with unrelated, randomly chosen words or generate a unique password with a password manager."
                : "Keep it unique to one account. Enable multifactor authentication if available."}
            </p>
          </>
        ) : (
          <>
            <h3>How the estimate works</h3>
            <p>
              zxcvbn evaluates length, common words, names, dates, repeated
              text, sequences and keyboard patterns. A longer predictable phrase
              can still score poorly.
            </p>
          </>
        )}
        <p>
          The score is a pattern-based estimate. Dictionaries are
          English-focused. No breach lookup, reuse check or account access is
          performed. MFA does not change this score.
        </p>
      </section>
    </div>
  );
}
