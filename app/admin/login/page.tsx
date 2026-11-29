import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminSignIn } from "@/app/admin/login/actions";
import { PendingSubmitButton } from "@/components/pending-submit-button";
import { PasswordField } from "@/components/password-field";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  missing: "Enter both your email and password.",
  invalid: "That email and password don’t match. Check them and try again.",
  "not-admin":
    "This account can’t open the admin panel. Ask an existing admin to grant access.",
};

const inputClass =
  "mt-1.5 block h-12 w-full rounded-lg border border-[#d9cfe6] bg-white px-3.5 text-base text-[#1b053e] placeholder:text-[#a79bb8] outline-none transition-colors focus:border-[#5f2295] focus:ring-2 focus:ring-[#5f2295]/20";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "admin") {
      redirect("/admin");
    }
  }

  const { error } = await searchParams;
  const errorMessage = error
    ? (ERROR_MESSAGES[error] ?? "Something went wrong. Try signing in again.")
    : null;

  return (
    <main className="flex min-h-dvh flex-col bg-[#f9f6f1] text-[#1b053e] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Top bar: just the wordmark, like a real product */}
      <header className="px-5 pt-6 sm:px-8 sm:pt-8">
        <Link
          href="/"
          className="inline-block rounded text-lg font-bold tracking-tight text-[#1b053e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5f2295]"
        >
          GenXCode
        </Link>
      </header>

      <div className="flex flex-1 items-start px-5 pb-10 pt-10 sm:items-center sm:justify-center sm:px-8 sm:pt-6">
        {/* Flat on mobile (no card-in-a-page), bordered panel from sm up */}
        <section className="w-full max-w-sm sm:rounded-2xl sm:border sm:border-[#e3dbd0] sm:bg-white sm:p-8">
          <h1 className="editorial text-3xl font-bold leading-tight tracking-tight sm:text-[2rem]">
            Admin sign in
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-[#5c4f6e]">
            Use the email and password your team set up for you.
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-5 rounded-lg border-l-4 border-[#be123c] bg-[#fff1f2] px-3.5 py-3 text-sm leading-5 text-[#9f1239]"
            >
              {errorMessage}
            </p>
          )}

          <form action={adminSignIn} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="text-sm font-semibold text-[#3b2a52]"
              >
                Email
              </label>
              <input
                id="email"
                required
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={error ? true : undefined}
                className={inputClass}
                placeholder="you@genxcode.in"
              />
            </div>

            <PasswordField id="password" name="password" className={inputClass} />

            <PendingSubmitButton
              pendingLabel="Signing in…"
              className="h-12 w-full rounded-lg bg-[#5f2295] px-6 text-base font-semibold text-white transition-colors hover:bg-[#531d83] active:bg-[#471870] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5f2295]"
            >
              Sign in
            </PendingSubmitButton>
          </form>

          <p className="mt-8 text-sm text-[#5c4f6e]">
            Not an admin?{" "}
            <Link
              href="/volunteer/login"
              className="inline-block py-2 font-semibold text-[#5f2295] underline underline-offset-4 hover:text-[#1b053e]"
            >
              Volunteer login
            </Link>{" "}
            or{" "}
            <Link
              href="/login"
              className="inline-block py-2 font-semibold text-[#5f2295] underline underline-offset-4 hover:text-[#1b053e]"
            >
              Participant login
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
