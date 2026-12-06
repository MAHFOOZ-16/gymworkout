import type { WorkoutLog } from "@/types/fitos";
import { TRAINING_DAYS } from "@/lib/workoutPlan";

export function calcStreak(logs: Pick<WorkoutLog, "log_date">[]): number {
  let streak = 0;
  const d = new Date();
  for (let i = 1; i <= 120; i++) {
    d.setDate(d.getDate() - 1);
    const dow = d.getDay();
    if (!TRAINING_DAYS.includes(dow as 1 | 3 | 5)) continue;
    const k = d.toISOString().split("T")[0];
    const logged = logs.find((l) => l.log_date === k);
    if (logged) streak++;
    else break;
  }
  return streak;
}
