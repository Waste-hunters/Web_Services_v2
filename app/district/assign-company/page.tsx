import { redirect } from "next/navigation";

// Collector assignment is edited on the service area itself, so this page now lives there.
export default function AssignCompanyPage() {
  redirect("/district/regions");
}
