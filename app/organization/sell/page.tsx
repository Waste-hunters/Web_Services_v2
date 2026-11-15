'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Package,
  CheckCircle2,
  Save,
  Send,
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  Scale,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { createListing } from '@/lib/api/organization/listings';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Stepper } from '@/components/ui/Stepper';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PhotoDropzone } from '@/components/ui/PhotoDropzone';
import { ListingCard } from '@/components/ui/ListingCard';
import type { WasteType } from '@/types/admin';
import type { Listing, MaterialGrade, AvailabilityType } from '@/types/organization';

const SUBTYPES_BY_TYPE: Record<WasteType, string[]> = {
  plastic: [
    'Clean Baled PET Bottles (Clear)',
    'Crushed HDPE Flakes (White/Blue)',
    'LDPE Clean Plastic Film',
    'Mixed Rigid Polypropylene',
  ],
  paper: [
    'OCC Corrugated Cardboard Bales',
    'Sorted White Office Paper',
    'Kraft Paper Rolls & Scrap',
    'Sorted Newsprint',
  ],
  glass: [
    'Clean Clear Flint Glass Cullet',
    'Whole Beverage & Beer Bottles',
    'Amber Glass Cullet',
    'Mixed Crushed Cullet',
  ],
  metal: [
    'Baled Aluminium Beverage Cans',
    'Industrial Scrap Iron & Rebar',
    'Stripped Copper Wire Scrap',
    'Brass & Bronze Fittings',
  ],
  organic: [
    'Purified Used Cooking Oil (UCO)',
    'Brewery Spent Grain (Feed Grade)',
    'Sorted Organic Compost Precursor',
  ],
  ewaste: [
    'Telecom & Computer PCBs',
    'Spent Lead-Acid Battery Cores',
    'Decommissioned Office Displays',
  ],
  hazardous: [
    'Neutralized Chemical Containers',
    'Certified Spent Fluorescent Tubes',
  ],
};

export default function SellWastePage() {
  const router = useRouter();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const orgId = session?.organizationId || 'org-umutuzo';

  const [currentStep, setCurrentStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [wasteType, setWasteType] = useState<WasteType>('plastic');
  const [materialSubtype, setMaterialSubtype] = useState(SUBTYPES_BY_TYPE.plastic[0]);
  const [title, setTitle] = useState('Clean Baled PET Bottles (Clear)');
  const [description, setDescription] = useState(
    'Clean, washed and baled transparent PET bottles from hotel banquet operations. Stored dry in covered loading bay.'
  );
  const [materialGrade, setMaterialGrade] = useState<MaterialGrade>('clean');
  const [contaminationPct, setContaminationPct] = useState(2);

  // Step 2
  const [availableKg, setAvailableKg] = useState(1200);
  const [minOrderKg, setMinOrderKg] = useState(300);
  const [packaging, setPackaging] = useState('Baled (wire strapped)');
  const [availabilityType, setAvailabilityType] = useState<AvailabilityType>('weekly');

  // Step 3
  const [pricePerKg, setPricePerKg] = useState(220);
  const [pickupAddress, setPickupAddress] = useState('KG 15 Ave Plot 42, Kimironko, Gasabo');
  const [pickupGuidelines, setPickupGuidelines] = useState(
    'Forklift assistance available at Loading Dock 2. Trucks up to 10T accommodated.'
  );
  const [pickupHours, setPickupHours] = useState('Mon - Fri: 08:30 - 16:30');

  // Step 4
  const [photos, setPhotos] = useState<string[]>([]);

  const handleWasteTypeChange = (type: WasteType) => {
    setWasteType(type);
    const sub = SUBTYPES_BY_TYPE[type]?.[0] || 'Sorted Material';
    setMaterialSubtype(sub);
    setTitle(sub);
  };

  const previewListing: Listing = {
    id: 'preview-temp',
    orgId,
    title: title || 'Untitled Listing',
    wasteType,
    materialSubtype,
    materialGrade,
    contaminationPct,
    availableKg: Number(availableKg) || 0,
    minOrderKg: Number(minOrderKg) || 0,
    pricePerKg: Number(pricePerKg) || 0,
    currency: 'RWF',
    packaging,
    availabilityType,
    locationAddress: pickupAddress,
    pickupGuidelines,
    pickupHours,
    photos,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const handleSave = async (status: 'draft' | 'active') => {
    if (!title.trim() || availableKg <= 0 || pricePerKg <= 0) {
      toastError('Validation Error', 'Please specify a title, valid volume, and price.');
      return;
    }

    setSubmitting(true);
    try {
      await createListing({
        orgId,
        title: title.trim(),
        wasteType,
        materialSubtype,
        materialGrade,
        contaminationPct,
        availableKg: Number(availableKg),
        minOrderKg: Number(minOrderKg),
        pricePerKg: Number(pricePerKg),
        currency: 'RWF',
        packaging,
        availabilityType,
        locationAddress: pickupAddress,
        pickupGuidelines,
        pickupHours,
        photos,
        status,
      });

      success(
        status === 'active' ? 'Listing Published!' : 'Draft Saved!',
        status === 'active'
          ? 'Your listing is live on the Wastrica Marketplace for verified recyclers.'
          : 'You can return and publish anytime from My Listings.'
      );

      router.push('/organization/listings');
    } catch (err) {
      toastError('Save failed', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 'material', label: 'Material & Grade' },
    { id: 'volume', label: 'Volume & Packaging' },
    { id: 'pricing', label: 'Pricing & Pickup' },
    { id: 'photos', label: 'Photos & Publish' },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="List Waste for Sale"
        subtitle="Monetize segregated recyclables by publishing lots directly to certified East African buyers."
        actions={
          <Link href="/organization/listings">
            <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Listings
            </Button>
          </Link>
        }
      />

      {/* Stepper Header */}
      <div className="rounded-xl border border-[#E6EAE8] bg-white p-4 shadow-[0_1px_2px_rgba(15,27,22,0.05)] dark:border-[#1F2E27] dark:bg-[#111C17]">
        <Stepper steps={steps} currentStep={currentStep} />
      </div>

      {/* Main Wizard Form with Sticky Live Preview */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form controls (8 cols) */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <div className="rounded-xl border border-[#E6EAE8] bg-white p-6 shadow-[0_1px_2px_rgba(15,27,22,0.05)] dark:border-[#1F2E27] dark:bg-[#111C17]">
            {/* STEP 1: MATERIAL & GRADE */}
            {currentStep === 0 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Step 1: Material Identification &amp; Quality Grade
                  </h3>
                  <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                    Classify the secondary material according to standard recycling specifications.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    label="Waste Stream *"
                    value={wasteType}
                    onChange={(e) => handleWasteTypeChange(e.target.value as WasteType)}
                    options={[
                      { value: 'plastic', label: 'Plastic (PET, HDPE, LDPE)' },
                      { value: 'paper', label: 'Paper & Cardboard (OCC)' },
                      { value: 'glass', label: 'Glass Cullet & Bottles' },
                      { value: 'metal', label: 'Scrap Metal & Aluminium' },
                      { value: 'organic', label: 'Organic (UCO, Spent Grain)' },
                      { value: 'ewaste', label: 'Electronic Scrap & PCBs' },
                    ]}
                  />

                  <Select
                    label="Material Subtype Specification *"
                    value={materialSubtype}
                    onChange={(e) => {
                      setMaterialSubtype(e.target.value);
                      setTitle(e.target.value);
                    }}
                    options={(SUBTYPES_BY_TYPE[wasteType] || []).map((s) => ({
                      value: s,
                      label: s,
                    }))}
                  />
                </div>

                <Input
                  label="Listing Title *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Clean Baled PET Bottles (Clear)"
                  required
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    label="Quality Grade *"
                    value={materialGrade}
                    onChange={(e) => setMaterialGrade(e.target.value as MaterialGrade)}
                    options={[
                      { value: 'clean', label: 'Clean / Washed (Premium rate)' },
                      { value: 'light', label: 'Lightly Contaminated (Standard rate)' },
                      { value: 'mixed', label: 'Mixed Post-Consumer (Bulk rate)' },
                    ]}
                  />

                  <div>
                    <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1.5">
                      Estimated Contamination Rate: <span className="font-mono font-bold text-[#0E7A4F]">{contaminationPct}%</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={contaminationPct}
                      onChange={(e) => setContaminationPct(Number(e.target.value))}
                      className="w-full accent-[#0E7A4F]"
                    />
                    <div className="flex justify-between text-[11px] text-[#66736D] mt-1">
                      <span>0% (Pristine)</span>
                      <span>10% (Tolerable)</span>
                      <span>25% (High)</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1.5">
                    Material Condition &amp; Storage Notes
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe how the material was collected, sorted, baled, or stored..."
                    className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[13px] focus:border-[#0E7A4F] focus:bg-white focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: VOLUME & PACKAGING */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Step 2: Available Volumes &amp; Packaging
                  </h3>
                  <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                    State your current stock, minimum order thresholds, and containment format.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Available Quantity (kg) *"
                    type="number"
                    min={1}
                    value={availableKg}
                    onChange={(e) => setAvailableKg(Number(e.target.value))}
                    required
                  />
                  <Input
                    label="Minimum Order Quantity (kg) *"
                    type="number"
                    min={1}
                    value={minOrderKg}
                    onChange={(e) => setMinOrderKg(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    label="Packaging Format"
                    value={packaging}
                    onChange={(e) => setPackaging(e.target.value)}
                    options={[
                      { value: 'Baled (wire strapped)', label: 'Baled (wire strapped)' },
                      { value: 'Bags / Heavy Sacks', label: 'Bags / Heavy Sacks' },
                      { value: 'Standard Storage Crates', label: 'Standard Storage Crates' },
                      { value: 'Loose Bulk in Bay', label: 'Loose Bulk in Bay' },
                    ]}
                  />

                  <Select
                    label="Supply Availability Cadence"
                    value={availabilityType}
                    onChange={(e) => setAvailabilityType(e.target.value as AvailabilityType)}
                    options={[
                      { value: 'one_off', label: 'One-off Lot (Current Stock Only)' },
                      { value: 'weekly', label: 'Recurring Weekly Generation' },
                      { value: 'monthly', label: 'Recurring Monthly Generation' },
                    ]}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: PRICING & LOGISTICS */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Step 3: Pricing &amp; Loading Logistics
                  </h3>
                  <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                    Set your asking rate per kg and explain loading bay guidelines for hauliers.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Unit Price (RWF per kg) *"
                    type="number"
                    min={1}
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(Number(e.target.value))}
                    required
                  />
                  <div className="rounded-lg bg-[#E6F4EC] p-3 dark:bg-[#0E7A4F]/20">
                    <span className="text-[11px] font-medium text-[#0E7A4F] dark:text-[#2DD4A0]">
                      Estimated Total Lot Value:
                    </span>
                    <p className="font-mono text-xl font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
                      {Math.round(availableKg * pricePerKg).toLocaleString()} RWF
                    </p>
                  </div>
                </div>

                <Input
                  label="Facility Pickup Address *"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  required
                />

                <Input
                  label="Authorized Pickup Hours"
                  value={pickupHours}
                  onChange={(e) => setPickupHours(e.target.value)}
                  placeholder="e.g. Mon - Fri: 08:30 - 16:30"
                />

                <div>
                  <label className="block text-[12.5px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1.5">
                    Haulier Guidelines &amp; Loading Equipment
                  </label>
                  <textarea
                    rows={2}
                    value={pickupGuidelines}
                    onChange={(e) => setPickupGuidelines(e.target.value)}
                    placeholder="Forklift support, weighbridge, clearance height..."
                    className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[13px] focus:border-[#0E7A4F] focus:bg-white focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: PHOTOS & REVIEW */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[16px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    Step 4: Photography &amp; Final Review
                  </h3>
                  <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                    Upload material images (up to 5 photos) for prospective buyer inspection.
                  </p>
                </div>

                <PhotoDropzone photos={photos} onChange={setPhotos} maxPhotos={5} />

                <div className="rounded-xl border border-[#E6EAE8] bg-[#FAFBF9] p-4 text-[12.5px] dark:border-[#1F2E27] dark:bg-[#0A1A14]">
                  <h4 className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED] mb-2">
                    Marketplace Verification Guarantee
                  </h4>
                  <p className="text-[#66736D] dark:text-[#93A69E] leading-relaxed">
                    By publishing, you confirm that these materials are properly segregated and available for physical pickup at the listed coordinates. All trades generate an automated REMA waste diversion audit record.
                  </p>
                </div>
              </div>
            )}

            {/* Stepper Navigation Buttons */}
            <div className="mt-8 flex items-center justify-between border-t border-[#E6EAE8] pt-5 dark:border-[#1F2E27]">
              {currentStep > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setCurrentStep((prev) => prev - 1)}
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Previous Step
                </Button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Next Step
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => handleSave('draft')}
                      loading={submitting}
                      leftIcon={<Save className="h-4 w-4" />}
                    >
                      Save Draft
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => handleSave('active')}
                      loading={submitting}
                      leftIcon={<Send className="h-4 w-4" />}
                    >
                      Publish Listing
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Live Preview (4 cols) */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
                Live Buyer Preview
              </span>
              <span className="rounded bg-[#0E7A4F]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#0E7A4F] dark:text-[#2DD4A0]">
                Marketplace View
              </span>
            </div>

            <ListingCard listing={previewListing} />

            <div className="rounded-xl border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[11.5px] text-[#66736D] dark:border-[#1F2E27] dark:bg-[#0B1411] dark:text-[#93A69E]">
              <p>
                <strong>Seller:</strong> {session?.organizationName || 'Umutuzo Grand Hotel'} · Verified Enterprise
              </p>
              <p className="mt-1">
                <strong>Location:</strong> {pickupAddress}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
