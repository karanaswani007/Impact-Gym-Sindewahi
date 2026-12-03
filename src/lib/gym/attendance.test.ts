import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCurrentStreak,
  buildAttendanceCalendar,
  getGymDate,
  getRecentGymDays,
  rankGymLeaderboard,
  summarizeAttendanceCalendar,
} from "./attendance.ts";

test("the India gym date follows the local day across UTC midnight", () => {
  assert.equal(getGymDate(new Date("2025-01-01T18:29:00.000Z")), "2025-01-01");
  assert.equal(getGymDate(new Date("2025-01-01T18:30:00.000Z")), "2025-01-02");
});

test("Sunday is skipped when extending a streak", () => {
  assert.equal(
    calculateCurrentStreak(["2025-01-10", "2025-01-11"], "2025-01-12", "2025-01-06"),
    2,
  );
});

test("a missed gym day breaks the streak even when today is a rest day", () => {
  assert.equal(
    calculateCurrentStreak(["2025-01-10"], "2025-01-12", "2025-01-06"),
    0,
  );
});

test("an uncompleted current day keeps the previous streak until day-end", () => {
  assert.equal(
    calculateCurrentStreak(["2025-01-11"], "2025-01-13", "2025-01-06"),
    1,
  );
  assert.equal(
    calculateCurrentStreak(["2025-01-11"], "2025-01-14", "2025-01-06"),
    0,
  );
});

test("a new member's streak does not include days before joining", () => {
  assert.equal(
    calculateCurrentStreak(["2025-01-10", "2025-01-11"], "2025-01-13", "2025-01-13"),
    0,
  );
  assert.equal(
    calculateCurrentStreak(["2025-01-13"], "2025-01-13", "2025-01-13"),
    1,
  );
});

test("recent attendance dates omit Sundays", () => {
  assert.deepEqual(getRecentGymDays("2025-01-12", 3), [
    "2025-01-11",
    "2025-01-10",
    "2025-01-09",
  ]);
});

test("owner calendar treats Sundays, future dates, and today's open day correctly", () => {
  const cells = buildAttendanceCalendar(
    "2025-01",
    "2025-01-01",
    "2025-01-06",
    ["2025-01-02", "2025-01-04"],
  );
  const cellFor = (date: string) => cells.find((cell) => cell?.date === date);

  assert.equal(cellFor("2025-01-05")?.status, "rest");
  assert.equal(cellFor("2025-01-06")?.status, "pending");
  assert.equal(cellFor("2025-01-07")?.status, "future");
  assert.deepEqual(summarizeAttendanceCalendar(cells), {
    attendedDays: 2,
    missedDays: 2,
    completedDays: 4,
    attendanceRate: 50,
  });
});

test("owner calendar marks dates before membership separately", () => {
  const cells = buildAttendanceCalendar("2025-01", "2025-01-06", "2025-01-06", []);
  assert.equal(
    cells.find((cell) => cell?.date === "2025-01-04")?.status,
    "before-membership",
  );
});

test("leaderboard ranks streak first, then this-month attendance, and marks the viewer", () => {
  assert.deepEqual(
    rankGymLeaderboard(
      [
        { userId: "a", name: "Asha", streak: 3, monthCheckIns: 3 },
        { userId: "b", name: "Bina", streak: 5, monthCheckIns: 2 },
        { userId: "c", name: "Chirag", streak: 3, monthCheckIns: 4 },
      ],
      "c",
    ),
    [
      { userId: "b", name: "Bina", streak: 5, monthCheckIns: 2, rank: 1, isCurrentUser: false },
      { userId: "c", name: "Chirag", streak: 3, monthCheckIns: 4, rank: 2, isCurrentUser: true },
      { userId: "a", name: "Asha", streak: 3, monthCheckIns: 3, rank: 3, isCurrentUser: false },
    ],
  );
});
