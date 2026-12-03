import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { adminDeleteEnquiry, adminListEnquiries, adminUpdateEnquiry } from "@/lib/gym/admin-api";
import { getPublicSite } from "@/lib/gym/public-api";
import { followUpLink, telHref } from "@/lib/gym/format";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/enquiries")({
  component: EnquiriesPage,
});

function EnquiriesPage() {
  const [rows, setRows] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<EnquiryStatus | "ALL">("ALL");
  const [category, setCategory] = useState<"all" | "membership" | "contact">("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState("917620615251");
  const [notes, setNotes] = useState("");
  const [nextStatus, setNextStatus] = useState<EnquiryStatus>("NEW");
  const [busy, setBusy] = useState(false);

  async function load() {
    const [list, site] = await Promise.all([adminListEnquiries(), getPublicSite()]);
    setRows(list);
    setWhatsapp(site.settings.whatsapp);
  }

  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load enquiries."));
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (rows ?? []).filter((row) => {
      if (status !== "ALL" && row.status !== status) return false;
      if (category !== "all" && row.category !== category) return false;
      if (!needle) return true;
      return [row.name, row.phone, row.email, row.code, row.message].join(" ").toLowerCase().includes(needle);
    });
  }, [rows, query, status, category]);

  const current = rows?.find((row) => row.id === selected) ?? visible[0] ?? null;

  useEffect(() => {
    if (!current) return;
    setNotes(current.notes);
    setNextStatus(current.status);
  }, [current]);

  async function save() {
    if (!current) return;
    setBusy(true);
    setError("");
    try {
      await adminUpdateEnquiry({ data: { id: current.id, status: nextStatus, notes } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!current || !confirm(`Delete enquiry ${current.code}?`)) return;
    await adminDeleteEnquiry({ data: { id: current.id } });
    setSelected(null);
    await load();
  }

  if (error && !rows) return <p className="text-danger">{error}</p>;
  if (!rows) return <p className="text-sm text-muted">Loading enquiries…</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold uppercase italic">Enquiries</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input className="admin-input" placeholder="Search name, phone, ID" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select className="admin-select" value={status} onChange={(event) => setStatus(event.target.value as EnquiryStatus | "ALL")}>
          <option value="ALL">All statuses</option>
          {ENQUIRY_STATUSES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select className="admin-select" value={category} onChange={(event) => setCategory(event.target.value as "all" | "membership" | "contact")}>
          <option value="all">All types</option>
          <option value="membership">Membership</option>
          <option value="contact">Contact</option>
        </select>
      </div>
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <ul className="max-h-[70vh] divide-y divide-line overflow-auto border border-line">
          {visible.length === 0 ? <li className="p-4 text-sm text-muted">No matching enquiries.</li> : null}
          {visible.map((row) => (
            <li key={row.id}>
              <button type="button" className={current?.id === row.id ? "w-full bg-panel px-4 py-3 text-left" : "w-full px-4 py-3 text-left hover:bg-graphite"} onClick={() => setSelected(row.id)}>
                <span className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{row.name}</span>
                  <span className="text-xs text-lime">{row.status}</span>
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {row.code} · {row.category} · {safeDate(row.createdAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {current ? (
          <article className="border border-line bg-graphite p-4">
            <p className="text-xs font-semibold tracking-brand text-lime">{current.code}</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase italic">{current.name}</h2>
            <p className="mt-2 text-sm text-muted">{current.phone}{current.email ? ` · ${current.email}` : ""}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div><dt className="text-muted">Type</dt><dd>{current.category}</dd></div>
              {current.planInterest ? <div><dt className="text-muted">Plan</dt><dd>{current.planInterest}</dd></div> : null}
              {current.fitnessGoal ? <div><dt className="text-muted">Goal</dt><dd>{current.fitnessGoal}</dd></div> : null}
              {current.subject ? <div><dt className="text-muted">Subject</dt><dd>{current.subject}</dd></div> : null}
              <div><dt className="text-muted">Prefers</dt><dd>{current.contactMethod}</dd></div>
              {current.message ? <div><dt className="text-muted">Message</dt><dd>{current.message}</dd></div> : null}
            </dl>
            <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
              <a className="text-lime" href={telHref(current.phone)}>Call</a>
              <a className="text-lime" href={followUpLink(whatsapp, current.name, current.code)} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
            <label className="mt-4 block">
              <span className="field-label">Status</span>
              <select className="admin-select" value={nextStatus} onChange={(event) => setNextStatus(event.target.value as EnquiryStatus)}>
                {ENQUIRY_STATUSES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="mt-3 block">
              <span className="field-label">Internal notes</span>
              <textarea className="admin-area" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="pill pill-solid" disabled={busy} onClick={() => void save()}>
                {busy ? "Saving…" : "Save"}
              </button>
              <button type="button" className="pill pill-ghost" onClick={() => void remove()}>
                Delete
              </button>
            </div>
          </article>
        ) : null}
      </div>
    </div>
  );
}

function safeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, "d MMM yyyy, h:mm a");
}
