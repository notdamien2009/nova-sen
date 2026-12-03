"use client";
import { useState } from "react";
import { WAITLIST_URL } from "../lib/config";

/**
 * Family plan interest. With no WAITLIST_URL configured it is an honest
 * “coming soon” note and collects nothing. Set NEXT_PUBLIC_WAITLIST_URL to
 * an endpoint that accepts a JSON POST (e.g. a Supabase function) to switch it on.
 */
export default function Waitlist({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  if (!WAITLIST_URL)
    return (
      <div className={`waitlist ${compact ? "is-compact" : ""}`}>
        <strong>Family plan — coming soon</strong>
        <p className="muted small">
          We are not collecting email addresses yet. When the Family plan opens,
          it will be announced on the pricing page. Everything in Ready Steady Routines
          today stays free.
        </p>
      </div>
    );
  return (
    <form
      className={`waitlist ${compact ? "is-compact" : ""}`}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!consent || !email.includes("@")) return;
        setState("sending");
        try {
          const r = await fetch(WAITLIST_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: email.trim(),
              consent: true,
              source: "routine-studio",
            }),
          });
          setState(r.ok ? "done" : "error");
        } catch {
          setState("error");
        }
      }}
    >
      <strong>Hear when the Family plan opens</strong>
      {state === "done" ? (
        <p role="status">
          Thank you — you are on the list. We will only email you about the
          Family plan.
        </p>
      ) : (
        <>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />{" "}
            Email me once when the Family plan opens. You can ask us to delete
            your address at any time.
          </label>
          <button
            className="btn btn-primary"
            disabled={!consent || !email.includes("@") || state === "sending"}
          >
            {state === "sending" ? "Sending…" : "Join the list"}
          </button>
          {state === "error" && (
            <p role="status">That did not send. Please try again later.</p>
          )}
        </>
      )}
    </form>
  );
}
