"use client";

import React from "react";
import { ArrowRight, Download, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { DesktopMockup } from "@/components/DesktopMockup";
import { useDownloadStats } from "@/components/DownloadProvider";

export function HeroSection() {
  const {
    totalDownloads,
    isLoading,
    downloadUrl,
    version,
    fileName,
    fileSize,
    trackDownload,
  } = useDownloadStats();

  return (
    <section className="relative overflow-hidden pb-20 pt-24 sm:pb-28 sm:pt-28">
      {/* Calm atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.18)_0%,rgba(255,138,118,0.06)_45%,transparent_75%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Hero Copy */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2a2a3c] bg-[#1e1e2e]/90 px-3.5 py-1.5 text-xs font-medium text-[#a6a8c0] shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#8b5cf6]" />
            <span>Windows 10 &amp; 11 (x64)</span>
            <span className="text-[#3a3a52]">•</span>
            <span className="font-mono text-[#ff8a76]">{version}</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#f4f4f8] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.12]">
            Setup Laptop Windows Baru dalam{" "}
            <span className="bg-gradient-to-r from-[#8b5cf6] via-[#b794f4] to-[#ff8a76] bg-clip-text text-transparent">
              Satu Klik Otomatis
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#a6a8c0] sm:text-lg">
            Tinggalkan instalasi manual satu per satu.{" "}
            <span className="font-medium text-[#f4f4f8]">QuickSetup</span>{" "}
            mengunduh installer asli langsung dari server vendor resmi dan
            memasang aplikasi esensial Anda secara berurutan tanpa bentrok.
          </p>

          {/* Primary CTA + Secondary Docs Shortcut */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackDownload}
              className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#8b5cf6] px-7 py-4 text-base font-semibold text-white shadow-[0_10px_35px_rgba(139,92,246,0.38)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#7c4dff] hover:shadow-[0_14px_42px_rgba(139,92,246,0.5)] active:translate-y-0 sm:w-auto"
            >
              <Download className="h-5 w-5 transition-transform duration-200 group-hover:translate-y-0.5" />
              <span>Download for Windows (x64)</span>
            </a>

            <a
              href="#dokumentasi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e]/85 px-6 py-4 text-sm font-medium text-[#f4f4f8] transition-colors duration-200 hover:border-[#8b5cf6]/50 hover:bg-[#252538] sm:w-auto"
            >
              <span>Baca Panduan</span>
              <ArrowRight className="h-4 w-4 text-[#a6a8c0]" />
            </a>
          </div>

          {/* Live Download Counter Badge directly below Download button */}
          <div className="mt-5 flex flex-col items-center gap-2.5">
            {isLoading ? (
              <div
                aria-label="Memuat jumlah unduhan"
                className="inline-flex h-9 w-64 items-center justify-center gap-2 rounded-full border border-[#2a2a3c] bg-[#1e1e2e]/80 px-4"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#2a2a3c]" />
                <span className="skeleton-shimmer h-3.5 w-44 rounded-full" />
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#2a2a3c] bg-[#1e1e2e]/90 px-4 py-1.5 text-xs font-medium text-[#f4f4f8] shadow-sm sm:text-sm">
                <Flame className="h-4 w-4 text-[#ff8a76]" />
                <span>
                  Telah diunduh oleh{" "}
                  <strong className="font-semibold tabular-nums text-[#ff8a76]">
                    {(totalDownloads ?? 0).toLocaleString("id-ID")}
                  </strong>{" "}
                  pengguna
                </span>
              </div>
            )}

            <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#71748e]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" />
                <span className="font-mono text-[#a6a8c0]">{fileName}</span>
              </span>
              <span>•</span>
              <span>{fileSize}</span>
              <span>•</span>
              <span>Bebas adware &amp; Auto-cleanup %TEMP%</span>
            </p>
          </div>
        </div>

        {/* Interactive Desktop Window Preview */}
        <div className="mt-12 sm:mt-14">
          <DesktopMockup />
        </div>
      </div>
    </section>
  );
}
