"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/quicksetup-data";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-[#2a2a3c]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2a3c] bg-[#1e1e2e] px-3 py-1 font-mono text-xs font-medium text-[#8b5cf6]">
            <HelpCircle className="h-3.5 w-3.5" />
            FAQ
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#f4f4f8] sm:text-4xl">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#a6a8c0] sm:text-base">
            Informasi cepat seputar keamanan, kebutuhan koneksi internet, dan
            kompatibilitas sistem Windows.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={item.question}
                className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? "border-[#8b5cf6]/50 bg-[#1e1e2e]"
                    : "border-[#2a2a3c] bg-[#1e1e2e]/70 hover:border-[#3a3a52]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="text-sm font-semibold text-[#f4f4f8] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#a6a8c0] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#8b5cf6]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[#2a2a3c]/60 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-[#a6a8c0] sm:px-6">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
