import { guard } from "@/lib/auth";
import { deleteMessage } from "@/lib/content";

export async function DELETE(request) {
  const denied = await guard(request);
  if (denied) return denied;
  const { id } = await request.json().catch(() => ({}));
  await deleteMessage(id);
  return Response.json({ ok: true });
}
