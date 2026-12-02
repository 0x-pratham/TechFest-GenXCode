"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { confirmHack2SkillRegistration } from "@/app/register/hack2skill/actions";

const HACK2SKILL_URL =
  "https://hack2skill.com/event/promptwars-x-gxctakeoff?utm_source=hack2skill&utm_medium=homepage";

interface Hack2SkillGateCardProps {
  applicationNumber: string;
  participantName: string;
}

function SubmitDashboardButton({ isChecked }: { isChecked: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#6828a2] px-7 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(104,40,162,0.22)] transition-all hover:bg-[#531d85] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
    >
      <span>
        {pending
          ? "Opening…"
          : isChecked
            ? "Confirm & Go to Dashboard"
            : "Skip & Go to Dashboard"}
      </span>
      <ArrowRight size={16} />
    </button>
  );
}

export function Hack2SkillGateCard({
  applicationNumber,
  participantName,
}: Hack2SkillGateCardProps) {
  const [hasOpenedHack2Skill, setHasOpenedHack2Skill] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  return (
    <section className="rounded-2xl border border-[#e3dbd0] bg-white p-5 shadow-[0_12px_36px_rgba(27,5,62,0.04)] sm:rounded-3xl sm:p-9">
      {/* Optional Hack2Skill Portal Link */}
      <div className="rounded-2xl border border-[#dfcdf5] bg-[#faf7ff] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#6828a2]">
            Optional · Partner Portal
          </span>
          {hasOpenedHack2Skill && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1b7a37]">
              <CheckCircle2 size={14} />
              <span>Portal opened</span>
            </span>
          )}
        </div>

        <h2 className="editorial mt-2 text-xl font-bold text-[#1b053e] sm:text-2xl">
          Also register on Hack2Skill if you haven’t yet
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#524661]">
          Hi{" "}
          <strong className="font-semibold text-[#1b053e]">
            {participantName}
          </strong>{" "}
          (
          <span className="font-mono text-xs text-[#6828a2]">
            {applicationNumber}
          </span>
          ), your GenXCode pass is already active. You can open Hack2Skill
          below anytime, or head straight to your dashboard.
        </p>

        <div className="mt-4 sm:mt-5">
          <a
            href={HACK2SKILL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setHasOpenedHack2Skill(true)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#dfd0f0] bg-white px-6 py-3 text-sm font-semibold text-[#1b053e] transition-all hover:border-[#6828a2] hover:text-[#6828a2] sm:w-auto"
          >
            <span>Open Hack2Skill</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      {/* Direct Dashboard Access */}
      <form
        action={confirmHack2SkillRegistration}
        className="mt-5 border-t border-[#ebe4dc] pt-5 sm:mt-6 sm:pt-6"
      >
        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[#e3dbd0] bg-[#faf7f2] p-4 text-sm leading-relaxed text-[#1b053e] transition-colors hover:border-[#c7a6f3]">
          <input
            type="checkbox"
            name="hack2skill_confirmed"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-[#6828a2]"
          />
          <span>
            I have registered (or plan to register) on Hack2Skill for{" "}
            <strong className="font-semibold">
              PromptWars × GenXCode TakeOff
            </strong>
            .
          </span>
        </label>

        <div className="mt-5 flex flex-col-reverse items-center justify-between gap-3 sm:mt-6 sm:flex-row">
          <p className="text-xs text-[#6d627a]">
            Your QR entry pass, problem statements, and submission portal are
            ready.
          </p>

          <SubmitDashboardButton isChecked={isChecked} />
        </div>
      </form>
    </section>
  );
}