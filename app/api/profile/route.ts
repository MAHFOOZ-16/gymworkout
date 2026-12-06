import { NextRequest } from "next/server";
import { jsonError, requireUser, mapUser, type DbUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import type { WorkoutMode } from "@/types/fitos";

export const runtime = "nodejs";

type ProfilePayload = {
  name?: string;
  height_cm?: number;
  start_weight?: number;
  target_weight?: number;
  default_mode?: WorkoutMode;
  home_equipment?: string[];
};

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    return Response.json(user);
  } catch (error) {
    if (error instanceof Response) return error;
    return jsonError(error instanceof Error ? error.message : "Could not load profile.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const payload = (await request.json()) as ProfilePayload;
    const mode = payload.default_mode === "gym" ? "gym" : "home";
    const gear = payload.home_equipment?.length ? payload.home_equipment : ["none"];
    const db = getDb();

    const rows = await db<DbUser[]>`
      update app_users
      set name = ${payload.name?.trim() || "Athlete"},
          height_cm = ${Number(payload.height_cm ?? user.height_cm)},
          start_weight = ${Number(payload.start_weight ?? user.start_weight)},
          target_weight = ${Number(payload.target_weight ?? user.target_weight)},
          default_mode = ${mode},
          home_equipment = ${gear}
      where id = ${user.id}
      returning id, email, name, height_cm, start_weight, target_weight, default_mode, home_equipment, start_date, created_at
    `;

    return Response.json(mapUser(rows[0]));
  } catch (error) {
    if (error instanceof Response) return error;
    return jsonError(error instanceof Error ? error.message : "Could not update profile.", 500);
  }
}
