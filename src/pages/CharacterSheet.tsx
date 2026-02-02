import React, { useRef, useState } from "react";
import {
  ARMORS,
  SHIELDS,
  SKILLS,
  attributeBonus,
  skillTotalBonus,
  useCharacterStore,
} from "../store/characterStore";
import type { ArmorId, ShieldId } from "../store/characterStore";
import DiceOverlay from "../components/dice/DiceOverlay";
import type { DiceOverlayHandle } from "../components/dice/DiceOverlay";
import RollHistoryPanel from "../components/dice/RollHistoryPanel";
import DiceRoller from "../components/dice/DiceRoller";
import CombatPanel from "../components/combat/CombatPanel";
import SpellsPanel from "../components/spells/SpellsPanel";
import { rollDice } from "../dice/rollService";
import { useRollHistoryStore } from "../store/rollHistoryStore";
import AppLayout from "../layout/AppLayout";
import SelectMenu from "../components/ui/SelectMenu";
import { CLASSES, RACES } from "../data/classesRaces";

type ClassValue = typeof CLASSES[number]['value'];
type RaceValue = typeof RACES[number]['value'];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-ink-700/30 bg-white/35 p-4">
      <h2 className="sheet-title mb-1 text-sm font-bold text-ink-800">
        {title}
      </h2>
      <div className="ornament-line mb-3" />
      {children}
    </section>
  );
}

export default function CharacterSheet() {
  const {
    character,
    setBasic,
    setAttribute,
    bumpHP,
    bumpMP,
    setDefense,
    setInitiativeBonus,
    setArmor,
    setShield,
    toggleTrained,
    setClassAbilities,
    setEquipmentNotes,
    setNotes,
  } = useCharacterStore();

  const diceRef = useRef<DiceOverlayHandle>(null);
  const addRoll = useRollHistoryStore((s) => s.add);
  const [diceContainer, setDiceContainer] = useState<HTMLDivElement | null>(null);

  const now = () => Date.now();

  const armorMit = ARMORS[character.equipment.armor].mitigation;
  const hasShield = character.equipment.shield !== "NONE";

  const rollSkill = async (label: string, bonus: number) => {
    if (!diceContainer) return;

    const result = await rollDice(diceContainer, "1d20", bonus);

    addRoll({
      id: crypto.randomUUID(),
      label,
      dice: "1d20",
      results: result.results,
      bonus,
      total: result.total,
      timestamp: now(),
    });
  };

  return (
    <>
      <AppLayout
        main={
          <div className="space-y-6">
            {/* Header */}
            <header className="mb-6 text-center">
              <h1 className="sheet-title text-3xl font-extrabold text-ink-800">
                AUMORIA
              </h1>

              <div className="ornament-line my-3" />

              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 text-sm">
                <input
                  className="input-ink"
                  placeholder="Nome do Personagem"
                  value={character.name}
                  onChange={(e) => setBasic({ name: e.target.value })}
                />
              <div className="md:col-span-1">
                <SelectMenu
                  label=""
                  value={character.className as ClassValue || ""}
                  placeholder="Escolher classe"
                  options={CLASSES as unknown as { value: ClassValue; label: string; description?: string }[]}
                  onChange={(v) => setBasic({ className: v })}
                />
              </div>
              <div className="md:col-span-1">
                <SelectMenu
                  label=""
                  value={character.race as RaceValue || ""}
                  placeholder="Escolher raça"
                  options={RACES as unknown as { value: RaceValue; label: string; description?: string }[]}
                  onChange={(v) => setBasic({ race: v })}
                />
              </div>
              <input
                className="input-ink"
                type="number"
                placeholder="Nível"
                value={character.level}
                onChange={(e) => setBasic({ level: parseInt(e.target.value) || 1 })}
                min={1}
                max={20}
              />
            </div>

              <div className="mt-3">
                <input
                  className="input-ink w-full"
                  placeholder="Jogador"
                  value={character.player}
                  onChange={(e) => setBasic({ player: e.target.value })}
                />
              </div>
            </header>

            {/* Rolagem de Dados */}
            <DiceRoller container={diceContainer} />

          {/* Grid principal */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Coluna esquerda */}
            <div className="space-y-4">
              <Card title="Recursos">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border border-ink-700/30 bg-white/35 p-3">
                    <span className="sheet-title text-sm">HP</span>
                    <div className="flex items-center gap-2">
                      <button className="input-ink px-2" type="button" onClick={() => bumpHP(-1)}>−</button>
                      <span className="text-lg font-bold font-crimson">
                        {character.hp.current} / {character.hp.max}
                      </span>
                      <button className="input-ink px-2" type="button" onClick={() => bumpHP(+1)}>+</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border border-ink-700/30 bg-white/35 p-3">
                    <span className="sheet-title text-sm">MP</span>
                    <div className="flex items-center gap-2">
                      <button className="input-ink px-2" type="button" onClick={() => bumpMP(-1)}>−</button>
                      <span className="text-lg font-bold font-crimson">
                        {character.mp.current} / {character.mp.max}
                      </span>
                      <button className="input-ink px-2" type="button" onClick={() => bumpMP(+1)}>+</button>
                    </div>
                  </div>
                </div>
              </Card>

              <Card title="Combate">
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-sm">
                    <div className="mb-1 font-semibold text-ink-800 font-crimson">Iniciativa (bônus)</div>
                    <input
                      type="number"
                      className="input-ink w-full"
                      value={character.combat.initiativeBonus}
                      min={-50}
                      max={50}
                      onChange={(e) => setInitiativeBonus(parseInt(e.target.value) || 0)}
                    />
                  </label>

                  <label className="text-sm">
                    <div className="mb-1 font-semibold text-ink-800 font-crimson">Defesa</div>
                    <input
                      type="number"
                      className="input-ink w-full"
                      value={character.combat.defense}
                      min={0}
                      max={999}
                      onChange={(e) => setDefense(parseInt(e.target.value) || 0)}
                    />
                  </label>

                  <div className="text-sm">
                    <div className="mb-1 font-semibold text-ink-800 font-crimson">Armadura (mitigação)</div>
                    <div className="input-ink text-center font-crimson font-bold">
                      {armorMit}
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="mb-1 font-semibold text-ink-800 font-crimson">Escudo</div>
                    <div className="input-ink text-center font-crimson font-bold">
                      {hasShield ? "Equipado" : "—"}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Coluna central */}
            <div className="space-y-4 lg:col-span-2">
              <Card title="Atributos">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {(["FORÇA", "DESTREZA", "CONSTITUIÇÃO", "INTELIGÊNCIA", "SABEDORIA", "CARISMA"] as const).map((attr) => (
                    <div
                      key={attr}
                      className="border border-ink-700/30 bg-white/35 p-3 text-center"
                    >
                      <div className="sheet-title text-sm font-bold">{attr}</div>
                      <input
                        type="number"
                        className="input-ink mt-2 w-full text-center text-lg font-crimson"
                        value={character.attributes[attr]}
                        min={1}
                        max={20}
                        onChange={(e) => setAttribute(attr, parseInt(e.target.value) || 1)}
                      />
                      <div className="mt-1 text-xs text-ink-700 font-crimson">
                        bônus +{attributeBonus(character.attributes[attr])}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Habilidades gerais (Treinado)">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {SKILLS.map((s) => {
                    const trained = !!character.trainedSkills[s.key];
                    const total = skillTotalBonus(character, s);
                    return (
                      <label
                        key={s.key}
                        className="flex items-center justify-between border border-ink-700/30 bg-white/35 px-3 py-2"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={trained}
                            onChange={() => toggleTrained(s.key)}
                            className="border-ink-700/30"
                          />
                          <div>
                            <div className="text-sm font-semibold text-ink-800 font-crimson">
                              {s.label} <span className="text-xs text-ink-700">({s.attr})</span>
                            </div>
                            <div className="text-xs text-ink-700 font-crimson">
                              bônus total: <b>+{total}</b> {trained ? "(treinado +2)" : ""}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="input-ink px-2 py-1 text-sm"
                          onClick={() => rollSkill(s.label, total)}
                        >
                          Rolar
                        </button>
                      </label>
                    );
                  })}
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card title="Equipamentos (com efeito automático)">
                  <div className="space-y-3">
                    <label className="text-sm">
                      <div className="mb-1 font-semibold text-ink-800 font-crimson">Armadura</div>
                      <select
                        className="input-ink w-full"
                        value={character.equipment.armor}
                        onChange={(e) => setArmor(e.target.value as ArmorId)}
                      >
                        {Object.entries(ARMORS).map(([id, a]) => (
                          <option key={id} value={id}>
                            {a.label} (mit {a.mitigation})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-sm">
                      <div className="mb-1 font-semibold text-ink-800 font-crimson">Escudo</div>
                      <select
                        className="input-ink w-full"
                        value={character.equipment.shield}
                        onChange={(e) => setShield(e.target.value as ShieldId)}
                      >
                        {Object.entries(SHIELDS).map(([id, s]) => (
                          <option key={id} value={id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-sm">
                      <div className="mb-1 font-semibold text-ink-800 font-crimson">Itens importantes / notas</div>
                      <textarea
                        className="input-ink h-28 w-full resize-none"
                        value={character.equipmentNotes}
                        onChange={(e) => setEquipmentNotes(e.target.value)}
                      />
                    </label>

                    <div className="text-xs text-ink-700 font-crimson">
                      Dica: escudo equipado vai "liberar" opções táticas quando fizermos o painel de combate.
                    </div>
                  </div>
                </Card>

                <Card title="Habilidades de classe">
                  <textarea
                    className="input-ink h-56 w-full resize-none"
                    placeholder="Escreva as habilidades de classe (texto livre)."
                    value={character.classAbilities}
                    onChange={(e) => setClassAbilities(e.target.value)}
                  />
                </Card>
              </div>

              <Card title="Anotações / Histórico do personagem">
                <textarea
                  className="input-ink h-40 w-full resize-none"
                  placeholder="Dívidas, NPCs, ferimentos, segredos..."
                  value={character.notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Card>
            </div>
          </div>

          {/* Painel de Combate e Magias */}
          <div className="space-y-4">
            <CombatPanel diceRef={diceRef} />
            <SpellsPanel diceRef={diceRef} />
          </div>

          {/* Cola de Combate */}
          <div className="border border-ink-700/30 bg-white/30 p-3 text-xs text-ink-700 font-crimson">
            <strong>Combate:</strong><br />
            Iniciativa: 1d10<br />
            Turno: 1 ação + 1 movimento + 1 reação<br />
            Ataque vs Defesa (ambos rolam)<br />
            Armadura reduz dano<br />
            Escudo reduz ou anula
          </div>
        </div>
        }
        right={<RollHistoryPanel />}
      />
      <DiceOverlay ref={diceRef} onReady={(c) => setDiceContainer(c)} />
    </>
  );
}