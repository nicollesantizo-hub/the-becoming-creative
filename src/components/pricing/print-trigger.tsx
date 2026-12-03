"use client";

import { useEffect } from "react";

export function PrintTrigger({ title, label = "Save PDF" }: { title: string; label?: string }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="no-print print-trigger">
      <style>{`
        .print-trigger { position: fixed; top: 16px; right: 16px; z-index: 50; }
        /* On phones it sits at the end of the invoice so it never covers the header or the pay button. */
        @media (max-width: 560px) {
          .print-trigger { position: static; max-width: 660px; margin: 0 auto; padding: 0 22px 40px; }
          .print-trigger button { width: 100%; background: #ffffff !important; color: #111111 !important; border: 1px solid #111111 !important; padding: 14px 20px !important; }
        }
      `}</style>
      <button
        onClick={() => window.print()}
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "11px",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          backgroundColor: "#111111",
          color: "#fff",
          border: "none",
          padding: "10px 20px",
          cursor: "pointer",
        }}
      >
        {label}
      </button>
    </div>
  );
}
