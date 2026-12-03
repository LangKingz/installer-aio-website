export type AppId =
  | "chrome"
  | "office2024"
  | "7zip"
  | "vlc"
  | "telegram"
  | "vscode"
  | "git"
  | "discord";

export type AppCategory =
  | "Browser"
  | "Produktivitas"
  | "Utilitas"
  | "Multimedia"
  | "Komunikasi"
  | "Developer";

export interface CatalogApp {
  id: AppId;
  name: string;
  category: AppCategory;
  architecture: "x64";
  installMethod: string;
  officialSource: string;
  versionLabel: string;
  description: string;
  inMockup: boolean;
  defaultStatus: "installed" | "installing" | "queued" | "ready";
  defaultProgress?: number;
}

export const APP_VERSION = "v1.0.0";
export const APP_FILE_NAME = "QuickSetup-Setup-1.0.0.exe";
export const APP_FILE_SIZE = "85 MB";
export const APP_DEFAULT_CHANGELOG = [
  "- Rilis perdana QuickSetup untuk Windows 10 & 11 (x64).",
  "- Dukungan Batch Sequential Install tanpa bentrok msiexec.",
  "- Paket bawaan: Google Chrome, Microsoft Office 2024 Retail, 7-Zip, VLC Media Player, dan Telegram Desktop.",
  "- Fitur Custom App URL (.exe / .msi) serta auto-cleanup folder %TEMP%.",
].join("\n");
export const DEFAULT_GITHUB_REPO = "LangKingz/installer-aio-website";

export function getGithubRepo(): string {
  const configured = process.env.NEXT_PUBLIC_GITHUB_REPO?.trim();
  return configured && configured.includes("/") ? configured : DEFAULT_GITHUB_REPO;
}

export function getGithubRepoUrl(): string {
  return `https://github.com/${getGithubRepo()}`;
}

export function getDefaultDownloadUrl(): string {
  const explicitUrl = process.env.NEXT_PUBLIC_DOWNLOAD_URL?.trim();
  if (explicitUrl) {
    return explicitUrl;
  }
  return `https://github.com/${getGithubRepo()}/releases/latest/download/${APP_FILE_NAME}`;
}

export const CATALOG_APPS: CatalogApp[] = [
  {
    id: "chrome",
    name: "Google Chrome",
    category: "Browser",
    architecture: "x64",
    installMethod: "Silent (.msi / .exe)",
    officialSource: "dl.google.com",
    versionLabel: "Latest Stable",
    description:
      "Browser cepat dan aman dengan sinkronisasi akun Google langsung dari server resmi.",
    inMockup: true,
    defaultStatus: "installed",
    defaultProgress: 100,
  },
  {
    id: "office2024",
    name: "Microsoft Office 2024 Retail",
    category: "Produktivitas",
    architecture: "x64",
    installMethod: "ODT Click-to-Run",
    officialSource: "officecdn.microsoft.com",
    versionLabel: "Retail 2024",
    description:
      "Paket lengkap Word, Excel, PowerPoint, dan Outlook resmi melalui Microsoft CDN.",
    inMockup: true,
    defaultStatus: "installing",
    defaultProgress: 68,
  },
  {
    id: "7zip",
    name: "7-Zip",
    category: "Utilitas",
    architecture: "x64",
    installMethod: "Silent (.exe /S)",
    officialSource: "7-zip.org",
    versionLabel: "24.09",
    description:
      "Pengelola arsip ZIP, RAR, dan 7z ultra-ringan tanpa iklan maupun pop-up lisensi.",
    inMockup: true,
    defaultStatus: "queued",
  },
  {
    id: "vlc",
    name: "VLC Media Player",
    category: "Multimedia",
    architecture: "x64",
    installMethod: "Silent (.exe /S)",
    officialSource: "get.videolan.org",
    versionLabel: "3.0.21",
    description:
      "Pemutar video dan audio serbaguna dengan dukungan codec lengkap langsung bawaan.",
    inMockup: true,
    defaultStatus: "queued",
  },
  {
    id: "telegram",
    name: "Telegram Desktop",
    category: "Komunikasi",
    architecture: "x64",
    installMethod: "Silent (/VERYSILENT)",
    officialSource: "telegram.org",
    versionLabel: "Latest",
    description:
      "Aplikasi pesan desktop cepat berbasis cloud dengan dukungan transfer file besar.",
    inMockup: true,
    defaultStatus: "ready",
  },
  {
    id: "vscode",
    name: "Visual Studio Code",
    category: "Developer",
    architecture: "x64",
    installMethod: "Silent (/VERYSILENT)",
    officialSource: "code.visualstudio.com",
    versionLabel: "Latest Stable",
    description:
      "Code editor modern populer dengan integrasi terminal, Git, dan ekosistem ekstensi.",
    inMockup: false,
    defaultStatus: "ready",
  },
  {
    id: "git",
    name: "Git for Windows",
    category: "Developer",
    architecture: "x64",
    installMethod: "Silent (/VERYSILENT)",
    officialSource: "github.com/git-for-windows",
    versionLabel: "Latest",
    description:
      "Version control standar industri lengkap dengan Git Bash untuk workflow developer.",
    inMockup: false,
    defaultStatus: "ready",
  },
  {
    id: "discord",
    name: "Discord",
    category: "Komunikasi",
    architecture: "x64",
    installMethod: "Silent (-s)",
    officialSource: "discord.com",
    versionLabel: "Latest",
    description:
      "Platform komunikasi suara, video, dan komunitas tim yang stabil di Windows.",
    inMockup: false,
    defaultStatus: "ready",
  },
];

export interface DocStep {
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
}

export const DOC_STEPS: DocStep[] = [
  {
    stepNumber: "01",
    title: "Download QuickSetup",
    subtitle: "Ambil file QuickSetup-Setup.exe (x64)",
    description:
      "Unduh file rilis resmi melalui tombol Download di atas. Aplikasi berukuran ringkas dan dapat langsung dijalankan tanpa proses setup yang berbelit.",
    badge: "x64 Native",
  },
  {
    stepNumber: "02",
    title: "Berikan Izin Administrator (UAC)",
    subtitle: "Klik 'Yes' pada prompt User Account Control",
    description:
      "QuickSetup memerlukan hak Administrator agar installer aplikasi dapat menulis ke folder Program Files, mendaftarkan shortcut, dan menjalankan msiexec dengan mulus.",
    badge: "Elevasi UAC",
  },
  {
    stepNumber: "03",
    title: "Pilih Aplikasi & Mode Instalasi",
    subtitle: "Gunakan Silent Install atau Normal Setup",
    description:
      "Centang aplikasi yang ingin dipasang atau tambahkan Custom App URL (.exe/.msi), lalu pilih apakah instalasi berjalan otomatis di latar belakang atau secara interaktif.",
    badge: "Fleksibel",
  },
  {
    stepNumber: "04",
    title: "Instalasi Berurutan & Auto-Cleanup",
    subtitle: "Otomatis bersih setelah antrean selesai",
    description:
      "Aplikasi dipasang satu per satu hingga tuntas. Setelah semua selesai, QuickSetup otomatis menghapus seluruh file installer sementara di folder %TEMP% Windows.",
    badge: "Zero Sampah",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apakah QuickSetup aman digunakan di laptop Windows baru?",
    answer:
      "Ya. QuickSetup tidak membundel installer pihak ketiga atau repack mencurigakan. Seluruh paket aplikasi diunduh langsung secara real-time dari server resmi masing-masing vendor (Google, Microsoft, VideoLAN, 7-Zip, Telegram, dll.). Anda juga dapat memeriksa kode sumbernya langsung melalui repositori GitHub resmi kami.",
  },
  {
    question:
      "Kenapa muncul peringatan 'Windows Defender SmartScreen' saat pertama kali dibuka?",
    answer:
      "Peringatan SmartScreen wajar muncul pada file .exe independen atau open-source baru yang belum memiliki sertifikat penandatanganan kode komersial (EV Code Signing) yang mahal, atau belum memiliki reputasi unduhan tinggi di database Microsoft. Cukup klik 'More info' lalu pilih 'Run anyway' untuk melanjutkan.",
  },
  {
    question: "Apakah QuickSetup memerlukan koneksi internet saat dijalankan?",
    answer:
      "Ya, koneksi internet aktif diperlukan karena QuickSetup mengunduh versi installer terbaru langsung dari server resmi vendor pada saat antrean berjalan. Hal ini menjamin laptop Anda selalu mendapatkan versi terbaru tanpa ukuran file QuickSetup yang membengkak.",
  },
  {
    question: "Versi Windows apa saja yang didukung oleh QuickSetup?",
    answer:
      "QuickSetup dirancang khusus untuk sistem operasi Windows 10 (versi 1909 ke atas) dan Windows 11 dengan arsitektur 64-bit (x64). Mode Administrator (UAC) diperlukan agar proses silent install berjalan tanpa hambatan perizinan.",
  },
  {
    question: "Apa perbedaan mode Silent Install dan Normal Setup?",
    answer:
      "Pada mode Silent Install, QuickSetup menyertakan parameter resmi (/S, /VERYSILENT, /qn, atau konfigurasi ODT) sehingga seluruh aplikasi terpasang otomatis tanpa perlu menekan tombol 'Next' berulang kali. Mode Normal Setup akan menampilkan wizard bawaan installer apabila Anda ingin memilih direktori instalasi atau komponen tambahan secara manual.",
  },
  {
    question: "Bisakah saya menambahkan link installer .exe atau .msi sendiri?",
    answer:
      "Tentu. Fitur Custom App URL memungkinkan Anda menempelkan tautan unduhan langsung ke file .exe atau .msi eksternal (misalnya aplikasi kantor atau driver khusus), lengkap dengan opsi silent flag kustom, untuk ikut diproses dalam antrean berurutan dan dibersihkan otomatis setelah selesai.",
  },
];
