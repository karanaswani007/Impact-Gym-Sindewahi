import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql, type Sql } from "@/lib/db";
import {
  calculateCurrentStreak,
  getGymDate,
  getRecentGymDays,
  isGymDay,
  rankGymLeaderboard,
} from "./attendance";

type GymMember = {
  id: string;
  name: string;
  active: boolean;
  joinedOn: string;
};

async function loadMyAttendance(sql: Sql, userId: string) {
  const rows = await sql<GymMember>`
    select id, name, active, joined_on::text as "joinedOn"
    from gym_members
    where user_id = ${userId}
    limit 1
  `;
  const member = rows[0];
  if (!member) return { status: "not_enrolled" as const };
  if (!member.active) {
    return { status: "inactive" as const, name: member.name };
  }

  const today = getGymDate();
  const attendance = await sql<{ date: string }>`
    select attendance_date::text as date
    from gym_attendance
    where member_id = ${member.id}
      and attendance_date >= ${member.joinedOn}::date
    order by attendance_date
  `;
  const dates = attendance.map((row) => row.date);
  const attended = new Set(dates);

  return {
    status: "active" as const,
    name: member.name,
    today,
    joinedOn: member.joinedOn,
    checkedInToday: attended.has(today),
    canCheckIn: isGymDay(today) && !attended.has(today),
    streak: calculateCurrentStreak(dates, today, member.joinedOn),
    totalCheckIns: dates.length,
    recentDays: getRecentGymDays(today, 7)
      .filter((date) => date >= member.joinedOn)
      .map((date) => ({
        date,
        status: attended.has(date)
          ? ("attended" as const)
          : date === today
            ? ("pending" as const)
            : ("missed" as const),
      })),
  };
}

export const getMyGymAttendance = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => loadMyAttendance(await getSql(), context.userId));

export const markMyGymAttendance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const members = await sql<GymMember>`
      select id, name, active, joined_on::text as "joinedOn"
      from gym_members
      where user_id = ${context.userId}
      limit 1
    `;
    const member = members[0];
    if (!member || !member.active) {
      throw new Error("An active gym membership is required to check in.");
    }

    const today = getGymDate();
    if (!isGymDay(today)) {
      throw new Error("Attendance is closed on Sundays.");
    }

    await sql`
      insert into gym_attendance (id, member_id, attendance_date)
      values (${crypto.randomUUID()}, ${member.id}, ${today}::date)
      on conflict (member_id, attendance_date) do nothing
    `;

    return loadMyAttendance(sql, context.userId);
  });

export const getGymLeaderboard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const members = await sql<{
      id: string;
      userId: string;
      name: string;
      joinedOn: string;
    }>`
      select id, user_id as "userId", name, joined_on::text as "joinedOn"
      from gym_members
      where active = true
    `;
    if (members.length === 0) return [];

    const today = getGymDate();
    const monthStart = `${today.slice(0, 7)}-01`;
    const attendance = await sql<{ memberId: string; date: string }>`
      select a.member_id as "memberId", a.attendance_date::text as date
      from gym_attendance a
      join gym_members m on m.id = a.member_id
      where m.active = true
      order by a.attendance_date
    `;
    const byMember = new Map<string, string[]>();
    for (const row of attendance) {
      const dates = byMember.get(row.memberId) ?? [];
      dates.push(row.date);
      byMember.set(row.memberId, dates);
    }

    const candidates = members.map((member) => {
      const dates = byMember.get(member.id) ?? [];
      return {
        userId: member.userId,
        name: member.name,
        streak: calculateCurrentStreak(dates, today, member.joinedOn),
        monthCheckIns: dates.filter((date) => date >= monthStart && date <= today).length,
      };
    });

    return rankGymLeaderboard(candidates, context.userId).map(
      ({ userId: _userId, ...entry }) => entry,
    );
  });
