import type { WorkoutLog } from "@/types/fitos";
import { TRAINING_DAYS } from "@/lib/workoutPlan";

export function getMissedCardioSessions(logs: Pick<WorkoutLog, "log_date">[]): number {
  let missed = 0;
  const today = new Date();
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dow = d.getDay();
    if (!TRAINING_DAYS.includes(dow as 1 | 3 | 5)) continue;
    const dateStr = d.toISOString().split("T")[0];
    const found = logs.find((l) => l.log_date === dateStr);
    if (found) break;
    missed++;
  }
  return Math.min(missed, 3);
}

export const RECOVERY_PROTOCOLS = [
  {
    missed: 0,
    col: "#00FF88",
    title: "Cardio locked in",
    action: "You're on track with the 3-day home cardio plan.",
    tip: "Keep it simple: log today's session when it is done.",
  },
  {
    missed: 1,
    col: "#00FF88",
    title: "Missed 1 cardio session",
    action: "Do the missed home cardio session today. Keep the next planned day as normal.",
    tip: "No punishment workout. Just complete one session and move on.",
  },
  {
    missed: 2,
    col: "#F59E0B",
    title: "Missed 2 cardio sessions",
    action: "Do a 30-min at-home reset: 20 min dance cardio or brisk walking + 10 min core.",
    tip: "Do not double up. Restart the normal Monday-Wednesday-Friday rhythm after this.",
  },
  {
    missed: 3,
    col: "#FF3366",
    title: "Missed 3+ cardio sessions",
    action: "Restart with Day 1: Lower Body Cardio at home. Jump squats, lunges, bridges, kicks, hops, wall sit.",
    tip: "The goal is momentum, not making up lost days. One clean home session gets you back in.",
  },
] as const;
