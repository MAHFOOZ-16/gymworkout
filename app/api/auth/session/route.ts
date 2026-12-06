import { NextRequest } from "next/server";
import { getCurrentUserFromRequest, jsonError } from "@/lib/server/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    return Response.json({ user, mode: user ? "database" : "guest" });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not read session.", 500);
  }
}

