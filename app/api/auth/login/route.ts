import { NextRequest, NextResponse } from "next/server";
import { createSession, jsonError, mapUser, normalizeEmail, setSessionCookie, validateEmail, verifyPassword, type DbUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as { email?: string; password?: string };
    const email = normalizeEmail(payload.email ?? "");
    const password = payload.password ?? "";

    if (!validateEmail(email) || !password) return jsonError("Email or password is incorrect.", 401);

    const db = getDb();
    const rows = await db<Array<DbUser & { password_hash: string }>>`
      select id, email, password_hash, name, height_cm, start_weight, target_weight,
             default_mode, home_equipment, start_date, created_at
      from app_users
      where email = ${email}
      limit 1
    `;

    const row = rows[0];
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return jsonError("Email or password is incorrect.", 401);
    }

    const user = mapUser(row);
    const session = await createSession(user.id);
    const response = NextResponse.json({ user });
    setSessionCookie(response, session.token, session.expires);
    return response;
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Login failed.", 500);
  }
}
