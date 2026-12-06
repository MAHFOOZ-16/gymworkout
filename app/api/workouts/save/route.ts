import { NextRequest } from "next/server";
import { jsonError, requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { formatDateKey } from "@/lib/workoutPlan";
import type { BodyMetric, WorkoutMode, WorkoutType } from "@/types/fitos";

export const runtime = "nodejs";

type SaveWorkoutPayload = {
  session_type: WorkoutType;
  mode: WorkoutMode;
  exercises_completed: Record<string, boolean>;
  completion_pct: number;
  duration_mins: number;
  body_weight: number | null;
  notes: string | null;
  metric: Omit<Partial<BodyMetric>, "id" | "user_id" | "created_at" | "log_date">;
};

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const payload = (await request.json()) as SaveWorkoutPayload;
    const db = getDb();
    const logDate = formatDateKey(new Date());
    const completion = Math.max(0, Math.min(100, Number(payload.completion_pct ?? 0)));

    await db.begin(async (tx) => {
      await tx`
        insert into workout_logs (
          user_id, log_date, session_type, mode, exercises_completed, completion_pct,
          duration_mins, body_weight, notes
        )
        values (
          ${user.id},
          ${logDate},
          ${payload.session_type},
          ${payload.mode},
          ${tx.json(payload.exercises_completed ?? {})},
          ${completion},
          ${Number(payload.duration_mins ?? 0)},
          ${payload.body_weight},
          ${payload.notes}
        )
        on conflict (user_id, log_date)
        do update set
          session_type = excluded.session_type,
          mode = excluded.mode,
          exercises_completed = excluded.exercises_completed,
          completion_pct = excluded.completion_pct,
          duration_mins = excluded.duration_mins,
          body_weight = excluded.body_weight,
          notes = excluded.notes
      `;

      const metric = payload.metric ?? {};
      const hasMetric = Object.values(metric).some((value) => value !== null && value !== undefined);
      if (hasMetric) {
        await tx`
          insert into body_metrics (user_id, log_date, weight_kg, waist_cm, hips_cm, thigh_cm)
          values (
            ${user.id},
            ${logDate},
            ${metric.weight_kg ?? null},
            ${metric.waist_cm ?? null},
            ${metric.hips_cm ?? null},
            ${metric.thigh_cm ?? null}
          )
          on conflict (user_id, log_date)
          do update set
            weight_kg = excluded.weight_kg,
            waist_cm = excluded.waist_cm,
            hips_cm = excluded.hips_cm,
            thigh_cm = excluded.thigh_cm
        `;
      }
    });

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Response) return error;
    return jsonError(error instanceof Error ? error.message : "Could not save workout.", 500);
  }
}
