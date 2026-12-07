"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { updatePrivacyRequestStatus } from "@/lib/privacy-requests-store";
import type { PrivacyRequest } from "@/types";

async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  if (!(await verifyAdminCookie(token))) throw new Error("Unauthorized");
}

export async function setPrivacyRequestStatus(
  id: string,
  status: PrivacyRequest["status"]
): Promise<void> {
  await requireAdmin();
  await updatePrivacyRequestStatus(id, status);
  revalidatePath("/admin");
}
