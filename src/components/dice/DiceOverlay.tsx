import { forwardRef, useEffect, useRef, useImperativeHandle } from "react";
import { getDiceBox } from "../../dice/diceBox";
import type { RollGroup, DieRoll } from "@3d-dice/dice-box";

export type DiceOverlayHandle = {
  getContainer: () => HTMLDivElement | null;
};

type Props = {
  onResult?: (results: number[]) => void;
  onReady?: (container: HTMLDivElement | null) => void;
};

const DiceOverlay = forwardRef<DiceOverlayHandle, Props>(({ onResult, onReady }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    getContainer: () => containerRef.current,
  }));

  useEffect(() => {
    if (!containerRef.current) {
      onReady?.(null);
      return;
    }

    // notify parent the container exists
    onReady?.(containerRef.current);

    getDiceBox(containerRef.current).then((box) => {
      box.onRollComplete = (rolls: RollGroup[]) => {
        const values: number[] = [];
        rolls.forEach((r: RollGroup) =>
          r.rolls.forEach((die: DieRoll) => values.push(die.value))
        );
        onResult?.(values);
      };
    });
  }, [onResult, onReady]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 pointer-events-none no-print"
    />
  );
});

export default DiceOverlay;
