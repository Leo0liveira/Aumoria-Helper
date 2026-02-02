import { useRollHistoryStore } from "../../store/rollHistoryStore";

export default function RollHistory() {
  const { history, clear } = useRollHistoryStore();

  return (
    <div className="fixed bottom-4 right-4 w-80 rounded-xl border border-stone-300 bg-white/90 p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-bold text-sm">Rolagens</div>
        <button
          onClick={clear}
          className="text-xs text-stone-600 underline"
        >
          limpar
        </button>
      </div>

      <div className="max-h-64 space-y-2 overflow-auto text-sm">
        {history.map((h) => (
          <div
            key={h.id}
            className="rounded-md border border-stone-200 bg-white p-2"
          >
            <div className="font-semibold">{h.label}</div>
            <div className="text-xs text-stone-600">
              {h.dice} [{h.results.join(", ")}]
              {h.bonus !== 0 && ` + ${h.bonus}`}
            </div>
            <div className="text-sm font-bold">
              Total: {h.total}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}