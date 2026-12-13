"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { Button } from "@/components/ui/Button";
import { backend } from "@/lib/backend/client";
import type { ApiSchemas } from "@/lib/backend/generated";
import { useToast } from "@/providers/ToastProvider";

function Verify() {
  const query = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const id = query.get("registration");
  const [remaining, setRemaining] = useState(60);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    const timer = setInterval(
      () => setRemaining((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);
  async function resend() {
    if (!id || sending) return;
    setSending(true);
    try {
      const response = await backend<ApiSchemas["PendingRegistration"]>(
        `/v1/auth/registrations/${id}/email-otp/resends`,
        { method: "POST" },
      );
      setRemaining(response.data.resend_after_seconds);
      toast.success("New code sent", "Use the latest code in your email.");
    } catch (error) {
      toast.error(
        "Could not resend code",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSending(false);
    }
  }
  return (
    <AuthFrame
      title="Verify your email"
      subtitle="Enter the six-digit code we emailed you. Codes expire after ten minutes."
    >
      {!id || !/^[0-9a-f-]{36}$/i.test(id) ? (
        <p role="alert">
          This verification link is incomplete.{" "}
          <Link href="/register" className="underline">
            Start registration again.
          </Link>
        </p>
      ) : (
        <>
          <SchemaForm
            schema="otp"
            submitLabel="Verify email"
            onSubmit={(body) =>
              backend(`/v1/auth/registrations/${id}/email-otp/verifications`, {
                method: "POST",
                body: JSON.stringify(body),
              })
            }
            onSuccess={() => {
              toast.success(
                "Email verified",
                "Your account is ready. Sign in to continue.",
              );
              router.replace("/login?verified=1");
            }}
          />
          <Button
            variant="outline"
            className="mt-5"
            loading={sending}
            disabled={remaining > 0}
            onClick={resend}
          >
            {remaining
              ? `Resend code in ${remaining}s`
              : "Resend verification code"}
          </Button>
        </>
      )}
      <p className="mt-5 text-sm">
        <Link href="/login" className="underline">
          Back to sign-in
        </Link>
      </p>
    </AuthFrame>
  );
}
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading verification…</p>}>
      <Verify />
    </Suspense>
  );
}
