import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FolderGit2,
  LayoutDashboard,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/dashboard/actions";
import { Navbar } from "@/components/navbar";
import { PendingSubmitButton } from "@/components/pending-submit-button";
import { formatStaffIdentifier } from "@/lib/format-staff-identifier";
import { ScheduleSettingsSection } from "@/components/admin/schedule-settings-section";
import { EventDetailsSection } from "@/components/admin/event-details-section";
import { ProblemStatementsSection } from "@/components/admin/problem-statements-section";
import {
  AdminLiveSync,
  AdminMobileNav,
} from "@/components/admin/admin-nav-and-sync";
import { FlashToast } from "@/components/admin/flash-toast";
import {
  SetupAccordion,
  type SetupSectionKey,
} from "@/components/admin/setup-accordion";
import { BackToTopButton } from "@/components/admin/back-to-top-button";

export const dynamic = "force-dynamic";

const SAVED_MESSAGES: Record<string, string> = {
  "day-count": "Event duration updated.",
  "event-detail": "Schedule session saved.",
  "whatsapp-channel": "WhatsApp channel link updated.",
  "event-delete": "Schedule session removed.",
  problem: "Problem statement saved.",
  "problem-delete": "Problem statement removed.",
};

const ERROR_MESSAGES: Record<string, string> = {
  "days-in-use":
    "Cannot reduce day count while sessions exist on later days. Move or delete those sessions first.",
  "day-count": "Select a valid number of event days.",
  "whatsapp-channel":
    "Enter a valid WhatsApp Channel URL starting with https://whatsapp.com/channel/.",
  "event-detail": "Check the session title and selected day, then retry.",
  "event-delete": "Could not remove this session. Please retry.",
  "problem-in-use":
    "Participants have already selected this track. Unpublish it instead of deleting.",
  "problem-delete": "Could not delete this problem statement.",
  problem: "Check the required fields on the problem statement.",
};

function getInitialOpenSection(saved?: string): SetupSectionKey {
  if (saved === "event-detail" || saved === "event-delete") return "sessions";
  if (saved === "problem" || saved === "problem-delete") return "tracks";
  return "schedule";
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Redirect unauthenticated users to the dedicated admin login page.
  if (error || !user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/");

  const [
    { data: scheduleSettings },
    { data: events },
    { data: problems },
    params,
  ] = await Promise.all([
    supabase
      .from("event_schedule_settings")
      .select("day_count,whatsapp_channel_url")
      .eq("id", 1)
      .maybeSingle(),

    supabase
      .from("event_details")
      .select(
        "id,day_number,title,venue,timing,pre_instructions,is_published,created_at"
      )
      .order("day_number")
      .order("created_at"),

    supabase
      .from("problem_statements")
      .select(
        "id,title,summary,domain,difficulty,max_slots,filled_slots,display_order,is_active,name,email,phone"
      )
      .order("display_order"),

    searchParams,
  ]);

  const dayCount = scheduleSettings?.day_count ?? 1;
  const sessionList = events ?? [];
  const problemList = problems ?? [];

  const liveSessionsCount = sessionList.filter(
    (e) => e.is_published
  ).length;
  const draftSessionsCount = sessionList.length - liveSessionsCount;

  const activeTracksCount = problemList.filter(
    (p) => p.is_active
  ).length;
  const hiddenTracksCount = problemList.length - activeTracksCount;

  const maxOccupiedDay = sessionList.reduce(
    (max, item) => Math.max(max, item.day_number || 1),
    1
  );

  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "Organizer";

  const staffCode = formatStaffIdentifier(profile?.full_name);

  const hasWhatsApp = Boolean(
    scheduleSettings?.whatsapp_channel_url?.trim()
  );

  const scheduleSummary = `${dayCount} ${dayCount === 1 ? "day" : "days"} · ${
    hasWhatsApp ? "WhatsApp linked" : "No WhatsApp link"
  }`;

  const sessionsSummary = `${liveSessionsCount} live${
    draftSessionsCount > 0
      ? `, ${draftSessionsCount} ${draftSessionsCount === 1 ? "draft" : "drafts"}`
      : ""
  }`;

  const tracksSummary = `${activeTracksCount} active${
    hiddenTracksCount > 0 ? `, ${hiddenTracksCount} hidden` : ""
  }`;

  const signOutControl = (
    <form action={signOut}>
      <PendingSubmitButton
        pendingLabel="Signing out…"
        className="group/signout min-h-11 !transition-colors !duration-100 hover:!border-[#f5c2c7] hover:!from-[#fff8f8] hover:!via-[#fff1f2] hover:!to-[#ffe4e6] hover:!text-[#be123c] hover:!shadow-[0_4px_14px_rgba(225,29,72,0.12)] active:!scale-[0.98] active:!border-[#fda4af] active:!from-[#fff1f2] active:!via-[#ffe4e6] active:!to-[#fecdd3] active:!text-[#9f1239]"
      >
        <LogOut
          size={14}
          className="text-[#6828a2] transition-colors duration-100 group-hover/signout:text-[#e11d48] group-active/signout:text-[#be123c]"
        />
        <span>Sign out</span>
      </PendingSubmitButton>
    </form>
  );

  return (
    <main className="min-h-screen bg-[#f9f6f1] text-[#1b053e]">
      <AdminLiveSync />

      {/* Universal Floating Navbar with Mobile Menu */}
      <Navbar>
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1b053e] transition-colors hover:bg-[#f2eafb]"
          >
            <SlidersHorizontal size={14} className="text-[#6828a2]" />
            <span>Operations</span>
          </Link>

          <Link
            href="/admin/submissions"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1b053e] transition-colors hover:bg-[#f2eafb]"
          >
            <FolderGit2 size={14} className="text-[#6828a2]" />
            <span>Submissions</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1b053e] transition-colors hover:bg-[#f2eafb]"
          >
            <LayoutDashboard size={14} className="text-[#6828a2]" />
            <span>Dashboard</span>
          </Link>

          {signOutControl}
        </div>

        <AdminMobileNav signOutSlot={signOutControl} />
      </Navbar>

      <div className="container-shell pb-24 pt-20 sm:pb-20 sm:pt-32">
        {/* Warm Editorial Header */}
        <header className="border-b border-[#e8e0d8] pb-4 sm:pb-6">
          <p className="editorial text-[15px] italic text-[#6828a2] sm:text-base">
            Take Off With GenXCode
          </p>

          <h1 className="editorial mt-1 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#1b053e] sm:mt-2 sm:text-5xl">
            Event setup &amp; program
          </h1>

          <p className="mt-1 truncate font-mono text-xs text-[#5e536b]">
            Signed in as {firstName} · {staffCode}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-[#524661] sm:hidden">
            Manage event days, daily sessions, WhatsApp link, and tracks.
          </p>
          <p className="mt-3 hidden max-w-2xl text-[15px] leading-relaxed text-[#524661] sm:block">
            Configure how many days the event runs, publish daily sessions,
            update the WhatsApp announcement link, and manage problem tracks.
          </p>

          {/* Tappable Configuration Summary Cards (act as section anchors on phones & desktop) */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:max-w-xl sm:gap-3.5">
            <a
              href="#schedule"
              className="flex min-h-14 flex-col justify-center rounded-xl border border-[#e3dbd0] bg-white px-3 py-2 shadow-[0_4px_16px_rgba(27,5,62,0.02)] transition-colors hover:border-[#6828a2] sm:px-3.5 sm:py-2.5"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                Duration
              </span>
              <span className="editorial mt-0.5 text-lg font-bold tabular-nums text-[#1b053e] sm:text-xl">
                {dayCount} {dayCount === 1 ? "Day" : "Days"}
              </span>
            </a>

            <a
              href="#sessions"
              className="flex min-h-14 flex-col justify-center rounded-xl border border-[#e3dbd0] bg-white px-3 py-2 shadow-[0_4px_16px_rgba(27,5,62,0.02)] transition-colors hover:border-[#6828a2] sm:px-3.5 sm:py-2.5"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                <span>Sessions</span>
                {draftSessionsCount > 0 && (
                  <span
                    title={`${draftSessionsCount} draft${draftSessionsCount === 1 ? "" : "s"} not published`}
                    className="h-2 w-2 shrink-0 rounded-full bg-[#d97706]"
                  />
                )}
              </span>
              <span className="editorial mt-0.5 text-lg font-bold tabular-nums text-[#1b7a37] sm:text-xl">
                {liveSessionsCount}/{sessionList.length}
              </span>
            </a>

            <a
              href="#tracks"
              className="flex min-h-14 flex-col justify-center rounded-xl border border-[#e3dbd0] bg-white px-3 py-2 shadow-[0_4px_16px_rgba(27,5,62,0.02)] transition-colors hover:border-[#6828a2] sm:px-3.5 sm:py-2.5"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                Tracks
              </span>
              <span className="editorial mt-0.5 text-lg font-bold tabular-nums text-[#6828a2] sm:text-xl">
                {activeTracksCount}/{problemList.length}
              </span>
            </a>
          </div>

          {draftSessionsCount > 0 && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#92400e]">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#d97706]"
              />
              <span>
                {draftSessionsCount}{" "}
                {draftSessionsCount === 1
                  ? "draft session not published"
                  : "draft sessions not published"}
              </span>
            </p>
          )}
        </header>

        {/* Sticky Mobile Section Jump Bar */}
        <nav
          aria-label="Setup sections"
          className="sticky top-16 z-30 -mx-4 mb-4 overflow-x-auto border-b border-[#e8e0d8] bg-[#f9f6f1]/95 px-4 backdrop-blur sm:hidden"
        >
          <ul className="flex gap-2 py-2">
            {[
              ["#schedule", `Schedule (${dayCount}d)`],
              ["#sessions", `Sessions ${liveSessionsCount}/${sessionList.length}`],
              ["#tracks", `Tracks ${activeTracksCount}/${problemList.length}`],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex min-h-10 items-center whitespace-nowrap rounded-full border border-[#e3dbd0] bg-white px-4 text-sm font-semibold text-[#1b053e] active:border-[#6828a2]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Collapsible Management Sections (no section-wide key remounts) */}
        <div className="mt-4 sm:mt-6">
          <SetupAccordion
            defaultOpen={getInitialOpenSection(params.saved)}
            sections={[
              {
                id: "schedule",
                title: "Event duration & WhatsApp",
                summary: scheduleSummary,
                children: (
                  <ScheduleSettingsSection
                    dayCount={dayCount}
                    whatsappChannelUrl={
                      scheduleSettings?.whatsapp_channel_url ?? null
                    }
                    maxOccupiedDay={maxOccupiedDay}
                  />
                ),
              },
              {
                id: "sessions",
                title: "Schedule & daily sessions",
                summary: sessionsSummary,
                hasWarning: draftSessionsCount > 0,
                children: (
                  <EventDetailsSection
                    dayCount={dayCount}
                    events={sessionList}
                  />
                ),
              },
              {
                id: "tracks",
                title: "Problem statements & tracks",
                summary: tracksSummary,
                children: <ProblemStatementsSection problems={problemList} />,
              },
            ]}
          />
        </div>
      </div>

      {/* Fixed Bottom Toast Feedback (auto-strips ?saved= / ?error= from URL) */}
      {params.saved && (
        <FlashToast
          key={`saved-${params.saved}`}
          type="success"
          message={SAVED_MESSAGES[params.saved] ?? "Changes saved."}
        />
      )}

      {params.error && (
        <FlashToast
          key={`error-${params.error}`}
          type="error"
          message={
            ERROR_MESSAGES[params.error] ??
            "Check the form fields and try again."
          }
        />
      )}

      <BackToTopButton />
    </main>
  );
}