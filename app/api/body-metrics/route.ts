import { NextRequest } from "next/server";
import { jsonError, requireUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const db = getDb();
    const metrics = await db`
      select id::text, user_id::text, log_date::text, weight_kg, waist_cm, hips_cm, thigh_cm, created_at
      from body_metrics
      where user_id = ${user.id}
      order by log_date asc
    `;
    return Response.json(metrics);
  } catch (error) {
    if (error instanceof Response) return error;
    return jsonError(error instanceof Error ? error.message : "Could not load body metrics.", 500);
  }
}

