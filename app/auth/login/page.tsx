"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { loginAdmin } from "@/lib/api/auth";
import { useAuth } from "@/providers/AuthProvider";
import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  AuthFrame,
  authInput,
  authPrimaryButton,
} from "@/components/backend/AuthFrame";

const HOME: Record<string, string> = {
  organization: "/organization",
  company: "/company",
  district: "/district",
  buyer: "/buyer",
  developer: "/developer",
  admin: "/admin",
  driver: "/company",
};

function GoogleMark() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

function SignIn() {
  const router = useRouter();
  const query = useSearchParams();
  const auth = useAuth();
  const toast = useToast();
  const { t } = useI18n();
  const [email, setEmail] = useState(query.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const session = await loginAdmin({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: remember,
      });
      auth.setSession(session);
      toast.success("Welcome back", session.name);
      const home = HOME[session.role] ?? "/organization";
      const next = query.get("next");
      router.replace(
        next && (next === home || next.startsWith(home + "/")) ? next : home,
      );
    } catch (failure) {
      const text =
        failure instanceof Error
          ? failure.message
          : "Sign-in failed. Please try again.";
      setError(text);
      toast.error("Unable to sign in", text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Welcome back !"
      subtitle="Welcome back! Please enter your details."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]"
          >
            {t("auth.email")}
          </label>
          <input
            id="login-email"
            type="email"
            name="email"
            required
            maxLength={255}
            autoComplete="username"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`${authInput} py-3 text-[14px]`}
          />
        </div>
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]"
          >
            {t("auth.password")}
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
              maxLength={72}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${authInput} py-3 pr-11 text-[14px]`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] transition hover:text-[#334155]"
            >
              {showPassword ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between pt-0.5 text-[13px]">
          <label className="flex cursor-pointer items-center gap-2 text-[#475569] hover:text-[#0F172A]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#083D32]"
            />
            <span>{t("auth.rememberMe")}</span>
          </label>
          <Link
            href="/auth/forgot-password"
            className="font-bold text-[#083D32] hover:underline"
          >
            Forgot password
          </Link>
        </div>
        <div className="space-y-3 pt-1.5">
          <button type="submit" disabled={busy} className={authPrimaryButton}>
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>{t("auth.signingIn")}</span>
              </>
            ) : (
              <span>{t("auth.signIn")}</span>
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              toast.info(
                "Google sign-in is not available yet",
                "Use your email address and password.",
              )
            }
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-[14px] font-semibold text-[#1E293B] transition hover:bg-[#F8FAFC]"
          >
            <GoogleMark />
            <span>Sign in with Google</span>
          </button>
        </div>
      </form>
      <p className="mt-6 text-center text-[13px] text-[#64748B]">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-bold text-[#083D32] underline-offset-4 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </AuthFrame>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#061A14] p-8 text-[13px] text-[#5EF2C1]">
          Loading sign-in…
        </div>
      }
    >
      <SignIn />
    </Suspense>
  );
}
