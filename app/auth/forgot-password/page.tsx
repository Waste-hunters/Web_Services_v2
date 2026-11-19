"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { backend } from "@/lib/backend/client";
import type { ApiSchemas } from "@/lib/backend/generated";
import { useToast } from "@/providers/ToastProvider";
export default function ForgotPassword() {
  const [id, setId] = useState("");
  const [done, setDone] = useState(false);
  const toast = useToast();
  return (
    <AuthFrame
      title="Recover your account"
      subtitle="Request an email code, then choose a new password."
    >
      {done ? (
        <p>
          Your password was updated.{" "}
          <Link href="/login" className="underline">
            Sign in again
          </Link>
          .
        </p>
      ) : id ? (
        <SchemaForm
          schema="PasswordRecoveryVerification"
          initial={{ registration_id: id }}
          hidden={["registration_id"]}
          confirmPassword
          submitLabel="Reset password"
          onSubmit={(body) =>
            backend("/v1/auth/password-recovery-verifications", {
              method: "POST",
              body: JSON.stringify(body),
            })
          }
          onSuccess={() => {
            setDone(true);
            toast.success(
              "Password updated",
              "Previous sessions have expired. Sign in again.",
            );
          }}
        />
      ) : (
        <SchemaForm
          schema="PasswordRecoveryInput"
          submitLabel="Request recovery code"
          onSubmit={(body) =>
            backend<ApiSchemas["PendingRegistration"]>(
              "/v1/auth/password-recovery-requests",
              { method: "POST", body: JSON.stringify(body) },
            )
          }
          onSuccess={(result) => {
            setId(
              (result as { data: ApiSchemas["PendingRegistration"] }).data
                .registration_id,
            );
            toast.success(
              "Check your inbox",
              "If the account is active, a recovery code has been sent.",
            );
          }}
        />
      )}
    </AuthFrame>
  );
}
