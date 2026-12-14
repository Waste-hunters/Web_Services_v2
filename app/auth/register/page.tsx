"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  AuthFrame,
  authInput,
  authLabel,
  authPrimaryButton,
  authSecondaryButton,
} from "@/components/backend/AuthFrame";
import { backend } from "@/lib/backend/client";
import { ApiError } from "@/lib/backend/errors";
import type { ApiSchemas } from "@/lib/backend/generated";
import { RWANDA_DISTRICTS } from "@/lib/constants/rwanda";
import { useToast } from "@/providers/ToastProvider";

type AccountType = "generator" | "collector" | "buyer";
type BusinessType = ApiSchemas["CompanyProfile"]["business_type"];

const ACCOUNT_TYPES: {
  value: AccountType;
  label: string;
  icon: typeof Building2;
  step1: string;
  namePlaceholder: string;
}[] = [
  {
    value: "generator",
    label: "Organization",
    icon: Building2,
    step1: "Organization Details",
    namePlaceholder: "e.g. Umutuzo Grand Hotel",
  },
  {
    value: "collector",
    label: "Collector",
    icon: Truck,
    step1: "Company Details",
    namePlaceholder: "e.g. Kigali Clean Collectors",
  },
  {
    value: "buyer",
    label: "Material Buyer",
    icon: ShieldCheck,
    step1: "Buyer Profile",
    namePlaceholder: "e.g. Isoko Recycling Ltd",
  },
];

const ENTITY_TYPES: { value: BusinessType; label: string }[] = [
  { value: "hotel", label: "Hotel & Hospitality" },
  { value: "hospital", label: "Hospital & Healthcare" },
  { value: "factory", label: "Manufacturing & Factory" },
  { value: "office", label: "Corporate Office" },
  { value: "supermarket", label: "Supermarket & Retail" },
  { value: "other", label: "Other Enterprise" },
];

// Human labels for the API's field paths, so server-side validation errors read naturally.
const FIELD_LABELS: Record<string, string> = {
  full_name: "Contact person",
  phone: "Phone number",
  password: "Password",
  email: "Work email",
  terms_accepted: "Terms",
  "company.name": "Name",
  "company.legal_name": "Registered legal name",
  "company.registration_number": "TIN / RDB number",
  "company.district": "District",
  "company.sector": "Sector",
  "company.address": "Physical address",
  "company.contact_phone": "Phone number",
  "company.contact_email": "Work email",
  "company.business_type": "Entity type",
};

const PASSWORD_MIN = 12;

/** "+250 788 123 456" -> "+250788123456" (the API expects E.164 without spaces). */
function normalizePhone(value: string) {
  return value.replace(/[\s().-]/g, "");
}

function passwordStrength(value: string) {
  let score = 0;
  if (value.length >= PASSWORD_MIN) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score;
}
const STRENGTH_LABELS = ["Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = [
  "bg-[#DC2626]",
  "bg-[#D97706]",
  "bg-[#2563EB]",
  "bg-[#083D32]",
];

function Register() {
  const router = useRouter();
  const toast = useToast();
  const [accountType, setAccountType] = useState<AccountType>("generator");
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Step 1: business details
  const [name, setName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("hotel");
  const [legalName, setLegalName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [district, setDistrict] = useState("Gasabo");
  const [sector, setSector] = useState("");
  const [address, setAddress] = useState("");

  // Step 2: account and security
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+250 ");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const type = ACCOUNT_TYPES.find((item) => item.value === accountType)!;
  const strength = passwordStrength(password);

  function chooseType(value: AccountType) {
    setAccountType(value);
    setStep(1);
    setErrors([]);
  }

  function next(event: React.FormEvent) {
    event.preventDefault();
    const problems: string[] = [];
    if (name.trim().length < 2) problems.push("Enter the business name.");
    if (registrationNumber.trim().length < 2)
      problems.push("Enter the TIN or RDB registration number.");
    if (sector.trim().length < 2) problems.push("Enter the sector.");
    if (address.trim().length < 5)
      problems.push("Enter the physical address (at least 5 characters).");
    setErrors(problems);
    if (!problems.length) setStep(2);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;
    const problems: string[] = [];
    const cleanPhone = normalizePhone(phone);
    if (fullName.trim().length < 2) problems.push("Enter the contact person.");
    if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone))
      problems.push(
        "Enter the phone number with the country code, e.g. +250 788 123 456.",
      );
    if (password.length < PASSWORD_MIN)
      problems.push(`Use a password of at least ${PASSWORD_MIN} characters.`);
    if (password !== confirmPassword) problems.push("Passwords do not match.");
    if (!terms) problems.push("Accept the reporting terms to continue.");
    setErrors(problems);
    if (problems.length) return;

    setSubmitting(true);
    const workEmail = email.trim().toLowerCase();
    const body: ApiSchemas["CompanyRegistration"] = {
      account_type: accountType,
      full_name: fullName.trim(),
      email: workEmail,
      phone: cleanPhone,
      password,
      terms_accepted: true,
      company: {
        name: name.trim(),
        legal_name: legalName.trim() || name.trim(),
        registration_number: registrationNumber.trim(),
        business_type: accountType === "generator" ? businessType : "other",
        country_code: "RW",
        district,
        sector: sector.trim(),
        address: address.trim(),
        contact_phone: cleanPhone,
        contact_email: workEmail,
      },
    };
    try {
      const result = await backend<ApiSchemas["PendingRegistration"]>(
        "/v1/auth/company-registrations",
        { method: "POST", body: JSON.stringify(body) },
      );
      toast.success(
        "Check your email",
        "We sent a six-digit verification code.",
      );
      router.push(
        "/verify-email?registration=" +
          encodeURIComponent(result.data.registration_id),
      );
    } catch (failure) {
      if (failure instanceof ApiError && failure.details.length) {
        const fields = failure.fields;
        setErrors(
          Object.entries(fields).map(
            ([path, message]) => `${FIELD_LABELS[path] ?? path}: ${message}`,
          ),
        );
        if (
          Object.keys(fields).some((path) => path.startsWith("company."))
        )
          setStep(1);
      } else {
        setErrors([
          failure instanceof Error
            ? failure.message
            : "Registration failed. Please try again.",
        ]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFrame
      title="Create an account"
      subtitle="Join verified organizations, collectors and recycling off-takers across East Africa."
      formWidth="max-w-[500px]"
    >
      <div
        role="tablist"
        aria-label="Account type"
        className="grid grid-cols-3 gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-1"
      >
        {ACCOUNT_TYPES.map((item) => {
          const Icon = item.icon;
          const active = item.value === accountType;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => chooseType(item.value)}
              className={`flex items-center justify-center gap-1.5 rounded-md px-1 py-2 text-[12px] font-semibold transition sm:text-[12.5px] ${
                active
                  ? "bg-[#083D32] text-white shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="hidden h-4 w-4 shrink-0 sm:block" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
        {[type.step1, "Account & Security"].map((label, index) => (
          <div key={label} className="contents">
            {index === 1 && (
              <div className="h-0.5 w-12 bg-[#E2E8F0] sm:w-20">
                <div
                  className={`h-full bg-[#083D32] transition-all duration-300 ${
                    step === 2 ? "w-full" : "w-0"
                  }`}
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                  step === index + 1
                    ? "bg-[#083D32] text-white"
                    : "bg-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`text-[12.5px] font-semibold ${
                  step === index + 1 ? "text-[#0F172A]" : "text-[#64748B]"
                }`}
              >
                {label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <ul className="space-y-0.5">
            {errors.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={next} className="mt-5 space-y-3.5" noValidate>
          <div>
            <label htmlFor="reg-name" className={authLabel}>
              {accountType === "buyer"
                ? "Buyer Business Name *"
                : accountType === "collector"
                  ? "Company Name *"
                  : "Organization Name *"}
            </label>
            <input
              id="reg-name"
              name="company.name"
              required
              maxLength={255}
              placeholder={type.namePlaceholder}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={authInput}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {accountType === "generator" && (
              <div>
                <label htmlFor="reg-type" className={authLabel}>
                  Entity Type *
                </label>
                <select
                  id="reg-type"
                  name="company.business_type"
                  value={businessType}
                  onChange={(event) =>
                    setBusinessType(event.target.value as BusinessType)
                  }
                  className={authInput}
                >
                  {ENTITY_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div
              className={accountType === "generator" ? "" : "sm:col-span-2"}
            >
              <label htmlFor="reg-legal" className={authLabel}>
                Registered Legal Name
              </label>
              <input
                id="reg-legal"
                name="company.legal_name"
                maxLength={255}
                placeholder="Same as the name if left empty"
                value={legalName}
                onChange={(event) => setLegalName(event.target.value)}
                className={authInput}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-number" className={authLabel}>
              Tax ID (TIN) / RDB Registration No. *
            </label>
            <input
              id="reg-number"
              name="company.registration_number"
              required
              maxLength={100}
              placeholder="e.g. 108492044"
              value={registrationNumber}
              onChange={(event) => setRegistrationNumber(event.target.value)}
              className={authInput}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-district" className={authLabel}>
                District *
              </label>
              <select
                id="reg-district"
                name="company.district"
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className={authInput}
              >
                {RWANDA_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="reg-sector" className={authLabel}>
                Sector *
              </label>
              <input
                id="reg-sector"
                name="company.sector"
                required
                maxLength={100}
                placeholder="e.g. Kimironko"
                value={sector}
                onChange={(event) => setSector(event.target.value)}
                className={authInput}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-address" className={authLabel}>
              Physical Address / Street *
            </label>
            <input
              id="reg-address"
              name="company.address"
              required
              maxLength={500}
              placeholder="e.g. KG 15 Ave Plot 42"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className={authInput}
            />
          </div>

          <div className="pt-2">
            <button type="submit" className={authPrimaryButton}>
              <span>Continue to Account Setup</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
          <div>
            <label htmlFor="reg-person" className={authLabel}>
              Contact Person *
            </label>
            <input
              id="reg-person"
              name="full_name"
              required
              maxLength={255}
              autoComplete="name"
              placeholder="e.g. Amina Ingabire"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={authInput}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className={authLabel}>
                Work Email *
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                placeholder="amina@hotel.rw"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={authInput}
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className={authLabel}>
                Phone Number *
              </label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                placeholder="+250 788 123 456"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={authInput}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className={authLabel}>
              Account Password *
            </label>
            <div className="relative">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={PASSWORD_MIN}
                maxLength={72}
                autoComplete="new-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${authInput} pr-11`}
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
            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex h-1.5 w-full gap-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                  {[0, 1, 2, 3].map((index) => (
                    <div
                      key={index}
                      className={`h-full flex-1 transition-all ${
                        index < strength
                          ? STRENGTH_COLORS[strength - 1]
                          : "bg-transparent"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11.5px] text-[#64748B]">
                  Strength:{" "}
                  <strong className="text-[#0F172A]">
                    {password.length < PASSWORD_MIN
                      ? "Too short"
                      : STRENGTH_LABELS[strength - 1]}
                  </strong>{" "}
                  ({PASSWORD_MIN}+ characters; mix upper and lower case,
                  numbers and symbols)
                </p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className={authLabel}>
              Confirm Password *
            </label>
            <div className="relative">
              <input
                id="reg-confirm"
                name="confirmation"
                type={showConfirm ? "text" : "password"}
                required
                maxLength={72}
                autoComplete="new-password"
                placeholder="••••••••••••"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={`${authInput} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] transition hover:text-[#334155]"
              >
                {showConfirm ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[12.5px] text-[#475569]">
            <input
              type="checkbox"
              name="terms_accepted"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#083D32]"
            />
            <span>
              I agree to report waste data in accordance with REMA Organic Law
              N° 48/2018 and the Wastrica platform terms of service.
            </span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setErrors([]);
                setStep(1);
              }}
              className={authSecondaryButton}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButton} flex-1`}
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Submitting…</span>
                </>
              ) : (
                <span>Submit Registration</span>
              )}
            </button>
          </div>
        </form>
      )}

      <p className="mt-5 text-center text-[13px] text-[#64748B]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-[#083D32] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#061A14] p-8 text-[13px] text-[#5EF2C1]">
          Loading sign-up…
        </div>
      }
    >
      <Register />
    </Suspense>
  );
}
