import { create } from "zustand";

export type RollEntry = {
  id: string;
  label: string;
  dice: string;
  results: number[];
  bonus: number;
  total: number;
  timestamp: number;
};

type Store = {
  history: RollEntry[];
  add: (entry: RollEntry) => void;
  clear: () => void;
};

export const useRollHistoryStore = create<Store>((set) => ({
  history: [],
  add: (entry) =>
    set((state) => ({
      history: [entry, ...state.history].slice(0, 20),
    })),
  clear: () => set({ history: [] }),
}));
