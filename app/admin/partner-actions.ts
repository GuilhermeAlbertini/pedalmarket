"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { updatePartnerStatus } from "@/lib/partners-store";
import type { PartnerStatus } from "@/lib/partners-store";

export async function setPartnerStatusAction(
  id: string,
  status: PartnerStatus
): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  if (!(await verifyAdminCookie(token))) throw new Error("Unauthorized");
  await updatePartnerStatus(id, status);
  revalidatePath("/admin");
}
