import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarCog,
  ExternalLink,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Lock,
  LogOut,
  SlidersHorizontal,
  Unlock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/dashboard/actions";
import { Navbar } from "@/components/navbar";
import { PendingSubmitButton } from "@/components/pending-submit-button";
import { formatStaffIdentifier } from "@/lib/format-staff-identifier";
import {
  ADMIN_FIELD_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
} from "@/components/admin/admin-styles";
import { AdminMobileNav } from "@/components/admin/admin-nav-and-sync";
import { FlashToast } from "@/components/admin/flash-toast";
import { BackToTopButton } from "@/components/admin/back-to-top-button";
import { reviewSubmission, updateSubmissionWindow } from "./actions";

export const dynamic = "force-dynamic";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending review" },
  { value: "under_review", label: "Under review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "rejected", label: "Not selected" },
  { value: "winner", label: "Winner" },
] as const;

const STATUS_BADGE_STYLES: Record<string, string> = {
  pending: "border-[#e3dbd0] bg-[#faf7f2] text-[#5e536b]",
  under_review: "border-[#dfcdf5] bg-[#f6f0fd] text-[#6828a2]",
  shortlisted: "border-[#bfe6c9] bg-[#eefaf1] text-[#1b7a37]",
  rejected: "border-[#f5c2c7] bg-[#fff1f2] text-[#be123c]",
  winner: "border-[#d8b4fe] bg-[#1b053e] text-[#f9f6f1]",
};

const SAVED_MESSAGES: Record<string, string> = {
  window: "Submission window settings updated.",
  review: "Project review and score saved.",
};

const ERROR_MESSAGES: Record<string, string> = {
  window:
    "Could not update the submission window. Check the closing date and retry.",
  review: "Could not save the project review. Check the score and retry.",
};

function isSubmissionWindowOpen(
  isOpenFlag: boolean | null | undefined,
  closesAtIso: string | null | undefined
): boolean {
  if (!isOpenFlag) return false;
  if (!closesAtIso) return true;
  const closesAtMs = new Date(closesAtIso).getTime();
  if (Number.isNaN(closesAtMs)) return true;
  return closesAtMs > Date.now();
}

function formatIstInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Date(parsed.getTime() + 330 * 60000).toISOString().slice(0, 16);
}

function formatSubmittedAtIst(iso: string | null | undefined): string {
  if (!iso) return "Timestamp unavailable";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Timestamp unavailable";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(parsed)
    .replace(",", "");
}

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/");

  const [{ data: windowSettings }, { data: submissions }, params] =
    await Promise.all([
      supabase
        .from("project_submission_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("project_submissions")
        .select("*")
        .order("submitted_at", { ascending: false }),
      searchParams,
    ]);

  const rows = submissions ?? [];
  const registrationIds = [
    ...new Set(rows.map((s) => s.registration_id).filter(Boolean)),
  ];
  const problemIds = [
    ...new Set(rows.map((s) => s.problem_statement_id).filter(Boolean)),
  ];

  const [{ data: registrations }, { data: problems }, signedResults] =
    await Promise.all([
      registrationIds.length
        ? supabase
            .from("registrations")
            .select("id,name,email,application_number")
            .in("id", registrationIds)
        : Promise.resolve({ data: [] }),
      problemIds.length
        ? supabase
            .from("problem_statements")
            .select("id,title,domain")
            .in("id", problemIds)
        : Promise.resolve({ data: [] }),
      Promise.all(
        rows.map((s) =>
          s.presentation_path
            ? supabase.storage
                .from("project-presentations")
                .createSignedUrl(s.presentation_path, 600)
            : Promise.resolve({ data: null })
        )
      ),
    ]);

  const registrationMap = new Map(
    (registrations ?? []).map((r) => [r.id, r])
  );
  const problemMap = new Map((problems ?? []).map((p) => [p.id, p]));

  const closeValue = formatIstInputValue(windowSettings?.closes_at);
  const effectiveOpen = isSubmissionWindowOpen(
    windowSettings?.is_open,
    windowSettings?.closes_at
  );

  const counts = {
    total: rows.length,
    pending: rows.filter(
      (s) => s.status === "pending" || s.status === "under_review"
    ).length,
    shortlisted: rows.filter((s) => s.status === "shortlisted").length,
    winners: rows.filter((s) => s.status === "winner").length,
  };

  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "Organizer";
  const staffCode = formatStaffIdentifier(profile?.full_name);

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
      <Navbar>
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1b053e] transition-colors hover:bg-[#f2eafb]"
          >
            <CalendarCog size={14} className="text-[#6828a2]" />
            <span>Event setup</span>
          </Link>

          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1b053e] transition-colors hover:bg-[#f2eafb]"
          >
            <SlidersHorizontal size={14} className="text-[#6828a2]" />
            <span>Operations</span>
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
        <header className="border-b border-[#e8e0d8] pb-4 sm:pb-6">
          <p className="editorial text-[15px] italic text-[#6828a2] sm:text-base">
            Take Off With GenXCode
          </p>

          <h1 className="editorial mt-1 text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#1b053e] sm:mt-2 sm:text-5xl">
            Project submissions
          </h1>

          <p className="mt-1 truncate font-mono text-xs text-[#5e536b]">
            Signed in as {firstName} · {staffCode}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-[#524661] sm:hidden">
            Manage submission window and review student builds.
          </p>
          <p className="mt-3 hidden max-w-2xl text-[15px] leading-relaxed text-[#524661] sm:block">
            Control the submission portal window, inspect repositories and pitch
            decks, and score solo hackathon projects.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-4">
            <a
              href="#submission-list"
              className="flex min-h-14 flex-col justify-center rounded-2xl border border-[#e3dbd0] bg-white p-3.5 shadow-[0_6px_22px_rgba(27,5,62,0.025)] transition-colors hover:border-[#6828a2] sm:p-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                Total received
              </span>
              <span className="editorial mt-1 text-2xl font-bold tabular-nums text-[#1b053e] sm:mt-1.5 sm:text-3xl">
                {counts.total}
              </span>
            </a>

            <a
              href="#submission-list"
              className="flex min-h-14 flex-col justify-center rounded-2xl border border-[#e3dbd0] bg-white p-3.5 shadow-[0_6px_22px_rgba(27,5,62,0.025)] transition-colors hover:border-[#6828a2] sm:p-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                In review queue
              </span>
              <span className="editorial mt-1 text-2xl font-bold tabular-nums text-[#6828a2] sm:mt-1.5 sm:text-3xl">
                {counts.pending}
              </span>
            </a>

            <a
              href="#submission-list"
              className="flex min-h-14 flex-col justify-center rounded-2xl border border-[#e3dbd0] bg-white p-3.5 shadow-[0_6px_22px_rgba(27,5,62,0.025)] transition-colors hover:border-[#6828a2] sm:p-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                Shortlisted
              </span>
              <span className="editorial mt-1 text-2xl font-bold tabular-nums text-[#1b7a37] sm:mt-1.5 sm:text-3xl">
                {counts.shortlisted}
              </span>
            </a>

            <a
              href="#submission-list"
              className="flex min-h-14 flex-col justify-center rounded-2xl border border-[#e3dbd0] bg-white p-3.5 shadow-[0_6px_22px_rgba(27,5,62,0.025)] transition-colors hover:border-[#6828a2] sm:p-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#6d627a]">
                Winners
              </span>
              <span className="editorial mt-1 text-2xl font-bold tabular-nums text-[#1b053e] sm:mt-1.5 sm:text-3xl">
                {counts.winners}
              </span>
            </a>
          </div>
        </header>

        <section
          id="submission-window"
          className="mt-6 scroll-mt-24 overflow-hidden rounded-2xl border border-[#e3dbd0] bg-white shadow-[0_8px_28px_rgba(27,5,62,0.03)] sm:mt-8 sm:scroll-mt-32"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ebe4dc] bg-[#fdfcfa] px-4 py-4 sm:px-7 sm:py-5">
            <div className="flex items-center gap-3.5">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl border ${
                  effectiveOpen
                    ? "border-[#bfe6c9] bg-[#eefaf1] text-[#1b7a37]"
                    : "border-[#dfcdf5] bg-[#f6f0fd] text-[#6828a2]"
                }`}
              >
                {effectiveOpen ? <Unlock size={20} /> : <Lock size={20} />}
              </span>
              <div>
                <p className="editorial text-sm italic text-[#6828a2]">
                  Portal Access Control
                </p>
                <h2 className="editorial text-xl font-bold text-[#1b053e] sm:text-2xl">
                  {effectiveOpen
                    ? "Submissions are currently open"
                    : "Submissions are locked"}
                </h2>
              </div>
            </div>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                effectiveOpen
                  ? "border-[#bfe6c9] bg-[#eefaf1] text-[#1b7a37]"
                  : "border-[#e3dbd0] bg-[#faf7f2] text-[#6d627a]"
              }`}
            >
              {effectiveOpen ? "Live" : "Closed"}
            </span>
          </div>

          <div className="p-4 sm:p-7">
            <form
              key={`window-${effectiveOpen}-${closeValue}`}
              action={updateSubmissionWindow}
              className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            >
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#e3dbd0] bg-[#faf7f2] px-4 py-3 text-sm font-semibold text-[#1b053e] transition-colors hover:border-[#c7a6f3]">
                <input
                  type="checkbox"
                  name="is_open"
                  defaultChecked={effectiveOpen}
                  className="size-4 accent-[#6828a2]"
                />
                <span>Accept project submissions</span>
              </label>

              <div>
                <label htmlFor="closes_at" className={ADMIN_LABEL_CLASS}>
                  Optional closing date &amp; time (IST)
                </label>
                <input
                  id="closes_at"
                  type="datetime-local"
                  name="closes_at"
                  defaultValue={closeValue}
                  className={`${ADMIN_FIELD_CLASS} min-h-11 text-base sm:text-sm`}
                />
              </div>

              <PendingSubmitButton
                pendingLabel="Saving window…"
                className={`${ADMIN_PRIMARY_BTN} min-h-11 w-full justify-center text-sm sm:w-auto`}
              >
                Save window
              </PendingSubmitButton>
            </form>

            <p className="mt-3 text-xs leading-relaxed text-[#6d627a]">
              The portal stays closed by default. Once a scheduled deadline
              passes, new uploads lock automatically until reopened here.
            </p>
          </div>
        </section>

        <section
          id="submission-list"
          className="mt-6 scroll-mt-24 space-y-4 sm:mt-8 sm:scroll-mt-32 sm:space-y-5"
        >
          {rows.map((s, index) => {
            const reg = registrationMap.get(s.registration_id);
            const problem = problemMap.get(s.problem_statement_id);
            const signedUrl = signedResults[index]?.data?.signedUrl;
            const badgeStyle =
              STATUS_BADGE_STYLES[s.status] ?? STATUS_BADGE_STYLES.pending;
            const statusLabel =
              STATUS_OPTIONS.find((opt) => opt.value === s.status)?.label ??
              String(s.status || "pending").replaceAll("_", " ");

            return (
              <article
                key={s.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-[#e3dbd0] bg-white shadow-[0_8px_28px_rgba(27,5,62,0.03)]"
              >
                <div className="p-4 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6d627a]">
                        <span className="font-mono font-semibold text-[#6828a2]">
                          {reg?.application_number ?? "APPLICATION"}
                        </span>
                        <span>·</span>
                        <span>
                          Submitted {formatSubmittedAtIst(s.submitted_at)} IST
                        </span>
                      </div>

                      <h2 className="editorial mt-1.5 break-words text-xl font-bold text-[#1b053e] sm:text-2xl">
                        {s.project_title || "Untitled project"}
                      </h2>

                      <p className="mt-1 break-words text-xs text-[#5c4f6e] sm:text-sm">
                        <strong className="font-semibold text-[#1b053e]">
                          {reg?.name ?? "Participant"}
                        </strong>
                        {reg?.email ? ` · ${reg.email}` : ""}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${badgeStyle}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#ebe4dc] bg-[#faf7f2] px-4 py-2.5 text-xs sm:text-sm">
                    <span className="font-bold uppercase tracking-wider text-[#6d627a]">
                      Track:{" "}
                    </span>
                    <span className="font-semibold text-[#1b053e]">
                      {problem?.title ?? "Track unavailable"}
                    </span>
                    {problem?.domain ? (
                      <span className="text-[#6d627a]"> · {problem.domain}</span>
                    ) : null}
                  </div>

                  {s.description && (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#6d627a]">
                        Project summary
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#3d2b54]">
                        {s.description}
                      </p>
                    </div>
                  )}

                  {s.solution_features && (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#6d627a]">
                        Key features &amp; architecture
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#524661]">
                        {s.solution_features}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    {s.github_url && (
                      <a
                        className={`${ADMIN_SECONDARY_BTN} min-h-11 inline-flex items-center gap-1.5`}
                        href={s.github_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FolderGit2 size={14} className="text-[#6828a2]" />
                        <span>GitHub repository</span>
                        <ExternalLink size={13} className="text-[#6828a2]" />
                      </a>
                    )}

                    {s.production_url && (
                      <a
                        className={`${ADMIN_SECONDARY_BTN} min-h-11 inline-flex items-center gap-1.5`}
                        href={s.production_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Live demo</span>
                        <ExternalLink size={13} className="text-[#6828a2]" />
                      </a>
                    )}

                    {signedUrl && (
                      <a
                        className={`${ADMIN_SECONDARY_BTN} min-h-11 inline-flex items-center gap-1.5`}
                        href={signedUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FileText size={14} className="text-[#6828a2]" />
                        <span>Presentation deck</span>
                      </a>
                    )}
                  </div>

                  <form
                    key={`review-${s.id}-${s.status}-${s.score ?? ""}`}
                    action={reviewSubmission}
                    className="mt-6 grid gap-4 rounded-xl border border-[#ebe4dc] bg-[#faf7f2] p-4 sm:grid-cols-2 sm:p-5"
                  >
                    <input type="hidden" name="id" value={s.id} />

                    <div>
                      <label
                        htmlFor={`status-${s.id}`}
                        className={ADMIN_LABEL_CLASS}
                      >
                        Review decision
                      </label>
                      <select
                        id={`status-${s.id}`}
                        name="status"
                        defaultValue={s.status}
                        className={`${ADMIN_FIELD_CLASS} min-h-11 text-base sm:text-sm`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`score-${s.id}`}
                        className={ADMIN_LABEL_CLASS}
                      >
                        Judge score (0 – 100)
                      </label>
                      <input
                        id={`score-${s.id}`}
                        name="score"
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="100"
                        step="0.01"
                        placeholder="e.g. 86.5"
                        defaultValue={s.score ?? ""}
                        className={`${ADMIN_FIELD_CLASS} min-h-11 text-base sm:text-sm`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`remarks-${s.id}`}
                        className={ADMIN_LABEL_CLASS}
                      >
                        Private judge remarks
                      </label>
                      <textarea
                        id={`remarks-${s.id}`}
                        name="judge_remarks"
                        rows={2}
                        placeholder="Internal evaluation notes (not visible to participants)…"
                        defaultValue={s.judge_remarks ?? ""}
                        className={`${ADMIN_FIELD_CLASS} text-base sm:text-sm`}
                      />
                    </div>

                    <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-[#6d627a]">
                        {typeof s.score === "number"
                          ? `Current score: ${s.score} / 100`
                          : "Unscored"}
                      </span>

                      <PendingSubmitButton
                        pendingLabel="Saving review…"
                        className={`${ADMIN_PRIMARY_BTN} min-h-11 w-full justify-center text-sm sm:w-auto`}
                      >
                        Save review
                      </PendingSubmitButton>
                    </div>
                  </form>
                </div>
              </article>
            );
          })}

          {rows.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#dcd0ec] bg-white p-8 text-center sm:p-12">
              <p className="editorial text-xl font-bold text-[#1b053e]">
                No project submissions yet
              </p>
              <p className="mt-1.5 text-sm text-[#6d627a]">
                The submission portal is currently{" "}
                <strong className="font-semibold text-[#1b053e]">
                  {effectiveOpen ? "open" : "closed"}
                </strong>
                . Submitted projects will appear here automatically.
              </p>
            </div>
          )}
        </section>
      </div>

      {params.saved && (
        <FlashToast
          key={`saved-${params.saved}`}
          type="success"
          message={SAVED_MESSAGES[params.saved] ?? "Changes saved successfully."}
        />
      )}

      {params.error && (
        <FlashToast
          key={`error-${params.error}`}
          type="error"
          message={
            ERROR_MESSAGES[params.error] ??
            "Could not save changes. Check the fields and try again."
          }
        />
      )}

      <BackToTopButton />
    </main>
  );
}