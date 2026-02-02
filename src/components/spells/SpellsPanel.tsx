import { useMemo, useState, type ChangeEvent } from "react";
import { SPELLS } from "../../data/spells";
import type { Spell } from "../../data/spells";
import { attributeBonus, useCharacterStore } from "../../store/characterStore";
import { rollDice } from "../../dice/rollService";
import { useRollHistoryStore } from "../../store/rollHistoryStore";
import type { DiceOverlayHandle } from "../dice/DiceOverlay";

type Props = {
  diceRef: React.RefObject<DiceOverlayHandle | null>;
};

type SpellCardProps = {
  spell: Spell;
  onCast: () => void;
};

function SpellCard({ spell, onCast }: SpellCardProps) {
  return (
    <button
      onClick={onCast}
      className="spell-card"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{spell.icon}</span>
          <span className="font-semibold">{spell.name}</span>
        </div>
        <span className="text-xs">{spell.costMP} MP</span>
      </div>

      <div className="mt-1 text-xs opacity-80">
        {spell.kind} {spell.damageDice ? `• ${spell.damageDice}` : ""}
      </div>

      <div className="mt-1 text-xs opacity-70">
        {spell.notes}
      </div>
    </button>
  );
}

export default function SpellsPanel({ diceRef }: Props) {
  const { character, spendMP, bumpMP } = useCharacterStore();
  const addRoll = useRollHistoryStore((s) => s.add);

  const [magicAttr, setMagicAttr] = useState<"INTELIGÊNCIA" | "SABEDORIA" | "CARISMA">("INTELIGÊNCIA");
  const [filter, setFilter] = useState("");

  const magicBonus = useMemo(
    () => attributeBonus(character.attributes[magicAttr] ?? 10),
    [character.attributes, magicAttr]
  );

  const list = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return SPELLS;
    return SPELLS.filter((s) => s.name.toLowerCase().includes(q));
  }, [filter]);

  async function cast(spell: Spell) {
    const container = diceRef.current?.getContainer();
    if (!container) return;

    const ok = spendMP(spell.costMP);
    if (!ok) {
      alert("MP insuficiente.");
      return;
    }

    addRoll({
      id: crypto.randomUUID(),
      label: `Conjurar: ${spell.name} (-${spell.costMP} MP)`,
      dice: "—",
      results: [],
      bonus: 0,
      total: 0,
      timestamp: now(),
    });

    if (spell.kind === "DAMAGE") {
      const atk = await rollDice(container, "1d10", magicBonus);
      addRoll({
        id: crypto.randomUUID(),
        label: `Ataque mágico (${magicAttr})`,
        dice: "1d10",
        results: atk.results,
        bonus: magicBonus,
        total: atk.total,
        timestamp: now(),
      });
    }

    if (spell.kind === "DAMAGE" && spell.damageDice) {
      const dmg = await rollDice(container, spell.damageDice, magicBonus);
      addRoll({
        id: crypto.randomUUID(),
        label: `Dano mágico (${spell.damageDice})`,
        dice: spell.damageDice,
        results: dmg.results,
        bonus: magicBonus,
        total: dmg.total,
        timestamp: now(),
      });

      addRoll({
        id: crypto.randomUUID(),
        label: `Obs: armadura não reduz dano mágico`,
        dice: "—",
        results: [],
        bonus: 0,
        total: 0,
        timestamp: now(),
      });
    }

    if (spell.kind === "HEAL" && spell.damageDice) {
      const heal = await rollDice(container, spell.damageDice, magicBonus);
      addRoll({
        id: crypto.randomUUID(),
        label: `Cura (${spell.damageDice})`,
        dice: spell.damageDice,
        results: heal.results,
        bonus: magicBonus,
        total: heal.total,
        timestamp: now(),
      });
    }

    if (spell.notes) {
      addRoll({
        id: crypto.randomUUID(),
        label: `Efeito: ${spell.notes}`,
        dice: "—",
        results: [],
        bonus: 0,
        total: 0,
        timestamp: now(),
      });
    }
  }

  return (
    <div className="border border-ink-700/30 bg-white/35 p-4">
      <h2 className="sheet-title mb-1 text-sm font-bold text-ink-800">Magias</h2>
      <div className="ornament-line mb-3" />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="text-sm md:col-span-1">
          <div className="mb-1 font-semibold text-ink-700">Atributo mágico</div>
          <select
            className="input-ink w-full"
            value={magicAttr}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setMagicAttr(e.target.value as "INTELIGÊNCIA" | "SABEDORIA" | "CARISMA")}
          >
            <option value="INTELIGÊNCIA">INTELIGÊNCIA (Mago)</option>
            <option value="SABEDORIA">SABEDORIA (Clérigo/Druida)</option>
            <option value="CARISMA">CARISMA (Bardo)</option>
          </select>
          <div className="mt-1 text-xs text-ink-700">
            bônus: <b>+{magicBonus}</b>
          </div>
        </label>

        <label className="text-sm md:col-span-2">
          <div className="mb-1 font-semibold text-ink-700">Buscar</div>
          <input className="input-ink w-full" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </label>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
        {list.map((s) => (
          <SpellCard key={s.id} spell={s} onCast={() => cast(s)} />
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <button className="input-ink text-sm" type="button" onClick={() => bumpMP(+1)}>+1 MP</button>
        <button className="input-ink text-sm" type="button" onClick={() => bumpMP(-1)}>-1 MP</button>
      </div>
    </div>
  );
}
function now(): number {
  throw new Error("Function not implemented.");
}

