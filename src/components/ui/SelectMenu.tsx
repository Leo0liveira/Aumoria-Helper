import { useEffect, useMemo, useRef, useState } from "react";

type Option<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

type Props<T extends string> = {
  label: string;
  value: T | "";
  placeholder?: string;
  options: Option<T>[];
  onChange: (v: T) => void;
  searchable?: boolean;
};

export default function SelectMenu<T extends string>({
  label,
  value,
  placeholder = "Selecionar...",
  options,
  onChange,
  searchable = true,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!searchable || !query) return options;
    return options.filter((o) => {
      const hay = (o.label + " " + (o.description ?? "")).toLowerCase();
      return hay.includes(query);
    });
  }, [options, q, searchable]);

  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      const t = e.target as Node;
      if (!open) return;
      if (popRef.current?.contains(t)) return;
      if (btnRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative">
      <div className="mb-1 text-sm font-semibold text-ink-700">{label}</div>

      <button
        ref={btnRef}
        type="button"
        className="input-ink w-full flex items-center justify-between gap-2"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-sm">
          {selected ? selected.label : <span className="text-ink-700/70">{placeholder}</span>}
        </span>
        <span className="text-xs text-ink-700/80">▼</span>
      </button>

      {open && (
        <div
          ref={popRef}
          className="absolute z-50 mt-2 w-full border border-ink-700/25 bg-[#faf6ed] shadow-paper"
          role="listbox"
        >
          {searchable && (
            <div className="p-2 border-b border-ink-700/15">
              <input
                className="input-ink w-full text-sm"
                placeholder="Buscar..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                autoFocus
              />
            </div>
          )}

          <div className="max-h-64 overflow-auto">
            {filtered.map((o) => {
              const active = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  className={`w-full text-left px-3 py-2 hover:bg-black/5 ${
                    active ? "bg-black/5" : ""
                  }`}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                    setQ("");
                  }}
                >
                  <div className="text-sm font-semibold text-ink-800">{o.label}</div>
                  {o.description && (
                    <div className="text-xs text-ink-700/80">{o.description}</div>
                  )}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="px-3 py-3 text-sm text-ink-700/80">Nada encontrado.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
