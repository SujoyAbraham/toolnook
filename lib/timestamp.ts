/**
 * Parses a Unix timestamp (seconds or milliseconds) or a date string.
 * Numbers below 1e11 are read as seconds, larger ones as milliseconds.
 */
export function parseTimestamp(input: string): { date: Date; unit: "seconds" | "milliseconds" | "date" } | null {
  const value = input.trim();
  if (!value) return null;
  const isNumber = /^-?\d+(\.\d+)?$/.test(value);
  const unit = !isNumber ? "date" : Math.abs(Number(value)) < 1e11 ? "seconds" : "milliseconds";
  const date = new Date(!isNumber ? value : Number(value) * (unit === "seconds" ? 1000 : 1));
  return Number.isNaN(date.getTime()) ? null : { date, unit };
}
