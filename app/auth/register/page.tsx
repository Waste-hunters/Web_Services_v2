'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { emitPortalEvent } from '@/lib/events/bus';
import { mutateStore } from '@/lib/mock/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import type { Organization, WasteType } from '@/types/organization';
import type { Buyer, BuyerType } from '@/types/buyer';
import type { User as AdminUser } from '@/types/admin';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'organization' | 'buyer'>('organization');
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  // Step 1: Org / Buyer Details
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<Organization['type']>('hotel');
  const [buyerType, setBuyerType] = useState<BuyerType>('recycler');
  const [capacityBand, setCapacityBand] = useState<Buyer['capacityBand']>('20_100');
  const [selectedMaterials, setSelectedMaterials] = useState<WasteType[]>(['plastic', 'paper']);
  const [isEwasteLicensed, setIsEwasteLicensed] = useState(false);
  const [ewasteLicenceNo, setEwasteLicenceNo] = useState('');
  const [rdbLicense, setRdbLicense] = useState('');
  const [tin, setTin] = useState('');
  const [districtId, setDistrictId] = useState('dist-gasabo');
  const [sector, setSector] = useState('');
  const [address, setAddress] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');

  // Step 2: Account Details
  const [contactName, setContactName] = useState('');
  const [jobTitle, setJobTitle] = useState('Sustainability Manager');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+250 ');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score; // 0 - 4
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-[#DC2626]', 'bg-[#D97706]', 'bg-[#2563EB]', 'bg-[#0E7A4F]'];

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!orgName.trim() || !tin.trim() || !sector.trim()) {
      setErrorMsg('Please complete all required organization fields.');
      return;
    }
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (!termsAgreed) {
      setErrorMsg('You must agree to REMA environmental reporting compliance.');
      return;
    }

    setSubmitting(true);

    try {
      const now = new Date().toISOString();

      if (role === 'buyer') {
        const buyerId = `byr-${Date.now()}`;
        const newBuyer: Buyer = {
          id: buyerId,
          name: orgName.trim(),
          type: buyerType,
          rdbLicenseNo: rdbLicense.trim() || `RDB-REC-${Date.now().toString().slice(-4)}`,
          tin: tin.trim(),
          districtId,
          sector: sector.trim(),
          address: address.trim() || `${sector} Sector, Gasabo`,
          contactName: contactName.trim(),
          contactTitle: jobTitle.trim() || 'Procurement Director',
          contactEmail: email.trim().toLowerCase(),
          contactPhone: phone.trim(),
          capacityBand,
          materials: selectedMaterials.length > 0 ? selectedMaterials : ['plastic'],
          ewasteLicensed: isEwasteLicensed,
          ewasteLicenceNo: isEwasteLicensed ? (ewasteLicenceNo.trim() || 'REMA-EWASTE-PENDING') : undefined,
          verification: 'pending',
          savedSellerIds: [],
          createdAt: now,
        };

        const newUser: AdminUser = {
          id: `usr-${Date.now()}`,
          name: contactName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          role: 'buyer',
          buyerId,
          buyerCompanyName: orgName.trim(),
          districtId,
          sector: sector.trim(),
          status: 'active',
          mustChangePassword: false,
          createdAt: now,
        };

        mutateStore((store) => {
          store.buyers = store.buyers ?? [];
          store.buyers.push(newBuyer);

          store.users = store.users ?? [];
          store.users.push(newUser);
        });

        emitPortalEvent(
          'buyer.registered',
          'buyer',
          {
            buyerId,
            name: newBuyer.name,
            contactEmail: newBuyer.contactEmail,
            registeredAt: now,
          }
        );
      } else {
        const orgId = `org-${Date.now()}`;
        const newOrg: Organization = {
          id: orgId,
          name: orgName.trim(),
          type: orgType,
          rdbLicenseNo: rdbLicense.trim() || `RDB-${orgType.toUpperCase()}-${Date.now().toString().slice(-4)}`,
          tin: tin.trim(),
          districtId,
          sector: sector.trim(),
          address: address.trim() || `${sector} Sector, Gasabo`,
          contactName: contactName.trim(),
          contactEmail: email.trim().toLowerCase(),
          contactPhone: phone.trim(),
          sizeLabel: sizeLabel.trim() || 'Enterprise',
          verification: 'pending',
          marketplaceProfile: {
            displayName: orgName.trim(),
            description: `${orgName.trim()} waste diversion profile.`,
            materials: ['Plastic (PET/HDPE)', 'Cardboard & Paper'],
            pickupGuidelines: 'Collection bay access via main gate.',
            showContact: true,
          },
          targets: {
            monthlyKg: 10000,
            dailyKg: 330,
            recyclingPct: 35,
          },
          createdAt: now,
        };

        const newUser: AdminUser = {
          id: `usr-${Date.now()}`,
          name: contactName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          role: 'organization',
          organizationId: orgId,
          organizationName: orgName.trim(),
          orgRole: 'admin',
          districtId,
          status: 'active',
          mustChangePassword: false,
          createdAt: now,
        };

        mutateStore((store) => {
          store.organizations = store.organizations ?? [];
          store.organizations.push(newOrg);

          store.users = store.users ?? [];
          store.users.push(newUser);
        });

        emitPortalEvent(
          'org.registered',
          'organization',
          {
            organizationId: orgId,
            name: newOrg.name,
            contactEmail: newOrg.contactEmail,
            registeredAt: now,
          }
        );
      }

      setRegisteredSuccess(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7F6] text-[#0F1B16] dark:bg-[#0B1411] dark:text-[#E8F1ED]">
      {/* Left hero banner */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#0E7A4F] p-12 text-white dark:bg-[#081E15]">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white font-bold">
              W
            </div>
            <span className="text-xl font-bold tracking-tight">WASTRICA</span>
          </div>
          <div className="mt-20 max-w-md">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold uppercase tracking-wider text-emerald-100">
              Enterprise &amp; Hospitality
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              Know your waste, grow your value.
            </h1>
            <p className="mt-3 text-[14.5px] leading-relaxed text-emerald-100">
              Connect your facilities with smart weighing bins, verify recycling diversion, trade valuable secondary materials, and automate REMA regulatory reporting.
            </p>
          </div>
        </div>

        <div className="space-y-4 max-w-md border-t border-white/15 pt-8 text-[13px] text-emerald-100">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <span>Automated REMA compliance certification for Rwandan businesses.</span>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-emerald-300" />
            <span>Smart bin AI vision identification for high-precision segregation.</span>
          </div>
        </div>
      </div>

      {/* Right registration form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-lg">
          {registeredSuccess ? (
            <div className="rounded-2xl border border-[#E6EAE8] bg-white p-8 text-center dark:border-[#1F2E27] dark:bg-[#111C17]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Application Submitted!
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#66736D] dark:text-[#93A69E]">
                Thank you for registering <strong>{orgName}</strong>. Your business verification is now under review by Wastrica municipal compliance officers.
              </p>
              <div className="mt-6 rounded-xl bg-[#F5F7F6] p-4 text-left text-[12.5px] dark:bg-[#0B1411]">
                <p className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">Sign-in Credentials:</p>
                <p className="mt-1 font-mono text-[#66736D] dark:text-[#93A69E]">Email: {email}</p>
                <p className="font-mono text-[#66736D] dark:text-[#93A69E]">Status: Pending Municipal Verification</p>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                <Button
                  size="md"
                  variant="primary"
                  onClick={() => router.push(`/auth/login?registeredEmail=${encodeURIComponent(email)}`)}
                >
                  Proceed to Login
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#66736D] hover:text-[#0F1B16] dark:text-[#93A69E] dark:hover:text-[#E8F1ED]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to login
                </Link>
                <h2 className="mt-3 text-2xl font-extrabold text-[#0F1B16] dark:text-[#E8F1ED]">
                  Create an account
                </h2>
                <p className="mt-1 text-[13px] text-[#66736D] dark:text-[#93A69E]">
                  Join hundreds of enterprises managing waste sustainably across East Africa.
                </p>
              </div>

              {/* Role toggle */}
              <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-[#E6EAE8] bg-[#F5F7F6] p-1 dark:border-[#1F2E27] dark:bg-[#0B1411]">
                <button
                  type="button"
                  onClick={() => { setRole('organization'); setStep(1); }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-semibold transition-all ${
                    role === 'organization'
                      ? 'bg-white text-[#0E7A4F] shadow-sm dark:bg-[#111C17] dark:text-[#2DD4A0]'
                      : 'text-[#66736D] hover:text-[#0F1B16] dark:text-[#93A69E]'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Organization (Seller)
                </button>
                <button
                  type="button"
                  onClick={() => { setRole('buyer'); setStep(1); }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-semibold transition-all ${
                    role === 'buyer'
                      ? 'bg-white text-[#0E7A4F] shadow-sm dark:bg-[#111C17] dark:text-[#2DD4A0]'
                      : 'text-[#66736D] hover:text-[#0F1B16] dark:text-[#93A69E]'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Material Buyer (Recycler)
                </button>
              </div>

              {/* Stepper indicator */}
              <div className="mb-6">
                <Stepper
                  steps={[
                    { id: 'business', label: role === 'buyer' ? 'Buyer Company' : 'Organization' },
                    { id: 'security', label: 'Account & Security' },
                  ]}
                  currentStep={step - 1}
                />
              </div>

              {errorMsg && (
                <div className="mb-4 rounded-xl border border-[#DC2626]/20 bg-[#FDECEC] p-3 text-[12.5px] font-medium text-[#DC2626] dark:border-[#DC2626]/30 dark:bg-[#DC2626]/10 dark:text-[#F87171]">
                  {errorMsg}
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleNextStep} className="space-y-4">
                  <Input
                    label={role === 'buyer' ? 'Buyer Business Name *' : 'Organization Name *'}
                    placeholder={role === 'buyer' ? 'e.g. Isoko Recycling Ltd' : 'e.g. Umutuzo Grand Hotel'}
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                  />

                  {role === 'buyer' ? (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Select
                          label="Buyer Business Type *"
                          value={buyerType}
                          onChange={(e) => setBuyerType(e.target.value as BuyerType)}
                          options={[
                            { value: 'recycler', label: 'Recycler / Reprocessor' },
                            { value: 'processor', label: 'Secondary Material Processor' },
                            { value: 'manufacturer', label: 'Industrial Manufacturer' },
                            { value: 'composter', label: 'Composter & Soil Remediation' },
                            { value: 'trader', label: 'Commodity Aggregator / Trader' },
                            { value: 'other', label: 'Other Commercial Buyer' },
                          ]}
                        />
                        <Select
                          label="Monthly Capacity Band *"
                          value={capacityBand}
                          onChange={(e) => setCapacityBand(e.target.value as Buyer['capacityBand'])}
                          options={[
                            { value: 'lt5', label: '< 5 Tonnes / month' },
                            { value: '5_20', label: '5 – 20 Tonnes / month' },
                            { value: '20_100', label: '20 – 100 Tonnes / month' },
                            { value: 'gt100', label: '> 100 Tonnes / month' },
                          ]}
                        />
                      </div>

                      {/* Materials of Interest */}
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                          Materials of Interest *
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {(['plastic', 'paper', 'metal', 'glass', 'organic', 'ewaste'] as WasteType[]).map((mat) => {
                            const isSelected = selectedMaterials.includes(mat);
                            return (
                              <button
                                key={mat}
                                type="button"
                                onClick={() => {
                                  setSelectedMaterials((prev) =>
                                    isSelected ? prev.filter((m) => m !== mat) : [...prev, mat]
                                  );
                                }}
                                className={`rounded-lg px-3 py-1.5 text-[12px] font-medium capitalize border transition-all ${
                                  isSelected
                                    ? 'border-[#0E7A4F] bg-[#E6F4EC] text-[#0E7A4F] dark:border-[#10B981] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]'
                                    : 'border-[#E6EAE8] bg-white text-[#66736D] hover:bg-[#F5F7F6] dark:border-[#1F2E27] dark:bg-[#111C17] dark:text-[#93A69E]'
                                }`}
                              >
                                {mat === 'ewaste' ? 'E-waste' : mat}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* E-waste License Toggle */}
                      <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-3.5 space-y-2 dark:border-[#1E3A2F] dark:bg-[#081510]">
                        <label className="flex items-center gap-2.5 text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isEwasteLicensed}
                            onChange={(e) => setIsEwasteLicensed(e.target.checked)}
                            className="rounded border-[#D0D7D4] text-[#0E7A4F] focus:ring-[#0E7A4F]"
                          />
                          <span>Certified / Licensed E-waste Recycler (REMA)</span>
                        </label>
                        {isEwasteLicensed && (
                          <Input
                            label="REMA Hazardous / E-waste Recycler License No. *"
                            placeholder="e.g. REMA-EWASTE-2024-009"
                            value={ewasteLicenceNo}
                            onChange={(e) => setEwasteLicenceNo(e.target.value)}
                            required={isEwasteLicensed}
                          />
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Select
                        label="Entity Type *"
                        value={orgType}
                        onChange={(e) => setOrgType(e.target.value as Organization['type'])}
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
                      <Input
                        label="Size / Capacity Label"
                        placeholder="e.g. 120 rooms, 450 staff"
                        value={sizeLabel}
                        onChange={(e) => setSizeLabel(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Tax ID (TIN) *"
                      placeholder="e.g. 108492044"
                      value={tin}
                      onChange={(e) => setTin(e.target.value)}
                      required
                    />
                    <Input
                      label="RDB Registration No."
                      placeholder="e.g. RDB-HTL-2023-8891"
                      value={rdbLicense}
                      onChange={(e) => setRdbLicense(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                      label="District *"
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      options={RWANDA_DISTRICTS.map((d) => ({
                        value: d.id,
                        label: d.name,
                      }))}
                    />
                    <Input
                      label="Sector *"
                      placeholder="e.g. Kimironko"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      required
                    />
                  </div>

                  <Input
                    label="Physical Address / Street"
                    placeholder="e.g. KG 15 Ave Plot 42"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full mt-4"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Continue to Account Setup
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Contact Person Name *"
                      placeholder="e.g. Amina Ingabire"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                    />
                    <Input
                      label="Job Title"
                      placeholder="e.g. Sustainability Manager"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Work Email *"
                      type="email"
                      placeholder="amina@hotel.rw"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <Input
                      label="Phone Number *"
                      placeholder="+250 788 123 456"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <div className="relative">
                      <Input
                        label="Account Password *"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-8 text-[#66736D] hover:text-[#0F1B16] dark:text-[#93A69E]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Password strength meter */}
                    {password && (
                      <div className="mt-2 space-y-1">
                        <div className="flex h-1.5 w-full gap-1 overflow-hidden rounded-full bg-[#E6EAE8] dark:bg-[#1F2E27]">
                          {Array.from({ length: 4 }).map((_, idx) => (
                            <div
                              key={idx}
                              className={`h-full flex-1 transition-all ${
                                idx < strength ? strengthColors[strength - 1] : 'bg-transparent'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-[#66736D] dark:text-[#93A69E]">
                          Strength: <strong>{strengthLabels[strength - 1] || 'Too weak'}</strong> (minimum 8 characters, letters &amp; numbers)
                        </p>
                      </div>
                    )}
                  </div>

                  <Input
                    label="Confirm Password *"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />

                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                      <input
                        type="checkbox"
                        checked={termsAgreed}
                        onChange={(e) => setTermsAgreed(e.target.checked)}
                        className="mt-0.5 rounded border-[#D0D7D4] text-[#0E7A4F] focus:ring-[#0E7A4F]"
                      />
                      <span>
                        I agree to report waste data in accordance with REMA Organic Law N° 48/2018 and Wastrica platform terms of service.
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => setStep(1)}
                      leftIcon={<ArrowLeft className="h-4 w-4" />}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="flex-1"
                      loading={submitting}
                    >
                      Submit Registration
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
