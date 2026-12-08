import { getAllListings } from "@/lib/store";
import EncontreSuaBikeWizard from "./Wizard";

export const dynamic = "force-dynamic";

export default async function EncontreSuaBikePage() {
  const listings = await getAllListings();
  return <EncontreSuaBikeWizard listings={listings} />;
}
