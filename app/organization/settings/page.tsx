'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Building2,
  Trash2,
  Users,
  Store,
  Target,
  Truck,
  Sliders,
  PlusCircle,
  CheckCircle2,
  Save,
  Globe,
  Sun,
  Moon,
  AlertTriangle,
  MapPin,
  Clock,
  Wifi,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useTheme } from '@/providers/ThemeProvider';
import {
  getOrganizationProfile,
  updateOrganizationProfile,
  listOrganizationBins,
  requestSmartBin,
  listOrganizationTeam,
  inviteTeamUser,
  removeTeamUser,
} from '@/lib/api/organization/settings';
import { getStore } from '@/lib/mock/store';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Switch } from '@/components/ui/Switch';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import type { Organization, OrgTeamUser, OrgRole } from '@/types/organization';
import type { Bin, WasteType } from '@/types/admin';

export default function OrganizationSettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const { lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const orgId = session?.organizationId || 'org-umutuzo';

  const tabParam = searchParams.get('tab') || 'profile';
  const [activeSection, setActiveSection] = useState(tabParam);

  const [org, setOrg] = useState<Organization | null>(null);
  const [bins, setBins] = useState<Bin[]>([]);
  const [team, setTeam] = useState<OrgTeamUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile Form
  const [name, setName] = useState('');
  const [type, setType] = useState<Organization['type']>('hotel');
  const [tin, setTin] = useState('');
  const [rdbLicense, setRdbLicense] = useState('');
  const [address, setAddress] = useState('');
  const [sector, setSector] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Marketplace Profile Form
  const [mpName, setMpName] = useState('');
  const [mpDesc, setMpDesc] = useState('');
  const [mpGuidelines, setMpGuidelines] = useState('');
  const [mpShowContact, setMpShowContact] = useState(true);

  // Targets Form
  const [monthlyKgTarget, setMonthlyKgTarget] = useState(13000);
  const [recyclingPctTarget, setRecyclingPctTarget] = useState(35);

  // Request Bin Dialog
  const [requestBinOpen, setRequestBinOpen] = useState(false);
  const [binLocation, setBinLocation] = useState('');
  const [binStream, setBinStream] = useState<WasteType>('plastic');
  const [binCapacity, setBinCapacity] = useState(240);
  const [binNotes, setBinNotes] = useState('');
  const [submittingBinReq, setSubmittingBinReq] = useState(false);

  // Invite Team Dialog
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<OrgRole>('manager');
  const [inviteTitle, setInviteTitle] = useState('Assistant Facility Manager');
  const [submittingInvite, setSubmittingInvite] = useState(false);

  useEffect(() => {
    setActiveSection(tabParam);
  }, [tabParam]);

  const handleSectionChange = (sec: string) => {
    setActiveSection(sec);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', sec);
    router.replace(`/organization/settings?${params.toString()}`);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileData, binsData, teamData] = await Promise.all([
        getOrganizationProfile(orgId),
        listOrganizationBins(orgId),
        listOrganizationTeam(orgId),
      ]);

      setOrg(profileData);
      setBins(binsData);
      setTeam(teamData);

      setName(profileData.name);
      setType(profileData.type);
      setTin(profileData.tin);
      setRdbLicense(profileData.rdbLicenseNo);
      setAddress(profileData.address);
      setSector(profileData.sector);
      setSizeLabel(profileData.sizeLabel);
      setContactName(profileData.contactName);
      setContactEmail(profileData.contactEmail);
      setContactPhone(profileData.contactPhone);

      setMpName(profileData.marketplaceProfile.displayName);
      setMpDesc(profileData.marketplaceProfile.description);
      setMpGuidelines(profileData.marketplaceProfile.pickupGuidelines);
      setMpShowContact(profileData.marketplaceProfile.showContact);

      setMonthlyKgTarget(profileData.targets.monthlyKg);
      setRecyclingPctTarget(profileData.targets.recyclingPct);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [orgId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateOrganizationProfile(orgId, {
        name,
        type,
        tin,
        rdbLicenseNo: rdbLicense,
        address,
        sector,
        sizeLabel,
        contactName,
        contactEmail,
        contactPhone,
      });
      setOrg(updated);
      success('Settings Saved', 'Organization profile updated successfully.');
    } catch (err) {
      toastError('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMarketplace = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOrganizationProfile(orgId, {
        marketplaceProfile: {
          displayName: mpName,
          description: mpDesc,
          materials: org?.marketplaceProfile.materials ?? ['Plastic (PET)', 'Cardboard'],
          pickupGuidelines: mpGuidelines,
          showContact: mpShowContact,
        },
      });
      success('Marketplace Profile Saved', 'Updated your public buyer profile.');
    } catch (err) {
      toastError('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOrganizationProfile(orgId, {
        targets: {
          monthlyKg: Number(monthlyKgTarget),
          dailyKg: Math.round(Number(monthlyKgTarget) / 30),
          recyclingPct: Number(recyclingPctTarget),
        },
      });
      success('Targets Updated', 'Sustainability benchmarks saved.');
    } catch (err) {
      toastError('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestBin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!binLocation.trim()) return;
    setSubmittingBinReq(true);
    try {
      const res = await requestSmartBin(orgId, {
        locationLabel: binLocation.trim(),
        wasteType: binStream,
        capacityL: binCapacity,
        notes: binNotes,
      });
      success('Bin Requested', res.message);
      setRequestBinOpen(false);
      setBinLocation('');
      setBinNotes('');
    } catch (err) {
      toastError('Request failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmittingBinReq(false);
    }
  };

  const handleInviteTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    setSubmittingInvite(true);
    try {
      const created = await inviteTeamUser(orgId, {
        name: inviteName.trim(),
        email: inviteEmail.trim(),
        role: inviteRole,
        title: inviteTitle.trim(),
      });
      setTeam((prev) => [...prev, created]);
      success('Invitation Sent', `${created.name} added to your team.`);
      setInviteOpen(false);
      setInviteName('');
      setInviteEmail('');
    } catch (err) {
      toastError('Invite failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmittingInvite(false);
    }
  };

  const handleRemoveUser = async (userId: string) => {
    try {
      await removeTeamUser(userId);
      setTeam((prev) => prev.filter((u) => u.id !== userId));
      success('User Removed', 'Access revoked.');
    } catch (err) {
      toastError('Error', err instanceof Error ? err.message : undefined);
    }
  };

  if (loading || !org) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-96 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
      </div>
    );
  }

  const sections = [
    { id: 'profile', label: 'Organization Profile', icon: Building2 },
    { id: 'bins', label: `Locations & Smart Bins (${bins.length})`, icon: Trash2 },
    { id: 'team', label: `Team Members (${team.length})`, icon: Users },
    { id: 'marketplace', label: 'Marketplace Profile', icon: Store },
    { id: 'targets', label: 'Targets & Benchmarks', icon: Target },
    { id: 'collection', label: 'Municipal Collection', icon: Truck },
    { id: 'preferences', label: 'System Preferences', icon: Sliders },
  ];

  // Linked payer from district
  const db = getStore();
  const payer = org.payerId ? db.districtPayers?.find((p) => p.id === org.payerId) : undefined;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Organization Settings"
        subtitle="Manage business identity, smart bin telemetry fleet, team access, reduction targets, and preferences."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Navigation Sidebar (3 cols) */}
        <div className="lg:col-span-3">
          <div className="space-y-1 rounded-xl border border-[#E6EAE8] bg-white p-2 dark:border-[#1F2E27] dark:bg-[#111C17]">
            {sections.map((s) => {
              const Icon = s.icon;
              const isSelected = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSectionChange(s.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-all ${
                    isSelected
                      ? 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]'
                      : 'text-[#66736D] hover:bg-[#F5F7F6] hover:text-[#0F1B16] dark:text-[#93A69E] dark:hover:bg-[#1F2E27] dark:hover:text-[#E8F1ED]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Panel (9 cols) */}
        <div className="lg:col-span-9">
          {/* SECTION 1: PROFILE */}
          {activeSection === 'profile' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Organization Profile
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Official registration metadata synchronized with RDB and REMA municipal records.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Entity Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <Select
                    label="Entity Category *"
                    value={type}
                    onChange={(e) => setType(e.target.value as Organization['type'])}
                    options={[
                      { value: 'hotel', label: 'Hotel & Hospitality' },
                      { value: 'hospital', label: 'Hospital & Healthcare' },
                      { value: 'factory', label: 'Manufacturing & Factory' },
                      { value: 'office', label: 'Corporate Office' },
                      { value: 'supermarket', label: 'Supermarket & Retail' },
                      { value: 'public_office', label: 'Public Institution' },
                      { value: 'other', label: 'Other Enterprise' },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Tax Identification Number (TIN) *"
                    value={tin}
                    onChange={(e) => setTin(e.target.value)}
                    required
                  />
                  <Input
                    label="RDB Registration No."
                    value={rdbLicense}
                    onChange={(e) => setRdbLicense(e.target.value)}
                  />
                  <Input
                    label="Size / Capacity Label"
                    value={sizeLabel}
                    onChange={(e) => setSizeLabel(e.target.value)}
                    placeholder="e.g. 120 rooms"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Sector *"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    required
                  />
                  <Input
                    label="Street / Physical Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="border-t border-[#E6EAE8] pt-4 mt-6 dark:border-[#1F2E27]">
                  <h4 className="text-[14px] font-bold text-[#0F1B16] dark:text-[#E8F1ED] mb-3">
                    Primary Sustainability Contact
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Contact Person Name *"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                    />
                    <Input
                      label="Work Email *"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      required
                    />
                    <Input
                      label="Phone Number *"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 2: SMART BINS & LOCATIONS */}
          {activeSection === 'bins' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6EAE8] bg-white p-5 dark:border-[#1F2E27] dark:bg-[#111C17]">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Deployed Smart Bins &amp; Weighing Sensors ({bins.length})
                  </h3>
                  <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                    IoT ultrasonic fill and optical segregation telemetry deployed across facility zones
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setRequestBinOpen(true)}
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                >
                  Request Additional Bin
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {bins.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E6EAE8] bg-white p-4.5 shadow-[0_1px_2px_rgba(15,27,22,0.05)] dark:border-[#1F2E27] dark:bg-[#111C17]"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[13px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                          {b.code}
                        </span>
                        <Badge tone={b.online ? 'green' : 'neutral'} size="sm">
                          {b.online ? 'Online' : 'Offline'}
                        </Badge>
                      </div>

                      <div className="mb-3">
                        <WasteTypeChip type={b.wasteType} size="sm" />
                      </div>

                      <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                        {b.note || 'Facility Collection Point'}
                      </p>

                      <div className="mt-4 space-y-1">
                        <div className="flex justify-between text-[11px] text-[#66736D]">
                          <span>Current Fill:</span>
                          <span className="font-mono font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                            {b.fillPct}%
                          </span>
                        </div>
                        <ProgressBar value={b.fillPct} />
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E6EAE8] text-[11px] text-[#66736D] flex justify-between dark:border-[#1F2E27]">
                      <span>Capacity: {b.capacityL} L</span>
                      <span>Last: {new Date(b.lastReadingAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: TEAM MEMBERS */}
          {activeSection === 'team' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EAE8] pb-4 mb-5 dark:border-[#1F2E27]">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Facility Team &amp; Access Roles ({team.length})
                  </h3>
                  <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                    Staff members authorized to manage marketplace listings and view REMA audits
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setInviteOpen(true)}
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                >
                  Invite Team Member
                </Button>
              </div>

              <div className="divide-y divide-[#E6EAE8] dark:divide-[#1F2E27]">
                {team.map((u) => (
                  <div key={u.id} className="flex items-center justify-between py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[13.5px] text-[#0F1B16] dark:text-[#E8F1ED]">
                          {u.name}
                        </span>
                        <Badge
                          tone={u.role === 'admin' ? 'green' : u.role === 'manager' ? 'blue' : 'neutral'}
                          size="sm"
                          className="capitalize"
                        >
                          {u.role}
                        </Badge>
                      </div>
                      <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                        {u.title} · {u.email}
                      </p>
                    </div>

                    {u.email !== session?.email && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveUser(u.id)}
                        className="text-[11.5px] text-[#DC2626] hover:bg-[#FDECEC]"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: MARKETPLACE PROFILE */}
          {activeSection === 'marketplace' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Public Marketplace Seller Profile
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Information presented to certified recyclers and buyers browsing the Wastrica Marketplace.
                </p>
              </div>

              <form onSubmit={handleSaveMarketplace} className="space-y-4">
                <Input
                  label="Display Seller Name *"
                  value={mpName}
                  onChange={(e) => setMpName(e.target.value)}
                  required
                />

                <div>
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1.5">
                    Facility Waste Diversion Bio
                  </label>
                  <textarea
                    rows={3}
                    value={mpDesc}
                    onChange={(e) => setMpDesc(e.target.value)}
                    placeholder="Describe your organization's sustainability goals and recyclable volumes..."
                    className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[13px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1.5">
                    Haulier Loading &amp; Pickup Guidelines
                  </label>
                  <textarea
                    rows={2}
                    value={mpGuidelines}
                    onChange={(e) => setMpGuidelines(e.target.value)}
                    placeholder="Bay access, loading equipment, truck weight limits..."
                    className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[13px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#F5F7F6] p-3.5 dark:bg-[#0B1411]">
                  <div>
                    <span className="font-semibold text-[13px] text-[#0F1B16] dark:text-[#E8F1ED]">
                      Display Direct Phone Number to Buyers
                    </span>
                    <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                      Allow verified buyers to call your facility coordinator directly
                    </p>
                  </div>
                  <Switch checked={mpShowContact} onCheckedChange={setMpShowContact} />
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Marketplace Profile
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 5: TARGETS */}
          {activeSection === 'targets' && (
            <div className="max-w-2xl space-y-6 rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div>
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Sustainability Reduction Targets
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Establish benchmark targets to track landfill diversion and internal reduction goals.
                </p>
              </div>

              <form onSubmit={handleSaveTargets} className="space-y-4">
                <Input
                  label="Monthly Generation Ceiling Target (kg) *"
                  type="number"
                  value={monthlyKgTarget}
                  onChange={(e) => setMonthlyKgTarget(Number(e.target.value))}
                  required
                />

                <Input
                  label="Recyclable Material Diversion Target (%) *"
                  type="number"
                  min={1}
                  max={100}
                  value={recyclingPctTarget}
                  onChange={(e) => setRecyclingPctTarget(Number(e.target.value))}
                  required
                />

                <div className="pt-4">
                  <Button type="submit" variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Targets
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 6: MUNICIPAL COLLECTION & DISTRICT PAYER */}
          {activeSection === 'collection' && (
            <div className="space-y-6 rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div>
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Municipal Waste Collection &amp; Gasabo District Payer Status
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Linked municipal waste management account and routine concessionaire pickup schedule.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E6EAE8] bg-[#FAFBF9] p-4 dark:border-[#1F2E27] dark:bg-[#0A1A14]">
                  <span className="text-[11px] text-[#66736D]">Billing Status</span>
                  <p className="mt-1 font-bold text-[15px] capitalize">
                    {payer?.status === 'overdue' ? (
                      <span className="text-[#DC2626]">Overdue ({payer.balanceRwf.toLocaleString()} RWF)</span>
                    ) : (
                      <span className="text-[#16A34A]">Paid Up (Compliant)</span>
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E6EAE8] bg-[#FAFBF9] p-4 dark:border-[#1F2E27] dark:bg-[#0A1A14]">
                  <span className="text-[11px] text-[#66736D]">Assigned Collector</span>
                  <p className="mt-1 font-bold text-[14px]">Gasabo Environmental Services Ltd</p>
                </div>

                <div className="rounded-xl border border-[#E6EAE8] bg-[#FAFBF9] p-4 dark:border-[#1F2E27] dark:bg-[#0A1A14]">
                  <span className="text-[11px] text-[#66736D]">Routine Pickup Window</span>
                  <p className="mt-1 font-bold text-[14px]">Tuesdays &amp; Fridays (06:00 - 08:00)</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-[#F5F7F6] p-4 text-[12.5px] dark:bg-[#0B1411]">
                <span>
                  Need an emergency on-demand municipal pickup or dispute a collection invoice?
                </span>
                <Link
                  href="/district/payers"
                  className="inline-flex items-center gap-1 font-semibold text-[#0E7A4F] hover:underline dark:text-[#2DD4A0]"
                >
                  Contact Gasabo District
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* SECTION 7: SYSTEM PREFERENCES */}
          {activeSection === 'preferences' && (
            <div className="max-w-2xl space-y-6 rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div>
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  System &amp; Display Preferences
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Language and visual theme configuration.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-2">
                    Platform Language
                  </label>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={lang === 'en' ? 'primary' : 'outline'}
                      onClick={() => setLang('en')}
                      leftIcon={<Globe className="h-4 w-4" />}
                    >
                      English
                    </Button>
                    <Button
                      size="sm"
                      variant={lang === 'rw' ? 'primary' : 'outline'}
                      onClick={() => setLang('rw')}
                      leftIcon={<Globe className="h-4 w-4" />}
                    >
                      Ikinyarwanda
                    </Button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6EAE8] dark:border-[#1F2E27]">
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-2">
                    Appearance Theme
                  </label>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={theme === 'light' ? 'primary' : 'outline'}
                      onClick={() => setTheme('light')}
                      leftIcon={<Sun className="h-4 w-4" />}
                    >
                      Light
                    </Button>
                    <Button
                      size="sm"
                      variant={theme === 'dark' ? 'primary' : 'outline'}
                      onClick={() => setTheme('dark')}
                      leftIcon={<Moon className="h-4 w-4" />}
                    >
                      Dark
                    </Button>
                    <Button
                      size="sm"
                      variant={theme === 'system' ? 'primary' : 'outline'}
                      onClick={() => setTheme('system')}
                    >
                      System Default
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Request Bin Modal */}
      <Dialog
        open={requestBinOpen}
        onClose={() => setRequestBinOpen(false)}
        title="Request Additional Smart Bin"
        subtitle="Provision an optical weighing container from Wastrica municipal operations"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setRequestBinOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleRequestBin}
              loading={submittingBinReq}
            >
              Submit Bin Request
            </Button>
          </div>
        }
      >
        <form onSubmit={handleRequestBin} className="space-y-4 text-[13px]">
          <Input
            label="Facility Placement Location *"
            placeholder="e.g. Loading Bay #3, Rooftop Bar"
            value={binLocation}
            onChange={(e) => setBinLocation(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Intended Stream *"
              value={binStream}
              onChange={(e) => setBinStream(e.target.value as WasteType)}
              options={[
                { value: 'organic', label: 'Organic' },
                { value: 'plastic', label: 'Plastic' },
                { value: 'paper', label: 'Paper & Cardboard' },
                { value: 'glass', label: 'Glass' },
                { value: 'metal', label: 'Metal' },
              ]}
            />
            <Select
              label="Bin Capacity *"
              value={String(binCapacity)}
              onChange={(e) => setBinCapacity(Number(e.target.value))}
              options={[
                { value: '120', label: '120 L' },
                { value: '240', label: '240 L (Standard)' },
                { value: '660', label: '660 L (Bulk)' },
                { value: '1100', label: '1100 L (Industrial)' },
              ]}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1">
              Installation &amp; Wi-Fi Access Notes
            </label>
            <textarea
              rows={2}
              value={binNotes}
              onChange={(e) => setBinNotes(e.target.value)}
              placeholder="Ground floor covered entrance, 2.4GHz Wi-Fi available..."
              className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[12.5px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
            />
          </div>
        </form>
      </Dialog>

      {/* Invite Team Member Modal */}
      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Facility Team Member"
        subtitle="Grant operational or viewer credentials to facility staff"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleInviteTeam}
              loading={submittingInvite}
            >
              Send Invitation
            </Button>
          </div>
        }
      >
        <form onSubmit={handleInviteTeam} className="space-y-4 text-[13px]">
          <Input
            label="Full Name *"
            placeholder="e.g. Jean-Paul Habimana"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            required
          />

          <Input
            label="Email Address *"
            type="email"
            placeholder="jp@hotel.rw"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Access Role *"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as OrgRole)}
              options={[
                { value: 'manager', label: 'Manager (Edit & Trade)' },
                { value: 'viewer', label: 'Viewer (Read-only)' },
                { value: 'admin', label: 'Admin (Full access)' },
              ]}
            />

            <Input
              label="Staff Title"
              placeholder="e.g. Head Chef"
              value={inviteTitle}
              onChange={(e) => setInviteTitle(e.target.value)}
            />
          </div>
        </form>
      </Dialog>
    </div>
  );
}
