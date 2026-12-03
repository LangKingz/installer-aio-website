"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCode2,
  MousePointerClick,
  ShieldAlert,
  Terminal,
  Trash2,
} from "lucide-react";
import { AppLogo } from "@/components/AppLogos";
import { useDownloadStats } from "@/components/DownloadProvider";
import {
  CATALOG_APPS,
  DOC_STEPS,
  type AppCategory,
} from "@/lib/quicksetup-data";

const CATEGORIES: ("Semua" | AppCategory)[] = [
  "Semua",
  "Browser",
  "Produktivitas",
  "Utilitas",
  "Multimedia",
  "Komunikasi",
  "Developer",
];

export function DocumentationSection() {
  const { version, fileName, fileSize, changelog, updatedAt } =
    useDownloadStats();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | AppCategory
  >("Semua");

  const formattedUpdateDate = useMemo(() => {
    if (!updatedAt) return null;
    const parsed = new Date(updatedAt);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [updatedAt]);

  const changelogLines = useMemo(() => {
    return changelog
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }, [changelog]);

  const filteredApps = useMemo(() => {
    if (selectedCategory === "Semua") return CATALOG_APPS;
    return CATALOG_APPS.filter((app) => app.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      id="dokumentasi"
      className="scroll-mt-24 border-t border-[#2a2a3c]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#2a2a3c] bg-[#1e1e2e] px-3 py-1 font-mono text-xs font-medium text-[#ff8a76]">
            Dokumentasi Resmi
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#f4f4f8] sm:text-4xl">
            Panduan Penggunaan QuickSetup
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#a6a8c0] sm:text-base">
            Ikuti empat langkah ringkas berikut untuk menyiapkan laptop Windows
            baru Anda dengan bersih dan otomatis.
          </p>
        </div>

        {/* Ordered 4-Step Guide */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {DOC_STEPS.map((item) => (
            <div
              key={item.stepNumber}
              className="relative flex flex-col justify-between rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-6 transition-colors hover:border-[#393952]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 items-center rounded-lg border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-2.5 font-mono text-xs font-semibold text-[#c4b5fd]">
                    Langkah {item.stepNumber}
                  </span>
                  <span className="rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-0.5 font-mono text-[11px] text-[#a6a8c0]">
                    {item.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-[#f4f4f8]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#ff8a76]">
                  {item.stepNumber === "01"
                    ? `Ambil file ${fileName} (${version} • ${fileSize})`
                    : item.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#a6a8c0]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Silent Install vs Normal Setup Comparison */}
        <div className="mt-8 grid grid-cols-1 gap-5 rounded-2xl border border-[#2a2a3c] bg-[#191926] p-6 md:grid-cols-2 sm:p-7">
          <div className="rounded-xl border border-[#8b5cf6]/30 bg-[#1e1e2e] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-5 w-5 text-[#8b5cf6]" />
                <h3 className="text-base font-semibold text-[#f4f4f8]">
                  Mode Silent Install
                </h3>
              </div>
              <span className="rounded-full bg-[#8b5cf6]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#c4b5fd]">
                Direkomendasikan
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#a6a8c0]">
              Menjalankan installer dengan parameter resmi seperti{" "}
              <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono text-xs text-[#f4f4f8]">
                /S
              </code>
              ,{" "}
              <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono text-xs text-[#f4f4f8]">
                /VERYSILENT
              </code>
              , atau{" "}
              <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono text-xs text-[#f4f4f8]">
                /qn
              </code>{" "}
              di latar belakang tanpa jendela wizard yang mengganggu.
            </p>
          </div>

          <div className="rounded-xl border border-[#2a2a3c] bg-[#1e1e2e] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MousePointerClick className="h-5 w-5 text-[#ff8a76]" />
                <h3 className="text-base font-semibold text-[#f4f4f8]">
                  Mode Normal Setup
                </h3>
              </div>
              <span className="rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-0.5 text-[11px] font-medium text-[#a6a8c0]">
                Interaktif
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#a6a8c0]">
              Membuka tampilan wizard standar milik vendor satu per satu secara
              berurutan apabila Anda ingin mengganti lokasi direktori instalasi
              atau memilih komponen opsional secara manual.
            </p>
          </div>
        </div>

        {/* Windows Defender SmartScreen Info / Warning Callout */}
        <div
          role="note"
          aria-label="Panduan Windows Defender SmartScreen"
          className="mt-8 overflow-hidden rounded-2xl border border-[#ff8a76]/35 bg-gradient-to-br from-[#1e1e2e] via-[#1e1e2e] to-[#261d24] p-6 shadow-[0_12px_40px_rgba(255,138,118,0.06)] sm:p-7"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ff8a76]/40 bg-[#ff8a76]/15 text-[#ff8a76]">
                <ShieldAlert className="h-5 w-5" />
              </div>

              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ff8a76]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#ff8a76]">
                    <AlertTriangle className="h-3 w-3" />
                    Info Pertama Kali Jalan
                  </span>
                  <h3 className="text-base font-semibold text-[#f4f4f8] sm:text-lg">
                    Cara Melewati Windows Defender SmartScreen
                  </h3>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#a6a8c0]">
                  Karena{" "}
                  <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono text-xs text-[#f4f4f8]">
                    {fileName}
                  </code>{" "}
                  adalah rilis independen open-source tanpa sertifikat digital
                  berbayar (EV Code Signing), Windows dapat menampilkan layar
                  peringatan biru{" "}
                  <span className="text-[#f4f4f8]">
                    &ldquo;Windows protected your PC&rdquo;
                  </span>{" "}
                  saat pertama kali dibuka.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-medium">
                  <span className="rounded-lg border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 text-[#f4f4f8]">
                    1. Klik{" "}
                    <strong className="text-[#ff8a76]">More info</strong>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#71748e]" />
                  <span className="rounded-lg border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 text-[#f4f4f8]">
                    2. Pilih{" "}
                    <strong className="text-emerald-300">Run anyway</strong>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#71748e]" />
                  <span className="rounded-lg border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 text-[#a6a8c0]">
                    3. Izinkan prompt UAC (Yes)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#2a2a3c] bg-[#14141e]/85 px-4 py-3 text-xs text-[#a6a8c0] md:max-w-[230px]">
              <Trash2 className="h-4 w-4 shrink-0 text-[#8b5cf6]" />
              <span>
                Semua file sementara di{" "}
                <code className="font-mono text-[#f4f4f8]">%TEMP%</code>{" "}
                dibersihkan otomatis setelah selesai.
              </span>
            </div>
          </div>
        </div>

        {/* Live Release Info & Changelog from Firestore */}
        <div className="mt-8 rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-6 sm:p-7">
          <div className="flex flex-col gap-3 border-b border-[#2a2a3c]/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 text-[#8b5cf6]">
                <FileCode2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-[#f4f4f8] sm:text-lg">
                    Catatan Rilis Terbaru
                  </h3>
                  <span className="rounded-full border border-[#8b5cf6]/35 bg-[#8b5cf6]/15 px-2.5 py-0.5 font-mono text-xs font-medium text-[#c4b5fd]">
                    {version}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-[#a6a8c0]">
                  {fileName} • {fileSize}
                </p>
              </div>
            </div>

            {formattedUpdateDate && (
              <span className="rounded-full border border-[#2a2a3c] bg-[#14141e] px-3 py-1 text-xs text-[#a6a8c0]">
                Diperbarui {formattedUpdateDate}
              </span>
            )}
          </div>

          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#a6a8c0]">
            {changelogLines.map((line, index) => (
              <li key={`${index}-${line}`} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff8a76]" />
                <span>{line.replace(/^[-*•]\s*/, "")}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Built-in Applications Catalog Table */}
        <div className="mt-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[#f4f4f8] sm:text-2xl">
                Daftar Aplikasi Bawaan
              </h3>
              <p className="mt-1 text-sm text-[#a6a8c0]">
                Katalog aplikasi terkurasi yang langsung tersedia di dalam
                QuickSetup beserta metode instalasinya.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#8b5cf6] text-white"
                        : "border border-[#2a2a3c] bg-[#1e1e2e] text-[#a6a8c0] hover:border-[#3d3d56] hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#2a2a3c] bg-[#181826] text-xs font-medium uppercase tracking-wider text-[#a6a8c0]">
                    <th className="px-5 py-3.5">Aplikasi</th>
                    <th className="px-5 py-3.5">Kategori</th>
                    <th className="px-5 py-3.5">Arsitektur</th>
                    <th className="px-5 py-3.5">Metode Instalasi</th>
                    <th className="px-5 py-3.5">Sumber Resmi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2a3c]/70">
                  {filteredApps.map((app) => (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-[#232336]/75"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2a2a3c] bg-[#14141e] p-1.5">
                            <AppLogo id={app.id} className="h-6 w-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#f4f4f8]">
                                {app.name}
                              </span>
                              <span className="font-mono text-[11px] text-[#71748e]">
                                {app.versionLabel}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#a6a8c0]">
                              {app.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-0.5 text-xs text-[#a6a8c0]">
                          {app.category}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-[#8b5cf6]/15 px-2 py-0.5 font-mono text-xs font-medium text-[#c4b5fd]">
                          {app.architecture}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f4f4f8]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          {app.installMethod}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#a6a8c0]">
                        {app.officialSource}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
