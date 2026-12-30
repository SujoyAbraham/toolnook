"use client";

import { useMemo, useState } from "react";
import { Input, Label, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Alert } from "@/components/ui/Alert";
import { parseTimestamp } from "@/lib/timestamp";

const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const zones = Array.from(new Set([localZone, "UTC", ...Intl.supportedValuesOf("timeZone")]));

const inZone = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "long", timeZone }).format(date);

export default function TimestampConverter() {
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [zone, setZone] = useState(localZone);
  const parsed = useMemo(() => parseTimestamp(input), [input]);

  const rows: [string, string][] = parsed
    ? [
        ["Unix seconds", String(Math.floor(parsed.date.getTime() / 1000))],
        ["Unix milliseconds", String(parsed.date.getTime())],
        ["ISO 8601 (UTC)", parsed.date.toISOString()],
        ["UTC", inZone(parsed.date, "UTC")],
        [zone, inZone(parsed.date, zone)],
      ]
    : [];

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <Label htmlFor="ts-input">Timestamp or date (dates without an offset use your local time)</Label>
        <div className="flex gap-2">
          <Input id="ts-input" value={input} onChange={(e) => setInput(e.target.value)} className="font-mono" />
          <Button variant="secondary" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>
            Now
          </Button>
        </div>
        {parsed && parsed.unit !== "date" && <p className="mt-1.5 text-xs text-muted">Read as {parsed.unit}.</p>}
      </div>

      <div>
        <Label htmlFor="ts-zone">Time zone</Label>
        <Select id="ts-zone" value={zone} onChange={(e) => setZone(e.target.value)}>
          {zones.map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </Select>
      </div>

      {!parsed && input.trim() && (
        <Alert variant="error">Enter a Unix timestamp or a date such as 2026-12-30T09:00:00Z.</Alert>
      )}

      {rows.length > 0 && (
        <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
          {rows.map(([label, value], i) => (
            <div key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
              <dt className="w-full shrink-0 text-xs text-muted sm:w-36">{label}</dt>
              <dd className="min-w-0 flex-1 break-words font-mono text-sm text-primary">{value}</dd>
              <CopyButton value={value} label="Copy" />
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
