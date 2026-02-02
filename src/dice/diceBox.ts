import DiceBox from "@3d-dice/dice-box";

let diceBox: DiceBox | null = null;

export async function getDiceBox(container: HTMLElement): Promise<DiceBox> {
  if (diceBox) return diceBox;

  // DiceBox requires a selector string, so we need to ensure the element has an id
  if (!container.id) {
    container.id = `dice-box-${Math.random().toString(36).slice(2, 11)}`;
  }

  diceBox = new DiceBox(`#${container.id}`, {
    assetPath: "/assets/dice-box/",
    gravity: 9.8,
    spinForce: 6,
    throwForce: 5,
    lightIntensity: 0.9,
    shadows: true,
    theme: "default",
    scale: 22, // Tamanho dos dados
  });

  await diceBox.init();
  
  // Aplicar scale após inicialização se o método existir
  if (diceBox.updateConfig) {
    diceBox.updateConfig({ scale: 22 });
  }
  
  return diceBox;
}
