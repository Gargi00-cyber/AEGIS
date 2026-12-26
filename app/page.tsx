"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Brand, Layers } from "./Brand";
import { tools } from "./data";
import EmailReview from "./EmailReview";
import { AppShell, labels, routes } from "./AppShell";
function Landing() {
  return (
    <>
      <header>
        <Brand />
        <nav>
          <a href="#platform">Platform</a>
          <a href="#workflow">Workflow</a>
          <a href="#privacy">Privacy</a>
        </nav>
        <a className="primary" href="#dashboard">
          Open workspace <ArrowUpRight />
        </a>
      </header>
      <main className="landing">
        <section className="hero">
          <div>
            <small>DIGITAL FORENSICS &nbsp; / &nbsp; PHASE 01</small>
            <h1>
              Investigate with
              <br />
              <em>evidence.</em>
            </h1>
            <p>
              Review suspicious files, links and email headers. See what each
              finding means and where it came from.
            </p>
            <div className="flex flex-wrap gap-4">
              <a className="primary" href="#dashboard">
                Open workspace <ArrowUpRight />
              </a>
              <a className="outlineBtn" href="#workflow">
                View workflow
              </a>
            </div>
          </div>
          <Layers />
        </section>
        <section id="platform">
          <h2>Explore the tools</h2>
          <div className="cards">
            {[0, 1, 4].map((i) => {
              const t = tools[i];
              return (
                <a className="box" key={i} href={"#" + routes[i + 1]}>
                  <t.icon />
                  <div>
                    <h3>{t.name}</h3>
                    {t.desc}
                  </div>
                  <ArrowUpRight />
                </a>
              );
            })}
          </div>
        </section>
        <section id="workflow">
          <h2>From input to verdict</h2>
          <div className="cards">
            {[
              "Choose a tool|Use your own redacted input or try an isolated practice example.",
              "Inspect evidence|Compare the supplied details with the finding.",
              "Review the verdict|Check what is known and what still needs verification.",
            ].map((s, i) => (
              <div key={i}>
                <small>0{i + 1}</small>
                <h3>{s.split("|")[0]}</h3>
                {s.split("|")[1]}
              </div>
            ))}
          </div>
        </section>
        <section id="privacy">
          <h2>Local by design</h2>Local reviews run in your browser. Optional
          CVE lookups send the identifier to NVD via the app server. History
          stores only tool, time, review flag and practice mode locally. Clear
          it in Settings. Use redacted data only.
        </section>
        <footer>
          AEGIS · AI-Enabled Guardian for Investigation &amp; Security
        </footer>
      </main>
    </>
  );
}
import { Account, useAccount } from "./Account";
import Password from "./Password";
import Reader from "./Reader";
import { series, type Entry } from "./review";
const key = "aegis:reviews:v1";
function load(): Entry[] {
  const items = JSON.parse(localStorage.getItem(key) || "[]");
  return items.filter(
    (x: Entry) =>
      x &&
      Number.isInteger(x.tool) &&
      tools[x.tool] &&
      Number.isFinite(x.at) &&
      typeof x.review === "boolean" &&
      typeof x.practice === "boolean",
  );
}
function Dashboard({
  rows,
  training,
  history,
}: {
  rows: Entry[];
  training: boolean;
  history: boolean;
}) {
  const [range, setRange] = useState(7),
    [q, search] = useState("");
  const days = series(
    rows.filter((r) => r.practice === training),
    range,
  );
  const list = days.flatMap((d) => d.rows).reverse();
  const review = list.filter((r) => r.review).length;
  const peak = Math.max(1, ...days.map((d) => d.rows.length));
  const matches = list.filter((r) =>
    tools[r.tool].name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="row">
        <span>
          {training ? "Practice runs only" : "Your completed reviews only"} ·
          Local time
        </span>
        <select
          aria-label="Date range"
          value={range}
          onChange={(e) => setRange(+e.target.value)}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      {!history && (
        <>
          <section className="stats box">
            {[
              "Completed reviews",
              "Needs review",
              "Information only",
              "Tools used",
            ].map((s, i) => (
              <div key={s}>
                {s}
                <strong>
                  {
                    [
                      list.length,
                      review,
                      list.length - review,
                      new Set(list.map((r) => r.tool)).size,
                    ][i]
                  }
                </strong>
              </div>
            ))}
          </section>
          <div className="charts">
            <section className="box">
              <h3>Completed reviews per day</h3>
              <p>
                Each bar counts successful runs on that local date, including
                repeats.
              </p>
              {list.length ? (
                <div className="plot" tabIndex={0}>
                  <div className="bars">
                    {days.map((d) => {
                      const date = d.date.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      });
                      return (
                        <div
                          key={date}
                          title={date + " · " + d.rows.length + " completed"}
                        >
                          <b>{d.rows.length}</b>
                          <i
                            style={{
                              height: (100 * d.rows.length) / peak + "px",
                            }}
                          />
                          <span>{date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="start">
                  <b>No reviews in this period</b>
                  <p>
                    Choose a tool to begin. Searching history never adds a
                    review.
                  </p>
                  <a href="#email">Open email headers →</a>
                </div>
              )}
            </section>
            <section className="box">
              <h3>{list.length ? "Reviews by tool" : "Start a review"}</h3>
              {tools.map((t, i) => {
                const n = list.filter((r) => r.tool === i).length;
                return (list.length ? n : i === 0 || i === 1 || i === 4) ? (
                  <a className="row" href={"#" + routes[i + 1]} key={i}>
                    <t.icon size={18} />
                    {t.name}
                    <b>{list.length ? n : "→"}</b>
                  </a>
                ) : null;
              })}
              <p>
                “Needs review” is a prompt to inspect the evidence, not a
                malware verdict.
              </p>
            </section>
          </div>
        </>
      )}
      <section className="box tableBox">
        <div className="row">
          <h3>{history ? "Review history" : "Recent reviews"}</h3>
          {!history && <a href="#history">View history →</a>}
        </div>
        <label className="row">
          <Search size={18} />
          <input
            placeholder="Filter by tool name"
            aria-label="Filter by tool name"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {matches.slice(0, history ? undefined : 5).map((r, i) => (
          <div className="row" key={i}>
            <b>{tools[r.tool].name}</b>
            <span className={r.review ? "warn" : ""}>
              {r.review ? "Needs review" : "Information only"}
            </span>
            <time>{new Date(r.at).toLocaleString()}</time>
          </div>
        ))}
        {!matches.length && (
          <p>{q ? "No matching tools." : "No activity in this period."}</p>
        )}
      </section>
    </>
  );
}
export default function Page() {
  const [page, setPage] = useState(-1),
    [search, setSearch] = useState(""),
    [practice, setPractice] = useState(false),
    [rows, setRows] = useState<Entry[]>([]),
    [error, warn] = useState(false);
  const account = useAccount();
  const palette = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function route() {
      const id = location.hash.slice(1);
      setPage(routes.indexOf(id));
      palette.current?.close();
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    }
    function command(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        palette.current
      ) {
        e.preventDefault();
        setSearch("");
        palette.current.showModal();
      }
    }
    function sync() {
      try {
        setRows(load());
      } catch {
        warn(true);
      }
    }
    sync();
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("keydown", command);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("keydown", command);
      window.removeEventListener("storage", sync);
    };
  }, []);
  if (page < 0) return <Landing />;
  const training = practice;
  function save(review: boolean) {
    if (account.user && !training) {
      void account.write(page - 1, review);
      return;
    }
    const item = { tool: page - 1, at: Date.now(), review, practice: training };
    try {
      const next = [...load(), item];
      localStorage.setItem(key, JSON.stringify(next));
      setRows(next);
    } catch {
      warn(true);
      setRows((old) => [...old, item]);
    }
  }
  return (
    <AppShell
      signedIn={!!account.user}
      page={page}
      compact={false}
      palette={palette}
      search={search}
      setSearch={setSearch}
    >
      <main>
        <div className="title">
          <h2>{labels[page]}</h2>
          {page !== 9 && (
            <div className="switch">
              {["My activity", "Practice"].map((s, i) => (
                <button
                  aria-pressed={training === !!i}
                  key={s}
                  onClick={() => setPractice(!!i)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
        {account.notice && <p role="alert">{account.notice}</p>}
        {account.user && !training && page !== 9 && (
          <div className="hint">
            Account history · Session ends on reload.{" "}
            <a href="#settings">Manage</a>
          </div>
        )}
        {error && (
          <p role="alert">
            Browser storage unavailable. History may reset on reload.
          </p>
        )}
        {training && page !== 9 && (
          <div className="hint">
            Practice · Examples are separate from your own activity.{" "}
          </div>
        )}
        {page === 9 ? (
          <>
            <Account account={account} />
            <section className="box">
              <h3>History on this browser</h3>
              <p>
                Except for private password checks, each successful local run
                saves its time, tool, practice mode and review flag until
                cleared. Inputs and evidence are not stored. Changing tabs
                within the workspace discards your input.
              </p>
              <button
                className="outlineBtn"
                onClick={() => {
                  if (
                    confirm(
                      "Clear all local and practice history on this browser?",
                    )
                  ) {
                    try {
                      localStorage.removeItem(key);
                      setRows([]);
                      warn(false);
                    } catch {
                      warn(true);
                    }
                  }
                }}
              >
                Clear history ({rows.length})
              </button>
            </section>
          </>
        ) : page === 0 || page === 8 ? (
          <Dashboard
            key={String(training)}
            history={page === 8}
            rows={account.user && !training ? account.records : rows}
            training={training}
          />
        ) : page === 6 ? (
          <Password key={String(training)} training={training} save={save} />
        ) : page === 5 ? (
          <EmailReview key={String(training)} training={training} save={save} />
        ) : (
          <Reader
            key={page + "-" + training}
            index={page - 1}
            training={training}
            save={save}
          />
        )}
      </main>
    </AppShell>
  );
}
