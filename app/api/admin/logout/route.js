import { cookies } from "next/headers";
import { COOKIE, guard } from "@/lib/auth";

export async function POST(request) {
  const denied = await guard(request);
  if (denied) return denied;
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
