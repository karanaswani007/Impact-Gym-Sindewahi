import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { adminOverview } from "@/lib/gym/admin-api";

export const Route = createFileRoute("/admin/")({
  component: OverviewPage,
});

function OverviewPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminOverview>> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminOverview()
      .then(setData)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load the desk."));
  }, []);

  if (error) return <p className="text-danger">{error}</p>;
  if (!data) return <p className="text-sm text-muted">Loading…</p>;

  const cards = [
    ["Enquiries", data.total],
    ["New", data.fresh],
    ["Contact", data.contact],
    ["Membership", data.membership],
    ["Live programs", data.programs],
    ["Live plans", data.plans],
  ] as const;

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold uppercase italic">Desk</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        New enquiries land here. Programs and prices stay off the public site until you publish them.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="border border-line bg-graphite p-4">
            <p className="text-xs font-semibold tracking-brand text-muted">{label}</p>
            <p className="mt-2 font-display text-4xl font-extrabold text-lime">{value}</p>
          </article>
        ))}
      </div>
      <h2 className="mt-10 font-display text-xl font-extrabold uppercase italic">Recent enquiries</h2>
      {data.recent.length === 0 ? (
        <p className="mt-3 text-sm text-muted">None yet. They will show up when someone uses the website forms.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border border-line">
          {data.recent.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{item.name}</span>
                <span className="text-muted"> · {item.code}</span>
              </span>
              <span className="text-lime">{item.status}</span>
            </li>
          ))}
        </ul>
      )}
      <Link to="/admin/enquiries" className="mt-4 inline-block text-sm font-semibold text-lime">
        Manage enquiries
      </Link>
    </div>
  );
}
