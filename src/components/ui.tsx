'use client';

export function Badge({ label, cls }: { label: string; cls: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-black ${cls}`}>{label}</span>;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-2 pt-4">
      <button type="button" className="a-btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        ← Өмнөх
      </button>
      <span className="text-sm font-black">
        {page} / {pages}
      </span>
      <button type="button" className="a-btn-ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Дараах →
      </button>
    </div>
  );
}

export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} className={`a-tab ${value === o.id ? 'a-tab-active' : ''}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-brown">{title}</h1>
        {subtitle && <p className="text-sm font-bold text-brown-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="rounded-2xl bg-white p-10 text-center font-bold text-brown-muted">{text}</div>;
}

export function ErrorBox({ text }: { text: string }) {
  if (!text) return null;
  return <p className="rounded-xl bg-coral-soft px-4 py-3 text-sm font-bold text-berry-dark">{text}</p>;
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose} role="presentation">
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-full w-full max-w-xl flex-col gap-4 overflow-y-auto bg-cream p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black text-brown">{title}</h2>
          <button type="button" onClick={onClose} className="a-btn-ghost" aria-label="Хаах">
            Хаах
          </button>
        </div>
        {children}
      </aside>
    </div>
  );
}
