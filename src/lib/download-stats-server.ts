import { doc, getDoc, increment, setDoc, Timestamp } from "firebase/firestore";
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
  fetchGithubReleaseStats,
  incrementLocalCounter,
  readLocalCounter,
} from "@/lib/download-fallback";
import {
  APP_DEFAULT_CHANGELOG,
  APP_FILE_NAME,
  APP_FILE_SIZE,
  APP_VERSION,
  getDefaultDownloadUrl,
  getGithubRepo,
} from "@/lib/quicksetup-data";

export interface CombinedReleasePayload {
  version: string;
  latestVersion: string;
  downloadUrl: string;
  fileName: string;
  fileSize: string;
  changelog: string;
  updatedAt: string | null;
  totalDownloads: number;
  count: number;
  source: "firestore" | "github" | "local";
  repo: string;
}

function serializeUpdatedAt(val: unknown): string | null {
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

export async function getCombinedReleaseStats(): Promise<CombinedReleasePayload> {
  const repo = getGithubRepo();
  const fallbackUrl = getDefaultDownloadUrl();

  const [github, local] = await Promise.all([
    fetchGithubReleaseStats(repo, fallbackUrl),
    readLocalCounter(),
  ]);

  let version = github.hasReleases ? github.latestVersion : APP_VERSION;
  let downloadUrl = github.hasReleases ? github.downloadUrl : fallbackUrl;
  let fileName = github.hasReleases ? github.fileName : APP_FILE_NAME;
  let fileSize = github.hasReleases ? github.fileSize : APP_FILE_SIZE;
  let changelog = github.hasReleases ? github.changelog : APP_DEFAULT_CHANGELOG;
  let updatedAt: string | null = github.publishedAt;
  let totalDownloads =
    github.ok && github.hasReleases && github.count > 0
      ? github.count
      : local.count;
  let source: "firestore" | "github" | "local" =
    github.ok && github.hasReleases && github.count > 0 ? "github" : "local";

  const db = isFirebaseConfigured() ? getFirestoreDb() : null;
  if (db) {
    try {
      const [releaseSnap, statsSnap] = await Promise.all([
        getDoc(doc(db, RELEASE_INFO_COLLECTION, RELEASE_INFO_DOC)),
        getDoc(doc(db, ANALYTICS_COLLECTION, ANALYTICS_STATS_DOC)),
      ]);

      if (releaseSnap.exists()) {
        const data = releaseSnap.data() as Partial<ReleaseInfoData>;
        if (data.version) version = data.version;
        if (data.downloadUrl) downloadUrl = data.downloadUrl;
        if (data.fileName) fileName = data.fileName;
        if (data.fileSize) fileSize = data.fileSize;
        if (data.changelog) changelog = data.changelog;
        updatedAt = serializeUpdatedAt(data.updatedAt) ?? updatedAt;
        source = "firestore";
      }

      if (statsSnap.exists()) {
        const rawTotal = statsSnap.data()?.totalDownloads;
        if (typeof rawTotal === "number" && Number.isFinite(rawTotal)) {
          totalDownloads = Math.max(0, Math.floor(rawTotal));
          source = "firestore";
        }
      }
    } catch {
      // Gracefully keep GitHub/local fallback if Firestore is temporarily unreachable.
    }
  }

  return {
    version,
    latestVersion: version,
    downloadUrl,
    fileName,
    fileSize,
    changelog,
    updatedAt,
    totalDownloads,
    count: totalDownloads,
    source,
    repo,
  };
}

export async function incrementDownloadStats(): Promise<{
  ok: boolean;
  totalDownloads: number;
  count: number;
  source: "firestore" | "github" | "local";
}> {
  const db = isFirebaseConfigured() ? getFirestoreDb() : null;
  if (db) {
    try {
      const statsRef = doc(db, ANALYTICS_COLLECTION, ANALYTICS_STATS_DOC);
      await setDoc(
        statsRef,
        { totalDownloads: increment(1) },
        { merge: true }
      );
      const snap = await getDoc(statsRef);
      const rawTotal = snap.data()?.totalDownloads;
      const totalDownloads =
        typeof rawTotal === "number" && Number.isFinite(rawTotal)
          ? Math.max(0, Math.floor(rawTotal))
          : 1;

      return {
        ok: true,
        totalDownloads,
        count: totalDownloads,
        source: "firestore",
      };
    } catch {
      // Fall back to local counter if Firestore write fails (e.g. strict rules).
    }
  }

  const [local, github] = await Promise.all([
    incrementLocalCounter(),
    fetchGithubReleaseStats(getGithubRepo(), getDefaultDownloadUrl()),
  ]);

  const useGithubCount = github.ok && github.hasReleases && github.count > 0;
  const totalDownloads = useGithubCount ? github.count + 1 : local.count;

  return {
    ok: true,
    totalDownloads,
    count: totalDownloads,
    source: useGithubCount ? "github" : "local",
  };
}
