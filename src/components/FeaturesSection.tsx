import React from "react";
import { Layers, Link2, ShieldCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Layers,
    accent: "violet" as const,
    title: "Batch Sequential Install",
    description:
      "Mengelola antrean instalasi otomatis satu per satu secara teratur sehingga terhindar dari bentrok proses msiexec maupun crash installer.",
    tag: "Anti-Bentrok",
  },
  {
    icon: ShieldCheck,
    accent: "peach" as const,
    title: "Official Direct Links",
    description:
      "Setiap aplikasi diunduh langsung dari server resmi vendor seperti Google, Microsoft CDN, VideoLAN, dan 7-Zip tanpa repack atau bundel iklan.",
    tag: "100% Asli Vendor",
  },
  {
    icon: Link2,
    accent: "violet" as const,
    title: "Custom App URL",
    description:
      "Butuh software kantor atau driver tambahan? Tempelkan link installer .exe atau .msi milik Anda sendiri untuk ikut dieksekusi dalam antrean.",
    tag: ".EXE & .MSI",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="fitur"
      className="scroll-mt-24 border-t border-[#2a2a3c]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#2a2a3c] bg-[#1e1e2e] px-3 py-1 font-mono text-xs font-medium text-[#8b5cf6]">
            Fitur Utama
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#f4f4f8] sm:text-4xl">
            Dirancang Rapi untuk Setup Tanpa Drama
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#a6a8c0] sm:text-base">
            Fokus pada kecepatan, keaslian file installer, dan fleksibilitas
            penuh tanpa konfigurasi rumit.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isPeach = feature.accent === "peach";

            return (
              <div
                key={feature.title}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#2a2a3c] bg-[#1e1e2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#8b5cf6]/45 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                        isPeach
                          ? "border-[#ff8a76]/30 bg-[#ff8a76]/10 text-[#ff8a76]"
                          : "border-[#8b5cf6]/30 bg-[#8b5cf6]/10 text-[#8b5cf6]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[#2a2a3c] bg-[#14141e] px-2.5 py-1 font-mono text-[11px] text-[#a6a8c0]">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-[#f4f4f8]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#a6a8c0]">
                    {feature.description}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className={`mt-6 h-0.5 w-10 rounded-full transition-all duration-300 group-hover:w-16 ${
                    isPeach ? "bg-[#ff8a76]/60" : "bg-[#8b5cf6]/60"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
