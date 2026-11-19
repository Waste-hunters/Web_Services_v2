'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { emitPortalEvent } from '@/lib/events/bus';
import { mutateStore } from '@/lib/mock/store';
import { useI18n } from '@/providers/I18nProvider';
import type { Organization, WasteType } from '@/types/organization';
import type { Buyer, BuyerType } from '@/types/buyer';
import type { User as AdminUser } from '@/types/admin';

function RegisterPageInner() {
  const router = useRouter();
  const { language, setLanguage } = useI18n();

  const [role, setRole] = useState<'organization' | 'buyer'>('organization');
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [videoUrl, setVideoUrl] = useState('/login-video.mp4');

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
  const strengthColors = ['bg-[#DC2626]', 'bg-[#D97706]', 'bg-[#2563EB]', 'bg-[#083D32]'];

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!orgName.trim() || !tin.trim() || !sector.trim()) {
      setErrorMsg('Please complete all required business details.');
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
      setErrorMsg('Password must be at least 8 characters long.');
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

        // Store into localStorage demo registered orgs so they can sign in immediately
        try {
          const existing = JSON.parse(localStorage.getItem('wastrica_registered_orgs') || '[]');
          existing.push({
            _id: orgId,
            organizationName: orgName.trim(),
            organizationType: orgType,
            email: email.trim().toLowerCase(),
            password,
            phoneNumber: phone.trim(),
            contactPerson: contactName.trim(),
            district: districtId,
            sector: sector.trim(),
            address: address.trim() || `${sector} Sector`,
          });
          localStorage.setItem('wastrica_registered_orgs', JSON.stringify(existing));
        } catch {
          // ignore
        }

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
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#061A14] px-4 py-8 sm:px-6 lg:px-10">
      {/* Full-viewport background video & dark emerald texture (1:1 with Login page) */}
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

      {/* Centered White Card with Thin Frame matching Sign In */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 grid w-full max-w-[1240px] grid-cols-1 rounded-[16px] bg-white p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.5)] lg:min-h-[720px] lg:grid-cols-12"
      >
        {/* LEFT PANEL: Inset Video Showcase with Branded Mission Overlay */}
        <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[14px] bg-[#08221A] p-7 sm:p-9 lg:col-span-6 lg:min-h-full">
          <video
            key={`card-${videoUrl}`}
            src={videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Gradients for text legibility */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#061A14]/95 via-[#061A14]/50 to-transparent" />

          {/* Top-Left Logo */}
          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Image
                src="/logo_main.png"
                alt="Wastrica"
                width={28}
                height={28}
                style={{ width: 'auto', height: 'auto' }}
                className="h-7 w-auto object-contain brightness-0 invert transition-transform group-hover:scale-105"
                priority
              />
              <span className="text-[17px] font-extrabold uppercase tracking-wider text-white">
                Wastrica
              </span>
            </Link>
          </div>

          {/* Bottom Showcase Content */}
          <div className="relative z-10 space-y-2 pt-6 max-w-[500px]">
            <h2 className="text-[24px] font-black leading-tight text-white sm:text-[28px]">
              Know your waste, grow your value.
            </h2>

            <p className="text-[13.5px] leading-relaxed text-emerald-100/90">
              Connect facilities with smart IoT weighing, verified recycling diversion, and automated REMA regulatory reporting.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: Clean White Form */}
        <div className="relative flex flex-col justify-between bg-white px-7 py-7 sm:px-11 sm:py-9 lg:col-span-6">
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

          <div className="mx-auto my-auto w-full max-w-[500px] py-4">
            {registeredSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6F4EC] text-[#083D32]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-[24px] font-extrabold uppercase tracking-tight text-[#0F172A]">
                  Application Submitted!
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#64748B]">
                  Thank you for registering <strong className="text-[#0F172A]">{orgName}</strong>. Your account has been registered and is under municipal compliance verification.
                </p>

                <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left text-[13px]">
                  <p className="font-semibold text-[#0F172A]">Account Summary:</p>
                  <p className="mt-1 font-mono text-[#475569]">Email: {email}</p>
                  <p className="font-mono text-[#475569]">Role: {role === 'buyer' ? 'Material Buyer' : 'Organization'}</p>
                  <p className="font-mono text-[#475569]">Status: Pending Municipal Verification</p>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => router.push(`/login?registeredEmail=${encodeURIComponent(email)}`)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#083D32] py-3 px-4 text-[14px] font-semibold text-white shadow-xs transition hover:bg-[#052922] active:scale-[0.99]"
                  >
                    <span>Proceed to Sign in</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div>
                {/* Left-aligned Heading Block matching Login */}
                <div>
                  <h1 className="text-[26px] font-extrabold uppercase tracking-tight text-[#0F172A] sm:text-[28px]">
                    CREATE AN ACCOUNT
                  </h1>
                  <p className="mt-1 text-[13.5px] text-[#64748B]">
                    Join verified organizations and recycling off-takers across East Africa.
                  </p>
                </div>

                {/* Role Switcher Pill Container */}
                <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('organization');
                      setStep(1);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-md py-2 text-[12.5px] font-semibold transition ${
                      role === 'organization'
                        ? 'bg-[#083D32] text-white shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Organization</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('buyer');
                      setStep(1);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-md py-2 text-[12.5px] font-semibold transition ${
                      role === 'buyer'
                        ? 'bg-[#083D32] text-white shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Material Buyer</span>
                  </button>
                </div>

                {/* Stepper Progress Bar */}
                <div className="mt-5 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                        step === 1 ? 'bg-[#083D32] text-white' : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      1
                    </span>
                    <span
                      className={`text-[12.5px] font-semibold ${
                        step === 1 ? 'text-[#0F172A]' : 'text-[#64748B]'
                      }`}
                    >
                      {role === 'buyer' ? 'Buyer Profile' : 'Organization Details'}
                    </span>
                  </div>

                  <div className="h-0.5 w-12 bg-[#E2E8F0] sm:w-20">
                    <div
                      className={`h-full bg-[#083D32] transition-all duration-300 ${
                        step === 2 ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                        step === 2 ? 'bg-[#083D32] text-white' : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      2
                    </span>
                    <span
                      className={`text-[12.5px] font-semibold ${
                        step === 2 ? 'text-[#0F172A]' : 'text-[#64748B]'
                      }`}
                    >
                      Account &amp; Security
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-[#DC2626]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* STEP 1: Business Details */}
                {step === 1 ? (
                  <form onSubmit={handleNextStep} className="mt-5 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                        {role === 'buyer' ? 'Buyer Business Name *' : 'Organization Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={role === 'buyer' ? 'e.g. Isoko Recycling Ltd' : 'e.g. Umutuzo Grand Hotel'}
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                      />
                    </div>

                    {role === 'buyer' ? (
                      <>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                              Buyer Type *
                            </label>
                            <select
                              value={buyerType}
                              onChange={(e) => setBuyerType(e.target.value as BuyerType)}
                              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                            >
                              <option value="recycler">Recycler / Reprocessor</option>
                              <option value="processor">Secondary Material Processor</option>
                              <option value="manufacturer">Industrial Manufacturer</option>
                              <option value="composter">Composter & Soil Remediation</option>
                              <option value="trader">Commodity Aggregator / Trader</option>
                              <option value="other">Other Commercial Buyer</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                              Monthly Capacity *
                            </label>
                            <select
                              value={capacityBand}
                              onChange={(e) => setCapacityBand(e.target.value as Buyer['capacityBand'])}
                              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                            >
                              <option value="lt5">&lt; 5 Tonnes / month</option>
                              <option value="5_20">5 – 20 Tonnes / month</option>
                              <option value="20_100">20 – 100 Tonnes / month</option>
                              <option value="gt100">&gt; 100 Tonnes / month</option>
                            </select>
                          </div>
                        </div>

                        {/* Materials of Interest */}
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-[#1E293B]">
                            Materials of Interest *
                          </label>
                          <div className="flex flex-wrap gap-1.5">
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
                                  className={`rounded-md px-3 py-1.5 text-[12px] font-semibold capitalize border transition ${
                                    isSelected
                                      ? 'border-[#083D32] bg-[#083D32]/10 text-[#083D32]'
                                      : 'border-[#CBD5E1] bg-white text-[#64748B] hover:bg-[#F8FAFC]'
                                  }`}
                                >
                                  {mat === 'ewaste' ? 'E-waste' : mat}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* E-waste license option */}
                        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
                          <label className="flex items-center gap-2.5 text-[12.5px] font-semibold text-[#1E293B] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isEwasteLicensed}
                              onChange={(e) => setIsEwasteLicensed(e.target.checked)}
                              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#083D32]"
                            />
                            <span>Certified / Licensed E-waste Recycler (REMA)</span>
                          </label>
                          {isEwasteLicensed && (
                            <input
                              type="text"
                              required
                              placeholder="e.g. REMA-EWASTE-2024-009"
                              value={ewasteLicenceNo}
                              onChange={(e) => setEwasteLicenceNo(e.target.value)}
                              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] text-[#0F172A] outline-none focus:border-[#083D32]"
                            />
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                            Entity Type *
                          </label>
                          <select
                            value={orgType}
                            onChange={(e) => setOrgType(e.target.value as Organization['type'])}
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                          >
                            <option value="hotel">Hotel & Hospitality</option>
                            <option value="hospital">Hospital & Healthcare</option>
                            <option value="factory">Manufacturing & Factory</option>
                            <option value="office">Corporate Office</option>
                            <option value="supermarket">Supermarket & Retail</option>
                            <option value="public_office">Public Institution</option>
                            <option value="other">Other Enterprise</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                            Capacity Label
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 120 rooms, 450 staff"
                            value={sizeLabel}
                            onChange={(e) => setSizeLabel(e.target.value)}
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Tax ID (TIN) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 108492044"
                          value={tin}
                          onChange={(e) => setTin(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          RDB Registration No.
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. RDB-HTL-2023-8891"
                          value={rdbLicense}
                          onChange={(e) => setRdbLicense(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          District *
                        </label>
                        <select
                          value={districtId}
                          onChange={(e) => setDistrictId(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        >
                          {RWANDA_DISTRICTS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Sector *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Kimironko"
                          value={sector}
                          onChange={(e) => setSector(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                        Physical Address / Street
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. KG 15 Ave Plot 42"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#083D32] py-3 px-4 text-[14px] font-semibold text-white shadow-xs transition hover:bg-[#052922] active:scale-[0.99]"
                      >
                        <span>Continue to Account Setup</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  /* STEP 2: Account & Security */
                  <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Contact Person *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Amina Ingabire"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Job Title
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Sustainability Manager"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Work Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="amina@hotel.rw"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+250 788 123 456"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                        Account Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="••••••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 pr-11 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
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

                      {/* Password strength meter */}
                      {password && (
                        <div className="mt-2 space-y-1">
                          <div className="flex h-1.5 w-full gap-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                            {Array.from({ length: 4 }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`h-full flex-1 transition-all ${
                                  idx < strength ? strengthColors[strength - 1] : 'bg-transparent'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-[11.5px] text-[#64748B]">
                            Strength: <strong className="text-[#0F172A]">{strengthLabels[strength - 1] || 'Too weak'}</strong> (8+ chars, upper, number, symbol)
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-[#1E293B]">
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          placeholder="••••••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 pr-11 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] transition hover:text-[#334155]"
                        >
                          {showConfirmPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="pt-1">
                      <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] text-[#475569]">
                        <input
                          type="checkbox"
                          checked={termsAgreed}
                          onChange={(e) => setTermsAgreed(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#083D32]"
                        />
                        <span>
                          I agree to report waste data in accordance with REMA Organic Law N° 48/2018 and Wastrica platform terms of service.
                        </span>
                      </label>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white py-3 px-4 text-[13.5px] font-semibold text-[#1E293B] transition hover:bg-[#F8FAFC]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#083D32] py-3 px-4 text-[14px] font-semibold text-white shadow-xs transition hover:bg-[#052922] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <span>Submit Registration</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* Bottom Sign In Link */}
                <p className="mt-5 text-center text-[13px] text-[#64748B]">
                  Already have an account?{' '}
                  <Link
                    href="/login"
                    className="font-bold text-[#083D32] underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            )}
          </div>
          <div className="hidden lg:block" />
        </div>
      </motion.div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#061A14] p-8 text-[13px] text-[#5EF2C1]">
          Loading sign-up...
        </div>
      }
    >
      <RegisterPageInner />
    </Suspense>
  );
}
