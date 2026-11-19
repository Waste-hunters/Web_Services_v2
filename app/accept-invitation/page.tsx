"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { backend } from "@/lib/backend/client";
import type { ApiSchemas } from "@/lib/backend/generated";
import { useToast } from "@/providers/ToastProvider";
export default function InvitationPage() {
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
      title="Accept your invitation"
      subtitle="Choose your own password, then verify the invited email address."
    >
      {token === null ? (
        <p>Loading invitation…</p>
      ) : !token ? (
        <p role="alert">
          Open the complete invitation link from your email. Its single-use
          token is required.
        </p>
      ) : (
        <SchemaForm
          schema="MembershipAcceptance"
          initial={{ invitation_token: token }}
          hidden={["invitation_token"]}
          confirmPassword
          submitLabel="Email verification code"
          onSubmit={(body) =>
            backend<ApiSchemas["PendingRegistration"]>(
              "/v1/auth/account-invitation-acceptances",
              { method: "POST", body: JSON.stringify(body) },
            )
          }
          onSuccess={(result) => {
            toast.success("Check your email");
            router.replace(
              "/verify-email?registration=" +
                encodeURIComponent(
                  (result as { data: ApiSchemas["PendingRegistration"] }).data
                    .registration_id,
                ),
            );
          }}
        />
      )}
    </AuthFrame>
  );
}
