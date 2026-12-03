"use client";

import React from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { GitHubLogo, QuickSetupLogo } from "@/components/AppLogos";
import { useDownloadStats } from "@/components/DownloadProvider";

export function Footer() {
  const { latestVersion, repo, downloadUrl, trackDownload } = useDownloadStats();
  const githubUrl = `https://github.com/${repo}`;

  return (
    <footer className="mt-auto border-t border-[#2a2a3c] bg-[#11111a]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <QuickSetupLogo className="h-8 w-8" />
              <span className="text-base font-semibold text-[#f4f4f8]">
                QuickSetup
              </span>
              <span className="rounded-full border border-[#2a2a3c] bg-[#1e1e2e] px-2.5 py-0.5 font-mono text-xs text-[#ff8a76]">
                {latestVersion}
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a6a8c0]">
              Installer aplikasi Windows x64 serba otomatis langsung dari
              server resmi vendor. Ringan, bersih, dan bebas bloatware.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#2a2a3c] bg-[#1e1e2e] px-4 py-2.5 text-sm font-medium text-[#f4f4f8] transition-colors hover:border-[#8b5cf6]/50 hover:bg-[#252538]"
            >
              <GitHubLogo className="h-4 w-4 text-[#a6a8c0]" />
              <span>GitHub Repository</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#71748e]" />
            </a>

            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8b5cf6]/15 px-4 py-2.5 text-sm font-medium text-[#c4b5fd] ring-1 ring-[#8b5cf6]/35 transition-colors hover:bg-[#8b5cf6]/25"
            >
              <Download className="h-4 w-4" />
              <span>Unduh {latestVersion}</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[#2a2a3c]/70 pt-6 text-xs text-[#71748e] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-5">
            <a href="#fitur" className="transition-colors hover:text-[#a6a8c0]">
              Fitur
            </a>
            <a
              href="#dokumentasi"
              className="transition-colors hover:text-[#a6a8c0]"
            >
              Dokumentasi
            </a>
            <a href="#faq" className="transition-colors hover:text-[#a6a8c0]">
              FAQ
            </a>
          </div>

          <p>
            © 2026 QuickSetup Desktop Project • Dibuat oleh{" "}
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a6a8c0] underline decoration-[#2a2a3c] underline-offset-4 transition-colors hover:text-[#f4f4f8]"
            >
              QuickSetup Maintainers
            </a>{" "}
            untuk komunitas pengguna Windows.
          </p>
        </div>
      </div>
    </footer>
  );
}
