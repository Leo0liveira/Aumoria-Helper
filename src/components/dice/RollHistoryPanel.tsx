import { useMemo, useState } from "react";
import { useRollHistoryStore } from "../../store/rollHistoryStore";

function fmtTime(ts: number) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function RollHistoryPanel() {
  const history = useRollHistoryStore((s) => s.history);
  const clear = useRollHistoryStore((s) => s.clear);
  const [filter, setFilter] = useState("");

  const list = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return history;
    return history.filter((h) => h.label.toLowerCase().includes(q));
  }, [history, filter]);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-ink-700/20">
        <div className="flex items-center justify-between">
          <div className="sheet-title text-sm font-bold">Histórico</div>
          <button className="text-xs underline" onClick={clear}>
            limpar
          </button>
        </div>

        <input
          className="input-ink mt-3 w-full text-sm"
          placeholder="Filtrar (ex: ataque, cura, acrobacia...)"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-2">
        {list.map((h) => (
          <div
            key={h.id}
            className="border border-ink-700/20 bg-white/30 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold text-sm">{h.label}</div>
              <div className="text-xs text-ink-700">{fmtTime(h.timestamp)}</div>
            </div>

            {h.dice !== "—" && (
              <div className="text-xs text-ink-700 mt-1">
                {h.dice} [{h.results.join(", ")}]
                {h.bonus !== 0 ? ` + ${h.bonus}` : ""}
              </div>
            )}

            {Number.isFinite(h.total) && h.dice !== "—" && (
              <div className="mt-1 text-sm font-bold">
                Total: {h.total}
              </div>
            )}

            {h.dice === "—" && h.label && (
              <div className="text-xs text-ink-700 mt-1">
                {h.total ? `Total: ${h.total}` : ""}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
