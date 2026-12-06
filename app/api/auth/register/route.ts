import { NextRequest, NextResponse } from "next/server";
import { createSession, hashPassword, jsonError, normalizeEmail, setSessionCookie, validateEmail, mapUser, type DbUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import type { WorkoutMode } from "@/types/fitos";

export const runtime = "nodejs";

type RegisterPayload = {
  email?: string;
  password?: string;
  name?: string;
  height_cm?: number;
  start_weight?: number;
  target_weight?: number;
  default_mode?: WorkoutMode;
  home_equipment?: string[];
};

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as RegisterPayload;
    const email = normalizeEmail(payload.email ?? "");
    const password = payload.password ?? "";

    if (!validateEmail(email)) return jsonError("Enter a valid email address.");
    if (password.length < 8) return jsonError("Password must be at least 8 characters.");

    const db = getDb();
    const passwordHash = await hashPassword(password);
    const mode = payload.default_mode === "gym" ? "gym" : "home";
    const homeEquipment = payload.home_equipment?.length ? payload.home_equipment : ["none"];

    const users = await db<DbUser[]>`
      insert into app_users (
        email, password_hash, name, height_cm, start_weight, target_weight, default_mode, home_equipment
      )
      values (
        ${email},
        ${passwordHash},
        ${payload.name?.trim() || "Athlete"},
        ${Number(payload.height_cm ?? 170)},
        ${Number(payload.start_weight ?? 84)},
        ${Number(payload.target_weight ?? 72)},
        ${mode},
        ${homeEquipment}
      )
      returning id, email, name, height_cm, start_weight, target_weight, default_mode, home_equipment, start_date, created_at
    `;

    const user = mapUser(users[0]);
    const session = await createSession(user.id);
    const response = NextResponse.json({ user });
    setSessionCookie(response, session.token, session.expires);
    return response;
  } catch (error) {
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return jsonError("An account with this email already exists.", 409);
    }
    return jsonError(error instanceof Error ? error.message : "Registration failed.", 500);
  }
}
