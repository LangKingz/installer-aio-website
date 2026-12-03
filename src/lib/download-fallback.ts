import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { cacheLife } from "next/cache";
import {
  APP_DEFAULT_CHANGELOG,
  APP_FILE_NAME,
  APP_FILE_SIZE,
  APP_VERSION,
  getDefaultDownloadUrl,
} from "@/lib/quicksetup-data";

export interface GitHubAsset {
  name?: string;
  size?: number;
  download_count?: number;
  browser_download_url?: string;
}

export interface GitHubRelease {
  tag_name?: string;
  body?: string;
  published_at?: string;
  draft?: boolean;
  assets?: GitHubAsset[];
}

export interface LocalStoreData {
  count: number;
  updatedAt: string;
}

export interface GithubStats {
  ok: boolean;
  hasReleases: boolean;
  count: number;
  latestVersion: string;
  downloadUrl: string;
  fileName: string;
  fileSize: string;
  changelog: string;
  publishedAt: string | null;
}

declare global {
  var __quicksetupLocalDownloads: LocalStoreData | undefined;
}

const LOCAL_DATA_PATHS = [
  path.join(process.cwd(), ".data", "downloads.json"),
  path.join(os.tmpdir(), "quicksetup-downloads.json"),
];

export function formatBytesToMb(bytes?: number): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return APP_FILE_SIZE;
  }
  const mb = bytes / (1024 * 1024);
  if (mb < 1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1).replace(/\.0$/, "")} MB`;
}

export async function readLocalCounter(): Promise<LocalStoreData> {
  if (globalThis.__quicksetupLocalDownloads) {
    return globalThis.__quicksetupLocalDownloads;
  }

  for (const filePath of LOCAL_DATA_PATHS) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
      if (typeof parsed.count === "number" && Number.isFinite(parsed.count)) {
        const data: LocalStoreData = {
          count: Math.max(0, Math.floor(parsed.count)),
          updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        };
        globalThis.__quicksetupLocalDownloads = data;
        return data;
      }
    } catch {
      // Ignore missing or unreadable fallback path.
    }
  }

  const initial: LocalStoreData = {
    count: 0,
    updatedAt: new Date().toISOString(),
  };
  globalThis.__quicksetupLocalDownloads = initial;
  return initial;
}

export async function incrementLocalCounter(): Promise<LocalStoreData> {
  const current = await readLocalCounter();
  const nextData: LocalStoreData = {
    count: current.count + 1,
    updatedAt: new Date().toISOString(),
  };

  globalThis.__quicksetupLocalDownloads = nextData;

  for (const filePath of LOCAL_DATA_PATHS) {
    try {
      await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), {
        recursive: true,
      });
      await fs.writeFile(
        /*turbopackIgnore: true*/ filePath,
        JSON.stringify(nextData, null, 2),
        "utf8"
      );
      break;
    } catch {
      // Fallback to os.tmpdir() on read-only filesystems like Vercel.
    }
  }

  return nextData;
}

export async function fetchGithubReleaseStats(
  repo: string,
  fallbackUrl: string
): Promise<GithubStats> {
  "use cache";
  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 3600,
  });

  const defaultResult: GithubStats = {
    ok: false,
    hasReleases: false,
    count: 0,
    latestVersion: APP_VERSION,
    downloadUrl: fallbackUrl || getDefaultDownloadUrl(),
    fileName: APP_FILE_NAME,
    fileSize: APP_FILE_SIZE,
    changelog: APP_DEFAULT_CHANGELOG,
    publishedAt: null,
  };

  if (!repo || !repo.includes("/")) {
    return defaultResult;
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "QuickSetup-Web",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/releases`,
      {
        headers,
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) {
      return defaultResult;
    }

    const releases = (await response.json()) as GitHubRelease[];
    if (!Array.isArray(releases)) {
      return defaultResult;
    }

    const publishedReleases = releases.filter((release) => !release.draft);
    let totalDownloads = 0;

    for (const release of publishedReleases) {
      if (!Array.isArray(release.assets)) continue;
      for (const asset of release.assets) {
        if (typeof asset.download_count === "number") {
          totalDownloads += asset.download_count;
        }
      }
    }

    const latestRelease = publishedReleases[0];
    const exeAsset =
      latestRelease?.assets?.find((asset) =>
        asset.name?.toLowerCase().endsWith(".exe")
      ) ?? latestRelease?.assets?.[0];

    return {
      ok: true,
      hasReleases: publishedReleases.length > 0,
      count: totalDownloads,
      latestVersion: latestRelease?.tag_name?.trim() || APP_VERSION,
      downloadUrl: exeAsset?.browser_download_url || fallbackUrl,
      fileName: exeAsset?.name || APP_FILE_NAME,
      fileSize: formatBytesToMb(exeAsset?.size),
      changelog: latestRelease?.body?.trim() || APP_DEFAULT_CHANGELOG,
      publishedAt: latestRelease?.published_at ?? null,
    };
  } catch {
    return defaultResult;
  }
}
