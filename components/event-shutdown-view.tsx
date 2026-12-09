import Link from "next/link";
import Image from "next/image";
import { Award, GraduationCap, HeartHandshake, Lock } from "lucide-react";
import { FloatingPetals } from "@/components/floating-petals";
import {
  SHUTDOWN_EVENT_TITLE,
  SHUTDOWN_HOST_NAME,
} from "@/lib/site-shutdown";

export function EventShutdownView() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fcfaff] text-[#220749]">
      <FloatingPetals />

      <div className="container-shell relative z-10 flex min-h-screen flex-col justify-between py-10 sm:py-14">
        {/* Top Brand Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eadff5] pb-5">
          <div className="flex items-center gap-3">
            <Image
              src="/genxcode-mark.webp"
              alt="GenXCode"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6828a2]">
                GenXCode
              </p>
              <p className="editorial text-base font-bold text-[#1b053e]">
                {SHUTDOWN_EVENT_TITLE}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full border border-[#e3dbd0] bg-white/90 px-3 py-1 text-xs font-semibold text-[#6d627a] shadow-2xs backdrop-blur-xs">
            Portal Offline · Event Concluded
          </span>
        </header>

        {/* Main Thank-You & Shutdown Card (shadcn Card surface) */}
        <section className="my-auto py-8 sm:py-12">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e3dbd0] bg-white/95 p-6 shadow-[0_14px_40px_rgba(27,5,62,0.05)] backdrop-blur-xs sm:p-10">
            <p className="editorial text-base italic text-[#6828a2] sm:text-lg">
              That’s a wrap on {SHUTDOWN_EVENT_TITLE}
            </p>

            <h1 className="editorial mt-2 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#1b053e] sm:text-5xl">
              Thank you for building with us.
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-[#524661] sm:text-base">
              The event has concluded and this web portal is now shut down.
              Registrations, passes, and submissions are closed—thank you to
              everyone who made this edition possible.
            </p>

            {/* Gratitude Pillars */}
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#f0e8f8] bg-[#fcfaff] p-4 transition-colors hover:border-[#d8c2f0]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#eadff5] bg-white text-[#6828a2]">
                  <GraduationCap size={18} />
                </div>
                <h2 className="mt-3 text-sm font-bold text-[#1b053e]">
                  Thank You, Students
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6d627a]">
                  For the energy, late-night builds, workshops, and hackathon
                  spirit.
                </p>
              </div>

              <div className="rounded-2xl border border-[#f0e8f8] bg-[#fcfaff] p-4 transition-colors hover:border-[#d8c2f0]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#eadff5] bg-white text-[#6828a2]">
                  <HeartHandshake size={18} />
                </div>
                <h2 className="mt-3 text-sm font-bold text-[#1b053e]">
                  Our Sponsors &amp; Partners
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6d627a]">
                  For backing the builders, tracks, community, and prizes.
                </p>
              </div>

              <div className="rounded-2xl border border-[#dfcdf5] bg-[#faf7ff] p-4 transition-colors hover:border-[#c7a6f3]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfcdf5] bg-white text-[#6828a2]">
                  <Award size={18} />
                </div>
                <h2 className="mt-3 text-sm font-bold text-[#1b053e]">
                  Especially {SHUTDOWN_HOST_NAME}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#524661]">
                  For hosting us and supporting the campus tech community.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eadff5] pt-5 text-xs text-[#6d627a]">
          <span>
            GenXCode · {SHUTDOWN_HOST_NAME} · Thank you to all students &amp;
            sponsors
          </span>

          <Link
            href="/admin/login"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-transparent px-3 font-medium text-[#6d627a] transition-colors hover:border-[#e3dbd0] hover:bg-white hover:text-[#1b053e]"
          >
            <Lock size={12} />
            <span>Organizer Login</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}