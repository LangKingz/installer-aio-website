import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";
import {
  APP_VERSION,
  getDefaultDownloadUrl,
  getGithubRepo,
} from "@/lib/quicksetup-data";

interface GitHubAsset {
  name?: string;
  download_count?: number;
  browser_download_url?: string;
}

interface GitHubRelease {
  tag_name?: string;
  draft?: boolean;
  assets?: GitHubAsset[];
}

interface LocalStoreData {
  count: number;
  updatedAt: string;
}

interface GithubStats {
  ok: boolean;
  hasReleases: boolean;
  count: number;
  latestVersion: string;
  downloadUrl: string;
}

declare global {
  var __quicksetupLocalDownloads: LocalStoreData | undefined;
}

const LOCAL_DATA_PATHS = [
  path.join(process.cwd(), ".data", "downloads.json"),
  path.join(os.tmpdir(), "quicksetup-downloads.json"),
];

async function readLocalCounter(): Promise<LocalStoreData> {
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
      // File may not exist yet or path may be unavailable.
    }
  }

  const initial: LocalStoreData = {
    count: 0,
    updatedAt: new Date().toISOString(),
  };
  globalThis.__quicksetupLocalDownloads = initial;
  return initial;
}

async function incrementLocalCounter(): Promise<LocalStoreData> {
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
      // Fall back to os.tmpdir() on read-only serverless filesystems.
    }
  }

  return nextData;
}

async function fetchGithubReleaseStats(
  repo: string,
  fallbackUrl: string
): Promise<GithubStats> {
  "use cache";
  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 3600,
  });

  if (!repo || !repo.includes("/")) {
    return {
      ok: false,
      hasReleases: false,
      count: 0,
      latestVersion: APP_VERSION,
      downloadUrl: fallbackUrl,
    };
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
      return {
        ok: false,
        hasReleases: false,
        count: 0,
        latestVersion: APP_VERSION,
        downloadUrl: fallbackUrl,
      };
    }

    const releases = (await response.json()) as GitHubRelease[];
    if (!Array.isArray(releases)) {
      return {
        ok: false,
        hasReleases: false,
        count: 0,
        latestVersion: APP_VERSION,
        downloadUrl: fallbackUrl,
      };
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
    const exeAsset = latestRelease?.assets?.find((asset) =>
      asset.name?.toLowerCase().endsWith(".exe")
    );

    return {
      ok: true,
      hasReleases: publishedReleases.length > 0,
      count: totalDownloads,
      latestVersion: latestRelease?.tag_name?.trim() || APP_VERSION,
      downloadUrl: exeAsset?.browser_download_url || fallbackUrl,
    };
  } catch {
    return {
      ok: false,
      hasReleases: false,
      count: 0,
      latestVersion: APP_VERSION,
      downloadUrl: fallbackUrl,
    };
  }
}

export async function GET() {
  await connection();

  const repo = getGithubRepo();
  const fallbackUrl = getDefaultDownloadUrl();
  const [github, local] = await Promise.all([
    fetchGithubReleaseStats(repo, fallbackUrl),
    readLocalCounter(),
  ]);

  const useGithubCount = github.ok && github.hasReleases && github.count > 0;
  const count = useGithubCount ? github.count : local.count;

  return NextResponse.json(
    {
      count,
      source: useGithubCount ? "github" : "local",
      latestVersion: github.latestVersion,
      downloadUrl: github.downloadUrl,
      repo,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST() {
  const repo = getGithubRepo();
  const fallbackUrl = getDefaultDownloadUrl();
  const [local, github] = await Promise.all([
    incrementLocalCounter(),
    fetchGithubReleaseStats(repo, fallbackUrl),
  ]);

  const useGithubCount = github.ok && github.hasReleases && github.count > 0;
  const count = useGithubCount ? github.count + 1 : local.count;

  return NextResponse.json(
    {
      count,
      source: useGithubCount ? "github" : "local",
      latestVersion: github.latestVersion,
      downloadUrl: github.downloadUrl,
      repo,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
