export type Spell = {
  id: string;
  name: string;
  costMP: number;
  kind: "UTILITY" | "DAMAGE" | "HEAL";
  attackRoll?: "MAGIC_ATTACK";
  damageDice?: string;
  notes?: string;
  icon: string;
};

export const SPELLS: Spell[] = [
  { id: "luz", name: "Luz", costMP: 0, kind: "UTILITY", notes: "Cria luz forte em objeto/área pequena.", icon: "💡" },
  { id: "faisca", name: "Faísca", costMP: 0, kind: "DAMAGE", damageDice: "1d6", notes: "Dano mágico; pode acender inflamáveis.", icon: "⚡" },
  { id: "empurrao", name: "Empurrão Arcano", costMP: 0, kind: "UTILITY", notes: "Empurra alvo pequeno/médio; pode derrubar.", icon: "💨" },
  { id: "toque-rest", name: "Toque Restaurador", costMP: 0, kind: "HEAL", damageDice: "1d6", notes: "Cura 1d6; não funciona em mortos-vivos.", icon: "✋" },

  { id: "bola-ignea", name: "Bola Ígnea", costMP: 2, kind: "DAMAGE", damageDice: "1d10", notes: "Se tirar 8+ no dado: alvo pega fogo (1d6/rodada).", icon: "🔥" },
  { id: "lanca-gelo", name: "Lança de Gelo", costMP: 2, kind: "DAMAGE", damageDice: "1d10", notes: "−1 movimento e −1 defesa por 1 rodada.", icon: "🧊" },
  { id: "descarga", name: "Descarga Elétrica", costMP: 2, kind: "DAMAGE", damageDice: "1d10", notes: "Se falhar por muito: paralisa 1 ação.", icon: "⚡" },
  { id: "armadura-mistica", name: "Armadura Mística", costMP: 2, kind: "UTILITY", notes: "Concede mitigação 2 por algumas rodadas.", icon: "🛡️" },

  { id: "explosao", name: "Explosão Flamejante", costMP: 4, kind: "DAMAGE", damageDice: "2d10", notes: "Área pequena; pode incendiar.", icon: "💥" },
  { id: "prisao-gelo", name: "Prisão de Gelo", costMP: 4, kind: "UTILITY", notes: "Imobiliza; sofre 1d10/rodada se tentar sair.", icon: "🧊" },
  { id: "corrente", name: "Corrente Elétrica", costMP: 4, kind: "DAMAGE", damageDice: "1d10", notes: "Atinge até 3 alvos próximos (1d10 por alvo).", icon: "⚡" },
  { id: "cura-maior", name: "Cura Maior", costMP: 4, kind: "HEAL", damageDice: "2d10", notes: "Cura forte; remove condições leves.", icon: "❤️" },
];
