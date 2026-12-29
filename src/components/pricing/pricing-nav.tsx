"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Logo } from "@/components/logo";
import type { UserProfile } from "@/types/pricing";
import { STUDIO_OVERVIEW, STUDIO_PHASES, isToolActive } from "@/lib/studio-phases";

// Phone bottom bar: home + the tools used most per client; everything else under More.
const bottomItems = [
  { href: "/studio", label: "Home" },
  { href: "/studio/quotes", label: "Proposals" },
  { href: "/studio/contracts", label: "Contracts" },
  { href: "/studio/invoices", label: "Invoices" },
];

const pageTitles: Record<string, string> = {
  "/studio/calculator": "Calculator",
  "/studio/sessions": "Sessions",
  "/studio/quotes": "Proposals",
  "/studio/invoices": "Invoices",
  "/studio/contracts": "Contracts",
  "/studio/planner": "Planner",
  "/studio/upgrade": "Upgrade",
  "/studio/guides": "Guides",
  "/studio/questionnaires": "Questionnaires",
  "/studio/deposits": "Deposits",
  "/studio/delivery": "Delivery",
  "/studio/contracts/templates": "Contract Templates",
  "/studio/settings": "Settings",
  "/studio": "The Studio",
};

export function PricingNav({ profile }: { profile: UserProfile | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const tab = useSearchParams().get("tab");

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const pageTitle = pageTitles[pathname] ?? "The Studio";
  const [moreOpen, setMoreOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/studio" ? pathname === href : href === "/studio/planner" ? pathname === href && !tab : isToolActive(href, pathname, tab);
  const moreActive = !bottomItems.some((i) => isActive(i.href));

  return (
    <>
      {/* Top bar — mobile only */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 py-4"
        style={{ backgroundColor: "var(--charcoal)" }}
      >
        <Link
          href="/resources"
          className="flex items-center gap-2 text-xs uppercase tracking-wider opacity-50 hover:opacity-100 transition-opacity"
          style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
        >
          ← Resources
        </Link>
        <span
          className="text-xs uppercase tracking-widest opacity-60"
          style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
        >
          {pageTitle}
        </span>
        <Link
          href="/studio/settings"
          className="text-xs uppercase tracking-wider opacity-30 hover:opacity-60 transition-opacity"
          style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
        >
          Settings
        </Link>
      </header>

      {/* Sidebar — desktop */}
      <aside
        className="hidden md:flex fixed top-0 left-0 bottom-0 w-52 flex-col py-8 px-5 gap-8 z-40"
        style={{ backgroundColor: "var(--charcoal)" }}
      >
        <div className="flex flex-col gap-3">
          <Link href="/">
            <Logo className="text-[var(--cream)] opacity-70 hover:opacity-100 transition-opacity" />
          </Link>
          <Link
            href="/resources"
            className="text-xs uppercase tracking-wider opacity-30 hover:opacity-60 transition-opacity px-1"
            style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
          >
            ← Resources
          </Link>
        </div>

        <nav className="flex flex-col gap-6 flex-1" aria-label="Studio tools">
          <Link
            href="/studio"
            className="px-3 py-2 text-sm rounded-sm transition-colors"
            style={{
              fontFamily: "var(--font-body)",
              color: pathname === "/studio" ? "var(--cream)" : "rgba(255,255,255,0.45)",
              backgroundColor: pathname === "/studio" ? "rgba(255,255,255,0.1)" : "transparent",
            }}
          >
            Studio home
          </Link>
          {STUDIO_OVERVIEW.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="-mt-5 px-3 py-2 text-sm rounded-sm transition-colors"
              style={{
                fontFamily: "var(--font-body)",
                color: isActive(item.href) ? "var(--cream)" : "rgba(255,255,255,0.45)",
                backgroundColor: isActive(item.href) ? "rgba(255,255,255,0.1)" : "transparent",
              }}
            >
              {item.label}
            </Link>
          ))}
          {STUDIO_PHASES.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              <p
                className="text-xs uppercase tracking-widest opacity-30 mb-2 px-3"
                style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                {group.label}
              </p>
              {group.tools.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-2 text-sm rounded-sm transition-colors"
                    style={{
                      fontFamily: "var(--font-body)",
                      color: active ? "var(--cream)" : "rgba(255,255,255,0.45)",
                      backgroundColor: active ? "rgba(255,255,255,0.1)" : "transparent",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
          <Link
            href="/studio/settings"
            className="px-3 py-2 text-sm rounded-sm transition-colors"
            style={{
              fontFamily: "var(--font-body)",
              color: pathname === "/studio/settings" ? "var(--cream)" : "rgba(255,255,255,0.45)",
              backgroundColor: pathname === "/studio/settings" ? "rgba(255,255,255,0.1)" : "transparent",
            }}
          >
            Settings
          </Link>
        </nav>

        <div className="flex flex-col gap-4">
          {profile?.tier === "pro" ? (
            <div
              className="flex items-center gap-2 px-3 py-2"
              style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            >
              <span
                className="text-xs px-2 py-0.5 uppercase tracking-widest"
                style={{
                  backgroundColor: "var(--clay)",
                  color: "var(--cream)",
                  fontFamily: "var(--font-body)",
                  letterSpacing: "0.15em",
                }}
              >
                Pro
              </span>
              <p
                className="text-xs opacity-40"
                style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                Full access
              </p>
            </div>
          ) : (
            <div
              className="p-3 rounded-sm"
              style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
            >
              <p
                className="text-xs opacity-40 mb-2"
                style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                Free plan
              </p>
              <p
                className="text-xs leading-relaxed opacity-60"
                style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                Upgrade for unlimited proposals, contracts, invoices &amp; guides.
              </p>
              <Link
                href="/studio/upgrade"
                className="text-xs uppercase tracking-widest transition-opacity hover:opacity-80 text-center py-2"
                style={{ backgroundColor: "var(--clay)", color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                Upgrade →
              </Link>
            </div>
          )}
          <button
            onClick={signOut}
            className="text-xs uppercase tracking-wider text-left opacity-30 hover:opacity-60 transition-opacity"
            style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* More sheet — mobile */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-label="More tools">
          <button className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setMoreOpen(false)} />
          <div className="relative flex flex-col gap-1 px-4 pt-4 pb-24" style={{ backgroundColor: "var(--charcoal)" }}>
            {[{ label: "", tools: STUDIO_OVERVIEW }, ...STUDIO_PHASES.map((g) => ({ label: g.label, tools: g.tools })), { label: " ", tools: [{ href: "/studio/settings", label: "Settings" }] }].map((group) => (
              <div key={group.label || "overview"} className="flex flex-col">
                {group.label.trim() && (
                  <p className="text-[10px] uppercase tracking-widest opacity-30 px-3 pt-3 pb-1" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                    {group.label}
                  </p>
                )}
                <div className="grid grid-cols-2">
                  {group.tools.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className="px-3 py-2.5 text-sm rounded-sm"
                      style={{
                        fontFamily: "var(--font-body)",
                        color: isActive(item.href) ? "var(--cream)" : "rgba(255,255,255,0.6)",
                        backgroundColor: isActive(item.href) ? "rgba(255,255,255,0.1)" : "transparent",
                      }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            {profile?.tier !== "pro" && (
              <Link
                href="/studio/upgrade"
                onClick={() => setMoreOpen(false)}
                className="mt-2 px-3 py-3 text-xs uppercase tracking-widest text-center"
                style={{ fontFamily: "var(--font-body)", color: "var(--cream)", backgroundColor: "var(--clay)" }}
              >
                Upgrade
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Bottom nav — mobile */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 flex items-center justify-around py-4 px-4 z-50"
        style={{ backgroundColor: "var(--charcoal)" }}
      >
        {bottomItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className="flex flex-col items-center"
              style={{ fontFamily: "var(--font-body)", color: active ? "var(--cream)" : "rgba(255,255,255,0.4)" }}
            >
              <span className="text-xs uppercase tracking-wider">{item.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          className="flex flex-col items-center"
          style={{ fontFamily: "var(--font-body)", color: moreOpen || moreActive ? "var(--cream)" : "rgba(255,255,255,0.4)" }}
        >
          <span className="text-xs uppercase tracking-wider">More</span>
        </button>
      </nav>
    </>
  );
}
