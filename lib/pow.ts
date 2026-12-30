import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Self-hosted proof-of-work captcha. The server signs a random challenge; the
 * browser must find a number whose hash starts with DIFFICULTY_BITS zero bits.
 * It makes bulk spam costly without sending visitors to a third party.
 */
export const DIFFICULTY_BITS = 15;
const LIFETIME_MS = 10 * 60_000;

// Best-effort replay protection: each serverless instance keeps its own list.
const used = new Map<string, number>();

const sign = (challenge: string, secret: string) =>
  createHmac("sha256", secret).update(`contact-pow:${challenge}`).digest("hex");

export function createChallenge(secret: string) {
  const challenge = `${Date.now() + LIFETIME_MS}.${randomBytes(16).toString("hex")}`;
  return { challenge, signature: sign(challenge, secret), bits: DIFFICULTY_BITS };
}

export function verifySolution(secret: string, challenge: unknown, signature: unknown, nonce: unknown): boolean {
  if (typeof challenge !== "string" || typeof signature !== "string" || typeof nonce !== "number") return false;
  const expected = Buffer.from(sign(challenge, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;

  const now = Date.now();
  const expires = Number(challenge.split(".")[0]);
  if (!(expires > now)) return false;
  for (const [key, until] of used) if (until <= now) used.delete(key);
  if (used.has(challenge)) return false;

  const hash = createHash("sha256").update(`${challenge}:${nonce}`).digest();
  if (hash.readUInt32BE(0) >>> (32 - DIFFICULTY_BITS) !== 0) return false;
  used.set(challenge, expires);
  return true;
}
