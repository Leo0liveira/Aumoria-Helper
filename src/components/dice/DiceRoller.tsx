import { useState } from "react";
import { rollDice } from "../../dice/rollService";
import { useRollHistoryStore } from "../../store/rollHistoryStore";

type Props = {
  container: HTMLElement | null;
};

export default function DiceRoller({ container }: Props) {
  const now = () => Date.now();
  const [diceCount, setDiceCount] = useState(1);
  const [diceType, setDiceType] = useState("20");
  const [bonus, setBonus] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const addRoll = useRollHistoryStore((s) => s.add);

  const diceTypes = [
    { value: "4", label: "d4" },
    { value: "6", label: "d6" },
    { value: "8", label: "d8" },
    { value: "10", label: "d10" },
    { value: "12", label: "d12" },
    { value: "20", label: "d20" },
    { value: "100", label: "d100" },
  ];

  const handleRoll = async () => {
    if (!container || isRolling) return;

    setIsRolling(true);
    const diceNotation = `${diceCount}d${diceType}`;
    const bonusText = bonus !== 0 ? (bonus > 0 ? `+${bonus}` : `${bonus}`) : "";

    try {
      const result = await rollDice(container, diceNotation, bonus);

      addRoll({
        id: crypto.randomUUID(),
        label: `${diceNotation}${bonusText}`,
        dice: diceNotation,
        results: result.results,
        bonus,
        total: result.total,
        timestamp: now(),
      });
    } catch (error) {
      console.error("Erro ao rolar dados:", error);
    } finally {
      setIsRolling(false);
    }
  };

  return (
    <div className="border border-ink-700/30 bg-white/35 p-4">
      <h2 className="sheet-title mb-1 text-sm font-bold text-ink-800">
        Rolagem de Dados
      </h2>
      <div className="ornament-line mb-3" />
      
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-ink-800 font-crimson min-w-[80px]">
            Quantidade:
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={diceCount}
            onChange={(e) => setDiceCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
            className="input-ink w-20"
          />
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-ink-800 font-crimson min-w-[80px]">
            Tipo:
          </label>
          <select
            value={diceType}
            onChange={(e) => setDiceType(e.target.value)}
            className="input-ink flex-1"
          >
            {diceTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-ink-800 font-crimson min-w-[80px]">
            Bônus:
          </label>
          <input
            type="number"
            min="-100"
            max="100"
            value={bonus}
            onChange={(e) => setBonus(parseInt(e.target.value) || 0)}
            className="input-ink w-20"
          />
        </div>

        <button
          type="button"
          onClick={handleRoll}
          disabled={isRolling}
          className="w-full input-ink bg-ink-800 text-white font-crimson font-semibold hover:bg-ink-700 disabled:bg-ink-700/50 disabled:cursor-not-allowed"
        >
          {isRolling ? "Rolando..." : `Rolar ${diceCount}d${diceType}${bonus !== 0 ? (bonus > 0 ? `+${bonus}` : `${bonus}`) : ""}`}
        </button>
      </div>
    </div>
  );
}

