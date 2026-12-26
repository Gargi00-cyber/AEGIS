import { useEffect, useRef, useState } from "react";
import {
  createClient,
  type SupabaseClient,
  type User,
} from "@supabase/supabase-js";
import type { Entry } from "./review";

export function useAccount() {
  const [client, connect] = useState<SupabaseClient | null>(null);
  const [user, identity] = useState<User | null>(null);
  const [records, update] = useState<Entry[]>([]);
  const [notice, message] = useState("");
  const [revision, refresh] = useState(0);
  const [ready, setReady] = useState(false);
  const current = useRef("");
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (document.documentElement.hasAttribute("data-static") || !url || !key) {
      setReady(true);
      return;
    }
    if (!key.startsWith("sb_publishable_") || !url.startsWith("https://")) {
      message(
        "Check your Supabase HTTPS URL and publishable key. Local mode enabled.",
      );
      setReady(true);
      return;
    }
    try {
      const db = createClient(url, key, {
        auth: { persistSession: false, detectSessionInUrl: false },
      });
      connect(db);
      const { data } = db.auth.onAuthStateChange((event, session) => {
        const next = session?.user ?? null;
        if (current.current !== (next?.id || "")) {
          update([]);
          message("");
          current.current = next?.id || "";
        }
        identity(next);
        setReady(true);
      });
      return () => data.subscription.unsubscribe();
    } catch {
      message("Account configuration unavailable. Local mode enabled.");
      setReady(true);
    }
  }, []);
  useEffect(() => {
    if (!client || !user) return;
    let active = true;
    const request = async () => {
      const out: Entry[] = [];
      let offset = 0;
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      since.setDate(since.getDate() - 29);
      while (active) {
        const { data, error } = await client
          .from("aegis_reviews")
          .select("tool,needs_review,created_at")
          .eq("owner_id", user.id)
          .gte("created_at", since.toISOString())
          .order("created_at")
          .order("id")
          .range(offset, offset + 499);
        if (error) throw error;
        if (!data?.length) break;
        for (const r of data)
          out.push({
            tool: r.tool,
            review: r.needs_review,
            at: Date.parse(r.created_at),
            practice: false,
          });
        offset += data.length;
      }
      if (active) update(out);
    };
    request().catch(() => {
      if (active)
        message(
          "Could not load account history. Check your connection and migration, then refresh.",
        );
    });
    return () => {
      active = false;
    };
  }, [client, user, revision]);
  async function write(tool: number, review: boolean) {
    if (!client || !user || tool === 5) return;
    const id = user.id;
    try {
      const { error } = await client
        .from("aegis_reviews")
        .insert({ tool, needs_review: review });
      if (error) throw error;
      if (current.current === id) refresh((n) => n + 1);
    } catch {
      if (current.current === id)
        message(
          "This result was not saved to your account. Check your connection and database setup.",
        );
    }
  }
  async function clear() {
    if (
      !client ||
      !user ||
      !confirm("Delete all your account review events, including older ones?")
    )
      return;
    const { error } = await client
      .from("aegis_reviews")
      .delete()
      .eq("owner_id", user.id);
    if (error) message("Could not clear account history.");
    else {
      update([]);
      refresh((n) => n + 1);
    }
  }
  return {
    client,
    user,
    records,
    notice,
    ready,
    write,
    clear,
    reload: () => {
      message("");
      refresh((n) => n + 1);
    },
  };
}
export function Account({
  account: a,
}: {
  account: ReturnType<typeof useAccount>;
}) {
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [sent, step] = useState(false),
    [busy, wait] = useState(false),
    [hint, tell] = useState("");
  async function submit() {
    if (!a.client) return;
    wait(true);
    tell("");
    try {
      if (a.user) {
        const { error } = await a.client.auth.signOut({ scope: "local" });
        if (error) throw error;
        setCode("");
        setEmail("");
        step(false);
      } else if (!sent) {
        const { error } = await a.client.auth.signInWithOtp({
          email: email.trim(),
          options: { shouldCreateUser: true },
        });
        if (error) throw error;
        step(true);
      } else {
        const { error } = await a.client.auth.verifyOtp({
          email: email.trim(),
          token: code.trim(),
          type: "email",
        });
        if (error) throw error;
        setCode("");
        step(false);
      }
    } catch {
      tell(
        "Request failed. Check your email, code and project settings. Wait before requesting another code.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className="box account">
      <small>OPTIONAL · SUPABASE</small>
      <h3>Analyst account</h3>
      {!a.client ? (
        <p>
          Local mode is available. To enable email sign-in, configure Supabase
          in the Next.js project using SUPABASE.md.
        </p>
      ) : a.user ? (
        <>
          <p>
            Signed in as {a.user.email}. Personal reviews use your account.
            Practice stays local. Reloading ends this in-memory session.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="outlineBtn" onClick={a.reload}>
              Refresh account history
            </button>
            <button onClick={a.clear}>Delete account history</button>
            <button disabled={busy} onClick={submit}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Use an email code to register or sign in. While signed in, new
            personal reviews save the tool, time and review flag to your
            account. Existing local events stay on this device. No password
            candidates or original evidence are uploaded. Reloading ends the
            session.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label>
              Email
              <input
                required
                type="email"
                value={email}
                disabled={busy || sent}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {sent && (
              <label>
                Email code
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            )}
            <button className="primary" disabled={busy}>
              {busy ? "Please wait…" : sent ? "Verify code" : "Send code"}
            </button>
          </form>
          {sent && (
            <button
              disabled={busy}
              onClick={() => {
                step(false);
                setCode("");
                tell("");
              }}
            >
              Change email or request another code
            </button>
          )}
        </>
      )}
      {hint && <p role="alert">{hint}</p>}
    </section>
  );
}
