'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Eye, EyeOff, KeyRound, ShieldAlert, X } from 'lucide-react';
import { changeAdminPassword } from '@/lib/api/auth';
import { getStore } from '@/lib/mock/store';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function ChangePasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forced = searchParams.get('forced') === '1';
  const { session, ready, markPasswordChanged } = useAuth();
  const { success, error: toastError } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [minLength, setMinLength] = useState(10);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setMinLength(getStore().settings.security.minPasswordLength || 10);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready && !session) {
      router.replace('/auth/login');
    }
  }, [ready, session, router]);

  const checks = useMemo(() => {
    return [
      { id: 'len', label: `At least ${minLength} characters`, ok: newPassword.length >= minLength },
      { id: 'upper', label: 'One uppercase letter (A–Z)', ok: /[A-Z]/.test(newPassword) },
      { id: 'lower', label: 'One lowercase letter (a–z)', ok: /[a-z]/.test(newPassword) },
      { id: 'num', label: 'One digit (0–9)', ok: /\d/.test(newPassword) },
      { id: 'sym', label: 'One special character (@#$%&*!)', ok: /[^A-Za-z0-9]/.test(newPassword) },
    ];
  }, [newPassword, minLength]);

  const strengthScore = checks.slice(1).filter((c) => c.ok).length;
  const allValid = checks.every((c) => c.ok) && newPassword === confirmPassword && currentPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !allValid) return;
    setSubmitting(true);
    try {
      await changeAdminPassword({
        userId: session.userId,
        currentPassword,
        newPassword,
      });
      markPasswordChanged();
      success('Password updated', 'Your new credentials are active.');
      router.push(
        session.role === 'company'
          ? '/company'
          : session.role === 'district'
            ? '/district'
            : '/admin'
      );
    } catch (err) {
      toastError('Password change failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6] p-6 dark:bg-[#081510]">
      <div className="w-full max-w-md rounded-2xl border border-[#E5ECE8] bg-white p-7 shadow-sm dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5EF] text-[#0E7A4F] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[18px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
              Change Password
            </h1>
            <p className="text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
              {session?.email ?? 'Admin account'}
            </p>
          </div>
        </div>

        {forced && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Security policy requires replacing your temporary password before entering the Admin
              portal.
            </span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Input
            label="Current password"
            type={showCurrent ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label="Toggle current password visibility"
                className="p-1 text-[#7D9188]"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <Input
            label="New password"
            type={showNew ? 'text' : 'password'}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label="Toggle new password visibility"
                className="p-1 text-[#7D9188]"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {/* 4-segment strength meter */}
          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-1.5" aria-label="Password strength meter">
              {[1, 2, 3, 4].map((seg) => (
                <div
                  key={seg}
                  className={`h-1.5 rounded-full transition-colors ${
                    strengthScore >= seg
                      ? strengthScore >= 4
                        ? 'bg-[#0E7A4F]'
                        : strengthScore >= 3
                          ? 'bg-[#10B981]'
                          : 'bg-[#D97706]'
                      : 'bg-[#E5ECE8] dark:bg-[#1E3A2F]'
                  }`}
                />
              ))}
            </div>
            <ul className="space-y-1">
              {checks.map((c) => (
                <li
                  key={c.id}
                  className={`flex items-center gap-1.5 text-[11.5px] ${
                    c.ok ? 'text-[#0E7A4F] dark:text-[#6EE7B7]' : 'text-[#7D9188]'
                  }`}
                >
                  {c.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5 opacity-60" />}
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <Input
            label="Confirm new password"
            type={showNew ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={
              confirmPassword && confirmPassword !== newPassword
                ? 'Passwords do not match.'
                : undefined
            }
          />

          <div className="flex items-center justify-between gap-3 pt-2">
            {!forced ? (
              <Link href="/admin" className="text-[13px] font-medium text-[#5A6F66] hover:underline">
                Cancel
              </Link>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={!allValid} loading={submitting}>
              Update password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7F6] p-8 text-[13px]">Loading...</div>}>
      <ChangePasswordInner />
    </Suspense>
  );
}
