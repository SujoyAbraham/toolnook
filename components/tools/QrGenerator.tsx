"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Label, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { TwoCol } from "@/components/tools/TwoCol";

type Level = "L" | "M" | "Q" | "H";

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

export default function QrGenerator() {
  const [text, setText] = useState("https://www.toolnook.app");
  const [level, setLevel] = useState<Level>("M");
  const [size, setSize] = useState(512);
  const [result, setResult] = useState<{ png: string; svg: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    setResult(null);
    setError(null);
    if (!text) return;
    const options = { errorCorrectionLevel: level, width: size, margin: 2 };
    Promise.all([QRCode.toDataURL(text, options), QRCode.toString(text, { ...options, type: "svg" })])
      .then(([png, svg]) => !stale && setResult({ png, svg }))
      .catch((e: unknown) => !stale && setError(e instanceof Error ? e.message : "Could not encode"));
    return () => {
      stale = true;
    };
  }, [text, level, size]);

  function downloadSvg() {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([result.svg], { type: "image/svg+xml" }));
    download(url, "qr-code.svg");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <TwoCol>
      <div className="space-y-4">
        <div>
          <Label htmlFor="qr-text">Text or URL</Label>
          <Textarea id="qr-text" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="qr-level">Error correction</Label>
            <Select id="qr-level" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="qr-size">PNG size</Label>
            <Select id="qr-size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {[256, 512, 1024].map((s) => (
                <option key={s} value={s}>{`${s} px`}</option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-4">
        {error && <Alert variant="error">{error}</Alert>}
        {result && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={result.png} alt="Generated QR code" className="w-full max-w-64 rounded-md" />
        )}
        {!error && !result && <p className="text-sm text-muted">Enter text to generate a QR code.</p>}
        <div className="flex gap-2">
          <Button size="sm" disabled={!result} onClick={() => result && download(result.png, "qr-code.png")}>
            Download PNG
          </Button>
          <Button size="sm" variant="secondary" disabled={!result} onClick={downloadSvg}>
            Download SVG
          </Button>
        </div>
      </div>
    </TwoCol>
  );
}
