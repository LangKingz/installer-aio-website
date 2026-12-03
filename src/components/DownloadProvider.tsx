"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  APP_VERSION,
  getDefaultDownloadUrl,
  getGithubRepo,
} from "@/lib/quicksetup-data";

const STORAGE_KEY = "quicksetup_downloaded_v1";

interface DownloadStatsResponse {
  count: number;
  source: "github" | "local";
  latestVersion: string;
  downloadUrl: string;
  repo: string;
}

interface DownloadContextValue {
  count: number | null;
  isLoading: boolean;
  hasDownloaded: boolean;
  latestVersion: string;
  downloadUrl: string;
  repo: string;
  source: "github" | "local";
  trackDownload: () => void;
}

const DownloadContext = createContext<DownloadContextValue | null>(null);

export function DownloadProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const [latestVersion, setLatestVersion] = useState<string>(APP_VERSION);
  const [downloadUrl, setDownloadUrl] = useState<string>(getDefaultDownloadUrl);
  const [source, setSource] = useState<"github" | "local">("local");
  const [repo, setRepo] = useState<string>(getGithubRepo);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      let alreadyDownloaded = false;
      try {
        alreadyDownloaded = window.localStorage.getItem(STORAGE_KEY) === "true";
      } catch {
        // Ignore storage errors in restricted browser contexts.
      }

      try {
        const res = await fetch("/api/downloads", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch download stats");
        const data = (await res.json()) as DownloadStatsResponse;
        if (cancelled) return;

        setHasDownloaded(alreadyDownloaded);
        setCount(typeof data.count === "number" ? data.count : 0);
        if (data.latestVersion) setLatestVersion(data.latestVersion);
        if (data.downloadUrl) setDownloadUrl(data.downloadUrl);
        if (data.source) setSource(data.source);
        if (data.repo) setRepo(data.repo);
      } catch {
        if (!cancelled) {
          setHasDownloaded(alreadyDownloaded);
          setCount(0);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const trackDownload = useCallback(() => {
    let alreadyCounted = false;
    try {
      alreadyCounted = window.localStorage.getItem(STORAGE_KEY) === "true";
      if (!alreadyCounted) {
        window.localStorage.setItem(STORAGE_KEY, "true");
        setHasDownloaded(true);
      }
    } catch {
      // Proceed without localStorage if blocked.
    }

    if (alreadyCounted) {
      return;
    }

    setCount((prev) => (prev !== null ? prev + 1 : 1));

    fetch("/api/downloads", {
      method: "POST",
      keepalive: true,
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as DownloadStatsResponse;
        if (typeof data.count === "number") {
          setCount(data.count);
        }
        if (data.source) {
          setSource(data.source);
        }
      })
      .catch(() => {
        // Keep optimistic increment on transient client error.
      });
  }, []);

  return (
    <DownloadContext.Provider
      value={{
        count,
        isLoading,
        hasDownloaded,
        latestVersion,
        downloadUrl,
        repo,
        source,
        trackDownload,
      }}
    >
      {children}
    </DownloadContext.Provider>
  );
}

export function useDownloadStats(): DownloadContextValue {
  const ctx = useContext(DownloadContext);
  if (!ctx) {
    throw new Error("useDownloadStats must be used inside DownloadProvider");
  }
  return ctx;
}
