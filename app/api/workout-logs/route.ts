import { NextRequest } from "next/server";
import { jsonError, requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const db = getDb();
    const logs = await db`
      select id::text, user_id::text, log_date::text, session_type, mode, exercises_completed,
             completion_pct, duration_mins, body_weight, notes, created_at
      from workout_logs
      where user_id = ${user.id}
      order by log_date desc
    `;
    return Response.json(logs);
  } catch (error) {
    if (error instanceof Response) return error;
    return jsonError(error instanceof Error ? error.message : "Could not load workout logs.", 500);
  }
}

