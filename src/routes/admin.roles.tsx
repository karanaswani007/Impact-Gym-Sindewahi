import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, ShieldCheck, Users } from "lucide-react";
import {
  adminListUserRoles,
  adminSetUserRole,
} from "@/lib/gym/admin-api";
import type { ManagedRole } from "@/lib/gym/roles";

export const Route = createFileRoute("/admin/roles")({
  component: RolesAdmin,
});

type ManagedUser = Awaited<ReturnType<typeof adminListUserRoles>>[number];

const ROLE_LABELS: Record<ManagedRole, string> = {
  member: "Member",
  owner: "Owner",
  super_admin: "Super Admin",
};

function RolesAdmin() {
  const [users, setUsers] = useState<ManagedUser[] | null>(null);
  const [draftRoles, setDraftRoles] = useState<Record<string, ManagedRole>>({});
  const [savingUserId, setSavingUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadUsers() {
    const result = await adminListUserRoles();
    setUsers(result);
    setDraftRoles(Object.fromEntries(result.map((user) => [user.userId, user.role])));
  }

  useEffect(() => {
    loadUsers().catch((caught) =>
      setError(caught instanceof Error ? caught.message : "Could not load account roles."),
    );
  }, []);

  async function saveRole(user: ManagedUser) {
    const role = draftRoles[user.userId] ?? user.role;
    if (role === user.role) return;

    setSavingUserId(user.userId);
    setError("");
    setNotice("");
    try {
      await adminSetUserRole({ data: { userId: user.userId, role } });
      if (role === "super_admin") {
        window.location.assign("/admin");
        return;
      }
      await loadUsers();
      setNotice(`${user.name} is now assigned the ${ROLE_LABELS[role]} role.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update this account's role.");
    } finally {
      setSavingUserId("");
    }
  }

  if (!users && !error) {
    return <p className="text-sm text-muted">Loading account roles…</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-brand text-lime">SUPER ADMIN CONTROL</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase italic">User roles</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Owners keep access to every gym-management tool. Members can explore the site and use
            attendance only after their gym membership is activated.
          </p>
        </div>
        <button
          type="button"
          className="pill pill-ghost min-h-11 px-4 text-xs"
          disabled={savingUserId !== ""}
          onClick={() => {
            setError("");
            setNotice("");
            void loadUsers().catch((caught) =>
              setError(caught instanceof Error ? caught.message : "Could not refresh account roles."),
            );
          }}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Refresh accounts
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <article className="border border-line bg-graphite p-4">
          <p className="text-xs font-semibold tracking-brand text-muted">ACCOUNTS</p>
          <p className="mt-2 flex items-center gap-2 font-display text-3xl font-extrabold">
            <Users className="size-6 text-lime" aria-hidden="true" />
            {users?.length ?? 0}
          </p>
        </article>
        <article className="border border-line bg-graphite p-4 sm:col-span-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-lime">
            <ShieldCheck className="size-4" aria-hidden="true" />
            One Super Admin
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Assigning Super Admin to another account transfers role control to them. Your account
            keeps Owner access, so gym operations remain available.
          </p>
        </article>
      </div>

      {error ? <p className="mt-4 text-sm text-danger" role="alert">{error}</p> : null}
      {notice ? <p className="mt-4 text-sm text-lime" role="status">{notice}</p> : null}

      {users?.length ? (
        <ul className="mt-6 grid gap-3">
          {users.map((user) => {
            const draftRole = draftRoles[user.userId] ?? user.role;
            const isSaving = savingUserId === user.userId;
            return (
              <li key={user.userId}>
                <article className="grid gap-4 border border-line bg-graphite p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="mt-1 break-all text-sm text-muted">{user.email}</p>
                    <p className="mt-2 text-xs text-muted">
                      {user.role === "super_admin"
                        ? "Full control, including role management."
                        : user.role === "owner"
                          ? "Full gym dashboard access."
                          : "No gym-management access."}
                    </p>
                  </div>
                  <div className="grid gap-2 sm:min-w-64 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <label>
                      <span className="sr-only">Role for {user.name}</span>
                      <select
                        className="admin-select"
                        value={draftRole}
                        disabled={savingUserId !== ""}
                        onChange={(event) => {
                          const role = event.target.value;
                          if (role === "member" || role === "owner" || role === "super_admin") {
                            setDraftRoles((current) => ({ ...current, [user.userId]: role }));
                          }
                        }}
                      >
                        {Object.entries(ROLE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="pill pill-solid min-h-11 px-4 text-xs"
                      disabled={savingUserId !== "" || draftRole === user.role}
                      onClick={() => void saveRole(user)}
                    >
                      {isSaving ? "Saving…" : "Save"}
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 border border-line bg-graphite p-5 text-sm text-muted">
          No registered accounts to manage yet.
        </p>
      )}
    </div>
  );
}
