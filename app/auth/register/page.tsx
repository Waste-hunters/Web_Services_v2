"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/backend/AuthFrame";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { backend } from "@/lib/backend/client";
import type { ApiSchemas } from "@/lib/backend/generated";
import { useToast } from "@/providers/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  return (
    <AuthFrame
      title="Register your business"
      subtitle="Create your administrator account, then verify your email to continue."
    >
      <SchemaForm
        schema="registration"
        submitLabel="Send verification code"
        confirmPassword
        onSubmit={(body) =>
          backend<ApiSchemas["PendingRegistration"]>(
            "/v1/auth/company-registrations",
            { method: "POST", body: JSON.stringify(body) },
          )
        }
        onSuccess={(result) => {
          const pending = (
            result as { data: ApiSchemas["PendingRegistration"] }
          ).data;
          toast.success(
            "Check your email",
            "We sent a six-digit verification code.",
          );
          router.push(
            "/verify-email?registration=" +
              encodeURIComponent(pending.registration_id),
          );
        }}
      />
      <p className="mt-5 text-sm">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#01402E] underline">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}
