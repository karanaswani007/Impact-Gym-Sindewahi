import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getAdminGate } from "@/lib/gym/admin-api";
import { Logo } from "@/components/site/logo";

const NAV = [
  { to: "/admin", label: "Overview", exact: true },
  { to: "/admin/members", label: "Members", exact: false },
  { to: "/admin/enquiries", label: "Enquiries", exact: false },
  { to: "/admin/programs", label: "Programs", exact: false },
  { to: "/admin/plans", label: "Plans", exact: false },
  { to: "/admin/gallery", label: "Gallery", exact: false },
  { to: "/admin/testimonials", label: "Testimonials", exact: false },
  { to: "/admin/content", label: "Content", exact: false },
  { to: "/admin/settings", label: "Settings", exact: false },
] as const;

const ROLE_NAV = { to: "/admin/roles", label: "User roles", exact: false } as const;

export function AdminFrame({ children }: { children?: ReactNode }) {
  const { user, isPending } = useCurrentUserState();
  const [gate, setGate] = useState<"loading" | "ok" | "out" | "forbidden">("loading");
  const [role, setRole] = useState<"owner" | "super_admin">("owner");
  const path = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setGate("out");
      return;
    }
    let live = true;
    getAdminGate()
      .then((result) => {
        if (!live) return;
        if (result.allowed) {
          setRole(result.role);
          setGate("ok");
        } else {
          setGate("forbidden");
        }
      })
      .catch(() => {
        if (live) setGate("out");
      });
    return () => {
      live = false;
    };
  }, [isPending, user]);

  if (gate === "loading" || isPending) {
    return <p className="grid min-h-screen place-items-center bg-ink text-sm text-muted">Opening the owner desk…</p>;
  }
  if (gate === "out") return <Navigate to="/login" search={{ next: "/admin" }} />;
  if (gate === "ok" && path.startsWith("/admin/roles") && role !== "super_admin") {
    return <Navigate to="/admin" />;
  }
  if (gate === "forbidden") {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-6 text-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase italic">Owner access only</h1>
          <p className="mt-3 text-sm text-muted">This account is signed in, but it does not have gym-management access.</p>
          <div className="mt-6 flex justify-center">
            <UserButton />
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-ink text-fg lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line lg:border-r lg:border-b-0">
        <div className="px-4 py-4">
          <Logo />
          <p className="mt-3 text-xs font-semibold tracking-brand text-muted">
            {role === "super_admin" ? "SUPER ADMIN" : "OWNER"}
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3" aria-label="Gym management">
          {(role === "super_admin" ? [...NAV, ROLE_NAV] : NAV).map((item) => {
            const active = item.exact ? path === item.to : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={active ? "shrink-0 bg-lime px-3 py-2 text-sm font-semibold text-ink" : "shrink-0 px-3 py-2 text-sm text-muted hover:text-fg"}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div>
        <div className="flex items-center justify-end border-b border-line px-4 py-3">
          <UserButton />
        </div>
        <div className="px-4 py-6 sm:px-6">{children ?? <Outlet />}</div>
      </div>
    </div>
  );
}
