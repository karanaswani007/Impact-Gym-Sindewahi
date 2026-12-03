import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Flame, RefreshCw, UserRoundPlus, Users } from "lucide-react";
import {
  adminAddGymMember,
  adminGetGymMemberCalendar,
  adminListGymMemberAccounts,
  adminListGymMembers,
  adminSetGymMemberActive,
} from "@/lib/gym/admin-api";
import {
  buildAttendanceCalendar,
  getGymDate,
  GYM_TIME_ZONE,
  summarizeAttendanceCalendar,
} from "@/lib/gym/attendance";

export const Route = createFileRoute("/admin/members")({
  component: MembersAdmin,
});

type MemberAccount = Awaited<ReturnType<typeof adminListGymMemberAccounts>>[number];
type GymMember = Awaited<ReturnType<typeof adminListGymMembers>>[number];
type MemberCalendar = Awaited<ReturnType<typeof adminGetGymMemberCalendar>>;

function MembersAdmin() {
  const [accounts, setAccounts] = useState<MemberAccount[] | null>(null);
  const [members, setMembers] = useState<GymMember[] | null>(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [month, setMonth] = useState(() => getGymDate().slice(0, 7));
  const [calendar, setCalendar] = useState<MemberCalendar | null>(null);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const [availableAccounts, gymMembers] = await Promise.all([
      adminListGymMemberAccounts(),
      adminListGymMembers(),
    ]);
    setAccounts(availableAccounts);
    setMembers(gymMembers);
    setSelectedMemberId((current) =>
      gymMembers.some((member) => member.id === current)
        ? current
        : (gymMembers.find((member) => member.active)?.id ?? gymMembers[0]?.id ?? ""),
    );
    setSelectedUserId((current) =>
      availableAccounts.some((account) => account.userId === current)
        ? current
        : (availableAccounts[0]?.userId ?? ""),
    );
    setName((current) => current || availableAccounts[0]?.name || "");
  }

  useEffect(() => {
    load().catch((caught) =>
      setError(caught instanceof Error ? caught.message : "Could not load members."),
    );
  }, []);

  useEffect(() => {
    if (!selectedMemberId || !month) {
      setCalendar(null);
      return;
    }
    let live = true;
    setCalendar(null);
    setCalendarLoading(true);
    setError("");
    adminGetGymMemberCalendar({ data: { id: selectedMemberId, month } })
      .then((result) => {
        if (live) setCalendar(result);
      })
      .catch((caught) => {
        if (live) setError(caught instanceof Error ? caught.message : "Could not load attendance calendar.");
      })
      .finally(() => {
        if (live) setCalendarLoading(false);
      });
    return () => {
      live = false;
    };
  }, [selectedMemberId, month]);

  const selectedAccount = accounts?.find((account) => account.userId === selectedUserId);

  async function addMember(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedUserId) return;
    setBusy(true);
    setError("");
    try {
      const result = await adminAddGymMember({ data: { userId: selectedUserId, name, phone } });
      setSelectedMemberId(result.id);
      setName("");
      setPhone("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add the member.");
    } finally {
      setBusy(false);
    }
  }

  async function setActive(member: GymMember, active: boolean) {
    setBusy(true);
    setError("");
    try {
      await adminSetGymMemberActive({ data: { id: member.id, active } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the member.");
    } finally {
      setBusy(false);
    }
  }

  if (!members && !error) {
    return <p className="text-sm text-muted">Loading members…</p>;
  }

  const activeCount = (members ?? []).filter((member) => member.active).length;
  const selectedMember = members?.find((member) => member.id === selectedMemberId);
  const calendarCells = calendar && month
    ? buildAttendanceCalendar(month, calendar.joinedOn, calendar.today, calendar.attendanceDates)
    : [];
  const monthSummary = summarizeAttendanceCalendar(calendarCells);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-brand text-lime">MEMBER ACCESS</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase italic">Members</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Review new accounts and activate gym memberships only after verifying the person. Paused
            members keep their attendance history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="pill pill-ghost min-h-11 px-4 text-xs"
            disabled={busy}
            onClick={() => {
              setError("");
              void load().catch((caught) =>
                setError(caught instanceof Error ? caught.message : "Could not refresh members."),
              );
            }}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh accounts
          </button>
          <p className="flex items-center gap-2 border border-line bg-graphite px-4 py-3 text-sm">
            <Users className="size-4 text-lime" aria-hidden="true" />
            <span><strong>{activeCount}</strong> active</span>
          </p>
        </div>
      </div>

      {error ? <p className="mt-4 text-sm text-danger" role="alert">{error}</p> : null}

      <form onSubmit={(event) => void addMember(event)} className="mt-6 grid gap-4 border border-line bg-graphite p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <UserRoundPlus className="size-5 text-lime" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold uppercase italic">Add active member</h2>
        </div>
        {accounts?.length ? (
          <>
            <label>
              <span className="field-label">Registered member account</span>
              <select
                className="admin-select"
                value={selectedUserId}
                onChange={(event) => {
                  const account = accounts.find((item) => item.userId === event.target.value);
                  setSelectedUserId(event.target.value);
                  setName(account?.name ?? "");
                }}
              >
                {accounts.map((account) => (
                  <option key={account.userId} value={account.userId}>
                    {account.name} · {account.email} · {account.providers.join(" / ")}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="field-label">Member name</span>
                <input className="admin-input" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} />
              </label>
              <label>
                <span className="field-label">Phone (optional)</span>
                <input className="admin-input" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={20} />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="pill pill-solid" disabled={busy || !selectedAccount}>
                {busy ? "Saving…" : "Activate member"}
              </button>
              <p className="text-xs text-muted">Only the selected signed-in account can check in for this member.</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">
            No new accounts yet. Ask people to create an account from Member Check-in; they can
            already explore the public website.
          </p>
        )}
      </form>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold uppercase italic">Gym roster</h2>
            <p className="mt-1 text-sm text-muted">Streaks skip Sundays and reset after a missed open day.</p>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-line border border-line">
          {(members ?? []).length === 0 ? (
            <li className="p-4 text-sm text-muted">No members added yet.</li>
          ) : null}
          {(members ?? []).map((member) => (
            <li key={member.id} className={selectedMemberId === member.id ? "flex flex-wrap items-center justify-between gap-3 border-l-2 border-lime bg-panel px-4 py-4" : "flex flex-wrap items-center justify-between gap-3 bg-graphite px-4 py-4"}>
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => setSelectedMemberId(member.id)}
                aria-label={`View ${member.name}'s attendance calendar`}
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{member.name}</span>
                  <span className={member.active ? "border border-lime/40 px-2 py-0.5 text-xs text-lime" : "border border-line px-2 py-0.5 text-xs text-muted"}>
                    {member.active ? "Active" : "Paused"}
                  </span>
                </span>
                <span className="mt-1 block break-all text-xs text-muted">{member.email}</span>
                <span className="mt-1 block text-xs text-muted">{member.providers.join(" / ")}{member.phone ? ` · ${member.phone}` : ""}</span>
                <span className="mt-1 block text-xs text-muted">Member since {formatGymDate(member.joinedOn)}</span>
                <span className="mt-1 block text-xs text-muted">
                  {!member.todayIsGymDay ? "Sunday rest day" : member.checkedInToday ? "Checked in today" : "No check-in today"}
                </span>
                <span className="mt-1 block text-xs text-muted">{member.totalCheckIns} total check-ins</span>
              </button>
              <div className="flex items-center gap-4">
                <p className="flex items-center gap-1.5 text-sm" aria-label={`${member.streak} day streak`}>
                  <Flame className="size-4 text-lime" aria-hidden="true" />
                  <span className="font-bold">{member.streak}</span>
                  <span className="text-muted">day streak</span>
                </p>
                <button
                  type="button"
                  className={member.active ? "pill pill-ghost min-h-10 px-4 text-xs" : "pill pill-solid min-h-10 px-4 text-xs"}
                  disabled={busy}
                  onClick={() => void setActive(member, !member.active)}
                >
                  {member.active ? "Pause" : "Reactivate"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {selectedMember ? (
        <section className="mt-8 border border-line bg-graphite p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-brand text-lime">DATE-BY-DATE RECORD</p>
              <h2 className="mt-2 flex items-center gap-2 font-display text-2xl font-extrabold uppercase italic">
                <CalendarDays className="size-5 text-lime" aria-hidden="true" />
                {selectedMember.name}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {selectedMember.streak} day current streak · {selectedMember.totalCheckIns} lifetime check-ins
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <label className="min-w-40 flex-1 sm:flex-none">
                <span className="field-label">Month</span>
                <input
                  className="admin-input"
                  type="month"
                  value={month}
                  onChange={(event) => setMonth(event.target.value)}
                />
              </label>
            </div>
          </div>

          {error ? <p className="mt-4 text-sm text-danger" role="alert">{error}</p> : null}
          {calendarLoading ? (
            <p className="mt-5 text-sm text-muted">Loading attendance calendar…</p>
          ) : calendar ? (
            <>
              <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <CalendarMetric label="Check-ins" value={String(monthSummary.attendedDays)} />
                <CalendarMetric label="Missed open days" value={String(monthSummary.missedDays)} />
                <CalendarMetric label="Attendance rate" value={monthSummary.attendanceRate === null ? "—" : `${monthSummary.attendanceRate}%`} />
                <CalendarMetric label="Membership" value={selectedMember.active ? "Active" : "Paused"} />
              </dl>
              <div className="mt-6 grid grid-cols-7 gap-1 text-center">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <span key={day} className="pb-2 text-xs font-semibold text-muted">{day}</span>
                ))}
                {calendarCells.map((cell, index) =>
                  cell ? (
                    <span
                      key={cell.date}
                      className={`grid min-h-11 place-items-center border text-sm ${calendarCellClass(cell.status)}`}
                      title={`${cell.date}: ${calendarStatusLabel(cell.status)}`}
                      aria-label={`${cell.date}: ${calendarStatusLabel(cell.status)}`}
                    >
                      {cell.day}
                    </span>
                  ) : (
                    <span key={`empty-${index}`} aria-hidden="true" className="min-h-11" />
                  ),
                )}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted" aria-label="Calendar legend">
                {(["attended", "missed", "pending", "rest", "future", "before-membership"] as const).map((status) => (
                  <li key={status} className="flex items-center gap-1.5">
                    <span className={`size-3 border ${calendarCellClass(status)}`} aria-hidden="true" />
                    {calendarStatusLabel(status)}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-5 text-sm text-muted">Choose a month to view attendance.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}

function CalendarMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-ink p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-display text-xl font-extrabold">{value}</dd>
    </div>
  );
}

function calendarCellClass(status: "attended" | "missed" | "pending" | "rest" | "future" | "before-membership") {
  switch (status) {
    case "attended":
      return "border-lime bg-lime font-bold text-ink";
    case "missed":
      return "border-danger/40 bg-danger/10 text-danger";
    case "pending":
      return "border-lime text-lime";
    case "rest":
      return "border-line bg-panel text-muted";
    case "before-membership":
      return "border-line bg-ink text-muted";
    case "future":
      return "border-line bg-graphite text-muted";
  }
}

function calendarStatusLabel(status: "attended" | "missed" | "pending" | "rest" | "future" | "before-membership") {
  const labels = {
    attended: "Attended",
    missed: "Missed",
    pending: "Pending today",
    rest: "Sunday rest",
    future: "Future",
    "before-membership": "Before joining",
  };
  return labels[status];
}

function formatGymDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: GYM_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1, 6)));
}
