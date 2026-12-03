# QuickSetup — Official Landing Page, Documentation & Release Console

Website resmi dan dokumentasi aplikasi desktop Windows **QuickSetup** (x64) untuk repositori [`LangKingz/installer-aio-website`](https://github.com/LangKingz/installer-aio-website), dilengkapi Firebase Firestore, GitHub Releases sync, dan halaman admin `/admin`.

## Fitur Utama
- **Hero & Interactive Desktop Preview**: Mockup interaktif jendela QuickSetup (Google Chrome, Microsoft Office 2024 Retail, 7-Zip, VLC Media Player, Telegram Desktop) dengan simulasi antrean.
- **Real-Time Release & Download Tracking (Firebase Firestore)**:
  - Membaca `app_config/release_info` (`version`, `downloadUrl`, `fileName`, `fileSize`, `changelog`, `updatedAt`) dan `analytics/stats` (`totalDownloads`) secara real-time melalui `onSnapshot` (dengan fallback ke GitHub Releases API & counter lokal jika Firestore belum diisi).
  - Endpoint `POST /api/track-download` menjalankan `increment(1)` pada Firestore dan dicegah dari spam-klik harian melalui `localStorage` (`has_downloaded_v1`).
- **Halaman Admin Rahasia (`/admin`)**:
  - Diproteksi oleh `NEXT_PUBLIC_ADMIN_PIN` atau **Firebase Authentication (Email/Password)**.
  - Tombol **Fetch Latest from GitHub** untuk mengambil `tag_name`, URL `.exe`, ukuran MB, dan `body` changelog langsung dari GitHub Releases API, lalu mempublikasikannya ke Firestore dengan tombol **Publish Update ke Website**.

## Struktur Firestore
- Collection `app_config` → Document `release_info`:
  - `version` (string)
  - `downloadUrl` (string)
  - `fileName` (string)
  - `fileSize` (string)
  - `changelog` (string)
  - `updatedAt` (timestamp)
- Collection `analytics` → Document `stats`:
  - `totalDownloads` (number)

Contoh Firestore Security Rules yang disarankan (jika memakai Firebase Auth di `/admin` + public counter increment via `/api/track-download`):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /app_config/release_info {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /analytics/stats {
      allow read: if true;
      allow write: if true; // Atau request.auth != null jika tracking memakai Admin SDK
    }
  }
}
```

## Konfigurasi `.env.local`

```env
NEXT_PUBLIC_GITHUB_REPO=LangKingz/installer-aio-website

NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef

NEXT_PUBLIC_ADMIN_PIN=rahasia-admin
```

## Menjalankan & Deploy ke Vercel

```bash
npm install
npm run dev
```

Untuk verifikasi produksi:

```bash
npm run lint
npm run build
```
