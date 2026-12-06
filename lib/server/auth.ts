import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash, createHmac } from "node:crypto";
import { promisify } from "node:util";
import type { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import type { Profile } from "@/types/fitos";

const scrypt = promisify(scryptCallback);

export const SESSION_COOKIE = process.env.AUTH_COOKIE_NAME ?? "fitos_session";
const SESSION_DAYS = Number(process.env.AUTH_SESSION_DAYS ?? 30);

export type DbUser = {
  id: string;
  email: string;
  name: string;
  height_cm: number;
  start_weight: number;
  target_weight: number;
  default_mode: "gym" | "home";
  home_equipment: string[];
  start_date: string | Date;
  created_at: string | Date;
};

export type AuthUser = Profile & {
  email: string;
};

function authSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SESSION_SECRET is required in production.");
  }
  return "fitos-dev-session-secret";
}

function toDateKey(value: string | Date) {
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}

function toIso(value: string | Date) {
  if (typeof value === "string") return value;
  return value.toISOString();
}

export function mapUser(row: DbUser): AuthUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    height_cm: Number(row.height_cm),
    start_weight: Number(row.start_weight),
    target_weight: Number(row.target_weight),
    default_mode: row.default_mode,
    home_equipment: row.home_equipment ?? ["none"],
    start_date: toDateKey(row.start_date),
    created_at: toIso(row.created_at),
  };
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const key = (await scrypt(password, salt, 64)) as Buffer;
  const storedKey = Buffer.from(hash, "hex");
  return storedKey.length === key.length && timingSafeEqual(storedKey, key);
}

export function hashSessionToken(token: string) {
  return createHmac("sha256", authSecret()).update(token).digest("hex");
}

export function makeSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function sessionExpiry() {
  const expires = new Date();
  expires.setDate(expires.getDate() + SESSION_DAYS);
  return expires;
}

export function setSessionCookie(response: NextResponse, token: string, expires: Date) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function createSession(userId: string) {
  const db = getDb();
  const token = makeSessionToken();
  const tokenHash = hashSessionToken(token);
  const expires = sessionExpiry();

  await db`
    insert into user_sessions (user_id, token_hash, expires_at)
    values (${userId}, ${tokenHash}, ${expires})
  `;

  return { token, expires };
}

export async function deleteSession(token: string | undefined) {
  if (!token) return;
  const db = getDb();
  await db`delete from user_sessions where token_hash = ${hashSessionToken(token)}`;
}

export async function getCurrentUserFromRequest(request: NextRequest): Promise<AuthUser | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const rows = await db<DbUser[]>`
    select u.id, u.email, u.name, u.height_cm, u.start_weight, u.target_weight,
           u.default_mode, u.home_equipment, u.start_date, u.created_at
    from user_sessions s
    join app_users u on u.id = s.user_id
    where s.token_hash = ${hashSessionToken(token)}
      and s.expires_at > now()
    limit 1
  `;

  if (!rows[0]) return null;
  return mapUser(rows[0]);
}

export async function requireUser(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) {
    throw new Response("Authentication required", { status: 401 });
  }
  return user;
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
