'use client';

import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import type { Language, SystemSettings, ThemeMode } from '@/types/admin';
import { PERMISSION_MATRIX } from '@/lib/constants/admin';
import { getSettings, resetAllMockData, updateSettings } from '@/lib/api/settings';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

type SettingsSectionTab = 'general' | 'security' | 'alerts' | 'roles' | 'maps' | 'appearance';

export default function AdminSettingsPage() {
  const { t, setLanguage } = useI18n();
  const { setTheme } = useTheme();
  const { success, error: toastError } = useToast();

  const settingsQuery = useMockQuery(['admin-settings'], getSettings);
  const [activeTab, setActiveTab] = useState<SettingsSectionTab>('general');
  const [draft, setDraft] = useState<SystemSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (!settingsQuery.data) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled && settingsQuery.data) {
        setDraft(structuredClone(settingsQuery.data));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [settingsQuery.data]);

  const isDirty = React.useMemo(() => {
    if (!draft || !settingsQuery.data || activeTab === 'roles') return false;
    return JSON.stringify(draft[activeTab]) !== JSON.stringify(settingsQuery.data[activeTab]);
  }, [draft, settingsQuery.data, activeTab]);

  const handleSave = async () => {
    if (!draft || activeTab === 'roles') return;
    setSaving(true);
    try {
      const updated = await updateSettings(activeTab, draft[activeTab]);
      setDraft(structuredClone(updated));
      if (activeTab === 'general') {
        setLanguage(updated.general.defaultLanguage);
      }
      if (activeTab === 'appearance') {
        setTheme(updated.appearance.theme);
      }
      success('Settings saved', `${activeTab[0].toUpperCase()}${activeTab.slice(1)} preferences updated.`);
      void settingsQuery.refetch();
    } catch (err) {
      toastError('Failed to save settings', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (settingsQuery.data) {
      setDraft(structuredClone(settingsQuery.data));
    }
  };

  const handleResetAll = async () => {
    await resetAllMockData();
    setResetConfirmOpen(false);
    success('Mock store reset', 'All demo users, companies, areas, bins, and settings restored.');
    void settingsQuery.refetch();
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminPageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setResetConfirmOpen(true)}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Reset mock data
          </Button>
        }
      />

      {settingsQuery.isLoading || !draft ? (
        <Skeleton className="h-[460px] rounded-xl" />
      ) : settingsQuery.error ? (
        <ErrorState onRetry={() => void settingsQuery.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E6ECE9] bg-white p-3 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-3 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <Tabs<SettingsSectionTab>
              orientation="vertical"
              activeTab={activeTab}
              onChange={setActiveTab}
              tabs={[
                { id: 'general', label: 'General & Locale' },
                { id: 'security', label: 'Security & Auth' },
                { id: 'alerts', label: 'Alerts & Thresholds' },
                { id: 'roles', label: 'Roles & Permissions' },
                { id: 'maps', label: 'Maps & Geo Defaults' },
                { id: 'appearance', label: 'Appearance & UI' },
              ]}
            />
          </div>

          <div className="rounded-xl border border-[#E6ECE9] bg-white p-6 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-9 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            {activeTab === 'general' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">General Platform Preferences</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    Identity, localization, and operational measurement units.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Platform name"
                    value={draft.general.systemName}
                    onChange={(e) =>
                      setDraft({ ...draft, general: { ...draft.general, systemName: e.target.value } })
                    }
                  />
                  <Input
                    label="Tagline"
                    value={draft.general.tagline}
                    onChange={(e) =>
                      setDraft({ ...draft, general: { ...draft.general, tagline: e.target.value } })
                    }
                  />
                  <Select
                    label="Default portal language"
                    value={draft.general.defaultLanguage}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: { ...draft.general, defaultLanguage: e.target.value as Language },
                      })
                    }
                    options={[
                      { value: 'en', label: 'English (EN)' },
                      { value: 'rw', label: 'Kinyarwanda (RW)' },
                    ]}
                  />
                  <Input
                    label="Timezone"
                    value={draft.general.timezone}
                    onChange={(e) =>
                      setDraft({ ...draft, general: { ...draft.general, timezone: e.target.value } })
                    }
                  />
                  <Select
                    label="Date format"
                    value={draft.general.dateFormat}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          dateFormat: e.target.value as SystemSettings['general']['dateFormat'],
                        },
                      })
                    }
                    options={[
                      { value: 'dd MMM yyyy', label: '10 Nov 2026 (dd MMM yyyy)' },
                      { value: 'yyyy-MM-dd', label: '2026-11-10 (ISO)' },
                      { value: 'dd/MM/yyyy', label: '10/11/2026' },
                    ]}
                  />
                  <Select
                    label="Weight reporting unit"
                    value={draft.general.weightUnit}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          weightUnit: e.target.value as SystemSettings['general']['weightUnit'],
                        },
                      })
                    }
                    options={[
                      { value: 'kg', label: 'Kilograms (kg)' },
                      { value: 'tons', label: 'Metric tons (t)' },
                    ]}
                  />
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">Security & Session Policies</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    Password complexity requirements and lockout thresholds for portal accounts.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Minimum password length"
                    type="number"
                    min={8}
                    max={24}
                    value={String(draft.security.minPasswordLength)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        security: {
                          ...draft.security,
                          minPasswordLength: Math.max(8, Number(e.target.value) || 8),
                        },
                      })
                    }
                  />
                  <Input
                    label="Generated password length"
                    type="number"
                    min={10}
                    max={24}
                    value={String(draft.security.generatedPasswordLength)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        security: {
                          ...draft.security,
                          generatedPasswordLength: Math.max(10, Number(e.target.value) || 12),
                        },
                      })
                    }
                  />
                  <Select
                    label="Idle session timeout"
                    value={String(draft.security.sessionTimeoutMinutes)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        security: {
                          ...draft.security,
                          sessionTimeoutMinutes: Number(e.target.value) as 15 | 30 | 60 | 120,
                        },
                      })
                    }
                    options={[
                      { value: '15', label: '15 minutes' },
                      { value: '30', label: '30 minutes' },
                      { value: '60', label: '60 minutes' },
                      { value: '120', label: '120 minutes' },
                    ]}
                  />
                  <Input
                    label="Failed logins before lock"
                    type="number"
                    min={3}
                    max={10}
                    value={String(draft.security.failedLoginsBeforeLock)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        security: {
                          ...draft.security,
                          failedLoginsBeforeLock: Math.max(3, Number(e.target.value) || 5),
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-3 border-t border-[#E5ECE8] pt-4 dark:border-[#1E3A2F]">
                  <Switch
                    checked={draft.security.requirePasswordChangeFirstLogin}
                    onCheckedChange={(v) =>
                      setDraft({
                        ...draft,
                        security: { ...draft.security, requirePasswordChangeFirstLogin: v },
                      })
                    }
                    label="Require password change on first login"
                    description="Forces newly provisioned district and company accounts to update temporary credentials."
                  />
                  <Switch
                    checked={draft.security.twoFactorEnabled}
                    onCheckedChange={(v) =>
                      setDraft({
                        ...draft,
                        security: { ...draft.security, twoFactorEnabled: v },
                      })
                    }
                    label="Two-factor authentication (Admin accounts)"
                    description="Require 2FA verification for Admin sign-ins."
                  />
                </div>
              </div>
            )}

            {activeTab === 'alerts' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">Telemetry Alert Thresholds & Channels</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    Control when smart bin sensors trigger warning and critical system alerts.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Warning fill threshold (%)"
                    type="number"
                    min={50}
                    max={95}
                    value={String(draft.alerts.warningFillPct)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        alerts: { ...draft.alerts, warningFillPct: Number(e.target.value) || 80 },
                      })
                    }
                  />
                  <Input
                    label="Critical fill threshold (%)"
                    type="number"
                    min={75}
                    max={100}
                    value={String(draft.alerts.criticalFillPct)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        alerts: { ...draft.alerts, criticalFillPct: Number(e.target.value) || 95 },
                      })
                    }
                  />
                  <Input
                    label="Offline threshold (minutes)"
                    type="number"
                    min={15}
                    max={1440}
                    value={String(draft.alerts.offlineMinutesThreshold)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        alerts: {
                          ...draft.alerts,
                          offlineMinutesThreshold: Number(e.target.value) || 120,
                        },
                      })
                    }
                  />
                </div>
                <Select
                  label="Digest summary frequency"
                  value={draft.alerts.digestFrequency}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      alerts: {
                        ...draft.alerts,
                        digestFrequency: e.target.value as SystemSettings['alerts']['digestFrequency'],
                      },
                    })
                  }
                  options={[
                    { value: 'realtime', label: 'Real-time' },
                    { value: 'hourly', label: 'Hourly digest' },
                    { value: 'daily', label: 'Daily digest (08:00 CAT)' },
                    { value: 'weekly', label: 'Weekly digest' },
                  ]}
                />
                <div className="space-y-3 border-t border-[#E5ECE8] pt-4 dark:border-[#1E3A2F]">
                  <Switch
                    checked={draft.alerts.channels.inApp}
                    onCheckedChange={(v) =>
                      setDraft({
                        ...draft,
                        alerts: { ...draft.alerts, channels: { ...draft.alerts.channels, inApp: v } },
                      })
                    }
                    label="In-app notification bell"
                  />
                  <Switch
                    checked={draft.alerts.channels.email}
                    onCheckedChange={(v) =>
                      setDraft({
                        ...draft,
                        alerts: { ...draft.alerts, channels: { ...draft.alerts.channels, email: v } },
                      })
                    }
                    label="Email alerts to on-call admins"
                  />
                  <Switch
                    checked={draft.alerts.channels.sms}
                    onCheckedChange={(v) =>
                      setDraft({
                        ...draft,
                        alerts: { ...draft.alerts, channels: { ...draft.alerts.channels, sms: v } },
                      })
                    }
                    label="SMS escalation for critical alerts"
                  />
                </div>
              </div>
            )}

            {activeTab === 'roles' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">Roles & Access Allocation Matrix</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    System role hierarchy per Wastrica System Architecture: Admin governs District,
                    Company, and Organization entities; Buyers and Developers operate independent portals.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#E5ECE8] dark:border-[#1E3A2F]">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <thead className="bg-[#FAFBF9] dark:bg-[#0A1A14]">
                      <tr className="border-b border-[#E5ECE8] text-[11px] font-semibold uppercase text-[#5A6F66] dark:border-[#1E3A2F] dark:text-[#9CB2A8]">
                        <th className="px-3 py-2.5">Module</th>
                        <th className="px-3 py-2.5">Admin</th>
                        <th className="px-3 py-2.5">District</th>
                        <th className="px-3 py-2.5">Company</th>
                        <th className="px-3 py-2.5">Org</th>
                        <th className="px-3 py-2.5">Buyer</th>
                        <th className="px-3 py-2.5">Developer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF4F1] dark:divide-[#152D24]">
                      {PERMISSION_MATRIX.map((row) => (
                        <tr key={row.module} className="h-11">
                          <td className="px-3 font-medium">{row.module}</td>
                          {(
                            ['admin', 'district', 'company', 'organization', 'buyer', 'developer'] as const
                          ).map((col) => {
                            const val = row[col];
                            return (
                              <td key={col} className="px-3">
                                <Badge
                                  tone={
                                    val === 'Full'
                                      ? 'green'
                                      : val === 'None'
                                        ? 'neutral'
                                        : 'blue'
                                  }
                                >
                                  {val}
                                </Badge>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'maps' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">Maps & Geospatial Defaults</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    Default Rwanda center coordinates and clustering preferences for Bin Areas & Bins maps.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Default Latitude"
                    type="number"
                    step="0.0001"
                    value={String(draft.maps.defaultLat)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        maps: { ...draft.maps, defaultLat: Number(e.target.value) || -1.9441 },
                      })
                    }
                  />
                  <Input
                    label="Default Longitude"
                    type="number"
                    step="0.0001"
                    value={String(draft.maps.defaultLng)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        maps: { ...draft.maps, defaultLng: Number(e.target.value) || 30.0619 },
                      })
                    }
                  />
                  <Input
                    label="Default Zoom"
                    type="number"
                    min={6}
                    max={18}
                    value={String(draft.maps.defaultZoom)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        maps: { ...draft.maps, defaultZoom: Number(e.target.value) || 8 },
                      })
                    }
                  />
                </div>
                <Switch
                  checked={draft.maps.markerClustering}
                  onCheckedChange={(v) =>
                    setDraft({
                      ...draft,
                      maps: { ...draft.maps, markerClustering: v },
                    })
                  }
                  label="Enable marker clustering at national zoom levels"
                />
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[16px] font-semibold">Appearance & Accessibility</h2>
                  <p className="text-[12.5px] text-[#7D9188]">
                    Theme mode and workspace layout density preferences.
                  </p>
                </div>
                <Select
                  label="Theme mode"
                  value={draft.appearance.theme}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      appearance: { ...draft.appearance, theme: e.target.value as ThemeMode },
                    })
                  }
                  options={[
                    { value: 'light', label: 'Light mode' },
                    { value: 'dark', label: 'Dark mode' },
                    { value: 'system', label: 'Match system preference' },
                  ]}
                />
                <Switch
                  checked={draft.appearance.compactDensity}
                  onCheckedChange={(v) =>
                    setDraft({
                      ...draft,
                      appearance: { ...draft.appearance, compactDensity: v },
                    })
                  }
                  label="Compact table row density"
                />
                <Switch
                  checked={draft.appearance.sidebarCollapsedByDefault}
                  onCheckedChange={(v) =>
                    setDraft({
                      ...draft,
                      appearance: { ...draft.appearance, sidebarCollapsedByDefault: v },
                    })
                  }
                  label="Collapse sidebar by default on desktop"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sticky unsaved changes bar */}
      {isDirty && (
        <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-[#01402E]/40 bg-white px-5 py-3 shadow-2xl dark:border-[#10B981]/40 dark:bg-[#0D211A]">
          <span className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            You have unsaved settings changes.
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDiscard} disabled={saving}>
              {t('common.discard')}
            </Button>
            <Button
              size="sm"
              loading={saving}
              onClick={() => void handleSave()}
              leftIcon={<Save className="h-3.5 w-3.5" />}
            >
              {t('common.saveChanges')}
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetAll}
        title="Reset all mock data"
        description="This restores the seeded 1,248 users, 41 companies, 214 bin areas, 1,962 bins, 25 alerts, and default settings."
        confirmLabel="Reset mock store"
      />
    </div>
  );
}
