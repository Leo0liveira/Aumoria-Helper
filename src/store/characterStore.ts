import { create } from "zustand";

export type AttributeKey = "FORÇA" | "DESTREZA" | "CONSTITUIÇÃO" | "INTELIGÊNCIA" | "SABEDORIA" | "CARISMA";

export type SkillKey =
  | "ACROBACIA"
  | "ADESTRAMENTO"
  | "ARCANISMO"
  | "ATLETISMO"
  | "ENGANACAO"
  | "HISTORIA"
  | "INTUICAO"
  | "INTIMIDACAO"
  | "INVESTIGACAO"
  | "MEDICINA"
  | "NATUREZA"
  | "PERCEPCAO"
  | "ATUACAO"
  | "PERSUASAO"
  | "RELIGIAO"
  | "TRUQUE_DE_MAGICA"
  | "FURTIVIDADE"
  | "SOBREVIVENCIA";

export type SkillDef = {
  key: SkillKey;
  label: string;
  attr: AttributeKey;
};

export const SKILLS: SkillDef[] = [
  { key: "ACROBACIA", label: "Acrobacia", attr: "DESTREZA" },
  { key: "ADESTRAMENTO", label: "Adestramento de Animais", attr: "SABEDORIA" },
  { key: "ARCANISMO", label: "Arcanismo", attr: "INTELIGÊNCIA" },
  { key: "ATLETISMO", label: "Atletismo", attr: "FORÇA" },
  { key: "ENGANACAO", label: "Enganação", attr: "CARISMA" },
  { key: "HISTORIA", label: "História", attr: "INTELIGÊNCIA" },
  { key: "INTUICAO", label: "Intuição", attr: "SABEDORIA" },
  { key: "INTIMIDACAO", label: "Intimidação", attr: "CARISMA" },
  { key: "INVESTIGACAO", label: "Investigação", attr: "INTELIGÊNCIA" },
  { key: "MEDICINA", label: "Medicina", attr: "SABEDORIA" },
  { key: "NATUREZA", label: "Natureza", attr: "INTELIGÊNCIA" },
  { key: "PERCEPCAO", label: "Percepção", attr: "SABEDORIA" },
  { key: "ATUACAO", label: "Atuação", attr: "CARISMA" },
  { key: "PERSUASAO", label: "Persuasão", attr: "CARISMA" },
  { key: "RELIGIAO", label: "Religião", attr: "INTELIGÊNCIA" },
  { key: "TRUQUE_DE_MAGICA", label: "Truque de Mágica", attr: "DESTREZA" },
  { key: "FURTIVIDADE", label: "Furtividade", attr: "DESTREZA" },
  { key: "SOBREVIVENCIA", label: "Sobrevivência", attr: "SABEDORIA" },
];

export type ArmorId = "NONE" | "COURO" | "COTA_MALHA" | "PLACAS";
export type ShieldId = "NONE" | "ESCUDO";

export const ARMORS: Record<ArmorId, { label: string; mitigation: number }> = {
  NONE: { label: "Sem armadura", mitigation: 0 },
  COURO: { label: "Couro", mitigation: 1 },
  COTA_MALHA: { label: "Cota de malha", mitigation: 3 },
  PLACAS: { label: "Placas", mitigation: 5 },
};

export const SHIELDS: Record<ShieldId, { label: string }> = {
  NONE: { label: "Sem escudo" },
  ESCUDO: { label: "Escudo" },
};

export type Character = {
  id: string;

  name: string;
  className: string;
  race: string;
  level: number;
  player: string;

  attributes: Record<AttributeKey, number>;

  hp: { current: number; max: number };
  mp: { current: number; max: number };

  combat: {
    initiativeBonus: number; // bônus fixo (se vocês usarem)
    defense: number;         // valor que o jogador quer manter visível (pode ser calculado depois)
  };

  equipment: {
    armor: ArmorId;
    shield: ShieldId;
  };

  trainedSkills: Partial<Record<SkillKey, boolean>>;
  classAbilities: string;
  equipmentNotes: string;
  notes: string;
};

const STORAGE_KEY = "aumoria.character.v1";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// tabela simples (do seu PDF): 1-5=0, 6-10=1, 11-15=2, 16-18=3, 19-20=4
export function attributeBonus(score: number): number {
  if (score <= 5) return 0;
  if (score <= 10) return 1;
  if (score <= 15) return 2;
  if (score <= 18) return 3;
  return 4;
}

export function skillTotalBonus(char: Character, skill: SkillDef): number {
  const base = attributeBonus(char.attributes[skill.attr] ?? 10);
  const trained = char.trainedSkills[skill.key] ? 2 : 0; // treino fixo +2
  return base + trained;
}

const defaultCharacter: Character = {
  id: "main",
  name: "",
  className: "",
  race: "",
  level: 1,
  player: "",

  attributes: { FORÇA: 0, DESTREZA: 0, CONSTITUIÇÃO: 0, INTELIGÊNCIA: 0, SABEDORIA: 0, CARISMA: 0 },

  hp: { current: 0, max: 100 },
  mp: { current: 0, max: 100 },

  combat: { initiativeBonus: 0, defense: 0 },

  equipment: { armor: "NONE", shield: "NONE" },

  trainedSkills: {},
  classAbilities: "",
  equipmentNotes: "",
  notes: "",
};

function loadInitial(): Character {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultCharacter;
    const parsed = JSON.parse(raw) as Character;
    return { ...defaultCharacter, ...parsed };
  } catch {
    return defaultCharacter;
  }
}

function save(character: Character) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(character));
}

type Store = {
  character: Character;
  setField: <K extends keyof Character>(key: K, value: Character[K]) => void;
  setBasic: (patch: Partial<Pick<Character, "name" | "className" | "race" | "level" | "player">>) => void;

  setAttribute: (attr: AttributeKey, value: number) => void;

  setHP: (current: number, max: number) => void;
  setMP: (current: number, max: number) => void;
  bumpHP: (delta: number) => void;
  bumpMP: (delta: number) => void;

  spendMP: (cost: number) => boolean;

  setDefense: (value: number) => void;
  setInitiativeBonus: (value: number) => void;

  setArmor: (armor: ArmorId) => void;
  setShield: (shield: ShieldId) => void;

  toggleTrained: (skill: SkillKey) => void;

  setNotes: (text: string) => void;
  setClassAbilities: (text: string) => void;
  setEquipmentNotes: (text: string) => void;
};

export const useCharacterStore = create<Store>((set, get) => ({
  character: loadInitial(),

  setField: (key, value) =>
    set((state) => {
      const character = { ...state.character, [key]: value };
      save(character);
      return { character };
    }),

  setBasic: (patch) =>
    set((state) => {
      const character = { ...state.character, ...patch };
      save(character);
      return { character };
    }),

  setAttribute: (attr, value) =>
    set((state) => {
      const attributes = { ...state.character.attributes, [attr]: clamp(value, 1, 20) };
      const character = { ...state.character, attributes };
      save(character);
      return { character };
    }),

  setHP: (current, max) =>
    set((state) => {
      const hpMax = clamp(max, 0, 9999);
      const hpCur = clamp(current, 0, hpMax);
      const character = { ...state.character, hp: { current: hpCur, max: hpMax } };
      save(character);
      return { character };
    }),

  setMP: (current, max) =>
    set((state) => {
      const mpMax = clamp(max, 0, 9999);
      const mpCur = clamp(current, 0, mpMax);
      const character = { ...state.character, mp: { current: mpCur, max: mpMax } };
      save(character);
      return { character };
    }),

  bumpHP: (delta) => {
    const { character, setHP } = get();
    setHP(character.hp.current + delta, character.hp.max);
  },

  bumpMP: (delta) => {
    const { character, setMP } = get();
    setMP(character.mp.current + delta, character.mp.max);
  },

  spendMP: (cost) => {
    const { character, setMP } = get();
    if (cost <= 0) return true;
    if (character.mp.current < cost) return false;
    setMP(character.mp.current - cost, character.mp.max);
    return true;
  },

  setDefense: (value) =>
    set((state) => {
      const character = { ...state.character, combat: { ...state.character.combat, defense: clamp(value, 0, 999) } };
      save(character);
      return { character };
    }),

  setInitiativeBonus: (value) =>
    set((state) => {
      const character = {
        ...state.character,
        combat: { ...state.character.combat, initiativeBonus: clamp(value, -50, 50) },
      };
      save(character);
      return { character };
    }),

  setArmor: (armor) =>
    set((state) => {
      const character = { ...state.character, equipment: { ...state.character.equipment, armor } };
      save(character);
      return { character };
    }),

  setShield: (shield) =>
    set((state) => {
      const character = { ...state.character, equipment: { ...state.character.equipment, shield } };
      save(character);
      return { character };
    }),

  toggleTrained: (skill) =>
    set((state) => {
      const current = !!state.character.trainedSkills[skill];
      const trainedSkills = { ...state.character.trainedSkills, [skill]: !current };
      const character = { ...state.character, trainedSkills };
      save(character);
      return { character };
    }),

  setNotes: (text) =>
    set((state) => {
      const character = { ...state.character, notes: text };
      save(character);
      return { character };
    }),

  setClassAbilities: (text) =>
    set((state) => {
      const character = { ...state.character, classAbilities: text };
      save(character);
      return { character };
    }),

  setEquipmentNotes: (text) =>
    set((state) => {
      const character = { ...state.character, equipmentNotes: text };
      save(character);
      return { character };
    }),
}));
