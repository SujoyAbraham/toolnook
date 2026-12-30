/** Browser side of lib/pow.ts. */
export async function solveChallenge(challenge: string, bits: number): Promise<number> {
  const encoder = new TextEncoder();
  for (let nonce = 0; ; nonce++) {
    const digest = await crypto.subtle.digest("SHA-256", encoder.encode(`${challenge}:${nonce}`));
    if (new DataView(digest).getUint32(0) >>> (32 - bits) === 0) return nonce;
  }
}
