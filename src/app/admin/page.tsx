"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Flame,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { GitHubLogo, QuickSetupLogo } from "@/components/AppLogos";
import {
  ANALYTICS_COLLECTION,
  ANALYTICS_STATS_DOC,
  getFirebaseAuth,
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

const ADMIN_PIN_SESSION_KEY = "quicksetup_admin_pin_authenticated";

interface GitHubLatestAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
}

interface GitHubLatestRelease {
  tag_name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  assets?: GitHubLatestAsset[];
}

interface NoticeBanner {
  type: "success" | "error" | "info";
  message: string;
}

function formatAssetSize(bytes?: number): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return APP_FILE_SIZE;
  }
  const mb = bytes / (1024 * 1024);
  if (mb < 1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1).replace(/\.0$/, "")} MB`;
}

function formatTimestampLabel(val: unknown): string {
  if (!val) return "Belum ada publish Firestore";
  let dateObj: Date | null = null;
  if (val instanceof Timestamp) {
    dateObj = val.toDate();
  } else if (typeof val === "string") {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) dateObj = parsed;
  } else if (
    typeof val === "object" &&
    val !== null &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    dateObj = (val as { toDate: () => Date }).toDate();
  }

  if (!dateObj) return "Baru saja";
  return dateObj.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPage() {
  const configuredPin = process.env.NEXT_PUBLIC_ADMIN_PIN?.trim() || "";
  const firebaseReady = isFirebaseConfigured();
  const repo = getGithubRepo();

  // Auth states
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [pinAuthenticated, setPinAuthenticated] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"pin" | "firebase">("pin");

  // Login form inputs
  const [pinInput, setPinInput] = useState<string>("");
  const [emailInput, setEmailInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [loginBusy, setLoginBusy] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Live Firestore snapshot states
  const [liveVersion, setLiveVersion] = useState<string>(APP_VERSION);
  const [liveUpdatedLabel, setLiveUpdatedLabel] = useState<string>(
    "Belum ada publish Firestore"
  );
  const [liveDownloads, setLiveDownloads] = useState<number>(0);

  // Release form states
  const [version, setVersion] = useState<string>(APP_VERSION);
  const [downloadUrl, setDownloadUrl] = useState<string>(getDefaultDownloadUrl);
  const [fileName, setFileName] = useState<string>(APP_FILE_NAME);
  const [fileSize, setFileSize] = useState<string>(APP_FILE_SIZE);
  const [changelog, setChangelog] = useState<string>(APP_DEFAULT_CHANGELOG);
  const [downloadsInput, setDownloadsInput] = useState<string>("0");

  // Action states
  const [fetchingGithub, setFetchingGithub] = useState<boolean>(false);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [savingStats, setSavingStats] = useState<boolean>(false);
  const [notice, setNotice] = useState<NoticeBanner | null>(null);

  const isAuthenticated = pinAuthenticated || firebaseUser !== null;

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        if (window.sessionStorage.getItem(ADMIN_PIN_SESSION_KEY) === "true") {
          setPinAuthenticated(true);
        }
      } catch {
        // Ignore storage access errors.
      }
      if (!configuredPin && firebaseReady) {
        setAuthMode("firebase");
      }
      setAuthReady(true);
    });

    const auth = getFirebaseAuth();
    let unsubAuth: (() => void) | undefined;

    if (auth) {
      unsubAuth = onAuthStateChanged(auth, (user) => {
        setFirebaseUser(user);
        setAuthReady(true);
      });
    }

    return () => {
      window.cancelAnimationFrame(raf);
      if (unsubAuth) unsubAuth();
    };
  }, [configuredPin, firebaseReady]);

  useEffect(() => {
    if (!isAuthenticated || !firebaseReady) return;
    const db = getFirestoreDb();
    if (!db) return;

    const releaseRef = doc(db, RELEASE_INFO_COLLECTION, RELEASE_INFO_DOC);
    const statsRef = doc(db, ANALYTICS_COLLECTION, ANALYTICS_STATS_DOC);

    const unsubRelease = onSnapshot(
      releaseRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as Partial<ReleaseInfoData>;
        if (data.version) {
          setVersion(data.version);
          setLiveVersion(data.version);
        }
        if (data.downloadUrl) setDownloadUrl(data.downloadUrl);
        if (data.fileName) setFileName(data.fileName);
        if (data.fileSize) setFileSize(data.fileSize);
        if (data.changelog) setChangelog(data.changelog);
        setLiveUpdatedLabel(formatTimestampLabel(data.updatedAt));
      },
      (err) => {
        setNotice({
          type: "error",
          message: `Gagal membaca app_config/release_info: ${err.message}`,
        });
      }
    );

    const unsubStats = onSnapshot(
      statsRef,
      (snap) => {
        if (!snap.exists()) return;
        const raw = snap.data()?.totalDownloads;
        if (typeof raw === "number" && Number.isFinite(raw)) {
          const clean = Math.max(0, Math.floor(raw));
          setLiveDownloads(clean);
          setDownloadsInput(String(clean));
        }
      },
      () => {
        // Ignore stats read error silently if rules disallow.
      }
    );

    return () => {
      unsubRelease();
      unsubStats();
    };
  }, [isAuthenticated, firebaseReady]);

  const handlePinLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!configuredPin) {
      setLoginError(
        "NEXT_PUBLIC_ADMIN_PIN belum diatur di .env.local. Silakan tambahkan atau login dengan Firebase Auth."
      );
      return;
    }

    if (pinInput.trim() === configuredPin) {
      try {
        window.sessionStorage.setItem(ADMIN_PIN_SESSION_KEY, "true");
      } catch {
        // Ignore storage error.
      }
      setPinAuthenticated(true);
      setPinInput("");
    } else {
      setLoginError("PIN Admin salah. Periksa kembali nilai NEXT_PUBLIC_ADMIN_PIN.");
    }
  };

  const handleFirebaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoginError(
        "Firebase Auth belum terkonfigurasi. Lengkapi kredensial NEXT_PUBLIC_FIREBASE_* di .env.local."
      );
      return;
    }

    setLoginBusy(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      setPasswordInput("");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal login dengan Firebase Auth.";
      setLoginError(msg);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      window.sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
    } catch {
      // Ignore storage error.
    }
    setPinAuthenticated(false);

    const auth = getFirebaseAuth();
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    setNotice(null);
  };

  const handleFetchFromGithub = async () => {
    setFetchingGithub(true);
    setNotice(null);

    try {
      const res = await fetch(
        `https://api.github.com/repos/${repo}/releases/latest`,
        {
          headers: {
            Accept: "application/vnd.github+json",
          },
          cache: "no-store",
        }
      );

      if (res.status === 404) {
        setNotice({
          type: "info",
          message: `Repositori ${repo} belum memiliki rilis publik di GitHub Releases. Anda tetap bisa mengisi data rilis secara manual di bawah.`,
        });
        return;
      }

      if (!res.ok) {
        throw new Error(`GitHub API mengembalikan status ${res.status}`);
      }

      const data = (await res.json()) as GitHubLatestRelease;
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const exeAsset =
        assets.find((item) => item.name?.toLowerCase().endsWith(".exe")) ??
        assets[0];

      const nextVersion = data.tag_name?.trim() || APP_VERSION;
      const nextUrl =
        exeAsset?.browser_download_url ||
        data.html_url ||
        getDefaultDownloadUrl();
      const nextFileName = exeAsset?.name || `QuickSetup-${nextVersion}.exe`;
      const nextFileSize = formatAssetSize(exeAsset?.size);
      const nextChangelog = data.body?.trim() || APP_DEFAULT_CHANGELOG;

      setVersion(nextVersion);
      setDownloadUrl(nextUrl);
      setFileName(nextFileName);
      setFileSize(nextFileSize);
      setChangelog(nextChangelog);

      setNotice({
        type: "success",
        message: exeAsset
          ? `Berhasil menyinkronkan rilis ${nextVersion} (${nextFileName}, ${nextFileSize}) dari GitHub.`
          : `Rilis ${nextVersion} ditemukan, namun belum ada lampiran aset .exe. Pastikan link download sudah sesuai sebelum publish.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        message:
          err instanceof Error
            ? `Gagal fetch GitHub Releases: ${err.message}`
            : "Gagal mengambil data rilis terbaru dari GitHub.",
      });
    } finally {
      setFetchingGithub(false);
    }
  };

  const handlePublishUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const db = firebaseReady ? getFirestoreDb() : null;
    if (!db) {
      setNotice({
        type: "error",
        message:
          "Firebase belum dikonfigurasi di .env.local. Lengkapi NEXT_PUBLIC_FIREBASE_* terlebih dahulu untuk menyimpan ke Firestore.",
      });
      return;
    }

    if (!version.trim() || !downloadUrl.trim()) {
      setNotice({
        type: "error",
        message: "Versi dan Download URL wajib diisi sebelum mempublikasikan update.",
      });
      return;
    }

    setPublishing(true);
    try {
      const releaseRef = doc(db, RELEASE_INFO_COLLECTION, RELEASE_INFO_DOC);
      await setDoc(
        releaseRef,
        {
          version: version.trim(),
          downloadUrl: downloadUrl.trim(),
          fileName: fileName.trim() || APP_FILE_NAME,
          fileSize: fileSize.trim() || APP_FILE_SIZE,
          changelog: changelog.trim() || APP_DEFAULT_CHANGELOG,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setNotice({
        type: "success",
        message: `Rilis ${version.trim()} berhasil dipublikasikan ke Firestore (app_config/release_info). Halaman utama langsung diperbarui secara real-time!`,
      });
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Gagal menyimpan ke Firestore.";
      setNotice({
        type: "error",
        message: `${errMsg} — Jika Firestore Rules mewajibkan request.auth != null, silakan login melalui tab Firebase Auth.`,
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveDownloadsCount = async (overrideCount?: number) => {
    setNotice(null);

    const db = firebaseReady ? getFirestoreDb() : null;
    if (!db) {
      setNotice({
        type: "error",
        message:
          "Firebase belum dikonfigurasi di .env.local. Tidak dapat memperbarui analytics/stats.",
      });
      return;
    }

    const parsed =
      typeof overrideCount === "number"
        ? overrideCount
        : Math.max(0, Math.floor(Number(downloadsInput) || 0));

    setSavingStats(true);
    try {
      const statsRef = doc(db, ANALYTICS_COLLECTION, ANALYTICS_STATS_DOC);
      await setDoc(statsRef, { totalDownloads: parsed }, { merge: true });
      setDownloadsInput(String(parsed));
      setNotice({
        type: "success",
        message: `Counter totalDownloads di Firestore diperbarui menjadi ${parsed.toLocaleString("id-ID")}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        message:
          err instanceof Error
            ? `Gagal memperbarui totalDownloads: ${err.message}`
            : "Gagal memperbarui counter Firestore.",
      });
    } finally {
      setSavingStats(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#14141e] text-[#a6a8c0]">
        <Loader2 className="h-6 w-6 animate-spin text-[#8b5cf6]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#14141e] px-4 py-12 text-[#f4f4f8]">
        <div className="w-full max-w-md rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <QuickSetupLogo className="h-9 w-9" />
              <div>
                <h1 className="text-lg font-semibold text-white">
                  QuickSetup Admin
                </h1>
                <p className="text-xs text-[#a6a8c0]">
                  Release &amp; Download Console
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 px-2.5 py-1 text-[11px] font-medium text-[#c4b5fd]">
              <Lock className="h-3 w-3" />
              Protected
            </span>
          </div>

          {/* Auth Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl border border-[#2a2a3c] bg-[#14141e] p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("pin");
                setLoginError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                authMode === "pin"
                  ? "bg-[#8b5cf6] text-white"
                  : "text-[#a6a8c0] hover:text-white"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>PIN Admin</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("firebase");
                setLoginError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                authMode === "firebase"
                  ? "bg-[#8b5cf6] text-white"
                  : "text-[#a6a8c0] hover:text-white"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Firebase Auth</span>
            </button>
          </div>

          {loginError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#ff8a76]/40 bg-[#ff8a76]/10 p-3 text-xs leading-relaxed text-[#ff8a76]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {authMode === "pin" ? (
            <form onSubmit={handlePinLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-pin"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Masukkan PIN Admin
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#71748e]">
                  Diverifikasi terhadap variabel{" "}
                  <code className="font-mono text-[#a6a8c0]">
                    NEXT_PUBLIC_ADMIN_PIN
                  </code>
                  .
                </p>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#8b5cf6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7c3aed]"
              >
                Masuk ke Console
              </button>
            </form>
          ) : (
            <form onSubmit={handleFirebaseLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="firebase-email"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Email Admin (Firebase Auth)
                </label>
                <input
                  id="firebase-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@quicksetup.app"
                  autoComplete="email"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="firebase-password"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Password
                </label>
                <input
                  id="firebase-password"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loginBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8b5cf6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7c3aed] disabled:opacity-60"
              >
                {loginBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <span>Masuk dengan Firebase</span>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#2a2a3c] pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#a6a8c0] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Halaman Utama</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#14141e] text-[#f4f4f8]">
      {/* Top Admin Header */}
      <header className="border-b border-[#2a2a3c] bg-[#181826]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <QuickSetupLogo className="h-8 w-8" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white sm:text-base">
                  QuickSetup Admin Console
                </span>
                <span className="rounded-full border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 px-2 py-0.5 font-mono text-[11px] text-[#c4b5fd]">
                  Firestore Sync
                </span>
              </div>
              <p className="text-xs text-[#a6a8c0]">
                Repo:{" "}
                <span className="font-mono text-[#ff8a76]">{repo}</span>
                {firebaseUser?.email && (
                  <span> • Auth: {firebaseUser.email}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a3c] bg-[#1e1e2e] px-3.5 py-2 text-xs font-medium text-[#f4f4f8] transition-colors hover:border-[#8b5cf6]/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lihat Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a3c] bg-[#1e1e2e] px-3.5 py-2 text-xs font-medium text-[#ff8a76] transition-colors hover:border-[#ff8a76]/40 hover:bg-[#ff8a76]/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Firebase configuration alert */}
        {!firebaseReady && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#ff8a76]/40 bg-[#ff8a76]/10 p-4 text-sm text-[#ff8a76]">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Firebase Belum Dikonfigurasi</p>
              <p className="mt-1 text-xs leading-relaxed text-[#f4f4f8]/85">
                Lengkapi variabel{" "}
                <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono">
                  NEXT_PUBLIC_FIREBASE_*
                </code>{" "}
                pada file{" "}
                <code className="rounded bg-[#14141e] px-1.5 py-0.5 font-mono">
                  .env.local
                </code>{" "}
                untuk mengaktifkan sinkronisasi langsung ke Firestore. Anda
                tetap dapat mencoba fitur{" "}
                <strong>Fetch Latest from GitHub</strong> sekarang.
              </p>
            </div>
          </div>
        )}

        {/* Action Feedback Banner */}
        {notice && (
          <div
            role="status"
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              notice.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : notice.type === "error"
                  ? "border-[#ff8a76]/45 bg-[#ff8a76]/10 text-[#ff8a76]"
                  : "border-[#8b5cf6]/35 bg-[#8b5cf6]/10 text-[#c4b5fd]"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            )}
            <span className="leading-relaxed">{notice.message}</span>
          </div>
        )}

        {/* Live Status & Counter Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Active Release Card */}
          <div className="rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[#a6a8c0]">
                Versi Live di Website
              </span>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold text-white">
                {liveVersion}
              </span>
              <span className="rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-0.5 font-mono text-xs text-[#a6a8c0]">
                {fileSize}
              </span>
            </div>
            <p className="mt-2 truncate font-mono text-xs text-[#a6a8c0]">
              {fileName}
            </p>
            <p className="mt-3 text-xs text-[#71748e]">
              Update Firestore terakhir: {liveUpdatedLabel}
            </p>
          </div>

          {/* Real-time Downloads Counter Manager */}
          <div className="rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[#a6a8c0]">
                Total Unduhan (analytics/stats)
              </span>
              <Flame className="h-4 w-4 text-[#ff8a76]" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tabular-nums text-[#ff8a76]">
                {liveDownloads.toLocaleString("id-ID")}
              </span>
              <span className="text-xs text-[#a6a8c0]">unduhan tercatat</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0}
                value={downloadsInput}
                onChange={(e) => setDownloadsInput(e.target.value)}
                aria-label="Atur angka totalDownloads"
                className="w-28 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 font-mono text-xs text-white focus:border-[#8b5cf6] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSaveDownloadsCount()}
                disabled={savingStats}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b5cf6]/40 bg-[#8b5cf6]/15 px-3 py-1.5 text-xs font-medium text-[#c4b5fd] transition-colors hover:bg-[#8b5cf6]/25 disabled:opacity-60"
              >
                {savingStats ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Simpan Counter</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveDownloadsCount(0)}
                disabled={savingStats}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3 py-1.5 text-xs font-medium text-[#a6a8c0] transition-colors hover:border-[#ff8a76]/40 hover:text-[#ff8a76] disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset 0</span>
              </button>
            </div>
          </div>
        </div>

        {/* GitHub Sync + Publish Release Form */}
        <section className="rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-6 sm:p-7">
          <div className="flex flex-col gap-4 border-b border-[#2a2a3c] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Manajemen Rilis &amp; Sinkronisasi GitHub
              </h2>
              <p className="mt-1 text-xs text-[#a6a8c0]">
                Tarik otomatis tag, link aset `.exe`, ukuran file, dan changelog
                dari rilis GitHub terbaru lalu publikasikan ke Firestore.
              </p>
            </div>

            <button
              type="button"
              onClick={handleFetchFromGithub}
              disabled={fetchingGithub}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#ff8a76]/40 bg-[#ff8a76]/15 px-4 py-2.5 text-xs font-semibold text-[#ff8a76] transition-all hover:bg-[#ff8a76]/25 disabled:opacity-60 sm:text-sm"
            >
              {fetchingGithub ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengambil dari GitHub...</span>
                </>
              ) : (
                <>
                  <GitHubLogo className="h-4 w-4" />
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Fetch Latest from GitHub</span>
                </>
              )}
            </button>
          </div>

          <form onSubmit={handlePublishUpdate} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="release-version"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Versi Rilis (version)
                </label>
                <input
                  id="release-version"
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0.0"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="release-filename"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Nama File (fileName)
                </label>
                <input
                  id="release-filename"
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="QuickSetup-Setup-1.0.0.exe"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="release-filesize"
                  className="block text-xs font-medium text-[#a6a8c0]"
                >
                  Ukuran File (fileSize)
                </label>
                <input
                  id="release-filesize"
                  type="text"
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="85 MB"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="release-url"
                className="block text-xs font-medium text-[#a6a8c0]"
              >
                Link Download Langsung `.exe` (downloadUrl)
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#2a2a3c] bg-[#14141e] px-3.5 py-2.5 focus-within:border-[#8b5cf6]">
                <Download className="h-4 w-4 shrink-0 text-[#8b5cf6]" />
                <input
                  id="release-url"
                  type="url"
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  placeholder="https://github.com/LangKingz/installer-aio-website/releases/latest/download/QuickSetup-Setup-1.0.0.exe"
                  required
                  className="w-full bg-transparent font-mono text-xs text-white placeholder-[#71748e] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="release-changelog"
                className="block text-xs font-medium text-[#a6a8c0]"
              >
                Catatan Pembaruan / Changelog (changelog)
              </label>
              <textarea
                id="release-changelog"
                rows={5}
                value={changelog}
                onChange={(e) => setChangelog(e.target.value)}
                placeholder="- Perbaikan bug antrean installer..."
                className="mt-1.5 w-full rounded-xl border border-[#2a2a3c] bg-[#14141e] p-3.5 font-mono text-xs leading-relaxed text-white placeholder-[#71748e] focus:border-[#8b5cf6] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-[#2a2a3c] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#71748e]">
                Menyimpan ke dokumen Firestore{" "}
                <code className="font-mono text-[#a6a8c0]">
                  app_config/release_info
                </code>
                .
              </p>

              <button
                type="submit"
                disabled={publishing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b5cf6] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition-all hover:bg-[#7c3aed] disabled:opacity-60"
              >
                {publishing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mempublikasikan...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="h-4 w-4" />
                    <span>Publish Update ke Website</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
