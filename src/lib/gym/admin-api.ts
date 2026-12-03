import { createServerFn } from "@tanstack/react-start";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import type {
  Enquiry,
  GalleryImage,
  Highlight,
  PageBlock,
  Plan,
  Program,
  SocialLink,
  Testimonial,
} from "./types";
import { SETTINGS_SQL, bool, mapSettings, num } from "./public-api";
import { z } from "zod";
import {
  assertImageSrc,
  blockSchema,
  enquiryUpdateSchema,
  gallerySchema,
  highlightSchema,
  idSchema,
  parseInput,
  planSchema,
  programSchema,
  settingsSchema,
  socialSchema,
  testimonialSchema,
} from "./validators";
import {
  calculateCurrentStreak,
  getGymDate,
  isGymDay,
} from "./attendance";
import {
  canManageGym,
  canManageRoles,
  MANAGED_ROLES,
  type AdminRole,
  type ManagedRole,
} from "./roles";

async function getAdminRole(sql: Sql, userId: string): Promise<AdminRole | null> {
  const superAdmin = await sql<{ userId: string }>`
    select super_admin_user_id as "userId"
    from gym_admin_authority
    where id = 1 and super_admin_user_id = ${userId}
  `;
  if (superAdmin[0]) return "super_admin";

  const owner = await sql<{ userId: string }>`
    select user_id as "userId"
    from admin_profiles
    where user_id = ${userId} and role = 'owner'
  `;
  return owner[0] ? "owner" : null;
}

async function requireAdmin(userId: string): Promise<Sql> {
  const sql = await getSql();
  let role = await getAdminRole(sql, userId);
  if (!role) {
    const counts = await sql<{ n: number }>`
      select
        (select count(*) from admin_profiles)
        + (select count(*) from gym_admin_authority)::int as n
    `;
    if (num(counts[0]?.n) === 0) {
      await sql`
        insert into gym_admin_authority (id, super_admin_user_id)
        select 1, ${userId}
        where not exists (select 1 from admin_profiles)
        on conflict (id) do nothing
      `;
      role = await getAdminRole(sql, userId);
    }
  }
  if (canManageGym(role)) return sql;
  throw new Error("Forbidden");
}

async function requireSuperAdmin(userId: string): Promise<Sql> {
  const sql = await getSql();
  if (canManageRoles(await getAdminRole(sql, userId))) return sql;
  throw new Error("Forbidden");
}

const managedRoleSchema = z.object({
  userId: z.string().trim().min(1).max(200),
  role: z.enum(MANAGED_ROLES),
});

export const getAdminGate = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    try {
      const sql = await requireAdmin(context.userId);
      const role = await getAdminRole(sql, context.userId);
      if (!role) throw new Error("Forbidden");
      return { allowed: true as const, role };
    } catch (error) {
      if (error instanceof Error && error.message === "Forbidden") {
        return { allowed: false as const };
      }
      throw error;
    }
  });

export const adminListUserRoles = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireSuperAdmin(context.userId);
    return sql<{ userId: string; name: string; email: string; role: ManagedRole; createdAt: string }>`
      select
        u."id" as "userId",
        u."name" as name,
        u."email" as email,
        case
          when authority.super_admin_user_id is not null then 'super_admin'
          when profile.user_id is not null then 'owner'
          else 'member'
        end as role,
        u."createdAt"::text as "createdAt"
      from "user" u
      left join admin_profiles profile on profile.user_id = u."id"
      left join gym_admin_authority authority
        on authority.id = 1 and authority.super_admin_user_id = u."id"
      where exists (select 1 from "account" a where a."userId" = u."id")
      order by u."createdAt" desc, u."email"
    `;
  });

export const adminSetUserRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(managedRoleSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireSuperAdmin(context.userId);
    const users = await sql<{ id: string }>`select "id" from "user" where "id" = ${data.userId}`;
    if (!users[0]) throw new Error("Account not found.");

    const currentSuperAdmin = await sql<{ userId: string }>`
      select super_admin_user_id as "userId"
      from gym_admin_authority
      where id = 1
    `;
    if (data.role !== "super_admin" && currentSuperAdmin[0]?.userId === data.userId) {
      throw new Error("Transfer super admin access to another account before changing this role.");
    }

    if (data.role === "super_admin") {
      await sql`
        with current_authority as (
          select super_admin_user_id
          from gym_admin_authority
          where id = 1
        ),
        owner_profile as (
          insert into admin_profiles (user_id, role)
          select user_id, 'owner'
          from (
            select ${data.userId}::text as user_id
            union
            select super_admin_user_id from current_authority
          ) candidates
          on conflict (user_id) do update set role = 'owner'
          returning user_id
        )
        insert into gym_admin_authority (id, super_admin_user_id)
        select 1, user_id from owner_profile where user_id = ${data.userId}
        on conflict (id) do update
        set super_admin_user_id = excluded.super_admin_user_id, updated_at = now()
      `;
    } else if (data.role === "owner") {
      await sql`
        insert into admin_profiles (user_id, role)
        values (${data.userId}, 'owner')
        on conflict (user_id) do update set role = 'owner'
      `;
    } else {
      await sql`delete from admin_profiles where user_id = ${data.userId}`;
    }
    return { ok: true as const };
  }
  );

function asEnquiry(row: Enquiry): Enquiry {
  return {
    ...row,
    status: row.status,
    createdAt: String(row.createdAt),
  };
}

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const [enquiries, programs, plans, recent] = await Promise.all([
      sql<{ total: number; fresh: number; contact: number; membership: number }>`
        select
          count(*)::int as total,
          count(*) filter (where status = 'NEW')::int as fresh,
          count(*) filter (where category = 'contact')::int as contact,
          count(*) filter (where category = 'membership')::int as membership
        from enquiries
      `,
      sql<{ n: number }>`select count(*)::int as n from programs where published = true`,
      sql<{ n: number }>`select count(*)::int as n from membership_plans where published = true`,
      sql<Enquiry>`
        select id, code, category, name, phone, email, subject, plan_interest as "planInterest",
               fitness_goal as "fitnessGoal", contact_method as "contactMethod", message, status,
               notes, created_at::text as "createdAt"
        from enquiries
        order by created_at desc
        limit 6
      `,
    ]);
    const row = enquiries[0];
    return {
      total: num(row?.total),
      fresh: num(row?.fresh),
      contact: num(row?.contact),
      membership: num(row?.membership),
      programs: num(programs[0]?.n),
      plans: num(plans[0]?.n),
      recent: recent.map(asEnquiry),
    };
  });

export const adminListEnquiries = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<Enquiry>`
      select id, code, category, name, phone, email, subject, plan_interest as "planInterest",
             fitness_goal as "fitnessGoal", contact_method as "contactMethod", message, status,
             notes, created_at::text as "createdAt"
      from enquiries
      order by created_at desc
      limit 300
    `;
    return rows.map(asEnquiry);
  });

export const adminUpdateEnquiry = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(enquiryUpdateSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`
      update enquiries
      set status = ${data.status}, notes = ${data.notes}, updated_at = now()
      where id = ${data.id}
    `;
    return { ok: true as const };
  });

export const adminDeleteEnquiry = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from enquiries where id = ${data.id}`;
    return { ok: true as const };
  });

const gymMemberSchema = z.object({
  userId: z.string().trim().min(1).max(200),
  name: z.string().trim().min(2, "Enter the member's name.").max(80),
  phone: z.string().trim().max(20),
});

const gymMemberStatusSchema = z.object({
  id: z.string().trim().min(1).max(80),
  active: z.boolean(),
});

const gymMemberCalendarSchema = z.object({
  id: z.string().trim().min(1).max(80),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid calendar month."),
});

export const adminListGymMemberAccounts = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{
      userId: string;
      name: string;
      email: string;
      emailPassword: boolean;
      google: boolean;
      x: boolean;
      other: boolean;
    }>`
      select
        u."id" as "userId",
        u."name" as name,
        u."email" as email,
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'credential'
        ) as "emailPassword",
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'grok-google'
        ) as google,
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'grok-x'
        ) as x,
        exists (
          select 1 from "account" a
          where a."userId" = u."id"
            and a."providerId" not in ('credential', 'grok-google', 'grok-x')
        ) as other
      from "user" u
      where exists (select 1 from "account" a where a."userId" = u."id")
        and not exists (select 1 from gym_members m where m.user_id = u."id")
        and not exists (select 1 from admin_profiles p where p.user_id = u."id")
        and not exists (
          select 1 from gym_admin_authority a where a.super_admin_user_id = u."id"
        )
      order by u."createdAt" desc
    `;
    return rows.map(({ emailPassword, google, x, other, ...row }) => ({
      ...row,
      providers: [
        ...(emailPassword ? ["Email + password"] : []),
        ...(google ? ["Google"] : []),
        ...(x ? ["X"] : []),
        ...(other ? ["Other"] : []),
      ],
    }));
  });

export const adminListGymMembers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const members = await sql<{
      id: string;
      userId: string;
      name: string;
      phone: string;
      active: boolean;
      joinedOn: string;
      email: string;
      emailPassword: boolean;
      google: boolean;
      x: boolean;
      other: boolean;
    }>`
      select
        m.id,
        m.user_id as "userId",
        m.name,
        m.phone,
        m.active,
        m.joined_on::text as "joinedOn",
        u."email" as email,
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'credential'
        ) as "emailPassword",
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'grok-google'
        ) as google,
        exists (
          select 1 from "account" a
          where a."userId" = u."id" and a."providerId" = 'grok-x'
        ) as x,
        exists (
          select 1 from "account" a
          where a."userId" = u."id"
            and a."providerId" not in ('credential', 'grok-google', 'grok-x')
        ) as other
      from gym_members m
      join "user" u on u."id" = m.user_id
      order by m.active desc, m.name
    `;
    const today = getGymDate();
    const attendance = await sql<{ memberId: string; date: string }>`
      select a.member_id as "memberId", a.attendance_date::text as date
      from gym_attendance a
      join gym_members m on m.id = a.member_id
      order by a.attendance_date
    `;
    const byMember = new Map<string, string[]>();
    for (const row of attendance) {
      const dates = byMember.get(row.memberId) ?? [];
      dates.push(row.date);
      byMember.set(row.memberId, dates);
    }

    return members.map(({ emailPassword, google, x, other, ...member }) => {
      const dates = byMember.get(member.id) ?? [];
      return {
        ...member,
        providers: [
          ...(emailPassword ? ["Email + password"] : []),
          ...(google ? ["Google"] : []),
          ...(x ? ["X"] : []),
          ...(other ? ["Other"] : []),
        ],
        streak: member.active ? calculateCurrentStreak(dates, today, member.joinedOn) : 0,
        totalCheckIns: dates.length,
        checkedInToday: dates.includes(today),
        todayIsGymDay: isGymDay(today),
      };
    });
  });

export const adminAddGymMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(gymMemberSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = crypto.randomUUID();
    const joinedOn = getGymDate();
    const rows = await sql<{ id: string }>`
      insert into gym_members (id, user_id, name, phone, joined_on)
      select ${id}, u."id", ${data.name}, ${data.phone}, ${joinedOn}::date
      from "user" u
      where u."id" = ${data.userId}
        and not exists (select 1 from admin_profiles p where p.user_id = u."id")
        and not exists (
          select 1 from gym_admin_authority a where a.super_admin_user_id = u."id"
        )
      on conflict (user_id) do nothing
      returning id
    `;
    if (!rows[0]) {
      throw new Error("That account is no longer available to add.");
    }
    return { ok: true as const, id };
  });

export const adminSetGymMemberActive = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(gymMemberStatusSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ id: string }>`
      update gym_members
      set active = ${data.active}, updated_at = now()
      where id = ${data.id}
      returning id
    `;
    if (!rows[0]) throw new Error("Member record not found.");
    return { ok: true as const };
  });

export const adminGetGymMemberCalendar = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(gymMemberCalendarSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const members = await sql<{
      id: string;
      name: string;
      active: boolean;
      joinedOn: string;
    }>`
      select id, name, active, joined_on::text as "joinedOn"
      from gym_members
      where id = ${data.id}
      limit 1
    `;
    const member = members[0];
    if (!member) throw new Error("Member record not found.");

    const [yearText, monthText] = data.month.split("-");
    const nextMonth = new Date(Date.UTC(Number(yearText), Number(monthText), 1))
      .toISOString()
      .slice(0, 10);
    const startOfMonth = `${data.month}-01`;
    const attendance = await sql<{ date: string }>`
      select attendance_date::text as date
      from gym_attendance
      where member_id = ${member.id}
        and attendance_date >= ${startOfMonth}::date
        and attendance_date < ${nextMonth}::date
      order by attendance_date
    `;
    return {
      ...member,
      month: data.month,
      today: getGymDate(),
      attendanceDates: attendance.map((row) => row.date),
    };
  });

export const adminListPrograms = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<Program>`
      select id, slug, name, summary, description, audience, benefits, duration, price, image,
             published, sort_order as "sortOrder"
      from programs
      order by sort_order, name
    `;
    return rows.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) }));
  });

export const adminSaveProgram = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(programSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    assertImageSrc(data.image);
    const id = data.id || crypto.randomUUID();
    try {
      await sql`
        insert into programs (
          id, slug, name, summary, description, audience, benefits, duration, price, image, published, sort_order
        ) values (
          ${id}, ${data.slug}, ${data.name}, ${data.summary}, ${data.description}, ${data.audience},
          ${data.benefits}, ${data.duration}, ${data.price}, ${data.image}, ${data.published}, ${data.sortOrder}
        )
        on conflict (id) do update set
          slug = excluded.slug,
          name = excluded.name,
          summary = excluded.summary,
          description = excluded.description,
          audience = excluded.audience,
          benefits = excluded.benefits,
          duration = excluded.duration,
          price = excluded.price,
          image = excluded.image,
          published = excluded.published,
          sort_order = excluded.sort_order,
          updated_at = now()
      `;
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/unique|duplicate/i.test(message)) throw new Error("That link slug is already used.");
      throw error;
    }
    return { ok: true as const, id };
  });

export const adminDeleteProgram = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from programs where id = ${data.id}`;
    return { ok: true as const };
  });

export const adminListPlans = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<Plan>`
      select id, name, duration_label as "durationLabel", price, discount, description, benefits,
             featured, published, sort_order as "sortOrder"
      from membership_plans
      order by sort_order, name
    `;
    return rows.map((row) => ({
      ...row,
      featured: bool(row.featured),
      published: bool(row.published),
      sortOrder: num(row.sortOrder),
    }));
  });

export const adminSavePlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(planSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into membership_plans (
        id, name, duration_label, price, discount, description, benefits, featured, published, sort_order
      ) values (
        ${id}, ${data.name}, ${data.durationLabel}, ${data.price}, ${data.discount}, ${data.description},
        ${data.benefits}, ${data.featured}, ${data.published}, ${data.sortOrder}
      )
      on conflict (id) do update set
        name = excluded.name,
        duration_label = excluded.duration_label,
        price = excluded.price,
        discount = excluded.discount,
        description = excluded.description,
        benefits = excluded.benefits,
        featured = excluded.featured,
        published = excluded.published,
        sort_order = excluded.sort_order,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeletePlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from membership_plans where id = ${data.id}`;
    return { ok: true as const };
  });

export const adminListGallery = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<GalleryImage>`
      select id, src, alt, category, sort_order as "sortOrder", published
      from gallery_images
      order by sort_order, alt
    `;
    return rows.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) }));
  });

export const adminSaveGallery = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(gallerySchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    assertImageSrc(data.src);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into gallery_images (id, src, alt, category, sort_order, published)
      values (${id}, ${data.src}, ${data.alt}, ${data.category}, ${data.sortOrder}, ${data.published})
      on conflict (id) do update set
        src = excluded.src,
        alt = excluded.alt,
        category = excluded.category,
        sort_order = excluded.sort_order,
        published = excluded.published,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeleteGallery = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from gallery_images where id = ${data.id}`;
    return { ok: true as const };
  });

const moveSchema = idSchema.extend({
  direction: z.enum(["up", "down"]),
});

export const adminMoveGallery = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(moveSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ id: string; sortOrder: number }>`
      select id, sort_order as "sortOrder" from gallery_images order by sort_order, id
    `;
    const index = rows.findIndex((row) => row.id === data.id);
    const swapWith = data.direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swapWith < 0 || swapWith >= rows.length) return { ok: true as const };
    const current = rows[index];
    const neighbor = rows[swapWith];
    if (!current || !neighbor) return { ok: true as const };
    await sql`update gallery_images set sort_order = ${num(neighbor.sortOrder)} where id = ${current.id}`;
    await sql`update gallery_images set sort_order = ${num(current.sortOrder)} where id = ${neighbor.id}`;
    return { ok: true as const };
  });

export const adminListTestimonials = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const rows = await sql<Testimonial>`
      select id, name, quote, rating, approved, sort_order as "sortOrder"
      from testimonials
      order by sort_order, name
    `;
    return rows.map((row) => ({
      ...row,
      approved: bool(row.approved),
      rating: row.rating == null ? null : num(row.rating),
      sortOrder: num(row.sortOrder),
    }));
  });

export const adminSaveTestimonial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(testimonialSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into testimonials (id, name, quote, rating, approved, sort_order)
      values (${id}, ${data.name}, ${data.quote}, ${data.rating}, ${data.approved}, ${data.sortOrder})
      on conflict (id) do update set
        name = excluded.name,
        quote = excluded.quote,
        rating = excluded.rating,
        approved = excluded.approved,
        sort_order = excluded.sort_order,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeleteTestimonial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from testimonials where id = ${data.id}`;
    return { ok: true as const };
  });

export const adminListContent = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const highlights = await sql<Highlight>`
      select id, placement, icon, title, subtitle, sort_order as "sortOrder", published
      from highlights
      order by placement, sort_order, title
    `;
    const blocks = await sql<PageBlock>`
      select id, page_slug as "pageSlug", title, body, sort_order as "sortOrder", published
      from page_blocks
      order by page_slug, sort_order, title
    `;
    return {
      highlights: highlights.map((row) => ({
        ...row,
        published: bool(row.published),
        sortOrder: num(row.sortOrder),
      })),
      blocks: blocks.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    };
  });

export const adminSaveHighlight = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(highlightSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into highlights (id, placement, icon, title, subtitle, sort_order, published)
      values (${id}, ${data.placement}, ${data.icon}, ${data.title}, ${data.subtitle}, ${data.sortOrder}, ${data.published})
      on conflict (id) do update set
        placement = excluded.placement,
        icon = excluded.icon,
        title = excluded.title,
        subtitle = excluded.subtitle,
        sort_order = excluded.sort_order,
        published = excluded.published,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeleteHighlight = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from highlights where id = ${data.id}`;
    return { ok: true as const };
  });

export const adminSaveBlock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(blockSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into page_blocks (id, page_slug, title, body, sort_order, published)
      values (${id}, ${data.pageSlug}, ${data.title}, ${data.body}, ${data.sortOrder}, ${data.published})
      on conflict (id) do update set
        page_slug = excluded.page_slug,
        title = excluded.title,
        body = excluded.body,
        sort_order = excluded.sort_order,
        published = excluded.published,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeleteBlock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from page_blocks where id = ${data.id}`;
    return { ok: true as const };
  });

export const adminGetSettings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await requireAdmin(context.userId);
    const settingsRows = await sql.query<Record<string, unknown>>(SETTINGS_SQL);
    const socials = await sql<SocialLink>`
      select id, platform, url, sort_order as "sortOrder", published
      from social_links
      order by sort_order, platform
    `;
    return {
      settings: mapSettings(settingsRows[0] ?? {}),
      socials: socials.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    };
  });

export const adminSaveSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(settingsSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    assertImageSrc(data.heroImage);
    assertImageSrc(data.aboutImage);
    assertImageSrc(data.journeyImage);
    await sql`
      update site_settings set
        gym_name = ${data.gymName},
        tagline = ${data.tagline},
        phone = ${data.phone},
        phone_display = ${data.phoneDisplay},
        whatsapp = ${data.whatsapp},
        email = ${data.email},
        address_line = ${data.addressLine},
        locality = ${data.locality},
        city = ${data.city},
        region = ${data.region},
        postal_code = ${data.postalCode},
        country = ${data.country},
        maps_url = ${data.mapsUrl},
        latitude = ${data.latitude},
        longitude = ${data.longitude},
        hours_weekday = ${data.hoursWeekday},
        hours_sunday = ${data.hoursSunday},
        rating_label = ${data.ratingLabel},
        review_label = ${data.reviewLabel},
        hero_kicker = ${data.heroKicker},
        hero_line1 = ${data.heroLine1},
        hero_line2 = ${data.heroLine2},
        hero_line3 = ${data.heroLine3},
        hero_sub = ${data.heroSub},
        hero_image = ${data.heroImage},
        about_kicker = ${data.aboutKicker},
        about_title = ${data.aboutTitle},
        about_accent = ${data.aboutAccent},
        about_body = ${data.aboutBody},
        about_image = ${data.aboutImage},
        journey_kicker = ${data.journeyKicker},
        journey_title = ${data.journeyTitle},
        journey_accent = ${data.journeyAccent},
        journey_image = ${data.journeyImage},
        seo_title = ${data.seoTitle},
        seo_description = ${data.seoDescription},
        updated_at = now()
      where id = 1
    `;
    return { ok: true as const };
  });

export const adminSaveSocial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(socialSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const id = data.id || crypto.randomUUID();
    await sql`
      insert into social_links (id, platform, url, sort_order, published)
      values (${id}, ${data.platform}, ${data.url}, ${data.sortOrder}, ${data.published})
      on conflict (id) do update set
        platform = excluded.platform,
        url = excluded.url,
        sort_order = excluded.sort_order,
        published = excluded.published,
        updated_at = now()
    `;
    return { ok: true as const, id };
  });

export const adminDeleteSocial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => parseInput(idSchema, input))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from social_links where id = ${data.id}`;
    return { ok: true as const };
  });

