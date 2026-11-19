"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { backend } from "@/lib/backend/client";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
export default function ChangePassword() {
  const { session, ready, setSession } = useAuth();
  const [done, setDone] = useState(false);
  const toast = useToast();
  return (
    <AuthFrame
      title="Change your password"
      subtitle="Your existing sessions expire when the password changes."
    >
      {!ready ? (
        <p>Checking your session…</p>
      ) : done ? (
        <p>
          Password updated.{" "}
          <Link href="/login" className="underline">
            Sign in again
          </Link>
          .
        </p>
      ) : !session ? (
        <Link href="/login" className="underline">
          Sign in to change your password
        </Link>
      ) : (
        <SchemaForm
          schema="PasswordChangeInput"
          confirmPassword
          submitLabel="Change password"
          onSubmit={(body) =>
            backend("/v1/auth/current-user/password-changes", {
              method: "POST",
              body: JSON.stringify(body),
            })
          }
          onSuccess={() => {
            setSession(null);
            setDone(true);
            toast.success(
              "Password changed",
              "Sign in with your new password.",
            );
          }}
        />
      )}
    </AuthFrame>
  );
}
