"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { doc, onSnapshot, Timestamp } from "firebase/firestore";
import {
  ANALYTICS_COLLECTION,
  ANALYTICS_STATS_DOC,
  getFirestoreDb,
  isFirebaseConfigured,
  RELEASE_INFO_COLLECTION,
  RELEASE_INFO_DOC,
  type ReleaseInfoData,
} from "@/lib/firebase";
import {
  APP_DEFAULT_CHANGELOG,
  APP_FILE_NAME,
  APP_FILE_SIZE,
  APP_VERSION,
  getDefaultDownloadUrl,
  getGithubRepo,
} from "@/lib/quicksetup-data";

const STORAGE_KEY = "has_downloaded_v1";

interface DownloadStatsResponse {
  version?: string;
  latestVersion?: string;
  downloadUrl?: string;
  fileName?: string;
  fileSize?: string;
  changelog?: string;
  updatedAt?: string | null;
  totalDownloads?: number;
  count?: number;
  source?: "firestore" | "github" | "local";
  repo?: string;
}

interface DownloadContextValue {
  count: number | null;
  totalDownloads: number | null;
  isLoading: boolean;
  hasDownloaded: boolean;
  version: string;
  latestVersion: string;
  downloadUrl: string;
  fileName: string;
  fileSize: string;
  changelog: string;
  updatedAt: string | null;
  repo: string;
  source: "firestore" | "github" | "local";
  trackDownload: () => void;
}

const DownloadContext = createContext<DownloadContextValue | null>(null);

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseFirestoreTimestamp(val: unknown): string | null {
  if (!val) return null;
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === "string") return val;
  if (
    typeof val === "object" &&
    val !== null &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return null;
}

export function DownloadProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const [version, setVersion] = useState<string>(APP_VERSION);
  const [downloadUrl, setDownloadUrl] = useState<string>(getDefaultDownloadUrl);
  const [fileName, setFileName] = useState<string>(APP_FILE_NAME);
  const [fileSize, setFileSize] = useState<string>(APP_FILE_SIZE);
  const [changelog, setChangelog] = useState<string>(APP_DEFAULT_CHANGELOG);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [source, setSource] = useState<"firestore" | "github" | "local">(
    "local"
  );
  const [repo, setRepo] = useState<string>(getGithubRepo);

  useEffect(() => {
    let cancelled = false;
    const unsubscribers: Array<() => void> = [];
    let hasFirestoreRelease = false;
    let hasFirestoreStats = false;

    async function loadInitialFallback() {
      let alreadyDownloadedToday = false;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        alreadyDownloadedToday = saved === getTodayStamp();
      } catch {
        // Ignore storage restrictions.
      }

      try {
        const res = await fetch("/api/downloads", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch download stats");
        const data = (await res.json()) as DownloadStatsResponse;
        if (cancelled) return;

        setHasDownloaded(alreadyDownloadedToday);

        if (!hasFirestoreStats) {
          const initialCount =
            typeof data.totalDownloads === "number"
              ? data.totalDownloads
              : typeof data.count === "number"
                ? data.count
                : 0;
          setCount(initialCount);
        }

        if (!hasFirestoreRelease) {
          if (data.version || data.latestVersion) {
            setVersion(data.version || data.latestVersion || APP_VERSION);
          }
          if (data.downloadUrl) setDownloadUrl(data.downloadUrl);
          if (data.fileName) setFileName(data.fileName);
          if (data.fileSize) setFileSize(data.fileSize);
          if (data.changelog) setChangelog(data.changelog);
          if (data.updatedAt) setUpdatedAt(data.updatedAt);
        }

        if (data.source && !hasFirestoreRelease && !hasFirestoreStats) {
          setSource(data.source);
        }
        if (data.repo) setRepo(data.repo);
      } catch {
        if (!cancelled && !hasFirestoreStats) {
          setHasDownloaded(alreadyDownloadedToday);
          setCount((prev) => prev ?? 0);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    const db = isFirebaseConfigured() ? getFirestoreDb() : null;
    if (db) {
      try {
        const releaseRef = doc(db, RELEASE_INFO_COLLECTION, RELEASE_INFO_DOC);
        const statsRef = doc(db, ANALYTICS_COLLECTION, ANALYTICS_STATS_DOC);

        const unsubRelease = onSnapshot(
          releaseRef,
          (snap) => {
            if (cancelled) return;
            if (snap.exists()) {
              hasFirestoreRelease = true;
              const data = snap.data() as Partial<ReleaseInfoData>;
              if (data.version) setVersion(data.version);
              if (data.downloadUrl) setDownloadUrl(data.downloadUrl);
              if (data.fileName) setFileName(data.fileName);
              if (data.fileSize) setFileSize(data.fileSize);
              if (data.changelog) setChangelog(data.changelog);
              const ts = parseFirestoreTimestamp(data.updatedAt);
              if (ts) setUpdatedAt(ts);
              setSource("firestore");
            }
          },
          () => {
            // Keep server/GitHub fallback on Firestore permission or network errors.
          }
        );

        const unsubStats = onSnapshot(
          statsRef,
          (snap) => {
            if (cancelled) return;
            if (snap.exists()) {
              hasFirestoreStats = true;
              const rawTotal = snap.data()?.totalDownloads;
              if (typeof rawTotal === "number" && Number.isFinite(rawTotal)) {
                setCount(Math.max(0, Math.floor(rawTotal)));
                setSource("firestore");
                setIsLoading(false);
              }
            }
          },
          () => {
            // Keep fallback stats on Firestore read error.
          }
        );

        unsubscribers.push(unsubRelease, unsubStats);
      } catch {
        // Fallback handles load below.
      }
    }

    loadInitialFallback();

    return () => {
      cancelled = true;
      for (const unsub of unsubscribers) {
        unsub();
      }
    };
  }, []);

  const trackDownload = useCallback(() => {
    const todayStamp = getTodayStamp();
    let alreadyCounted = false;

    try {
      alreadyCounted = window.localStorage.getItem(STORAGE_KEY) === todayStamp;
      if (!alreadyCounted) {
        window.localStorage.setItem(STORAGE_KEY, todayStamp);
        setHasDownloaded(true);
      }
    } catch {
      // Proceed even if localStorage is blocked.
    }

    if (alreadyCounted) {
      return;
    }

    setCount((prev) => (prev !== null ? prev + 1 : 1));

    fetch("/api/track-download", {
      method: "POST",
      keepalive: true,
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as DownloadStatsResponse;
        const nextCount =
          typeof data.totalDownloads === "number"
            ? data.totalDownloads
            : data.count;
        if (typeof nextCount === "number") {
          setCount(nextCount);
        }
        if (data.source) {
          setSource(data.source);
        }
      })
      .catch(() => {
        // Retain optimistic count on transient client error.
      });
  }, []);

  return (
    <DownloadContext.Provider
      value={{
        count,
        totalDownloads: count,
        isLoading,
        hasDownloaded,
        version,
        latestVersion: version,
        downloadUrl,
        fileName,
        fileSize,
        changelog,
        updatedAt,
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
