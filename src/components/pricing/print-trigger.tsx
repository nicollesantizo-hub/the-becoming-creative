"use client";

import { useEffect } from "react";

export function PrintTrigger({ title, label = "Save PDF" }: { title: string; label?: string }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div style={{ position: "fixed", top: "16px", right: "16px", zIndex: 50 }} className="no-print">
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
