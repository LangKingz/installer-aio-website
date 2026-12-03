import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QuickSetup — Installer Aplikasi Windows Otomatis dalam Satu Klik",
  description:
    "Install aplikasi esensial di laptop Windows 10 & 11 baru secara otomatis, berurutan, dan langsung dari server resmi vendor tanpa bloatware.",
  keywords: [
    "QuickSetup",
    "Windows App Installer",
    "All-in-One Installer Windows",
    "Batch Silent Install",
    "Setup Laptop Baru Windows",
    "Windows 11 x64",
  ],
  openGraph: {
    title: "QuickSetup — Satu Klik Setup Laptop Windows Baru",
    description:
      "Otomatisasi instalasi Google Chrome, Office 2024, 7-Zip, VLC, Telegram Desktop, hingga URL custom .exe/.msi secara berurutan.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-[#14141e] text-[#f4f4f8] antialiased selection:bg-[#8b5cf6]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
