"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAdmin } from "@/lib/api/auth";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthFrame } from "@/components/backend/AuthFrame";

function SignIn() {
  const router = useRouter();
  const query = useSearchParams();
  const auth = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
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
      const home = {
        organization: "/organization",
        company: "/company",
        district: "/district",
        buyer: "/buyer",
        developer: "/developer",
        admin: "/admin",
        driver: "/company",
      }[session.role];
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
      title="Welcome back"
      subtitle="Sign in with your verified Wastrica account."
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          maxLength={255}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          maxLength={72}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Keep this session after closing my browser
        </label>
        <Button type="submit" loading={busy} className="w-full">
          Sign in
        </Button>
        <p className="text-sm text-[#5A6F66]">
          New to Wastrica?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#01402E] underline"
          >
            Create an account
          </Link>
        </p>
        <p className="text-sm">
          <Link href="/auth/forgot-password" className="underline">
            Forgot your password?
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}
export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading sign-in…</p>}>
      <SignIn />
    </Suspense>
  );
}
