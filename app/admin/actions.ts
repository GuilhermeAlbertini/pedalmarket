"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { updateStatus, deleteListing, getListingById, LISTING_ID_REGEX } from "@/lib/store";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { getMatchingAlerts } from "@/lib/search-alerts";
import { sendAlertNotification } from "@/lib/email";
import type { StoredListing } from "@/lib/store";

const statusSchema = z.object({
  id: z.string().regex(LISTING_ID_REGEX),
  status: z.enum(["pending", "published", "rejected"]),
});

async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  const isValid = await verifyAdminCookie(token);
  if (!isValid) throw new Error("Unauthorized");
}

export async function setListingStatus(
  id: string,
  status: StoredListing["status"]
): Promise<void> {
  await requireAdmin();

  const parsed = statusSchema.safeParse({ id, status });
  if (!parsed.success) throw new Error("Invalid input");

  await updateStatus(parsed.data.id, parsed.data.status);

  if (parsed.data.status === "published") {
    try {
      const listing = await getListingById(parsed.data.id);
      if (listing) {
        const alerts = await getMatchingAlerts(listing);
        await Promise.allSettled(
          alerts.map((a) => sendAlertNotification(a.email, listing, a.unsubscribe_token))
        );
      }
    } catch (err) {
      console.error("[admin] alert notification error:", err);
    }
  }

  revalidatePath("/admin");
  revalidatePath("/anuncios");
  revalidatePath(`/anuncios/${id}`);
}

export async function deleteListingAction(id: string): Promise<void> {
  await requireAdmin();

  if (!LISTING_ID_REGEX.test(id)) throw new Error("Invalid id");

  await deleteListing(id);
  revalidatePath("/admin");
  revalidatePath("/anuncios");
}
