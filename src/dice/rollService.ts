import { getDiceBox } from "./diceBox";
import type { RollGroup, DieRoll } from "@3d-dice/dice-box";

export type RollResult = {
  dice: string;
  results: number[];
  total: number;
};

export async function rollDice(
  container: HTMLElement,
  dice: string,
  bonus = 0
): Promise<RollResult> {
  const box = await getDiceBox(container);

  const roll = await box.roll(dice);

  const values: number[] = [];
  
  // Debug: log the structure to understand what we're getting
  console.log('Roll result structure:', roll);
  
  // The roll() method might return RollGroup[] directly, not wrapped in {rolls: RollGroup[]}
  if (Array.isArray(roll)) {
    // If roll is directly an array of RollGroups
    roll.forEach((r: RollGroup) => {
      if (r && Array.isArray(r.rolls)) {
        r.rolls.forEach((d: DieRoll) => {
          if (d && typeof d.value === 'number') {
            values.push(d.value);
          }
        });
      } else if (r && 'value' in r && typeof (r as DieRoll).value === 'number') {
        // If r is directly a DieRoll
        values.push((r as DieRoll).value);
      }
    });
  } else if (roll && typeof roll === 'object' && 'rolls' in roll && Array.isArray(roll.rolls)) {
    // If roll has a rolls property
    roll.rolls.forEach((r: RollGroup) => {
      if (r && Array.isArray(r.rolls)) {
        r.rolls.forEach((d: DieRoll) => {
          if (d && typeof d.value === 'number') {
            values.push(d.value);
          }
        });
      } else if (r && 'value' in r && typeof (r as DieRoll).value === 'number') {
        // If r is directly a DieRoll
        values.push((r as DieRoll).value);
      }
    });
  }
  
  console.log('Extracted values:', values);

  const total = values.reduce((a, b) => a + b, 0) + bonus;

  return {
    dice,
    results: values,
    total,
  };
}
