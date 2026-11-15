'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { loginAdmin } from '@/lib/api/auth';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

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

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      // Preserve existing non-admin portal demo accounts & org registrations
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

      // Admin & Company portal sign-in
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
    <div className="grid min-h-screen grid-cols-1 bg-[#F5F7F6] lg:grid-cols-12 dark:bg-[#081510]">
      {/* Left green topographic brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0E7A4F] p-10 text-white lg:col-span-5 lg:flex">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 800"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        >
          <circle cx="480" cy="140" r="220" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="480" cy="140" r="300" fill="none" stroke="white" strokeWidth="1.2" />
          <circle cx="110" cy="640" r="260" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="110" cy="640" r="340" fill="none" stroke="white" strokeWidth="1.2" />
          <path
            d="M -40 420 Q 160 320 340 430 T 680 390"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
          />
          <path
            d="M -40 480 Q 160 380 340 490 T 680 450"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center">
            <Image
              src="/logo_main.png"
              alt="Wastrica"
              width={36}
              height={36}
              style={{ width: 'auto', height: 'auto' }}
              className="h-9 w-auto object-contain brightness-0 invert"
              priority
            />
          </div>
          <div>
            <p className="text-[19px] font-bold tracking-tight">Wastrica</p>
            <p className="text-[12px] text-emerald-100">Waste Intelligence Platform</p>
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium text-emerald-50">
            Rwanda & East Africa · 30 Districts
          </p>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight">
            {t('auth.tagline')}
          </h1>
          <p className="max-w-md text-[14px] leading-6 text-emerald-100/90">
            Centralized governance for District portals, licensed collection companies, smart bin
            areas, telemetry monitoring, and system configuration.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-[12px] text-emerald-100/80">
          <span>Wastrica Operations</span>
          <span>Kigali, Rwanda</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[13px] font-semibold text-[#0E7A4F] hover:underline dark:text-[#6EE7B7]">
            ← Back to home
          </Link>
          <SegmentedControl
            ariaLabel="Select language"
            size="xs"
            value={language}
            onChange={setLanguage}
            options={[
              { value: 'en', label: 'EN' },
              { value: 'rw', label: 'RW' },
            ]}
          />
        </div>

        <div className="mx-auto my-auto w-full max-w-[420px] py-8">
          <div className="rounded-2xl border border-[#E5ECE8] bg-white p-7 shadow-sm dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="mb-6">
              <h2 className="text-[22px] font-bold tracking-tight text-[#102A22] dark:text-[#E8F1ED]">
                {t('auth.loginTitle')}
              </h2>
              <p className="mt-1 text-[13px] text-[#5A6F66] dark:text-[#9CB2A8]">
                {t('auth.loginSubtitle')}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-[#DC2626] dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <Input
                label={t('auth.email')}
                type="email"
                required
                autoComplete="email"
                placeholder="admin@wastrica.rw"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
              />

              <Input
                label={t('auth.password')}
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="rounded-md p-1 text-[#7D9188] hover:text-[#102A22]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <div className="flex items-center justify-between text-[12.5px]">
                <label className="flex cursor-pointer items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0E7A4F]"
                  />
                  <span>{t('auth.rememberMe')}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotOpen(true);
                  }}
                  className="font-medium text-[#0E7A4F] hover:underline dark:text-[#6EE7B7]"
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>

              <Button type="submit" size="lg" loading={loading} className="w-full">
                {t('auth.signIn')}
              </Button>
            </form>

            {/* Quick demo autofill */}
            <div className="mt-5 space-y-2.5">
              <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Admin Demo</p>
                    <p className="font-mono text-[11px] text-[#5A6F66] dark:text-[#9CB2A8]">
                      admin@wastrica.rw / Admin@12345
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEmail('admin@wastrica.rw');
                      setPassword('Admin@12345');
                    }}
                  >
                    Fill
                  </Button>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Company Portal Demo</p>
                    <p className="font-mono text-[11px] text-[#5A6F66] dark:text-[#9CB2A8]">
                      company@wastrica.rw / Company@12345
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEmail('company@wastrica.rw');
                      setPassword('Company@12345');
                    }}
                  >
                    Fill
                  </Button>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Organization Portal Demo</p>
                    <p className="font-mono text-[11px] text-[#5A6F66] dark:text-[#9CB2A8]">
                      organization@wastrica.rw / Organization@12345
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEmail('organization@wastrica.rw');
                      setPassword('Organization@12345');
                    }}
                  >
                    Fill
                  </Button>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Buyer Portal Demo (Recycler)</p>
                    <p className="font-mono text-[11px] text-[#5A6F66] dark:text-[#9CB2A8]">
                      buyer@wastrica.rw / Buyer@12345
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEmail('buyer@wastrica.rw');
                      setPassword('Buyer@12345');
                    }}
                  >
                    Fill
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
            New organization?{' '}
            <Link href="/auth/register" className="font-semibold text-[#0E7A4F] hover:underline dark:text-[#6EE7B7]">
              Register your facility
            </Link>
          </p>
        </div>

        <div className="text-center text-[11.5px] text-[#7D9188]">
          Protected portal access · Authorized personnel only
        </div>
      </div>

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
                success('Reset link sent', `If ${forgotEmail || 'that account'} exists, instructions were sent.`);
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
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7F6] p-8 text-[13px]">Loading sign-in...</div>}>
      <LoginPageInner />
    </Suspense>
  );
}
