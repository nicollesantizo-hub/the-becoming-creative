"use client";

import { useState } from "react";

// A value the client needs to paste somewhere else (an invoice number into a Zelle
// memo, a phone number into their bank app), with a one-tap Copy button.
export function CopyChip({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const t = document.createElement("textarea");
      t.value = value; document.body.appendChild(t); t.select();
      document.execCommand("copy"); t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <span className="copy-chip">
      <span className="copy-chip-value">{label ?? value}</span>
      <button type="button" onClick={copy} className="copy-chip-btn" aria-label={`Copy ${value}`}>
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}
