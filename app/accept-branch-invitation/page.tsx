"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { backend } from "@/lib/backend/client";
import type { ApiSchemas } from "@/lib/backend/generated";
import { useToast } from "@/providers/ToastProvider";

export default function AcceptBranchInvitation() {
  const [token, setToken] = useState<string | null>(null);
  const captured = useRef<string | null>(null);
  const router = useRouter();
  const toast = useToast();
  useEffect(() => {
    if (captured.current === null) {
      captured.current =
        new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
      window.history.replaceState(null, "", window.location.pathname);
    }
    setToken(captured.current);
  }, []);
  return (
    <AuthFrame
      title="Join your branch"
      subtitle="Choose your own password, then verify the email address your company administrator invited."
    >
      {token === null ? (
        <p>Loading invitation…</p>
      ) : !token ? (
        <p role="alert">
          This invitation link is missing its token. Open the complete link from
          your invitation email.
        </p>
      ) : (
        <SchemaForm
          schema="acceptance"
          hidden={["invitation_token"]}
          initial={{ invitation_token: token }}
          confirmPassword
          submitLabel="Send verification code"
          onSubmit={(body) =>
            backend<ApiSchemas["PendingRegistration"]>(
              "/v1/auth/branch-admin-invitation-acceptances",
              { method: "POST", body: JSON.stringify(body) },
            )
          }
          onSuccess={(result) => {
            const pending = (
              result as { data: ApiSchemas["PendingRegistration"] }
            ).data;
            toast.success(
              "Check your email",
              "Verify your email to accept this invitation.",
            );
            router.replace(
              "/verify-email?registration=" +
                encodeURIComponent(pending.registration_id),
            );
          }}
        />
      )}
    </AuthFrame>
  );
}
