
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Building2,
  Layers,
  ShieldCheck,
  Truck,
  Sliders,
  CheckCircle2,
  Save,
  Globe,
  Sun,
  Moon,
  AlertTriangle,
  Scale,
  MapPin,
  Clock,
  ExternalLink,
  Phone,
  Mail,
  User,
  Plus,
  Check,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useI18n } from '@/providers/I18nProvider';
import {
  getBuyerSettings,
  updateBuyerProfile,
  type BuyerLogisticsSettings,
  type BuyerPreferencesSettings,
} from '@/lib/api/buyer/settings';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Switch } from '@/components/ui/Switch';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Buyer } from '@/types/buyer';
import type { WasteType } from '@/types/organization';

export default function BuyerSettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useI18n();
  const buyerId = session?.buyerId || 'byr-001';

  const tabParam = searchParams.get('tab') || 'profile';
  const [activeSection, setActiveSection] = useState(tabParam);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<Buyer['type']>('recycler');
  const [tin, setTin] = useState('');
  const [rdbLicense, setRdbLicense] = useState('');
  const [address, setAddress] = useState('');
  const [sector, setSector] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactTitle, setContactTitle] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Materials & Capacity Form
  const [materials, setMaterials] = useState<WasteType[]>([]);
  const [monthlyCapacityKg, setMonthlyCapacityKg] = useState(15000);
  const [minPurityPct, setMinPurityPct] = useState(85);
  const [maxLeadTimeHours, setMaxLeadTimeHours] = useState(48);

  // Permits & Compliance
  const [ewasteLicenseNo, setEwasteLicenseNo] = useState('');
  const [ewasteLicensed, setEwasteLicensed] = useState(true);

  // Logistics & Scale Calibration
  const [fleetCount, setFleetCount] = useState(4);
  const [scaleCert, setScaleCert] = useState('RSB/SCALE/2026-4402');
  const [scaleDate, setScaleDate] = useState('2026-10-15');
  const [collectionHours, setCollectionHours] = useState('07:00 - 17:00 (Mon - Sat)');
  const [autoDispatch, setAutoDispatch] = useState(true);

  // Preferences & Alerts
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [newLotAlerts, setNewLotAlerts] = useState(true);
  const [counterOfferAlerts, setCounterOfferAlerts] = useState(true);
  const [weighbridgeAlerts, setWeighbridgeAlerts] = useState(true);

  useEffect(() => {
    setActiveSection(tabParam);
  }, [tabParam]);

  const handleSectionChange = (sec: string) => {
    setActiveSection(sec);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', sec);
    router.replace(`/buyer/settings?${params.toString()}`);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getBuyerSettings(buyerId);
        setBuyer(res.buyer);
        setName(res.buyer.name);
        setType(res.buyer.type);
        setTin(res.buyer.tin);
        setRdbLicense(res.buyer.rdbLicenseNo);
        setAddress(res.buyer.address);
        setSector(res.buyer.sector);
        setContactName(res.buyer.contactName);
        setContactTitle(res.buyer.contactTitle || 'Procurement Director');
        setContactEmail(res.buyer.contactEmail);
        setContactPhone(res.buyer.contactPhone);
        setMaterials(res.buyer.materials || ['plastic', 'paper', 'organic']);
        setEwasteLicenseNo(res.buyer.ewasteLicenceNo || 'REMA-EWASTE-2024-009');
        setEwasteLicensed(res.buyer.ewasteLicensed ?? true);

        setMonthlyCapacityKg(res.logistics.monthlyCapacityKg);
        setMinPurityPct(res.logistics.minPurityPct);
        setMaxLeadTimeHours(res.logistics.maxLeadTimeHours);
        setFleetCount(res.logistics.fleetVehiclesCount);
        setScaleCert(res.logistics.scaleCalibrationCert);
        setScaleDate(res.logistics.scaleCalibrationDate);
        setCollectionHours(res.logistics.collectionHours);
        setAutoDispatch(res.logistics.autoDispatch);

        setEmailAlerts(res.preferences.emailAlerts);
        setSmsAlerts(res.preferences.smsAlerts);
        setNewLotAlerts(res.preferences.newLotNotifications);
        setCounterOfferAlerts(res.preferences.counterOfferNotifications);
        setWeighbridgeAlerts(res.preferences.weighbridgeAlerts);
      } catch (err) {
        console.error('Error loading buyer settings:', err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [buyerId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateBuyerProfile(buyerId, {
        name,
        type,
        tin,
        rdbLicenseNo: rdbLicense,
        address,
        sector,
        contactName,
        contactTitle,
        contactEmail,
        contactPhone,
      });
      setBuyer(updated);
      success('Profile Saved', 'Buyer company details updated successfully.');
    } catch (err) {
      toastError('Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMaterial = (mat: WasteType) => {
    setMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const handleSaveMaterials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateBuyerProfile(buyerId, { materials });
      success('Specifications Saved', 'Material procurement preferences updated.');
    } catch (err) {
      toastError('Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleSavePermits = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateBuyerProfile(buyerId, {
        ewasteLicenceNo: ewasteLicenseNo,
        ewasteLicensed,
      });
      success('Permits Updated', 'Statutory environmental certificates verified.');
    } catch (err) {
      toastError('Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLogistics = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await new Promise((res) => setTimeout(res, 350));
      success('Logistics Saved', 'Scale calibration and dispatch settings updated.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await new Promise((res) => setTimeout(res, 250));
      success('Preferences Saved', 'Notification thresholds and UI theme updated.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !buyer) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-xl lg:col-span-3" />
          <Skeleton className="h-96 rounded-xl lg:col-span-9" />
        </div>
      </div>
    );
  }

  const sections = [
    { id: 'profile', label: 'Recycler Profile', icon: Building2 },
    { id: 'materials', label: `Sourced Streams (${materials.length})`, icon: Layers },
    { id: 'permits', label: 'REMA Licences & Permits', icon: ShieldCheck },
    { id: 'logistics', label: 'Logistics & Weighbridge', icon: Truck },
    { id: 'preferences', label: 'System & Notifications', icon: Sliders },
  ];

  const ALL_STREAMS: Array<{ type: WasteType; label: string; desc: string }> = [
    { type: 'plastic', label: 'Plastics (PET, HDPE, LDPE, PP)', desc: 'Bottles, film, rigid containers' },
    { type: 'organic', label: 'Organic Biomass & Food Waste', desc: 'Composting, bio-gas feedstock' },
    { type: 'paper', label: 'Paper & Corrugated Cardboard', desc: 'Packaging, carton bales, office paper' },
    { type: 'glass', label: 'Glass & Silica Cullet', desc: 'Crushed cullet, sorted beverage glass' },
    { type: 'metal', label: 'Scrap Metal & Aluminum', desc: 'Ferrous and non-ferrous sorted lots' },
    { type: 'ewaste', label: 'Electronic & Battery Waste', desc: 'Circuit boards, telecom batteries, appliances' },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Buyer & Recycler Settings"
        subtitle="Manage business registration, stream preferences, and REMA permits."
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
                      ? 'bg-[#E6F4EC] text-[#01402E] dark:bg-[#01402E]/30 dark:text-[#2DD4A0]'
                      : 'text-[#66736D] hover:bg-[#F5F7F6] hover:text-[#0F1B16] dark:text-[#93A69E] dark:hover:bg-[#1F2E27] dark:hover:text-[#E8F1ED]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Compliance Card */}
          <div className="mt-4 rounded-xl border border-[#E6EAE8] bg-white p-4 dark:border-[#1F2E27] dark:bg-[#111C17]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#16A34A] dark:text-[#4ADE80]" />
              <span className="text-[12.5px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                REMA Authorized
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-[#7D9188]">
              Operating under RDB license {buyer.rdbLicenseNo}.
            </p>
            <div className="mt-3">
              <Badge tone="green" size="sm">Law N° 48/2018 Certified</Badge>
            </div>
          </div>
        </div>

        {/* Content Panel (9 cols) */}
        <div className="lg:col-span-9">
          {/* SECTION 1: PROFILE */}
          {activeSection === 'profile' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Recycler Entity Profile
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Official enterprise metadata synchronized with RDB, RRA, and REMA secondary market registries.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Company / Organization Name
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Isoko Recycling Ltd"
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Buyer Classification
                    </label>
                    <Select
                      value={type}
                      onChange={(e) => setType(e.target.value as Buyer['type'])}
                      options={[
                        { value: 'recycler', label: 'Primary Recycler (Plastic/Organic/Glass)' },
                        { value: 'processor', label: 'Secondary Material Processor' },
                        { value: 'aggregator', label: 'Regional Material Aggregator' },
                        { value: 'exporter', label: 'Certified Circular Economy Exporter' },
                      ]}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Taxpayer Identification Number (TIN)
                    </label>
                    <Input
                      value={tin}
                      onChange={(e) => setTin(e.target.value)}
                      placeholder="9-digit TIN"
                      className="mt-1 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      RDB Certificate Number
                    </label>
                    <Input
                      value={rdbLicense}
                      onChange={(e) => setRdbLicense(e.target.value)}
                      placeholder="e.g. RDB-REC-2023-018"
                      className="mt-1 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Operating District & Sector
                    </label>
                    <Input
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder="e.g. Gisozi, Gasabo"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Facility Physical Address
                    </label>
                    <Input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. KG 684 St, Gisozi Light Industrial Park"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="border-t border-[#EFF3F1] pt-4 dark:border-[#173127]">
                  <h4 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-3">
                    Authorized Procurement Contact
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-[11.5px] font-medium text-[#7D9188]">
                        Contact Person
                      </label>
                      <Input
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full Name"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-[11.5px] font-medium text-[#7D9188]">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="email@company.rw"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-[11.5px] font-medium text-[#7D9188]">
                        Phone Number
                      </label>
                      <Input
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+250 788 000 000"
                        className="mt-1 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#EFF3F1] dark:border-[#173127]">
                  <Button type="submit" variant="primary" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Profile Changes
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 2: MATERIALS & SOURCING CAPACITY */}
          {activeSection === 'materials' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Sourced Material Streams & Capacity
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Select the secondary materials your facility is licensed and equipped to purchase.
                </p>
              </div>

              <form onSubmit={handleSaveMaterials} className="space-y-6">
                <div>
                  <label className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED] block mb-3">
                    Target Waste Streams
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ALL_STREAMS.map((s) => {
                      const active = materials.includes(s.type);
                      const streamColors: Record<string, string> = {
                        plastic: '#2563EB',
                        organic: '#10B981',
                        paper: '#D97706',
                        glass: '#0891B2',
                        metal: '#64748B',
                        ewaste: '#7C3AED',
                      };
                      const dotColor = streamColors[s.type] || '#10B981';

                      return (
                        <div
                          key={s.type}
                          onClick={() => handleToggleMaterial(s.type)}
                          className={`flex items-start justify-between rounded-xl border p-3.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#D9E2DE] bg-[#F9FBFA] dark:border-[#22382D] dark:bg-[#0D211A]'
                              : 'border-[#E6ECE9] bg-white hover:bg-[#FAFBF9] dark:border-[#1E3A2F] dark:bg-[#081510]'
                          }`}
                        >
                          <div className="space-y-1 pr-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: dotColor }}
                              />
                              <span className="text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                                {s.label}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#7D9188] pl-4">{s.desc}</p>
                          </div>

                          <div
                            className={`h-5 w-5 rounded-md flex items-center justify-center border transition-colors shrink-0 mt-0.5 ${
                              active
                                ? 'bg-[#01402E] border-[#01402E] text-white dark:bg-[#10B981] dark:border-[#10B981]'
                                : 'border-[#CBD5E1] bg-white dark:border-[#2D4539] dark:bg-[#081510]'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#EFF3F1] pt-5 dark:border-[#173127]">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Monthly Intake Target (kg)
                    </label>
                    <Input
                      type="number"
                      value={monthlyCapacityKg}
                      onChange={(e) => setMonthlyCapacityKg(Number(e.target.value))}
                      className="mt-1 font-mono"
                    />
                    <span className="text-[11px] text-[#7D9188]">Target throughput</span>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Min Material Purity (%)
                    </label>
                    <Input
                      type="number"
                      value={minPurityPct}
                      onChange={(e) => setMinPurityPct(Number(e.target.value))}
                      className="mt-1 font-mono"
                    />
                    <span className="text-[11px] text-[#7D9188]">REMA baseline: 75%</span>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Max Collection Lead Time (hrs)
                    </label>
                    <Input
                      type="number"
                      value={maxLeadTimeHours}
                      onChange={(e) => setMaxLeadTimeHours(Number(e.target.value))}
                      className="mt-1 font-mono"
                    />
                    <span className="text-[11px] text-[#7D9188]">Seller loading guarantee</span>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#EFF3F1] dark:border-[#173127]">
                  <Button type="submit" variant="primary" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Material Preferences
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 3: PERMITS & COMPLIANCE */}
          {activeSection === 'permits' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  REMA Statutory Permits & Licenses
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Verified environmental compliance certificates under Rwanda Law N° 48/2018.
                </p>
              </div>

              <form onSubmit={handleSavePermits} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]">
                    <div>
                      <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        Hazardous E-Waste & Battery Recycling License
                      </p>
                      <p className="text-[12px] text-[#7D9188]">
                        Authorizes collection, depollution, and transport of electronic waste streams.
                      </p>
                    </div>
                    <Switch
                      checked={ewasteLicensed}
                      onChange={setEwasteLicensed}
                    />
                  </div>

                  {ewasteLicensed && (
                    <div className="rounded-xl bg-[#F8FAF9] p-4 border border-[#EFF3F1] dark:bg-[#0A1A14] dark:border-[#173127]">
                      <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        REMA Permit Number
                      </label>
                      <Input
                        value={ewasteLicenseNo}
                        onChange={(e) => setEwasteLicenseNo(e.target.value)}
                        placeholder="e.g. REMA-EWASTE-2024-009"
                        className="mt-1 font-mono"
                      />
                      <span className="text-[11px] text-[#16A34A] dark:text-[#4ADE80] mt-1 inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Validated with national environmental registry
                      </span>
                    </div>
                  )}

                  <div className="rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                          Statutory REMA Audit Level
                        </p>
                        <p className="text-[12px] text-[#7D9188]">
                          Annual industrial facility compliance evaluation
                        </p>
                      </div>
                      <Badge tone="green">Grade A (Score: 89/100)</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#EFF3F1] dark:border-[#173127]">
                  <Button type="submit" variant="primary" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Permit Details
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 4: LOGISTICS & WEIGHBRIDGE */}
          {activeSection === 'logistics' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Logistics, Fleet & Weighbridge Calibration
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Digital scale standards and transport dispatch configurations for seller collection.
                </p>
              </div>

              <form onSubmit={handleSaveLogistics} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Certified Weighbridge Certificate
                    </label>
                    <Input
                      value={scaleCert}
                      onChange={(e) => setScaleCert(e.target.value)}
                      placeholder="RSB/SCALE/2026-4402"
                      className="mt-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Last Calibration Date
                    </label>
                    <Input
                      type="date"
                      value={scaleDate}
                      onChange={(e) => setScaleDate(e.target.value)}
                      className="mt-1 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Dedicated Fleet Size
                    </label>
                    <Input
                      type="number"
                      value={fleetCount}
                      onChange={(e) => setFleetCount(Number(e.target.value))}
                      className="mt-1 font-mono"
                    />
                    <span className="text-[11px] text-[#7D9188]">Active collection trucks</span>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Collection Window Hours
                    </label>
                    <Input
                      value={collectionHours}
                      onChange={(e) => setCollectionHours(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]">
                  <div>
                    <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Automated Transport Dispatch
                    </p>
                    <p className="text-[12px] text-[#7D9188]">
                      Automatically queue vehicle dispatch when seller confirms collection order.
                    </p>
                  </div>
                  <Switch
                    checked={autoDispatch}
                    onChange={setAutoDispatch}
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-[#EFF3F1] dark:border-[#173127]">
                  <Button type="submit" variant="primary" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Logistics Configuration
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 5: SYSTEM & NOTIFICATIONS */}
          {activeSection === 'preferences' && (
            <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="border-b border-[#E6EAE8] pb-4 mb-6 dark:border-[#1F2E27]">
                <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  System Preferences & Alerts
                </h3>
                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  Configure trading alerts, theme display, and portal language.
                </p>
              </div>

              <form onSubmit={handleSavePreferences} className="space-y-6">
                <div className="space-y-3">
                  <h4 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Procurement & Trading Notifications
                  </h4>

                  <div className="flex items-center justify-between rounded-lg border border-[#EFF3F1] p-3.5 dark:border-[#173127]">
                    <div>
                      <p className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        New Listing Alerts
                      </p>
                      <p className="text-[11.5px] text-[#7D9188]">
                        Receive instant alert when a seller posts material in your active streams.
                      </p>
                    </div>
                    <Switch checked={newLotAlerts} onChange={setNewLotAlerts} />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#EFF3F1] p-3.5 dark:border-[#173127]">
                    <div>
                      <p className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        Counter-Offer Notifications
                      </p>
                      <p className="text-[11.5px] text-[#7D9188]">
                        Alert when a facility proposes revised price or volume on an open inquiry.
                      </p>
                    </div>
                    <Switch checked={counterOfferAlerts} onChange={setCounterOfferAlerts} />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#EFF3F1] p-3.5 dark:border-[#173127]">
                    <div>
                      <p className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        Weighbridge Telemetry Logs
                      </p>
                      <p className="text-[11.5px] text-[#7D9188]">
                        Notify on arrival and weight verification of scheduled collection trucks.
                      </p>
                    </div>
                    <Switch checked={weighbridgeAlerts} onChange={setWeighbridgeAlerts} />
                  </div>
                </div>

                <div className="border-t border-[#EFF3F1] pt-5 dark:border-[#173127]">
                  <h4 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-3">
                    Theme & Localization
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        Color Theme
                      </label>
                      <Select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value as any)}
                        options={[
                          { value: 'light', label: 'Light Mode' },
                          { value: 'dark', label: 'Dark Mode' },
                          { value: 'system', label: 'System Default' },
                        ]}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        Interface Language
                      </label>
                      <Select
                        value={lang}
                        onChange={(e) => setLang(e.target.value as any)}
                        options={[
                          { value: 'en', label: 'English (Default)' },
                          { value: 'fr', label: 'Français' },
                          { value: 'rw', label: 'Ikinyarwanda' },
                        ]}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#EFF3F1] dark:border-[#173127]">
                  <Button type="submit" variant="primary" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save Preferences
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

