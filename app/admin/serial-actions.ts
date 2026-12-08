"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { resolveSerialFlag } from "@/lib/serial-registry";

async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  const isValid = await verifyAdminCookie(token);
  if (!isValid) throw new Error("Unauthorized");
}

export async function resolveSerialFlagAction(
  id: string,
  resolution: "confirmed" | "dismissed"
): Promise<void> {
  await requireAdmin();
  await resolveSerialFlag(id, resolution, "admin");
  revalidatePath("/admin");
  revalidatePath("/anuncios");
}
