import { NextResponse, type NextRequest } from "next/server";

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

export async function POST(req: NextRequest) {
  // Only accept submissions made from this site's own pages.
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return reply(403, "forbidden");

  let body: Record<string, unknown>;
  try {
    body = ((await req.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return reply(400, "invalid");
  }

  // Honeypot: people never see this field, so anything in it is a bot.
  if (clean(body.website, 100)) return reply(200);

  const message = clean(body.message, 2000);
  const email = clean(body.email, 120);
  const kind = KINDS[body.kind as keyof typeof KINDS] ?? KINDS.hello;
  if (message.length < 3) return reply(400, "invalid");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, "invalid");

  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown")) return reply(429, "slow down");

  // Delivery is not wired up yet, so say so rather than dropping the message.
  console.warn(`[contact] no delivery method; ${kind} message not sent`);
  return reply(503, "not configured");
}
