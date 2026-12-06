import type { CSSProperties } from "react";
import Link from "next/link";
import { SESSION_DURATIONS, TRAINING_DAYS, WEEKLY_PLAN } from "@/lib/workoutPlan";
import type { WorkoutType } from "@/types/fitos";

const DAY_COPY: Record<WorkoutType, { code: string; focus: string; machine: string }> = {
  lower_cardio: { code: "Lower cardio", focus: "Stairmaster and lower-body burn", machine: "Stairs / incline / bike" },
  full_hiit: { code: "Full HIIT", focus: "Rowing, ropes, box step-ups, sprints", machine: "Machines + intervals" },
  steady_core: { code: "Steady + core", focus: "Incline walk, low impact cardio, core", machine: "Treadmill / elliptical" },
  rest: { code: "Recovery", focus: "Mobility and light steps", machine: "Walk / stretch" },
};

export function WeekCircuit({ activeType }: { activeType?: WorkoutType }) {
  return (
    <div className="week-circuit">
      {TRAINING_DAYS.map((day, index) => {
        const plan = WEEKLY_PLAN[day];
        const active = activeType === plan.type;
        const copy = DAY_COPY[plan.type];
        return (
          <Link
            key={day}
            href={`/exercises?session=${plan.type}`}
            className={`week-node-card ${active ? "is-active" : ""}`}
            style={{ "--node-col": plan.col } as CSSProperties}
          >
            <div className="week-node-topline">
              <span>Day {index + 1}</span>
              <span>{SESSION_DURATIONS[plan.type]} min</span>
            </div>
            <span className="display week-node-day">{day === 1 ? "Mon" : day === 3 ? "Wed" : "Fri"}</span>
            <strong>{plan.label}</strong>
            <p>{copy.focus}</p>
            <small>{copy.code} · {copy.machine}</small>
          </Link>
        );
      })}
    </div>
  );
}
