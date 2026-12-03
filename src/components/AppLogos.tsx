import React from "react";
import type { AppId } from "@/lib/quicksetup-data";

interface LogoProps {
  className?: string;
}

export function GitHubLogo({ className = "h-4 w-4" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function QuickSetupLogo({ className = "h-8 w-8" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="qs-bg-grad"
          x1="4"
          y1="4"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ff8a76" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#qs-bg-grad)" />
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="9"
        stroke="white"
        strokeOpacity="0.22"
      />
      <path
        d="M20 10.5V22.5M20 22.5L15 17.5M20 22.5L25 17.5"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 27.5H27.5"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChromeLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" fill="#ffffff" />
      <path
        d="M24 3C16.17 3 9.35 7.28 5.75 13.64L14.88 29.45C13.73 27.86 13.05 25.91 13.05 23.8C13.05 17.75 17.95 12.85 24 12.85H41.93C38.49 6.96 31.74 3 24 3Z"
        fill="#EA4335"
      />
      <path
        d="M5.75 13.64C3.99 16.71 3 20.24 3 24C3 34.47 10.67 43.14 20.7 44.73L29.66 29.21C28.11 32.04 25.12 33.95 21.68 33.95C18.77 33.95 16.19 32.57 14.53 30.43L5.75 13.64Z"
        fill="#34A853"
      />
      <path
        d="M24 12.85C28.59 12.85 32.57 15.68 34.23 19.68C34.71 20.84 34.95 22.11 34.95 23.45C34.95 25.63 34.27 27.65 33.11 29.32L20.7 44.73C21.77 44.91 22.87 45 24 45C35.6 45 45 35.6 45 24C45 19.95 43.85 16.18 41.86 12.98L24 12.85Z"
        fill="#FBBC05"
      />
      <circle cx="24" cy="24" r="10.2" fill="#ffffff" />
      <circle cx="24" cy="24" r="8.2" fill="#4285F4" />
    </svg>
  );
}

export function Office2024Logo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="office-grad"
          x1="8"
          y1="6"
          x2="40"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF6B35" />
          <stop offset="55%" stopColor="#EB3C00" />
          <stop offset="100%" stopColor="#C42B1C" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="10" fill="url(#office-grad)" />
      <path
        d="M14 31.8V16.2L26.2 11.5L34.5 14.1V33.9L26.2 36.5L14 31.8ZM26.2 15.8L18.4 18.5V29.3L26.2 31.9L29.9 30.8V17.1L26.2 15.8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SevenZipLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="40" height="40" rx="9" fill="#18181B" />
      <rect
        x="4.75"
        y="4.75"
        width="38.5"
        height="38.5"
        rx="8.25"
        stroke="#52525B"
        strokeWidth="1.5"
      />
      <rect x="8" y="9" width="16" height="30" rx="4" fill="#FFFFFF" />
      <path
        d="M11.8 14.5H20.8V17.2L15.4 33.5H12.1L17.4 17.5H11.8V14.5Z"
        fill="#111827"
      />
      <path
        d="M27.2 21.8H37.8V24.4L30.8 31.1H38V33.6H26.9V31L33.9 24.3H27.2V21.8Z"
        fill="#F4F4F5"
      />
    </svg>
  );
}

export function VlcLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M9 36.5L13.2 32.5H34.8L39 36.5C40.1 37.5 39.4 40 37.8 40H10.2C8.6 40 7.9 37.5 9 36.5Z"
        fill="#E85D04"
      />
      <path
        d="M21.4 8.5C22.2 6.5 25.8 6.5 26.6 8.5L35 34.5H13L21.4 8.5Z"
        fill="#FF7A00"
      />
      <path d="M18.6 17.2H29.4L31.2 22.8H16.8L18.6 17.2Z" fill="#FFFFFF" />
      <path d="M15.4 27.1H32.6L34.1 31.8H13.9L15.4 27.1Z" fill="#FFFFFF" />
      <path
        d="M9 38.5H39V40.2C39 41.2 38.2 42 37.2 42H10.8C9.8 42 9 41.2 9 40.2V38.5Z"
        fill="#C94A00"
      />
    </svg>
  );
}

export function TelegramLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="tg-grad"
          x1="24"
          y1="4"
          x2="24"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#37AEE2" />
          <stop offset="100%" stopColor="#1E96C8" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#tg-grad)" />
      <path
        d="M33.9 15.6L30.2 33.1C29.9 34.3 29.2 34.6 28.2 34L22.5 29.8L19.7 32.5C19.4 32.8 19.1 33.1 18.5 33.1L18.9 27.3L29.5 17.7C30 17.3 29.4 17.1 28.8 17.5L15.7 25.8L10.1 24C8.9 23.6 8.9 22.8 10.4 22.2L32.3 13.8C33.3 13.4 34.2 14.1 33.9 15.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function VsCodeLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M34.8 6.5L17.4 22.3L10.4 16.9L7.2 18.5V29.5L10.4 31.1L17.4 25.7L34.8 41.5L41 38.4V9.6L34.8 6.5ZM34.5 14.5V33.5L23.5 24L34.5 14.5Z"
        fill="#2489CA"
      />
      <path d="M34.5 6.5L41 9.6V38.4L34.5 41.5V6.5Z" fill="#007ACC" />
    </svg>
  );
}

export function GitLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M42.8 22.2L25.8 5.2C24.8 4.2 23.2 4.2 22.2 5.2L18.6 8.8L23.1 13.3C24.2 12.9 25.5 13.2 26.4 14.1C27.3 15 27.6 16.3 27.2 17.4L31.5 21.7C32.6 21.3 33.9 21.6 34.8 22.5C36.1 23.8 36.1 25.9 34.8 27.2C33.5 28.5 31.4 28.5 30.1 27.2C29.1 26.2 28.9 24.8 29.4 23.6L25.4 19.6V30.1C25.7 30.3 26 30.5 26.3 30.8C27.6 32.1 27.6 34.2 26.3 35.5C25 36.8 22.9 36.8 21.6 35.5C20.3 34.2 20.3 32.1 21.6 30.8C22 30.4 22.4 30.1 22.9 29.9V19.3C22.4 19.1 22 18.8 21.6 18.4C20.6 17.4 20.4 16 20.9 14.8L16.5 10.4L5.2 21.7C4.2 22.7 4.2 24.3 5.2 25.3L22.2 42.3C23.2 43.3 24.8 43.3 25.8 42.3L42.8 25.3C43.8 24.3 43.8 22.7 42.8 22.2Z"
        fill="#F05032"
      />
    </svg>
  );
}

export function DiscordLogo({ className = "h-7 w-7" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="40" height="40" rx="12" fill="#5865F2" />
      <path
        d="M32.3 17.3C30.6 16.5 28.8 15.9 26.9 15.6C26.7 16 26.4 16.6 26.2 17C24.2 16.7 22.2 16.7 20.2 17C20 16.6 19.7 16 19.5 15.6C17.6 15.9 15.8 16.5 14.1 17.3C10.7 22.4 9.8 27.3 10.2 32.2C12.4 33.8 14.5 34.8 16.6 35.4C17.1 34.7 17.6 33.9 18 33.1C17.2 32.8 16.5 32.4 15.8 32C16 31.9 16.2 31.7 16.4 31.6C20.7 33.6 25.4 33.6 29.6 31.6C29.8 31.7 30 31.9 30.2 32C29.5 32.4 28.8 32.8 28 33.1C28.4 33.9 28.9 34.7 29.4 35.4C31.5 34.8 33.6 33.8 35.8 32.2C36.3 26.5 34.9 21.6 32.3 17.3ZM18.8 29.2C17.5 29.2 16.5 28 16.5 26.6C16.5 25.2 17.5 24 18.8 24C20.1 24 21.1 25.2 21.1 26.6C21.1 28 20.1 29.2 18.8 29.2ZM27.2 29.2C25.9 29.2 24.9 28 24.9 26.6C24.9 25.2 25.9 24 27.2 24C28.5 24 29.5 25.2 29.5 26.6C29.5 28 28.5 29.2 27.2 29.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function AppLogo({
  id,
  className = "h-7 w-7",
}: {
  id: AppId;
  className?: string;
}) {
  switch (id) {
    case "chrome":
      return <ChromeLogo className={className} />;
    case "office2024":
      return <Office2024Logo className={className} />;
    case "7zip":
      return <SevenZipLogo className={className} />;
    case "vlc":
      return <VlcLogo className={className} />;
    case "telegram":
      return <TelegramLogo className={className} />;
    case "vscode":
      return <VsCodeLogo className={className} />;
    case "git":
      return <GitLogo className={className} />;
    case "discord":
      return <DiscordLogo className={className} />;
  }
}
