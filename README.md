# QuickSetup — Official Landing Page & Documentation

Website resmi dan dokumentasi aplikasi desktop Windows **QuickSetup** (x64) yang dibangun dengan Next.js App Router, TypeScript, dan Tailwind CSS v4.

## Fitur Website
- **Hero & Interactive Desktop Preview**: Mockup interaktif jendela QuickSetup dengan daftar aplikasi (Google Chrome, Microsoft Office 2024 Retail, 7-Zip, VLC Media Player, Telegram Desktop) beserta simulasi antrean instalasi berurutan.
- **Dokumentasi Lengkap**: Panduan penggunaan 4 langkah (Download, UAC, Silent vs Normal Setup, Auto-Cleanup), tabel katalog aplikasi bawaan dengan filter kategori, serta callout khusus panduan melewati Windows Defender SmartScreen.
- **Sistem Tracking Unduhan (`/api/downloads`)**:
  - Mengambil total `download_count` dari GitHub Releases API (`NEXT_PUBLIC_GITHUB_REPO`) dengan revalidasi cache 60 detik (`"use cache"` + `cacheLife`).
  - Dilengkapi mekanisme fallback counter lokal (`POST /api/downloads`) dan proteksi anti-spam klik berbasis `localStorage` di browser.

## Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local` (atau atur langsung di Project Settings Vercel):

```env
NEXT_PUBLIC_GITHUB_REPO=username/quicksetup
# Opsional: override link rilis .exe langsung
# NEXT_PUBLIC_DOWNLOAD_URL=https://github.com/username/quicksetup/releases/latest/download/QuickSetup-Setup.exe
# Opsional: token GitHub server-side untuk limit API lebih besar
# GITHUB_TOKEN=
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Build & Deploy ke Vercel

```bash
npm run lint
npm run build
```

Proyek ini siap langsung di-deploy ke Vercel tanpa konfigurasi tambahan.
