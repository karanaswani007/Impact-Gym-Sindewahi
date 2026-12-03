import { compressImage } from "@/lib/gym/image-file";

export function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <input className="admin-input" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function Area({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <textarea className="admin-area" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function ImagePick({ onPick }: { onPick: (src: string) => void }) {
  return (
    <label className="text-sm text-muted">
      Or upload a photo
      <input
        className="mt-1 block w-full text-sm"
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          void compressImage(file)
            .then(onPick)
            .catch((caught) => alert(caught instanceof Error ? caught.message : "Upload failed"));
        }}
      />
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
