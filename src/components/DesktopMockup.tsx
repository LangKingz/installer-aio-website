"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Link2,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppLogo, QuickSetupLogo } from "@/components/AppLogos";
import { CATALOG_APPS, type AppId } from "@/lib/quicksetup-data";

type MockStatus = "installed" | "installing" | "queued" | "ready";

interface MockAppItem {
  id: AppId;
  name: string;
  category: string;
  source: string;
  selected: boolean;
  status: MockStatus;
  progress: number;
  isCustom?: boolean;
}

const INITIAL_MOCK_APPS: MockAppItem[] = CATALOG_APPS.filter(
  (app) => app.inMockup
).map((app) => ({
  id: app.id,
  name: app.name,
  category: app.category,
  source: app.officialSource,
  selected: app.id !== "telegram",
  status: app.defaultStatus,
  progress: app.defaultProgress ?? 0,
}));

export function DesktopMockup() {
  const [apps, setApps] = useState<MockAppItem[]>(INITIAL_MOCK_APPS);
  const [installMode, setInstallMode] = useState<"silent" | "normal">("silent");
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [showCustomInput, setShowCustomInput] = useState<boolean>(false);
  const [customUrl, setCustomUrl] = useState<string>(
    "https://github.com/notepad-plus-plus/notepad-plus-plus/releases/download/v8.7/npp.8.7.Installer.x64.exe"
  );
  const [customAdded, setCustomAdded] = useState<boolean>(false);

  useEffect(() => {
    if (!isSimulating) return;

    const timer = window.setInterval(() => {
      setApps((prev) => {
        const next = prev.map((item) => ({ ...item }));
        const activeIndex = next.findIndex(
          (item) => item.selected && item.status === "installing"
        );

        if (activeIndex !== -1) {
          const current = next[activeIndex];
          if (current.progress + 18 >= 100) {
            current.progress = 100;
            current.status = "installed";

            const nextQueued = next.findIndex(
              (item) => item.selected && item.status === "queued"
            );
            if (nextQueued !== -1) {
              next[nextQueued].status = "installing";
              next[nextQueued].progress = 14;
            } else {
              window.setTimeout(() => setIsSimulating(false), 0);
            }
          } else {
            current.progress += 18;
          }
          return next;
        }

        const firstQueued = next.findIndex(
          (item) => item.selected && item.status === "queued"
        );
        if (firstQueued !== -1) {
          next[firstQueued].status = "installing";
          next[firstQueued].progress = 16;
          return next;
        }

        window.setTimeout(() => setIsSimulating(false), 0);
        return next;
      });
    }, 450);

    return () => window.clearInterval(timer);
  }, [isSimulating]);

  const stats = useMemo(() => {
    const selectedApps = apps.filter((item) => item.selected);
    const installedCount = selectedApps.filter(
      (item) => item.status === "installed"
    ).length;
    const totalSelected = selectedApps.length;
    const activeApp = selectedApps.find((item) => item.status === "installing");
    const overallPercent =
      totalSelected === 0
        ? 0
        : Math.round(
            selectedApps.reduce((acc, item) => {
              if (item.status === "installed") return acc + 100;
              if (item.status === "installing") return acc + item.progress;
              return acc;
            }, 0) / totalSelected
          );

    return {
      installedCount,
      totalSelected,
      activeApp,
      overallPercent,
    };
  }, [apps]);

  const handleToggleApp = (id: AppId) => {
    if (isSimulating) return;
    setApps((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextSelected = !item.selected;
        return {
          ...item,
          selected: nextSelected,
          status: nextSelected
            ? item.status === "installed"
              ? "installed"
              : "queued"
            : "ready",
          progress: item.status === "installed" ? 100 : 0,
        };
      })
    );
  };

  const handleStartSimulation = () => {
    setApps((prev) => {
      let assignedActive = false;
      return prev.map((item) => {
        if (!item.selected) {
          return { ...item, status: "ready", progress: 0 };
        }
        if (!assignedActive) {
          assignedActive = true;
          return { ...item, status: "installing", progress: 12 };
        }
        return { ...item, status: "queued", progress: 0 };
      });
    });
    setIsSimulating(true);
  };

  const handleResetPreview = () => {
    setIsSimulating(false);
    setCustomAdded(false);
    setApps(INITIAL_MOCK_APPS);
  };

  const handleAddCustomPreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    setCustomAdded(true);
    setShowCustomInput(false);
  };

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Ambient frame glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-[#8b5cf6]/20 via-transparent to-[#ff8a76]/15 opacity-70 blur-2xl"
      />

      {/* Desktop App Window */}
      <div className="relative overflow-hidden rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {/* Windows 11 Dark Title Bar */}
        <div className="flex items-center justify-between border-b border-[#2a2a3c] bg-[#181826] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <QuickSetupLogo className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-wide text-[#f4f4f8] sm:text-sm">
              QuickSetup
            </span>
            <span className="hidden rounded-md border border-[#2a2a3c] bg-[#14141e] px-2 py-0.5 font-mono text-[11px] text-[#a6a8c0] sm:inline-block">
              Windows x64
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline">Administrator</span>
              <span className="sm:hidden">UAC</span>
            </span>
          </div>

          {/* Windows Caption Buttons */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="flex h-6 w-7 items-center justify-center rounded text-xs text-[#71748e]">
              ─
            </span>
            <span className="flex h-6 w-7 items-center justify-center rounded text-[11px] text-[#71748e]">
              □
            </span>
            <span className="flex h-6 w-7 items-center justify-center rounded text-xs text-[#71748e]">
              ✕
            </span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#2a2a3c] bg-[#1b1b29] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#a6a8c0]">
              Mode Instalasi:
            </span>
            <div className="inline-flex rounded-xl border border-[#2a2a3c] bg-[#14141e] p-0.5">
              <button
                type="button"
                onClick={() => setInstallMode("silent")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  installMode === "silent"
                    ? "bg-[#8b5cf6] text-white"
                    : "text-[#a6a8c0] hover:text-white"
                }`}
              >
                Silent Install
              </button>
              <button
                type="button"
                onClick={() => setInstallMode("normal")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  installMode === "normal"
                    ? "bg-[#8b5cf6] text-white"
                    : "text-[#a6a8c0] hover:text-white"
                }`}
              >
                Normal Setup
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomInput((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 text-xs font-medium text-[#a6a8c0] transition-colors hover:border-[#8b5cf6]/50 hover:text-white"
            >
              <Plus className="h-3.5 w-3.5 text-[#ff8a76]" />
              <span>Custom URL</span>
            </button>

            <button
              type="button"
              onClick={handleResetPreview}
              className="inline-flex items-center gap-1 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-2.5 py-1.5 text-xs font-medium text-[#a6a8c0] transition-colors hover:text-white"
              title="Reset preview antrean"
              aria-label="Reset preview antrean"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleStartSimulation}
              disabled={isSimulating || stats.totalSelected === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8b5cf6] px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:bg-[#7c4dff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Berjalan...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Simulasi Antrean</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Optional Custom URL drawer preview */}
        {showCustomInput && (
          <form
            onSubmit={handleAddCustomPreview}
            className="flex flex-col gap-2 border-b border-[#2a2a3c] bg-[#161622] px-4 py-3 sm:flex-row sm:items-center sm:px-5"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5">
              <Link2 className="h-4 w-4 shrink-0 text-[#ff8a76]" />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://vendor.com/app-installer-x64.exe"
                className="w-full bg-transparent font-mono text-xs text-[#f4f4f8] placeholder-[#71748e] focus:outline-none"
                aria-label="Custom App Installer URL"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#ff8a76]/15 px-3 py-1.5 text-xs font-medium text-[#ff8a76] ring-1 ring-[#ff8a76]/30 transition-colors hover:bg-[#ff8a76]/25"
            >
              Tambahkan ke Antrean
            </button>
          </form>
        )}

        {/* App Cards List */}
        <div className="divide-y divide-[#2a2a3c]/70 px-4 py-2 sm:px-5">
          {apps.map((app) => {
            const isInstalling = app.status === "installing";
            const isInstalled = app.status === "installed";
            const isQueued = app.status === "queued";

            return (
              <div
                key={app.id}
                onClick={() => handleToggleApp(app.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleToggleApp(app.id);
                  }
                }}
                aria-pressed={app.selected}
                className={`group my-1.5 flex flex-col gap-3 rounded-xl border px-3.5 py-3 transition-all duration-200 sm:flex-row sm:items-center sm:justify-between ${
                  isInstalling
                    ? "border-[#8b5cf6]/55 bg-[#242239]/90 shadow-[0_0_24px_rgba(139,92,246,0.12)]"
                    : app.selected
                      ? "border-[#2a2a3c] bg-[#191927] hover:border-[#393952]"
                      : "border-transparent bg-[#181825]/60 opacity-65 hover:opacity-90"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Selection Checkbox */}
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      app.selected
                        ? "border-[#8b5cf6] bg-[#8b5cf6] text-white"
                        : "border-[#3a3a52] bg-[#14141e] text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>

                  {/* Official Logo */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a2a3c] bg-[#14141e] p-1.5 shadow-inner">
                    <AppLogo id={app.id} className="h-7 w-7" />
                  </div>

                  {/* App Metadata */}
                  <div className="min-w-0 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#f4f4f8]">
                        {app.name}
                      </span>
                      <span className="rounded bg-[#252538] px-1.5 py-0.5 font-mono text-[10px] text-[#a6a8c0]">
                        x64
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#a6a8c0]">
                      {app.category} •{" "}
                      <span className="font-mono text-[11px] text-[#71748e]">
                        {app.source}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Installation Status */}
                <div className="flex items-center justify-between gap-3 pl-8 sm:justify-end sm:pl-0">
                  {isInstalling && (
                    <div className="flex w-full max-w-[180px] flex-col items-end gap-1.5 sm:w-44">
                      <div className="flex w-full items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#c4b5fd]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8b5cf6]" />
                          Installing...
                        </span>
                        <span className="font-mono text-[11px] text-[#a6a8c0]">
                          {app.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#14141e]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ff8a76] transition-all duration-300"
                          style={{ width: `${app.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {isInstalled && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Installed
                    </span>
                  )}

                  {isQueued && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a76]/25 bg-[#ff8a76]/10 px-2.5 py-1 text-xs font-medium text-[#ff8a76]">
                      <Clock className="h-3.5 w-3.5" />
                      Queued
                    </span>
                  )}

                  {app.status === "ready" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-1 text-xs font-medium text-[#a6a8c0]">
                      Ready
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {customAdded && (
            <div className="my-1.5 flex items-center justify-between rounded-xl border border-[#ff8a76]/35 bg-[#1b1929] px-3.5 py-2.5 text-left">
              <div className="flex items-center gap-3">
                <div className="flex h-5 w-5 items-center justify-center rounded-md bg-[#ff8a76] text-[#14141e]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2a2a3c] bg-[#14141e]">
                  <Link2 className="h-4 w-4 text-[#ff8a76]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#f4f4f8]">
                    Custom Installer (.exe / .msi)
                  </p>
                  <p className="max-w-[260px] truncate font-mono text-[11px] text-[#a6a8c0] sm:max-w-md">
                    {customUrl}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a76]/25 bg-[#ff8a76]/10 px-2.5 py-1 text-xs font-medium text-[#ff8a76]">
                <Clock className="h-3.5 w-3.5" />
                Queued
              </span>
            </div>
          )}
        </div>

        {/* Bottom Progress & Status Footer */}
        <div className="flex flex-col gap-2 border-t border-[#2a2a3c] bg-[#181826] px-4 py-3 text-xs text-[#a6a8c0] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#8b5cf6]" />
            <span>
              {stats.activeApp
                ? `Memasang ${stats.activeApp.name} (${installMode === "silent" ? "Silent" : "Normal"})`
                : stats.installedCount === stats.totalSelected &&
                    stats.totalSelected > 0
                  ? "Semua aplikasi terpasang • Auto-cleanup %TEMP% selesai"
                  : `${stats.totalSelected} aplikasi dipilih • Antrean berurutan aktif`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#a6a8c0]">
              {stats.installedCount}/{stats.totalSelected} selesai
            </span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#14141e]">
              <div
                className="h-full rounded-full bg-[#8b5cf6] transition-all duration-300"
                style={{ width: `${stats.overallPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
