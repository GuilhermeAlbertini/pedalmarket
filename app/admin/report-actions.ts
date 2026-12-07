"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { updateReportStatus } from "@/lib/reports-store";
import type { Report } from "@/types";

async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  if (!(await verifyAdminCookie(token))) throw new Error("Unauthorized");
}

export async function setReportStatus(
  id: string,
  status: Report["status"]
): Promise<void> {
  await requireAdmin();
  await updateReportStatus(id, status);
  revalidatePath("/admin");
}
