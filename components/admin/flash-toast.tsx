"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function FlashToast({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  const [open, setOpen] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    router.replace(pathname, { scroll: false });
    if (type === "success") {
      const timer = setTimeout(() => setOpen(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [type, router, pathname]);

  if (!open) return null;

  const isSuccess = type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
      className={`fixed inset-x-4 bottom-4 z-50 flex items-start gap-2.5 rounded-xl border px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-sm font-semibold shadow-lg transition-opacity duration-150 motion-reduce:transition-none sm:inset-x-auto sm:right-6 sm:max-w-sm sm:pb-3 ${
        isSuccess
          ? "border-[#bfe6c9] bg-[#eefaf1] text-[#1b7a37]"
          : "border-[#f5c2c7] bg-[#fff1f2] text-[#be123c]"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Dismiss notification"
        className="-m-2 inline-flex min-h-11 min-w-11 items-center justify-center p-2"
      >
        <X size={16} />
      </button>
    </div>
  );
}