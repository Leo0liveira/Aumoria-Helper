import { useMemo, useState, type ChangeEvent } from "react";
import { attributeBonus, useCharacterStore, ARMORS } from "../../store/characterStore";
import { rollDice } from "../../dice/rollService";
import { useRollHistoryStore } from "../../store/rollHistoryStore";
import type { DiceOverlayHandle } from "../dice/DiceOverlay";

type Props = {
  diceRef: React.RefObject<DiceOverlayHandle | null>;
};

type ShieldMode = "NONE" | "PARTIAL" | "TOTAL";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

const now = () => Date.now();

export default function CombatPanel({ diceRef }: Props) {
  const { character, setDefense } = useCharacterStore();
  const addRoll = useRollHistoryStore((s) => s.add);

  const [combatDie, setCombatDie] = useState<"d20" | "d10">("d20");
  const [attackAttr, setAttackAttr] = useState<"FORÇA" | "DESTREZA" | "INTELIGÊNCIA" | "SABEDORIA" | "CARISMA">("FORÇA");
  const [attackBonusExtra, setAttackBonusExtra] = useState(0);
  const [damageDice, setDamageDice] = useState("1d8");
  const [damageBonusExtra, setDamageBonusExtra] = useState(0);

  const [targetDefenseBonus, setTargetDefenseBonus] = useState(character.combat.defense);
  const [isMagicDamage, setIsMagicDamage] = useState(false);

  const hasShield = character.equipment.shield !== "NONE";
  const armorMit = ARMORS[character.equipment.armor].mitigation;

  const [shieldMode, setShieldMode] = useState<ShieldMode>("NONE");
  const [shieldTotalUsed, setShieldTotalUsed] = useState(false);

  const attackAttrBonus = useMemo(
    () => attributeBonus(character.attributes[attackAttr] ?? 10),
    [character.attributes, attackAttr]
  );

  const dice = `1${combatDie}`;

  async function doAttackVsDefense() {
    const container = diceRef.current?.getContainer();
    if (!container) return;

    // 1) Ataque
    const attackBonus = attackAttrBonus + attackBonusExtra;
    const atk = await rollDice(container, dice, attackBonus);

    addRoll({
      id: crypto.randomUUID(),
      label: `Ataque (${attackAttr})`,
      dice,
      results: atk.results,
      bonus: attackBonus,
      total: atk.total,
      timestamp: now(),
    });

    // 2) Defesa (alvo)
    const defBonus = targetDefenseBonus;
    const def = await rollDice(container, dice, defBonus);

    addRoll({
      id: crypto.randomUUID(),
      label: `Defesa (alvo)`,
      dice,
      results: def.results,
      bonus: defBonus,
      total: def.total,
      timestamp: now(),
    });

    const hit = atk.total > def.total;

    if (!hit) {
      addRoll({
        id: crypto.randomUUID(),
        label: `Resultado`,
        dice: "—",
        results: [],
        bonus: 0,
        total: 0,
        timestamp: now(),
      });
      return;
    }

    // 3) Dano
    const dmg = await rollDice(container, damageDice, damageBonusExtra);

    addRoll({
      id: crypto.randomUUID(),
      label: `Dano (${damageDice})`,
      dice: damageDice,
      results: dmg.results,
      bonus: damageBonusExtra,
      total: dmg.total,
      timestamp: now(),
    });

    // 4) Aplicar mitigação (armadura não reduz dano mágico)
    let finalDamage = dmg.total;

    if (!isMagicDamage) {
      finalDamage = Math.max(0, finalDamage - armorMit);
    }

    // 5) Aplicar escudo (tático)
    if (hasShield) {
      if (shieldMode === "PARTIAL") {
        finalDamage = Math.floor(finalDamage / 2);
      }

      if (shieldMode === "TOTAL") {
        const defRoll = def.results[0] ?? 0;
        if (!shieldTotalUsed && defRoll >= 15) {
          finalDamage = 0;
          setShieldTotalUsed(true);
        }
      }
    }

    addRoll({
      id: crypto.randomUUID(),
      label: `Dano Final`,
      dice: "—",
      results: [],
      bonus: 0,
      total: finalDamage,
      timestamp: now(),
    });
  }

  return (
    <div className="border border-ink-700/30 bg-white/35 p-4">
      <h2 className="sheet-title mb-1 text-sm font-bold text-ink-800">Combate</h2>
      <div className="ornament-line mb-3" />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <div className="text-sm font-semibold text-ink-800">Config</div>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Dado de combate</div>
            <select
              className="input-ink w-full"
              value={combatDie}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setCombatDie(e.target.value as "d20" | "d10")}
            >
              <option value="d20">1d20</option>
              <option value="d10">1d10</option>
            </select>
          </label>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Atributo do ataque</div>
            <select
              className="input-ink w-full"
              value={attackAttr}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setAttackAttr(e.target.value as "FORÇA" | "DESTREZA" | "INTELIGÊNCIA" | "SABEDORIA" | "CARISMA")
              }
            >
              <option value="FORÇA">FORÇA</option>
              <option value="DESTREZA">DESTREZA</option>
              <option value="INTELIGÊNCIA">INTELIGÊNCIA</option>
              <option value="SABEDORIA">SABEDORIA</option>
              <option value="CARISMA">CARISMA</option>
            </select>
          </label>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Bônus extra de ataque</div>
            <input
              className="input-ink w-full"
              type="number"
              value={attackBonusExtra}
              onChange={(e) => setAttackBonusExtra(clamp(Number(e.target.value), -50, 50))}
            />
          </label>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Dado de dano</div>
            <input className="input-ink w-full" value={damageDice} onChange={(e) => setDamageDice(e.target.value)} />
            <div className="mt-1 text-xs text-ink-700">Ex: 1d8, 1d6, 2d10</div>
          </label>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Bônus extra de dano</div>
            <input
              className="input-ink w-full"
              type="number"
              value={damageBonusExtra}
              onChange={(e) => setDamageBonusExtra(clamp(Number(e.target.value), -50, 50))}
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isMagicDamage} onChange={(e) => setIsMagicDamage(e.target.checked)} />
            <span className="text-ink-800">Dano mágico (armadura NÃO reduz)</span>
          </label>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold text-ink-800">Alvo</div>

          <label className="text-sm">
            <div className="mb-1 font-semibold text-ink-700">Bônus de Defesa do alvo</div>
            <input
              className="input-ink w-full"
              type="number"
              value={targetDefenseBonus}
              onChange={(e) => setTargetDefenseBonus(clamp(Number(e.target.value), -50, 50))}
              onBlur={() => setDefense(targetDefenseBonus)}
            />
            <div className="mt-1 text-xs text-ink-700">
              Dica: você pode manter aqui o “valor rápido” do alvo.
            </div>
          </label>

          <div className="text-sm font-semibold text-ink-800">Mitigação</div>
          <div className="text-sm text-ink-800">
            Armadura do personagem: <b>{armorMit}</b>
          </div>

          <div className="mt-2 text-sm font-semibold text-ink-800">Escudo</div>
          {hasShield ? (
            <>
              <select
                className="input-ink w-full"
                value={shieldMode}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setShieldMode(e.target.value as "NONE" | "PARTIAL" | "TOTAL")
                }
              >
                <option value="NONE">Sem usar escudo</option>
                <option value="PARTIAL">Defesa parcial (metade do dano)</option>
                <option value="TOTAL">Defesa total (0 dano se 15+; 1x/rodada)</option>
              </select>

              <label className="mt-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={shieldTotalUsed}
                  onChange={(e) => setShieldTotalUsed(e.target.checked)}
                />
                <span className="text-ink-800">Defesa total já usada nesta rodada</span>
              </label>

              <button
                type="button"
                className="input-ink w-full text-sm"
                onClick={() => setShieldTotalUsed(false)}
              >
                Nova rodada (reset defesa total)
              </button>
            </>
          ) : (
            <div className="text-sm text-ink-700">Sem escudo equipado.</div>
          )}

          <button type="button" className="input-ink w-full text-sm font-semibold" onClick={doAttackVsDefense}>
            Rolar Ataque vs Defesa
          </button>
        </div>
      </div>
    </div>
  );
}
