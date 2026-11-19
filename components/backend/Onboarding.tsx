"use client";
import { backend } from "@/lib/backend/client";
import { useBackend } from "@/lib/backend/hooks";
import { SchemaForm, type Choices } from "./SchemaForm";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/providers/ToastProvider";
import { useState } from "react";
import type { Row } from "./ResourcePanel";
export function Onboarding({
  choices,
  onSuccess,
}: {
  choices: Choices;
  onSuccess: () => void;
}) {
  const progress = useBackend<Row>("/v1/companies/current/onboarding");
  const company = useBackend<Row>("/v1/companies/current");
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const saved = () => {
    progress.reload();
    onSuccess();
    toast.success("Onboarding updated");
  };
  if (progress.error || company.error)
    return (
      <p role="alert">{progress.error?.message || company.error?.message}</p>
    );
  if (!progress.data || !company.data) return <p>Loading onboarding…</p>;
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-[#E6F0EC] p-4 text-sm text-[#01402E]">
        1. Confirm business details → 2. Add branches and locations → 3. Finish
        onboarding → 4. Add bins at each location and provision IoT devices.
      </div>
      <section className="rounded-2xl bg-white p-5 dark:bg-[#0D211A]">
        <h2 className="mb-4 text-lg font-semibold">Business information</h2>
        <SchemaForm
          schema="profile"
          initial={company.data}
          choices={choices}
          submitLabel="Save business information"
          onSubmit={(body) =>
            backend("/v1/companies/current/business-profile", {
              method: "PUT",
              body: JSON.stringify(body),
            })
          }
          onSuccess={saved}
        />
      </section>
      <section className="rounded-2xl bg-white p-5 dark:bg-[#0D211A]">
        <h2 className="mb-4 text-lg font-semibold">Add a branch or location</h2>
        <SchemaForm
          schema="location"
          choices={choices}
          submitLabel="Add location"
          onSubmit={(body) =>
            backend("/v1/companies/current/onboarding/locations", {
              method: "POST",
              body: JSON.stringify(body),
            })
          }
          onSuccess={saved}
          resetAfterSuccess
        />
      </section>
      <section className="rounded-2xl bg-white p-5 dark:bg-[#0D211A]">
        <h2 className="mb-2 font-semibold">Complete onboarding</h2>
        <p className="mb-4 text-sm">
          {progress.data.profile_complete
            ? "Business profile complete."
            : "Complete all business profile fields."}{" "}
          {Number(progress.data.location_count || 0)} location(s) registered.
        </p>
        <Button
          disabled={
            !progress.data.profile_complete ||
            !Number(progress.data.location_count)
          }
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await backend("/v1/companies/current/onboarding/completion", {
                method: "POST",
              });
              saved();
            } catch (error) {
              toast.error(
                "Could not finish onboarding",
                error instanceof Error ? error.message : "Please try again.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          Finish onboarding
        </Button>
      </section>
    </div>
  );
}
