import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck2,
  CheckCircle2,
  Flame,
  LockKeyhole,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Logo } from "@/components/site/logo";
import { UserButton } from "@/lib/auth/gates";
import { authClient, authEnabled, GROK_PROVIDERS, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  getGymLeaderboard,
  getMyGymAttendance,
  markMyGymAttendance,
} from "@/lib/gym/attendance-api";
import { GYM_TIME_ZONE } from "@/lib/gym/attendance";
import { ownerExists } from "@/lib/gym/public-api";

export const Route = createFileRoute("/attendance")({
  component: AttendancePage,
});

type Attendance = Awaited<ReturnType<typeof getMyGymAttendance>>;
type Leaderboard = Awaited<ReturnType<typeof getGymLeaderboard>>;

function AttendancePage() {
  const { user, isPending } = useCurrentUserState();
  const [ownerReady, setOwnerReady] = useState<boolean | null>(null);
  const [attendance, setAttendance] = useState<Attendance | null>(null);
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ownerError, setOwnerError] = useState("");
  const [authMode, setAuthMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    let live = true;
    ownerExists()
      .then(({ exists }) => {
        if (live) setOwnerReady(exists);
      })
      .catch((caught) => {
        if (live) setOwnerError(caught instanceof Error ? caught.message : "Could not check member access.");
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (isPending || !user || !authEnabled) return;
    let live = true;
    setError("");
    Promise.all([getMyGymAttendance(), getGymLeaderboard()])
      .then(([result, rankings]) => {
        if (live) {
          setAttendance(result);
          setLeaderboard(rankings);
        }
      })
      .catch((caught) => {
        if (live) setError(caught instanceof Error ? caught.message : "Could not load attendance.");
      });
    return () => {
      live = false;
    };
  }, [isPending, user]);

  async function checkIn() {
    setBusy(true);
    setError("");
    try {
      const result = await markMyGymAttendance();
      setAttendance(result);
      try {
        setLeaderboard(await getGymLeaderboard());
      } catch (caught) {
        const detail = caught instanceof Error ? ` ${caught.message}` : "";
        setError(`Attendance was recorded, but the leaderboard could not refresh.${detail}`);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not record attendance.");
    } finally {
      setBusy(false);
    }
  }

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (password.length < 8) throw new Error("Password must be at least 8 characters.");
      if (authMode === "sign-up" && name.trim().length < 2) {
        throw new Error("Enter your name.");
      }
      const result =
        authMode === "sign-up"
          ? await authClient.signUp.email({
              name: name.trim(),
              email: email.trim(),
              password,
              callbackURL: "/attendance",
            })
          : await authClient.signIn.email({
              email: email.trim(),
              password,
              callbackURL: "/attendance",
            });
      if (result.error) {
        throw new Error(
          result.error.message ??
            (authMode === "sign-up" ? "Could not create the account." : "Sign-in failed."),
        );
      }
      window.location.href = "/attendance";
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Account access failed.");
      setBusy(false);
    }
  }

  const ready = ownerReady === true;

  return (
    <main className="min-h-screen bg-ink text-fg">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8">
        <Logo />
        <div className="flex items-center gap-4">
          {user ? <UserButton /> : null}
          <Link to="/" className="text-sm font-semibold text-muted hover:text-lime">Website</Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-xs font-semibold tracking-brand text-lime">IMPACT MEMBER CLUB</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-5xl">
          Every day counts.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Check in once each open day, build your streak, and keep showing up. Sundays are rest days.
        </p>

        {!authEnabled ? (
          <section className="mt-8 border border-line bg-graphite p-5 sm:p-7">
            <LockKeyhole className="size-6 text-lime" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-extrabold uppercase italic">Member sign-in is unavailable</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Account sign-in is required for attendance. It is enabled for the live member portal.
            </p>
          </section>
        ) : ownerError ? (
          <p className="mt-8 text-sm text-danger" role="alert">{ownerError}</p>
        ) : isPending || ownerReady === null ? (
          <p className="mt-8 text-sm text-muted">Preparing your member check-in…</p>
        ) : !ready ? (
          <section className="mt-8 border border-line bg-graphite p-5 sm:p-7">
            <ShieldCheck className="size-6 text-lime" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-extrabold uppercase italic">Owner setup needed</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The gym owner needs to set up the owner desk before member accounts can be activated.
            </p>
            <Link to="/login" search={{ next: "/admin" }} className="pill pill-solid mt-5">
              Owner access
            </Link>
          </section>
        ) : !user ? (
          <section className="mt-8 grid gap-6 border border-line bg-graphite p-5 sm:p-7 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-brand text-lime">MEMBER ACCOUNT</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold uppercase italic">
                {authMode === "sign-up" ? "Join the community." : "Welcome back."}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Create an account to explore the site. The owner must activate your gym membership
                before you can check in or appear on the streak leaderboard.
              </p>
              <div className="mt-5 grid gap-3">
                {GROK_PROVIDERS.map((provider) => (
                  <button
                    key={provider.providerId}
                    type="button"
                    className="pill pill-ghost w-full"
                    onClick={() => {
                      setError("");
                      void signIn(provider.providerId, { callbackURL: "/attendance" }).catch((caught) =>
                        setError(caught instanceof Error ? caught.message : "Sign-in failed."),
                      );
                    }}
                  >
                    Continue with {provider.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-center text-xs font-semibold tracking-brand text-muted">OR EMAIL</p>
              <form onSubmit={(event) => void submitEmail(event)} className="grid gap-3">
                {authMode === "sign-up" ? (
                  <label>
                    <span className="field-label">Your name</span>
                    <input
                      className="admin-input"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      minLength={2}
                      maxLength={80}
                      required
                    />
                  </label>
                ) : null}
                <label>
                  <span className="field-label">Email</span>
                  <input
                    className="admin-input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>
                <label>
                  <span className="field-label">Password (minimum 8 characters)</span>
                  <input
                    className="admin-input"
                    type="password"
                    autoComplete={authMode === "sign-up" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
                <button type="submit" className="pill pill-solid w-full" disabled={busy}>
                  {busy
                    ? "Please wait…"
                    : authMode === "sign-up"
                      ? "Create account"
                      : "Sign in"}
                </button>
              </form>
              <button
                type="button"
                className="mt-4 text-sm font-semibold text-lime"
                onClick={() => {
                  setAuthMode((mode) => (mode === "sign-up" ? "sign-in" : "sign-up"));
                  setError("");
                }}
              >
                {authMode === "sign-up"
                  ? "Already registered? Sign in"
                  : "New here? Create an account"}
              </button>
            </div>
          </section>
        ) : error && !attendance ? (
          <p className="mt-8 text-sm text-danger" role="alert">{error}</p>
        ) : !attendance ? (
          <p className="mt-8 text-sm text-muted">Loading attendance…</p>
        ) : attendance.status === "not_enrolled" ? (
          <section className="mt-8 border border-line bg-graphite p-5 sm:p-7">
            <ShieldCheck className="size-6 text-lime" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-extrabold uppercase italic">Account active · Gym approval pending</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              You can explore the website now. Ask the gym owner to verify your account and assign
              your membership in the Members section to unlock check-ins and streaks.
            </p>
          </section>
        ) : attendance.status === "inactive" ? (
          <section className="mt-8 border border-line bg-graphite p-5 sm:p-7">
            <h2 className="font-display text-2xl font-extrabold uppercase italic">Membership paused</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Your attendance history is kept, but check-in is paused. Please contact the gym owner to reactivate your membership.
            </p>
          </section>
        ) : (
          <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <article className="border border-line bg-graphite p-5 sm:p-7">
              <p className="text-xs font-semibold tracking-brand text-muted">WELCOME BACK</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase italic">{attendance.name}</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="border border-line bg-ink p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                    <Flame className="size-4 text-lime" aria-hidden="true" />
                    Current streak
                  </p>
                  <p className="mt-2 font-display text-5xl font-extrabold text-lime">{attendance.streak}</p>
                  <p className="mt-1 text-xs text-muted">consecutive open days · Sundays skipped</p>
                </div>
                <div className="border border-line bg-ink p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                    <CalendarCheck2 className="size-4 text-lime" aria-hidden="true" />
                    Total check-ins
                  </p>
                  <p className="mt-2 font-display text-5xl font-extrabold">{attendance.totalCheckIns}</p>
                  <p className="mt-1 text-xs text-muted">since {formatGymDate(attendance.joinedOn)}</p>
                </div>
              </div>
              <div className="mt-5 border-t border-line pt-5">
                <p className="text-xs font-semibold tracking-brand text-muted">TODAY · {formatGymDate(attendance.today)}</p>
                {attendance.checkedInToday ? (
                  <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-lime">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                    You are checked in for today. See you at the gym!
                  </p>
                ) : attendance.canCheckIn ? (
                  <button type="button" className="pill pill-solid mt-4 w-full sm:w-auto" disabled={busy} onClick={() => void checkIn()}>
                    {busy ? "Recording…" : "Mark today’s attendance"}
                  </button>
                ) : (
                  <p className="mt-4 text-sm text-muted">Sunday is a rest day. Attendance resumes tomorrow.</p>
                )}
              </div>
              {error ? <p className="mt-4 text-sm text-danger" role="alert">{error}</p> : null}
            </article>

            <article className="border border-line bg-graphite p-5 sm:p-7">
              <h2 className="font-display text-xl font-extrabold uppercase italic">Recent gym days</h2>
              <p className="mt-1 text-xs text-muted">A missed open day resets your streak.</p>
              <ul className="mt-4 divide-y divide-line">
                {attendance.recentDays.map((day) => (
                  <li key={day.date} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span>{formatGymDate(day.date)}</span>
                    <span className={day.status === "attended" ? "flex items-center gap-1.5 text-lime" : "text-muted"}>
                      {day.status === "attended" ? <CheckCircle2 className="size-4" aria-hidden="true" /> : null}
                      {day.status === "attended" ? "Checked in" : day.status === "pending" ? "Pending" : "Missed"}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        )}

        {authEnabled && user && ready ? (
          <section className="mt-6 border border-line bg-graphite p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-brand text-lime">SHOW UP. MOVE UP.</p>
                <h2 className="mt-2 flex items-center gap-2 font-display text-2xl font-extrabold uppercase italic">
                  <Trophy className="size-6 text-lime" aria-hidden="true" />
                  Streak leaderboard
                </h2>
              </div>
              <p className="text-xs text-muted">Current streak first · ties by this month’s check-ins</p>
            </div>
            {leaderboard === null ? (
              <p className="mt-5 text-sm text-muted">Loading leaderboard…</p>
            ) : leaderboard.length === 0 ? (
              <p className="mt-5 text-sm text-muted">No active gym members on the board yet.</p>
            ) : (
              <ol className="mt-5 divide-y divide-line border-y border-line">
                {leaderboard.map((entry) => (
                  <li
                    key={`${entry.rank}-${entry.name}`}
                    className={entry.isCurrentUser ? "flex flex-wrap items-center justify-between gap-3 bg-ink px-3 py-3" : "flex flex-wrap items-center justify-between gap-3 px-3 py-3"}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center border border-line font-display font-bold text-lime">
                        {entry.rank}
                      </span>
                      <span className="truncate font-semibold">
                        {entry.name}{entry.isCurrentUser ? " · You" : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1.5 font-bold text-lime">
                        <Flame className="size-4" aria-hidden="true" />
                        {entry.streak}
                      </span>
                      <span className="text-muted">{entry.monthCheckIns} this month</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}

function formatGymDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: GYM_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1, 6)));
}
