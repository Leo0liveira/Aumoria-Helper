declare module "@3d-dice/dice-box" {
  export interface DiceBoxOptions {
    assetPath?: string;
    gravity?: number;
    spinForce?: number;
    throwForce?: number;
    lightIntensity?: number;
    shadows?: boolean;
    theme?: string;
    scale?: number;
  }

  export interface DieRoll {
    value: number;
  }

  export interface RollGroup {
    rolls: DieRoll[];
  }

  export interface RollResult {
    rolls: RollGroup[];
  }

  export default class DiceBox {
    constructor(container: string | HTMLElement, options?: DiceBoxOptions);
    init(): Promise<void>;
    roll(dice: string): Promise<RollResult | RollGroup[]>;
    updateConfig?(options: Partial<DiceBoxOptions>): void;
    onRollComplete?: (rolls: RollGroup[]) => void;
  }
}

