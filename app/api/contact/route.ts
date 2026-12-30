import { NextResponse, type NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { createChallenge, verifySolution } from "@/lib/pow";

const KINDS = { bug: "Something broke", idea: "Tool idea", hello: "Just saying hi" } as const;

// Best-effort only: each serverless instance keeps its own counts.
const recent = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > 5;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function reply(status: number, error?: string) {
  return NextResponse.json(error ? { error } : { ok: true }, { status });
}

const powSecret = () => process.env.AUTH_SECRET || process.env.GMAIL_APP_PASSWORD;

/** Hand out a captcha challenge. */
export async function GET() {
  const secret = powSecret();
  if (!secret) return reply(503, "not configured");
  return NextResponse.json(createChallenge(secret), { headers: { "Cache-Control": "no-store" } });
}

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Only accept submissions made from this site's own pages.
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return reply(403, "forbidden");

  // A real submission is a few kilobytes at most.
  if (Number(req.headers.get("content-length") ?? 0) > 16_000) return reply(413, "too large");

  let body: Record<string, unknown>;
  try {
    body = ((await req.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return reply(400, "invalid");
  }

  // Honeypot: people never see this field, so anything in it is a bot.
  if (clean(body.website, 100)) return reply(200);

  const message = clean(body.message, 2000);
  const name = clean(body.name, 80).replace(/[\r\n]+/g, " ");
  const email = clean(body.email, 120);
  const kind = KINDS[body.kind as keyof typeof KINDS] ?? KINDS.hello;
  if (message.length < 3) return reply(400, "invalid");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, "invalid");

  const secret = powSecret();
  if (!secret) return reply(503, "not configured");
  if (!verifySolution(secret, body.challenge, body.signature, body.nonce)) return reply(400, "captcha failed");

  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown")) return reply(429, "slow down");

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return reply(503, "not configured");

  try {
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 8000,
      socketTimeout: 8000,
    });
    await transport.sendMail({
      from: { name: "ToolNook contact form", address: user },
      to: process.env.CONTACT_TO_EMAIL || user,
      // Lets "Reply" in the inbox answer the visitor.
      ...(email ? { replyTo: email } : {}),
      subject: `ToolNook: ${kind}${name ? ` from ${name}` : ""}`,
      text: `${message}\n\nName: ${name || "not given"}\nEmail: ${email || "not given"}`,
    });
  } catch (e) {
    // Log the error code only: the message itself may hold personal details.
    console.error("[contact] send failed:", (e as { code?: string }).code ?? "unknown");
    return reply(502, "send failed");
  }
  return reply(200);
}
