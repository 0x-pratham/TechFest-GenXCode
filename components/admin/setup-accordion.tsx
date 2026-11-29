"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export type SetupSectionKey = "schedule" | "sessions" | "tracks";

interface SetupSectionItem {
  id: SetupSectionKey;
  title: string;
  summary: string;
  hasWarning?: boolean;
  children: ReactNode;
}

export function SetupAccordion({
  defaultOpen,
  sections,
}: {
  defaultOpen: SetupSectionKey;
  sections: SetupSectionItem[];
}) {
  const [openId, setOpenId] = useState<SetupSectionKey | null>(defaultOpen);

  function handleToggle(id: SetupSectionKey) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6">
      {sections.map((section) => {
        const isOpen = openId === section.id;

        return (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-32 overflow-hidden rounded-2xl border border-[#e3dbd0] bg-white shadow-[0_6px_24px_rgba(27,5,62,0.03)]"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${section.id}-content`}
              onClick={() => handleToggle(section.id)}
              className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#fcfaf7] motion-reduce:transition-none sm:px-6 sm:py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="editorial text-lg font-bold text-[#1b053e] sm:text-xl">
                    {section.title}
                  </h2>
                  {section.hasWarning && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#d97706]"
                    />
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-[#6d627a]">
                  {section.summary}
                </p>
              </div>

              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8e0d8] bg-[#f9f6f1] text-[#6828a2]">
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-150 motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            <div
              id={`${section.id}-content`}
              hidden={!isOpen}
              className={
                isOpen
                  ? "border-t border-[#eee7df] p-4 sm:p-6"
                  : "hidden"
              }
            >
              {section.children}
            </div>
          </section>
        );
      })}
    </div>
  );
}