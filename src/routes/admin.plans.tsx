import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, Check, Field } from "@/components/admin/fields";
import { adminDeletePlan, adminListPlans, adminSavePlan } from "@/lib/gym/admin-api";
import type { Plan } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/plans")({
  component: PlansAdmin,
});

const blank = (): Plan => ({
  id: "",
  name: "",
  durationLabel: "",
  price: "",
  discount: "",
  description: "",
  benefits: "",
  featured: false,
  published: false,
  sortOrder: 0,
});

function PlansAdmin() {
  const [rows, setRows] = useState<Plan[] | null>(null);
  const [draft, setDraft] = useState<Plan>(blank());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setRows(await adminListPlans());
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load plans."));
  }, []);

  async function save() {
    setBusy(true);
    setError("");
    try {
      await adminSavePlan({ data: draft });
      await load();
      setDraft(blank());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this plan?")) return;
    await adminDeletePlan({ data: { id } });
    await load();
  }

  if (!rows && !error) return <p className="text-sm text-muted">Loading plans…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase italic">Plans</h1>
        <p className="mt-2 text-sm text-muted">Leave price blank until it is confirmed. Unpublished plans never appear on the website.</p>
        <button type="button" className="mt-4 text-sm font-semibold text-lime" onClick={() => setDraft(blank())}>
          New plan
        </button>
        <ul className="mt-4 divide-y divide-line border border-line">
          {(rows ?? []).length === 0 ? <li className="px-3 py-3 text-sm text-muted">No plans yet.</li> : null}
          {(rows ?? []).map((plan) => (
            <li key={plan.id} className="flex items-center justify-between gap-2 px-3 py-3 text-sm">
              <button type="button" className="text-left" onClick={() => setDraft(plan)}>
                <span className="font-semibold">{plan.name}</span>
                <span className="block text-xs text-muted">{plan.published ? "Published" : "Hidden"}{plan.price ? ` · ${plan.price}` : ""}</span>
              </button>
              <button type="button" className="text-xs text-danger" onClick={() => void remove(plan.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="grid gap-3 border border-line bg-graphite p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field label="Plan name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
        <Field label="Duration" value={draft.durationLabel} onChange={(durationLabel) => setDraft({ ...draft, durationLabel })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Price" value={draft.price} onChange={(price) => setDraft({ ...draft, price })} />
          <Field label="Discount note" value={draft.discount} onChange={(discount) => setDraft({ ...draft, discount })} />
        </div>
        <Area label="Description" value={draft.description} onChange={(description) => setDraft({ ...draft, description })} />
        <Area label="Included benefits, one per line" value={draft.benefits} onChange={(benefits) => setDraft({ ...draft, benefits })} />
        <Field label="Order" value={String(draft.sortOrder)} onChange={(value) => setDraft({ ...draft, sortOrder: Number(value) || 0 })} />
        <Check label="Featured plan" checked={draft.featured} onChange={(featured) => setDraft({ ...draft, featured })} />
        <Check label="Publish on the website" checked={draft.published} onChange={(published) => setDraft({ ...draft, published })} />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button className="pill pill-solid" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save plan"}
        </button>
      </form>
    </div>
  );
}
