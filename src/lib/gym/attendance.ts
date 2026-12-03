export const GYM_TIME_ZONE = "Asia/Kolkata";

export type GymLeaderboardCandidate = {
  userId: string;
  name: string;
  streak: number;
  monthCheckIns: number;
};

export type GymLeaderboardEntry = GymLeaderboardCandidate & {
  rank: number;
  isCurrentUser: boolean;
};

export type AttendanceCalendarStatus =
  | "attended"
  | "missed"
  | "pending"
  | "rest"
  | "future"
  | "before-membership";

export type AttendanceCalendarCell = {
  date: string;
  day: number;
  status: AttendanceCalendarStatus;
} | null;

export function getGymDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isGymDay(date: string): boolean {
  return new Date(`${date}T00:00:00.000Z`).getUTCDay() !== 0;
}

function shiftDate(date: string, days: number): string {
  const shifted = new Date(`${date}T00:00:00.000Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

function previousGymDay(date: string): string {
  let previous = shiftDate(date, -1);
  while (!isGymDay(previous)) previous = shiftDate(previous, -1);
  return previous;
}

export function calculateCurrentStreak(
  attendanceDates: readonly string[],
  today: string,
  joinedOn: string,
): number {
  const attended = new Set(attendanceDates);
  let day = isGymDay(today) && attended.has(today) ? today : previousGymDay(today);
  let streak = 0;

  while (day >= joinedOn && attended.has(day)) {
    streak += 1;
    day = previousGymDay(day);
  }

  return streak;
}

export function getRecentGymDays(today: string, count: number): string[] {
  const dates: string[] = [];
  let day = today;

  while (dates.length < count) {
    if (isGymDay(day)) dates.push(day);
    day = shiftDate(day, -1);
  }

  return dates;
}

export function rankGymLeaderboard(
  candidates: readonly GymLeaderboardCandidate[],
  currentUserId: string,
): GymLeaderboardEntry[] {
  return [...candidates]
    .sort(
      (a, b) =>
        b.streak - a.streak ||
        b.monthCheckIns - a.monthCheckIns ||
        a.name.localeCompare(b.name) ||
        a.userId.localeCompare(b.userId),
    )
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1,
      isCurrentUser: candidate.userId === currentUserId,
    }));
}

export function buildAttendanceCalendar(
  month: string,
  joinedOn: string,
  today: string,
  attendanceDates: readonly string[],
): AttendanceCalendarCell[] {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error("Choose a valid calendar month.");
  }
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const weekdayOffset = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const attended = new Set(attendanceDates);
  const cells: AttendanceCalendarCell[] = Array.from({ length: weekdayOffset }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    let status: AttendanceCalendarStatus;
    if (date < joinedOn) status = "before-membership";
    else if (!isGymDay(date)) status = "rest";
    else if (date > today) status = "future";
    else if (attended.has(date)) status = "attended";
    else if (date === today) status = "pending";
    else status = "missed";
    cells.push({ date, day, status });
  }

  return cells;
}

export function summarizeAttendanceCalendar(cells: readonly AttendanceCalendarCell[]) {
  const completedDays = cells.filter(
    (cell) => cell?.status === "attended" || cell?.status === "missed",
  );
  const attendedDays = cells.filter((cell) => cell?.status === "attended").length;
  const missedDays = completedDays.length - attendedDays;
  return {
    attendedDays,
    missedDays,
    completedDays: completedDays.length,
    attendanceRate:
      completedDays.length === 0
        ? null
        : Math.round((attendedDays / completedDays.length) * 100),
  };
}
