import type { WorkoutDay } from "@/types/fitos";

export const WEEKLY_PLAN: Record<number, WorkoutDay> = {
  0: { label: "Full Rest", type: "rest", col: "#454568", emoji: "Z", isRest: true },
  1: { label: "Lower Body Cardio", type: "lower_cardio", col: "#00FF88", emoji: "LC", isRest: false },
  2: { label: "Active Recovery", type: "rest", col: "#454568", emoji: "AR", isRest: true },
  3: { label: "Full Body HIIT", type: "full_hiit", col: "#FF3366", emoji: "HI", isRest: false },
  4: { label: "Active Recovery", type: "rest", col: "#454568", emoji: "AR", isRest: true },
  5: { label: "Steady Cardio + Core", type: "steady_core", col: "#A78BFA", emoji: "SC", isRest: false },
  6: { label: "Active Recovery", type: "rest", col: "#454568", emoji: "AR", isRest: true },
};

export const SESSION_DURATIONS: Record<string, number> = {
  lower_cardio: 45,
  full_hiit: 55,
  steady_core: 60,
  rest: 0,
};

export const SESSION_META: Record<string, { calories: string; focus: string; instructions: string }> = {
  lower_cardio: {
    calories: "~300-500 kcal",
    focus: "Glutes + thighs + cardio",
    instructions: "Stairmaster is the anchor. If time is short, do that first.",
  },
  full_hiit: {
    calories: "~400-500 kcal",
    focus: "Highest calorie burn",
    instructions: "Move fast between stations. Rest 60 sec between circuits.",
  },
  steady_core: {
    calories: "~350-400 kcal",
    focus: "Zone 2 cardio + core",
    instructions: "Stay slightly breathless but controlled, then finish with core.",
  },
  rest: {
    calories: "Recovery",
    focus: "Walk + mobility",
    instructions: "No formal session today. Light steps and stretching count.",
  },
};

export const TRAINING_DAYS = [1, 3, 5] as const;

export function todayPlan(date = new Date()): WorkoutDay {
  return WEEKLY_PLAN[date.getDay()];
}

export function formatDateKey(date: Date): string {
  return date.toISOString().split("T")[0] ?? "";
}

export function lastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - index));
    return formatDateKey(d);
  });
}
