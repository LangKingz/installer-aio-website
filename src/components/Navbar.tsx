"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { QuickSetupLogo } from "@/components/AppLogos";
import { useDownloadStats } from "@/components/DownloadProvider";

type SectionId = "fitur" | "dokumentasi" | "faq";

const NAV_LINKS: { id: SectionId; label: string; href: `#${SectionId}` }[] = [
  { id: "fitur", label: "Fitur", href: "#fitur" },
  { id: "dokumentasi", label: "Dokumentasi", href: "#dokumentasi" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

export function Navbar() {
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const { downloadUrl, trackDownload } = useDownloadStats();

  useEffect(() => {
    let rafId: number | null = null;

    const updateActiveSection = () => {
      const scrollBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;

      if (scrollBottom) {
        setActiveSection("faq");
        return;
      }

      const threshold = 180;
      let current: SectionId | null = null;

      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = link.id;
        }
      }

      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveSection();
      });
    };

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      updateActiveSection();
    });

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4">
      <nav
        aria-label="Navigasi Utama"
        className="pointer-events-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-[#2a2a3c] bg-[#1e1e2e]/80 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md min-[480px]:gap-1.5"
      >
        <a
          href="#"
          onClick={() => setActiveSection(null)}
          aria-label="QuickSetup Beranda"
          className="flex shrink-0 items-center gap-2 rounded-full bg-[#262638]/70 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2e2e44] min-[480px]:px-3.5 min-[480px]:text-sm"
        >
          <QuickSetupLogo className="h-4 w-4 shrink-0 min-[480px]:h-5 min-[480px]:w-5" />
          <span className="hidden min-[480px]:inline">QuickSetup</span>
        </a>

        <div className="flex items-center gap-1 min-[480px]:gap-1.5">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setActiveSection(link.id)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all min-[480px]:px-3.5 min-[480px]:text-sm ${
                  isActive
                    ? "border-[#8b5cf6]/30 bg-[#8b5cf6]/20 text-[#a78bfa]"
                    : "border-transparent bg-white/[0.04] text-slate-300 hover:bg-white/[0.1] hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={trackDownload}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#8b5cf6] px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-[#7c3aed] active:scale-[0.98] min-[480px]:px-4 min-[480px]:text-sm"
        >
          <Download className="hidden h-3.5 w-3.5 min-[390px]:inline-block min-[480px]:h-4 min-[480px]:w-4" />
          <span>Download</span>
        </a>
      </nav>
    </header>
  );
}
