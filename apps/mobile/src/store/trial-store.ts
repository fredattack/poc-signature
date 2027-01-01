// The autograph of the training: kept in memory only, never on the wall

import { create } from 'zustand';
import type { Signature } from '@signature/shared/types';

export type Drawing = Pick<
  Signature,
  'id' | 'paths' | 'canvasSize' | 'photoPath' | 'backgroundColor' | 'edit'
>;

interface TrialState {
  drawing: Drawing | null;
  setDrawing: (drawing: Drawing) => void;
}

export const useTrialStore = create<TrialState>((set) => ({
  drawing: null,
  setDrawing: (drawing) => set({ drawing }),
}));
