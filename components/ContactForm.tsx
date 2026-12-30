"use client";

import { useState, type FormEvent } from "react";
import { Input, Label, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/utils";
import { solveChallenge } from "@/lib/pow-solve";

const KINDS = [
  { id: "bug", emoji: "🐛", label: "Something broke", prompt: "What did you click, and what did it do instead?" },
  { id: "idea", emoji: "💡", label: "Tool idea", prompt: "What small job do you wish took one click?" },
  { id: "hello", emoji: "👋", label: "Just saying hi", prompt: "Say anything. Puns welcome." },
] as const;

const LINKEDIN_URL = "https://www.linkedin.com/in/sujoyabraham/";

export function ContactForm() {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("idea");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "slow">("idle");
  const [form, setForm] = useState({ message: "", name: "", email: "", website: "" });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const current = KINDS.find((k) => k.id === kind)!;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      // Spam check: the browser solves a small puzzle before sending.
      const check = await fetch("/api/contact");
      if (!check.ok) throw new Error("no challenge");
      const { challenge, signature, bits } = await check.json();
      const nonce = await solveChallenge(challenge, bits);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...form, challenge, signature, nonce }),
      });
      if (res.ok) setForm({ message: "", name: "", email: "", website: "" });
      setStatus(res.ok ? "sent" : res.status === 429 ? "slow" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="pop rounded-2xl bg-surface p-8 text-center">
        <p className="text-5xl" aria-hidden>🚀</p>
        <p className="mt-3 text-2xl font-bold text-primary">Message launched!</p>
        <p className="mt-1 text-muted">Thanks for dropping by the nook.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-5 text-sm font-semibold text-accent">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="pop space-y-5 rounded-2xl bg-surface p-5 sm:p-7">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-primary">What’s up?</legend>
        <div className="flex flex-wrap gap-2.5">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(k.id)}
              className={cn(
                "rounded-full border-2 border-line px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                kind === k.id ? "bg-ink text-ink-contrast" : "bg-surface text-primary hover:bg-elevated",
              )}
            >
              <span aria-hidden>{k.emoji} </span>
              {k.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <Label htmlFor="c-message">Your message</Label>
        <Textarea id="c-message" required minLength={3} maxLength={2000} placeholder={current.prompt} value={form.message} onChange={set("message")} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-name">Name (optional)</Label>
          <Input id="c-name" autoComplete="name" maxLength={80} placeholder="Mystery visitor" value={form.name} onChange={set("name")} />
        </div>
        <div>
          <Label htmlFor="c-email">Email (only if you’d like a reply)</Label>
          <Input id="c-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set("email")} />
        </div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={set("website")} className="hidden" />

      <button
        type="submit"
        disabled={status === "sending"}
        className="pop rounded-full bg-ink px-6 py-3 font-bold text-ink-contrast disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send it 🚀"}
      </button>
      <p className="text-xs text-muted">Protected by a quick, private spam check that runs in your browser.</p>

      {(status === "error" || status === "slow") && (
        <p role="alert" className="text-sm text-error">
          {status === "slow" ? "That’s a lot of messages. Try again in a few minutes. " : "Hmm, that didn’t send. "}
          You can also reach me on{" "}
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            LinkedIn
          </a>
          .
        </p>
      )}
    </form>
  );
}
