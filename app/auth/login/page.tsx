'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import { loginAdmin } from '@/lib/api/auth';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';

function tryRegisteredOrganizationLogin(
  email: string,
  password: string
): { organization: Record<string, unknown> } | null {
  if (typeof window === 'undefined') return null;
  try {
    const orgs: Array<Record<string, unknown> & { email: string; password: string }> = JSON.parse(
      localStorage.getItem('wastrica_registered_orgs') || '[]'
    );
    const match = orgs.find((o) => o.email === email && o.password === password);
    if (!match) return null;
    const organization = {
      _id: match._id,
      organizationName: match.organizationName,
      organizationType: match.organizationType,
      email: match.email,
      phoneNumber: match.phoneNumber,
      contactPerson: match.contactPerson,
      location: {
        district: match.district,
        sector: match.sector,
        address: match.address,
      },
      devicesCount: 0,
      isVerified: false,
      registeredAt: new Date().toISOString(),
    };
    localStorage.setItem('wastrica_org_profile', JSON.stringify(organization));
    return { organization };
  } catch {
    return null;
  }
}

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const { language, setLanguage, t } = useI18n();
  const { success } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoUrl, setVideoUrl] = useState('/login-video.mp4');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    let objectUrl = '';
    fetch('/login-video.mp4')
      .then((res) => {
        if (!res.ok) throw new Error('Video fetch failed');
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setVideoUrl(objectUrl);
      })
      .catch(() => {
        setVideoUrl('/login-video.mp4');
      });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const legacyRoutes: Record<string, { role: string; route: string }> = {
        'agruni@wastrica.io': { role: 'district', route: '/district' },
        'serenahotel@wastrica.io': { role: 'organization', route: '/organization' },
        'dev@wastrica.io': { role: 'developer', route: '/developer' },
      };

      if (legacyRoutes[normalizedEmail] && password === '12345678') {
        const { role, route } = legacyRoutes[normalizedEmail];
        localStorage.setItem('wastrica_token', `demo_${role}_token`);
        localStorage.setItem('wastrica_role', role);
        if (role === 'organization') {
          localStorage.setItem(
            'wastrica_org_profile',
            JSON.stringify({
              _id: 'org_demo_hotel',
              organizationName: 'Serena Hotel Kigali',
              organizationType: 'Hotel',
              email: 'serenahotel@wastrica.io',
              phoneNumber: '+250 788 555 005',
              contactPerson: 'Marie Uwase',
              location: { district: 'Kigali', sector: 'Kiyovu', address: 'KN 3 Ave' },
              devicesCount: 3,
              isVerified: true,
              registeredAt: '2025-04-01',
            })
          );
        }
        router.push(route);
        return;
      }

      const registeredOrg = tryRegisteredOrganizationLogin(email.trim(), password);
      if (registeredOrg) {
        localStorage.setItem('wastrica_token', 'demo_organization_token');
        localStorage.setItem('wastrica_role', 'organization');
        router.push('/organization');
        return;
      }

      const session = await loginAdmin({
        email: normalizedEmail,
        password,
        rememberMe,
      });
      setSession(session);
      success('Welcome back', session.name);
      if (session.mustChangePassword) {
        router.push('/auth/change-password?forced=1');
      } else {
        const nextUrl = searchParams.get('next');
        if (session.role === 'company') {
          router.push(nextUrl && nextUrl.startsWith('/company') ? nextUrl : '/company');
        } else if (session.role === 'district') {
          router.push(nextUrl && nextUrl.startsWith('/district') ? nextUrl : '/district');
        } else if (session.role === 'organization') {
          router.push(nextUrl && nextUrl.startsWith('/organization') ? nextUrl : '/organization');
        } else if (session.role === 'buyer') {
          router.push(nextUrl && nextUrl.startsWith('/buyer') ? nextUrl : '/buyer');
        } else if (session.role === 'developer') {
          router.push(nextUrl && nextUrl.startsWith('/developer') ? nextUrl : '/developer');
        } else {
          router.push(nextUrl && nextUrl.startsWith('/admin') ? nextUrl : '/admin');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#061A14] px-4 py-8 sm:px-6 lg:px-10">
      {/* Full-viewport background video & dark emerald texture (matches outer frame in reference) */}
      <video
        key={`bg-${videoUrl}`}
        src={videoUrl}
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#051C15]/60 backdrop-blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,12,9,0.75)_100%)]"
      />

      {/* Centered Medium White Card with Thin Frame & Reduced Border Radius */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 grid w-full max-w-[1040px] grid-cols-1 rounded-[16px] bg-white p-2 shadow-[0_28px_70px_rgba(0,0,0,0.5)] lg:min-h-[600px] lg:grid-cols-12"
      >
        {/* LEFT PANEL: Inset Video Showcase with Tighter Radius */}
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[12px] bg-[#08221A] p-6 sm:p-7 lg:col-span-6 lg:min-h-full">
          <video
            key={`card-${videoUrl}`}
            src={videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Subtle top vignette only for logo legibility */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#061A14]/95 via-[#061A14]/50 to-transparent" />

          {/* Top-Left Logo */}
          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Image
                src="/logo_main.png"
                alt="Wastrica"
                width={26}
                height={26}
                style={{ width: 'auto', height: 'auto' }}
                className="h-6 w-auto object-contain brightness-0 invert transition-transform group-hover:scale-105"
                priority
              />
              <span className="text-[16px] font-extrabold uppercase tracking-wider text-white">
                Wastrica
              </span>
            </Link>
          </div>

          {/* Bottom Showcase Content */}
          <div className="relative z-10 space-y-2 pt-6 max-w-[480px]">
            <h2 className="text-[24px] font-black leading-tight text-white sm:text-[28px]">
              Know your waste, grow your value.
            </h2>
            <p className="text-[13.5px] leading-relaxed text-emerald-100/90">
              Connect facilities with smart IoT weighing, verified recycling diversion, and automated REMA regulatory reporting.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: Clean White Form Scaled to Fit the Panel */}
        <div className="relative flex flex-col justify-between bg-white px-7 py-7 sm:px-11 sm:py-8 lg:col-span-6">
          {/* Top bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] transition hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>

            <div className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              {(['en', 'rw'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                    language === lang
                      ? 'bg-[#083D32] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto my-auto w-full max-w-[400px] py-4">
            {/* Left-aligned Heading Block */}
            <div>
              <h1 className="text-[28px] font-extrabold uppercase tracking-tight text-[#0F172A] sm:text-[30px]">
                WELCOME BACK !
              </h1>
              <p className="mt-1 text-[14px] text-[#64748B]">
                Welcome back! Please enter your details.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{error}</span>
              </div>
            )}

            {/* Form Inputs */}
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]"
                >
                  {t('auth.email') || 'Email'}
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-[14px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-[13.5px] font-semibold text-[#1E293B]"
                >
                  {t('auth.password') || 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 pr-11 text-[14px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] transition hover:text-[#334155]"
                  >
                    {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5 text-[13px]">
                <label className="flex cursor-pointer items-center gap-2 text-[#475569] hover:text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#083D32]"
                  />
                  <span>{t('auth.rememberMe') || 'Remember me'}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotOpen(true);
                  }}
                  className="font-bold text-[#083D32] hover:underline"
                >
                  Forgot password
                </button>
              </div>

              {/* Primary Sign In Button & Google Button */}
              <div className="space-y-3 pt-1.5">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#083D32] py-3 px-4 text-[14px] font-semibold text-white shadow-xs transition hover:bg-[#052922] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>{t('auth.signIn') || 'Sign in'}</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const emailInput = document.getElementById('login-email');
                    emailInput?.focus();
                  }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white py-3 px-4 text-[14px] font-semibold text-[#1E293B] transition hover:bg-[#F8FAFC]"
                >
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
                  <span>Sign in with Google</span>
                </button>
              </div>
            </form>

            {/* Bottom Sign Up Link */}
            <p className="mt-6 text-center text-[13px] text-[#64748B]">
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="font-bold text-[#083D32] underline-offset-4 hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
          <div className="hidden lg:block" />
        </div>
      </motion.div>

      <Dialog
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle="Enter your Wastrica account email to receive password recovery instructions."
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                success(
                  'Reset link sent',
                  `If ${forgotEmail || 'that account'} exists, instructions were sent.`
                );
                setForgotOpen(false);
              }}
            >
              Send instructions
            </Button>
          </>
        }
      >
        <Input
          label="Account email"
          type="email"
          placeholder="admin@wastrica.rw"
          value={forgotEmail}
          onChange={(e) => setForgotEmail(e.target.value)}
        />
      </Dialog>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F6F4] p-8 text-[13px] text-[#5F6F68]">
          Loading sign-in...
        </div>
      }
    >
      <LoginPageInner />
    </Suspense>
  );
}
