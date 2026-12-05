import { redirect } from "next/navigation";

// Consolidate the retired standalone IIA landing page into the current Dia4AI journey.
export default function LegacyLandingPage() {
  redirect("/");
}
