import { Suspense } from "react";
import { BillingPage } from "@/components/portal/collector/BillingPage";

export default function Page() {
  return (
    <Suspense fallback={<p role="status" className="p-10 text-center">Loading bills…</p>}>
      <BillingPage />
    </Suspense>
  );
}
