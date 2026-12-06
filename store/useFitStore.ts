"use client";

import { create } from "zustand";
import type { WorkoutMode } from "@/types/fitos";

type FitState = {
  mode: WorkoutMode;
  setMode: (mode: WorkoutMode) => void;
};

export const useFitStore = create<FitState>((set) => ({
  mode: "gym",
  setMode: (mode) => set({ mode }),
}));
