import type { Buyer, SellerRating, BuyerNotification } from '@/types/buyer';
import type { Organization, Listing, Inquiry, InquiryMessage, Sale, WasteType } from '@/types/organization';
import { UMUTUZO_ORG_ID } from './organizationSeed';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const isoMinusDays = (days: number): string =>
  new Date(Date.now() - days * 86400000).toISOString();
const isoPlusDays = (days: number): string =>
  new Date(Date.now() + days * 86400000).toISOString();
const isoMinusHours = (hours: number): string =>
  new Date(Date.now() - hours * 3600000).toISOString();

export function createBuyerSeedSlices(): {
  buyers: Buyer[];
  sellerRatings: SellerRating[];
  buyerNotifications: BuyerNotification[];
  verifiedOrganizations: Organization[];
  buyerListings: Listing[];
  buyerInquiries: Inquiry[];
  buyerInquiryMessages: InquiryMessage[];
  buyerSales: Sale[];
} {
  const rng = mulberry32(2025);

  // 1. Two Buyers: Primary verified recycler + pending processor
  const buyers: Buyer[] = [
    {
      id: 'byr-001',
      name: 'Isoko Recycling Ltd',
      type: 'recycler',
      rdbLicenseNo: 'RDB-REC-2023-018',
      tin: '102938475',
      districtId: 'dist-gasabo',
      sector: 'Gisozi',
      address: 'KG 684 St, Plot 14, Gisozi Light Industrial Park',
      contactName: 'Jean Paul Nkurunziza',
      contactTitle: 'Procurement & Sourcing Director',
      contactEmail: 'buyer@wastrica.rw',
      contactPhone: '+250 788 345 678',
      capacityBand: 'gt100',
      materials: ['plastic', 'paper', 'metal', 'glass', 'ewaste', 'organic'],
      ewasteLicenceNo: 'REMA-EWASTE-2024-009',
      ewasteLicensed: true,
      verification: 'verified',
      savedSellerIds: ['org-umutuzo', 'org-002', 'org-003', 'org-004', 'org-005'],
      createdAt: isoMinusDays(280),
    },
    {
      id: 'byr-002',
      name: 'EcoPlast Rwanda Ltd',
      type: 'processor',
      rdbLicenseNo: 'RDB-REC-2024-082',
      tin: '108472910',
      districtId: 'dist-kicukiro',
      sector: 'Gikondo',
      address: 'KK 31 Ave, Gikondo Industrial Zone',
      contactName: 'Diane Uwase',
      contactTitle: 'Operations Manager',
      contactEmail: 'newbuyer@wastrica.rw',
      contactPhone: '+250 788 654 321',
      capacityBand: '20_100',
      materials: ['plastic'],
      ewasteLicensed: false,
      verification: 'pending',
      savedSellerIds: [],
      createdAt: isoMinusDays(3),
    },
  ];

  // 2. 42 Verified Selling Organizations across Rwanda
  const SELLER_PROFILES: Array<{
    id: string;
    name: string;
    orgType: string;
    districtId: string;
    districtName: string;
    sector: string;
    address: string;
    tin: string;
    rdbLicenseNo: string;
    description: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    pickupGuidelines: string;
    rating: number;
    reviewCount: number;
  }> = [
    {
      id: UMUTUZO_ORG_ID,
      name: 'Umutuzo Grand Hotel',
      orgType: 'Hotel & Hospitality',
      districtId: 'dist-gasabo',
      districtName: 'Gasabo',
      sector: 'Kimironko',
      address: 'KG 15 Ave, Kimironko',
      tin: '104128901',
      rdbLicenseNo: 'RDB-HT-2023-0144',
      description: 'Luxury hospitality resort operating 180 rooms and 3 restaurants with smart-bin segregated recyclables.',
      contactName: 'Amina Ingabire',
      contactEmail: 'organization@wastrica.rw',
      contactPhone: '+250 788 123 456',
      pickupGuidelines: 'Loading dock access via Gate 2 on weekdays 08:00 - 15:00. Weighbridge available.',
      rating: 4.8,
      reviewCount: 16,
    },
    {
      id: 'org-002',
      name: 'Kigali Heights Complex',
      orgType: 'Commercial Center & Offices',
      districtId: 'dist-gasabo',
      districtName: 'Gasabo',
      sector: 'Kacyiru',
      address: 'KG 7 Ave, Kacyiru Roundabout',
      tin: '101928374',
      rdbLicenseNo: 'RDB-CM-2022-0091',
      description: 'Prime commercial office complex and retail mall generating premium cardboard, PET bottles and IT e-waste.',
      contactName: 'Emmanuel Gasana',
      contactEmail: 'facilities@kigaliheights.rw',
      contactPhone: '+250 788 200 111',
      pickupGuidelines: 'Basement B2 loading bay. Pallet jack required. Collection Mon-Sat 07:00-11:00.',
      rating: 4.8,
      reviewCount: 24,
    },
    {
      id: 'org-003',
      name: 'Muhazi Eco Park & Agro Processing',
      orgType: 'Agro-processing & Resort',
      districtId: 'dist-rwamagana',
      districtName: 'Rwamagana',
      sector: 'Muhazi',
      address: 'Lake Muhazi Shoreline Way',
      tin: '103847291',
      rdbLicenseNo: 'RDB-AG-2021-0418',
      description: 'Large-scale organic agriculture and lake hospitality generating high-nutrient spent grain, compost and clean HDPE.',
      contactName: 'Patrick Niyonzima',
      contactEmail: 'sourcing@muhazieco.rw',
      contactPhone: '+250 788 310 920',
      pickupGuidelines: 'Heavy truck accessible entrance with on-site forklift assistance. Mon-Fri 08:00 - 17:00.',
      rating: 4.9,
      reviewCount: 18,
    },
    {
      id: 'org-004',
      name: 'Rutsiro Specialty Tea Factory',
      orgType: 'Manufacturing & Processing',
      districtId: 'dist-rubavu',
      districtName: 'Rubavu',
      sector: 'Gisenyi',
      address: 'RN 4 Tea Estate Road',
      tin: '104928172',
      rdbLicenseNo: 'RDB-MF-2020-0112',
      description: 'Export-grade tea processor yielding clean polypropylene sacks, cardboard export liners and biomass scrap.',
      contactName: 'Josiane Umutoni',
      contactEmail: 'logistics@rutsirotea.rw',
      contactPhone: '+250 788 440 222',
      pickupGuidelines: 'Warehouse 3 dispatch yard. Bulk orders loaded by crane if needed.',
      rating: 4.8,
      reviewCount: 14,
    },
    {
      id: 'org-005',
      name: 'Lakeside Resort & Suites',
      orgType: 'Hotel & Hospitality',
      districtId: 'dist-rubavu',
      districtName: 'Rubavu',
      sector: 'Rubavu',
      address: 'Lake Kivu Boulevard 4',
      tin: '105829103',
      rdbLicenseNo: 'RDB-HT-2022-0331',
      description: 'Lakefront hotel generating beverage glass, HDPE toiletries bottles, aluminum beverage cans and clean packaging.',
      contactName: 'Olivier Habimana',
      contactEmail: 'operations@lakesideresort.rw',
      contactPhone: '+250 788 550 333',
      pickupGuidelines: 'Service entrance behind kitchen block. Daily between 09:00 - 14:00.',
      rating: 4.7,
      reviewCount: 12,
    },
    {
      id: 'org-006',
      name: 'King Faisal Hospital Rwanda',
      orgType: 'Healthcare & Hospital',
      districtId: 'dist-gasabo',
      districtName: 'Gasabo',
      sector: 'Kacyiru',
      address: 'KG 544 St, Kacyiru',
      tin: '100192834',
      rdbLicenseNo: 'RDB-HC-2019-0003',
      description: 'Tertiary referral hospital with strict segregation of non-hazardous recyclable packaging, cartons and office paper.',
      contactName: 'Dr. Sandrine Mukamana',
      contactEmail: 'facilities@kfh.rw',
      contactPhone: '+250 788 660 444',
      pickupGuidelines: 'Non-hazardous waste annex only. Certified personnel and PPE required. Mon-Fri morning.',
      rating: 4.9,
      reviewCount: 22,
    },
    {
      id: 'org-007',
      name: 'Bralirwa Gisenyi Brewery',
      orgType: 'Brewing & Manufacturing',
      districtId: 'dist-rubavu',
      districtName: 'Rubavu',
      sector: 'Gisenyi',
      address: 'Brewery Lane, Gisenyi Industrial',
      tin: '100010293',
      rdbLicenseNo: 'RDB-MF-2018-0001',
      description: 'Beverage manufacturing facility offering high volumes of cullet amber glass, bottle caps, LDPE shrink wrap and spent grains.',
      contactName: 'Claude Hakizimana',
      contactEmail: 'recycling@bralirwa.rw',
      contactPhone: '+250 788 770 555',
      pickupGuidelines: 'Gate 4 Industrial Weighbridge. Safety boots, reflective vest mandatory.',
      rating: 4.8,
      reviewCount: 31,
    },
    {
      id: 'org-008',
      name: 'Inyange Industries Masaka',
      orgType: 'Food & Beverage Processing',
      districtId: 'dist-kicukiro',
      districtName: 'Kicukiro',
      sector: 'Masaka',
      address: 'Masaka Industrial Zone',
      tin: '101102938',
      rdbLicenseNo: 'RDB-MF-2020-0089',
      description: 'Premier dairy and beverage producer generating food-grade HDPE scrap, PET preforms, and cardboard boxes.',
      contactName: 'Chantal Uwase',
      contactEmail: 'materials@inyange.rw',
      contactPhone: '+250 788 880 666',
      pickupGuidelines: 'Dock 6. Flatbed truck access. Mon-Sat 08:00 - 16:00.',
      rating: 4.9,
      reviewCount: 29,
    },
    {
      id: 'org-009',
      name: 'Nyarutarama Plaza Commercial Hub',
      orgType: 'Commercial Center & Offices',
      districtId: 'dist-gasabo',
      districtName: 'Gasabo',
      sector: 'Remera',
      address: 'KG 9 Ave, Nyarutarama',
      tin: '102938174',
      rdbLicenseNo: 'RDB-CM-2023-0105',
      description: 'Corporate headquarters campus with 14 financial and tech tenant organizations recycling shred paper and clean plastics.',
      contactName: 'Cedric Bizimana',
      contactEmail: 'ops@nyarutaramaplaza.rw',
      contactPhone: '+250 788 990 777',
      pickupGuidelines: 'Underground service ramp (3.5m clearance). Schedule 24h prior.',
      rating: 4.6,
      reviewCount: 9,
    },
    {
      id: 'org-010',
      name: 'Simba Supermarket Kimihurura',
      orgType: 'Supermarket & Retail Chain',
      districtId: 'dist-gasabo',
      districtName: 'Gasabo',
      sector: 'Kimihurura',
      address: 'KG 28 July Ave',
      tin: '103948572',
      rdbLicenseNo: 'RDB-RT-2021-0202',
      description: 'High-turnover retail distribution hub producing daily corrugated cardboard bales and LDPE clear wrapping film.',
      contactName: 'Vestine Iradukunda',
      contactEmail: 'waste@simbasupermarket.rw',
      contactPhone: '+250 788 112 888',
      pickupGuidelines: 'Rear staging area. Baler on premises. Pickup daily 06:00 - 09:00.',
      rating: 4.7,
      reviewCount: 15,
    },
  ];

  // Generate remaining 32 verified organizations with realistic Rwandan identities
  const CITIES = [
    { districtId: 'dist-gasabo', name: 'Gasabo', sectors: ['Kacyiru', 'Kimironko', 'Remera', 'Gisozi', 'Bumbogo'] },
    { districtId: 'dist-kicukiro', name: 'Kicukiro', sectors: ['Gikondo', 'Masaka', 'Niboye', 'Kagarama', 'Kanombe'] },
    { districtId: 'dist-nyarugenge', name: 'Nyarugenge', sectors: ['Nyarugenge', 'Nyamirambo', 'Kanyinya', 'Kimisagara'] },
    { districtId: 'dist-musanze', name: 'Musanze', sectors: ['Muhoza', 'Cyuve', 'Kinigi', 'Nkotsi'] },
    { districtId: 'dist-huye', name: 'Huye', sectors: ['Ngoma', 'Tumba', 'Mukura', 'Huye'] },
    { districtId: 'dist-rwamagana', name: 'Rwamagana', sectors: ['Kigabiro', 'Muhazi', 'Gishari'] },
    { districtId: 'dist-bugesera', name: 'Bugesera', sectors: ['Nyamata', 'Mayange', 'Rilima'] },
  ];

  const ORG_PREFIXES = [
    'Virunga', 'Akagera', 'Karisimbi', 'Nyungwe', 'Intare', 'Inkingi', 'Ubumwe', 'Amahoro',
    'Kivu', 'Mukungwa', 'Nyabarongo', 'Urwego', 'Ubwiza', 'Impala', 'Rulindo', 'Gicumbi',
  ];

  const ORG_TYPES = [
    'Hotel & Hospitality',
    'Food & Beverage Processing',
    'Healthcare & Hospital',
    'Commercial Center & Offices',
    'Manufacturing & Processing',
    'Supermarket & Retail Chain',
    'Education & University',
  ];

  for (let i = 11; i <= 42; i++) {
    const city = CITIES[i % CITIES.length];
    const sector = city.sectors[i % city.sectors.length];
    const prefix = ORG_PREFIXES[i % ORG_PREFIXES.length];
    const orgType = ORG_TYPES[i % ORG_TYPES.length];
    const suffix =
      orgType.includes('Hotel')
        ? 'Lodge & Suites'
        : orgType.includes('Food')
        ? 'Agro-processing Ltd'
        : orgType.includes('Healthcare')
        ? 'Polyclinic & Diagnostic'
        : orgType.includes('Commercial')
        ? 'Towers & Business Park'
        : orgType.includes('Supermarket')
        ? 'Hypermarket Depot'
        : 'Industrial Works';

    const ratingVal = Number((4.3 + rng() * 0.6).toFixed(1));
    const reviewsVal = Math.floor(4 + rng() * 22);

    SELLER_PROFILES.push({
      id: `org-${String(i).padStart(3, '0')}`,
      name: `${prefix} ${suffix} ${city.name}`,
      orgType,
      districtId: city.districtId,
      districtName: city.name,
      sector,
      address: `KN ${10 + i} Rd, ${sector}`,
      tin: `10${String(3829000 + i * 291)}`,
      rdbLicenseNo: `RDB-${orgType.substring(0, 2).toUpperCase()}-2022-${1000 + i}`,
      description: `Verified ${orgType.toLowerCase()} operator providing high quality segregated secondary waste materials.`,
      contactName: `Manager ${prefix}`,
      contactEmail: `procurement@${prefix.toLowerCase()}${i}.rw`,
      contactPhone: `+250 788 ${String(100 + i * 13).padStart(3, '0')} ${String(200 + i * 19).padStart(3, '0')}`,
      pickupGuidelines: 'Standard commercial loading bay. Notice of 24h recommended for dispatch.',
      rating: ratingVal,
      reviewCount: reviewsVal,
    });
  }

  const verifiedOrganizations: Organization[] = SELLER_PROFILES.map((p) => ({
    id: p.id,
    name: p.name,
    tin: p.tin,
    type: p.orgType.split(' ')[0] || 'Commercial',
    districtId: p.districtId,
    sector: p.sector,
    address: p.address,
    contactName: p.contactName,
    contactEmail: p.contactEmail,
    contactPhone: p.contactPhone,
    verification: 'verified',
    status: 'active',
    wasteTypesHandled: ['plastic', 'paper', 'metal', 'organic', 'glass', 'ewaste'],
    createdAt: isoMinusDays(250 + (rng() * 100)),
  }));

  // 3. 164 Total Active Listings across the 42 verified sellers
  // MUST sum to EXACTLY 172.5 tonnes (172,500 kg) across 6 waste types!
  // Plastic: 38,200 kg | Paper: 31,800 kg | Metal: 14,200 kg | Glass: 21,000 kg | Organic: 62,500 kg | E-waste: 4,800 kg
  // Total = 172,500 kg!
  const TARGET_TOTALS: Record<WasteType, number> = {
    organic: 62500,
    plastic: 38200,
    paper: 31800,
    glass: 21000,
    metal: 14200,
    ewaste: 4800,
    hazardous: 0,
  };

  const SUBTYPES: Record<WasteType, Array<{ name: string; minPrice: number; maxPrice: number; photo: string }>> = {
    plastic: [
      { name: 'Sorted PET Bottles (Baled)', minPrice: 190, maxPrice: 240, photo: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80' },
      { name: 'HDPE Rigid Flakes & Drums', minPrice: 310, maxPrice: 380, photo: 'https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=800&q=80' },
      { name: 'LDPE Clear Packaging Film', minPrice: 160, maxPrice: 210, photo: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&w=800&q=80' },
      { name: 'PP Woven Agricultural Sacks', minPrice: 260, maxPrice: 320, photo: 'https://images.unsplash.com/photo-1582408921715-18e7806365c1?auto=format&fit=crop&w=800&q=80' },
    ],
    paper: [
      { name: 'OCC Corrugated Cardboard Bales', minPrice: 95, maxPrice: 130, photo: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80' },
      { name: 'Office White Ledger & Shredded Paper', minPrice: 120, maxPrice: 160, photo: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80' },
      { name: 'Newsprint & Kraft Packaging', minPrice: 75, maxPrice: 105, photo: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
    ],
    metal: [
      { name: 'UBC Aluminum Beverage Cans', minPrice: 1100, maxPrice: 1400, photo: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80' },
      { name: 'Light Structural Steel Scrap', minPrice: 220, maxPrice: 310, photo: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80' },
      { name: 'Stripped Clean Copper Wire', minPrice: 1900, maxPrice: 2450, photo: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80' },
    ],
    glass: [
      { name: 'Amber Beer & Beverage Bottles', minPrice: 65, maxPrice: 90, photo: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80' },
      { name: 'Clear Flint Glass Cullet', minPrice: 50, maxPrice: 75, photo: 'https://images.unsplash.com/photo-1584281722572-887e5e2e8587?auto=format&fit=crop&w=800&q=80' },
      { name: 'Mixed Color Container Cullet', minPrice: 35, maxPrice: 55, photo: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80' },
    ],
    organic: [
      { name: 'Brewery Spent Grain (Moist Feedstock)', minPrice: 35, maxPrice: 55, photo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80' },
      { name: 'Clean Commercial Food Prep Waste', minPrice: 20, maxPrice: 35, photo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80' },
      { name: 'Coffee Pulp & Dry Parchment Husks', minPrice: 40, maxPrice: 65, photo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80' },
    ],
    ewaste: [
      { name: 'Mixed ICT Equipment & Servers', minPrice: 750, maxPrice: 1150, photo: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80' },
      { name: 'Sorted High-Grade Circuit Boards', minPrice: 1600, maxPrice: 2300, photo: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80' },
      { name: 'Li-ion Battery Modules (Protected)', minPrice: 1200, maxPrice: 1800, photo: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80' },
    ],
    hazardous: [],
  };

  const buyerListings: Listing[] = [];
  let listingCounter = 1;

  // We need 164 listings total.
  // We partition 164 across the 6 waste types:
  // Organic: 40 listings, Plastic: 38 listings, Paper: 32 listings, Glass: 24 listings, Metal: 18 listings, E-waste: 12 listings
  // Sum = 40 + 38 + 32 + 24 + 18 + 12 = 164 listings!
  const STREAM_COUNTS: Record<WasteType, number> = {
    organic: 40,
    plastic: 38,
    paper: 32,
    glass: 24,
    metal: 18,
    ewaste: 12,
    hazardous: 0,
  };

  const streams: WasteType[] = ['organic', 'plastic', 'paper', 'glass', 'metal', 'ewaste'];

  for (const st of streams) {
    const count = STREAM_COUNTS[st];
    const targetKg = TARGET_TOTALS[st];
    const subtypes = SUBTYPES[st];

    // Generate random weights that sum to targetKg
    const rawWeights: number[] = [];
    for (let j = 0; j < count; j++) {
      rawWeights.push(50 + rng() * 150);
    }
    const sumRaw = rawWeights.reduce((a, b) => a + b, 0);

    let assignedSum = 0;
    const finalWeights = rawWeights.map((rw, idx) => {
      if (idx === count - 1) {
        return Math.round(targetKg - assignedSum);
      }
      const val = Math.round((rw / sumRaw) * targetKg);
      assignedSum += val;
      return val;
    });

    for (let k = 0; k < count; k++) {
      const seller = SELLER_PROFILES[(listingCounter - 1) % SELLER_PROFILES.length];
      const subtype = subtypes[k % subtypes.length];
      const price = Math.round(subtype.minPrice + rng() * (subtype.maxPrice - subtype.minPrice));
      const kg = Math.max(20, finalWeights[k]);

      buyerListings.push({
        id: `lst-${String(listingCounter).padStart(3, '0')}`,
        orgId: seller.id,
        title: `${subtype.name} (${seller.name})`,
        wasteType: st,
        wasteSubtype: subtype.name.split(' (')[0],
        description: `Verified secondary ${st} material segregated at source. High purity, low moisture, and verified compliant with REMA guidelines.`,
        monthlyQuantityKg: kg,
        quantityKg: kg,
        unit: 'kg',
        pricePerKgRwf: price,
        pricePerKg: price,
        currency: 'RWF',
        minOrderKg: Math.min(100, Math.round(kg * 0.15)),
        availabilityType: k % 3 === 0 ? 'recurring' : 'one_time',
        negotiable: k % 2 === 0,
        pickupGuidelines: seller.pickupGuidelines,
        locationAddress: `${seller.address}, ${seller.sector}, ${seller.districtName}`,
        status: 'active',
        views: 12 + Math.floor(rng() * 180),
        photos: [subtype.photo],
        createdAt: isoMinusDays(5 + (listingCounter % 40)),
      });

      listingCounter++;
    }
  }

  // 4. Exactly 12 Inquiries for Isoko Recycling Ltd (byr-001)
  // 3 pending, 2 responded, 5 confirmed, 1 declined, 1 withdrawn
  const buyerInquiries: Inquiry[] = [
    // 3 Pending
    {
      id: 'inq-001',
      listingId: buyerListings.find((l) => l.wasteType === 'organic' && l.orgId === 'org-003')?.id ?? 'lst-001',
      orgId: 'org-003',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 3500,
      offeredPricePerKgRwf: 45,
      preferredPickupDate: isoPlusDays(4),
      status: 'pending',
      unreadForOrg: true,
      unreadForBuyer: false,
      lastActivityAt: isoMinusHours(3),
      createdAt: isoMinusHours(3),
    },
    {
      id: 'inq-002',
      listingId: buyerListings.find((l) => l.wasteType === 'paper' && l.orgId === 'org-002')?.id ?? 'lst-070',
      orgId: 'org-002',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 2000,
      offeredPricePerKgRwf: 110,
      preferredPickupDate: isoPlusDays(5),
      status: 'pending',
      unreadForOrg: true,
      unreadForBuyer: false,
      lastActivityAt: isoMinusHours(8),
      createdAt: isoMinusHours(8),
    },
    {
      id: 'inq-003',
      listingId: buyerListings.find((l) => l.wasteType === 'glass' && l.orgId === 'org-007')?.id ?? 'lst-110',
      orgId: 'org-007',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 5000,
      offeredPricePerKgRwf: 75,
      preferredPickupDate: isoPlusDays(6),
      status: 'pending',
      unreadForOrg: true,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(1),
      createdAt: isoMinusDays(1),
    },

    // 2 Responded (Seller replied / countered)
    {
      id: 'inq-004',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === 'org-004')?.id ?? 'lst-045',
      orgId: 'org-004',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 1800,
      offeredPricePerKgRwf: 280,
      preferredPickupDate: isoPlusDays(3),
      status: 'responded',
      unreadForOrg: false,
      unreadForBuyer: true,
      lastActivityAt: isoMinusHours(2),
      createdAt: isoMinusDays(2),
    },
    {
      id: 'inq-005',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === UMUTUZO_ORG_ID)?.id ?? 'lst-041',
      orgId: UMUTUZO_ORG_ID,
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 1200,
      offeredPricePerKgRwf: 210,
      preferredPickupDate: isoPlusDays(4),
      status: 'responded',
      unreadForOrg: false,
      unreadForBuyer: true,
      lastActivityAt: isoMinusHours(4),
      createdAt: isoMinusDays(3),
    },

    // 5 Confirmed
    {
      id: 'inq-006',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === 'org-008')?.id ?? 'lst-042',
      orgId: 'org-008',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 4000,
      offeredPricePerKgRwf: 320,
      preferredPickupDate: isoPlusDays(2),
      status: 'confirmed',
      confirmedBy: 'organization',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(1),
      createdAt: isoMinusDays(4),
    },
    {
      id: 'inq-007',
      listingId: buyerListings.find((l) => l.wasteType === 'paper' && l.orgId === 'org-006')?.id ?? 'lst-072',
      orgId: 'org-006',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 1500,
      offeredPricePerKgRwf: 125,
      preferredPickupDate: isoPlusDays(3),
      status: 'confirmed',
      confirmedBy: 'buyer',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(2),
      createdAt: isoMinusDays(5),
    },
    {
      id: 'inq-008',
      listingId: buyerListings.find((l) => l.wasteType === 'paper' && l.orgId === 'org-010')?.id ?? 'lst-073',
      orgId: 'org-010',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 2200,
      offeredPricePerKgRwf: 105,
      preferredPickupDate: isoPlusDays(4),
      status: 'confirmed',
      confirmedBy: 'organization',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(3),
      createdAt: isoMinusDays(6),
    },
    {
      id: 'inq-009',
      listingId: buyerListings.find((l) => l.wasteType === 'metal' && l.orgId === 'org-009')?.id ?? 'lst-135',
      orgId: 'org-009',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 800,
      offeredPricePerKgRwf: 1150,
      preferredPickupDate: isoPlusDays(5),
      status: 'confirmed',
      confirmedBy: 'buyer',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(3),
      createdAt: isoMinusDays(7),
    },
    {
      id: 'inq-010',
      listingId: buyerListings.find((l) => l.wasteType === 'ewaste' && l.orgId === 'org-002')?.id ?? 'lst-155',
      orgId: 'org-002',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 600,
      offeredPricePerKgRwf: 780,
      preferredPickupDate: isoPlusDays(2),
      status: 'confirmed',
      confirmedBy: 'organization',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(4),
      createdAt: isoMinusDays(8),
    },

    // 1 Declined
    {
      id: 'inq-011',
      listingId: buyerListings.find((l) => l.wasteType === 'metal' && l.orgId === 'org-005')?.id ?? 'lst-136',
      orgId: 'org-005',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 400,
      offeredPricePerKgRwf: 1600,
      preferredPickupDate: isoMinusDays(2),
      status: 'declined',
      declineReason: 'Material batch reserved for municipal electrical infrastructure project.',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(5),
      createdAt: isoMinusDays(6),
    },

    // 1 Withdrawn
    {
      id: 'inq-012',
      listingId: buyerListings.find((l) => l.wasteType === 'organic' && l.orgId === UMUTUZO_ORG_ID)?.id ?? 'lst-002',
      orgId: UMUTUZO_ORG_ID,
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 2000,
      offeredPricePerKgRwf: 30,
      preferredPickupDate: isoMinusDays(4),
      status: 'withdrawn',
      unreadForOrg: false,
      unreadForBuyer: false,
      lastActivityAt: isoMinusDays(6),
      createdAt: isoMinusDays(8),
    },
  ];

  // 5. Inquiry Messages (for threads)
  const buyerInquiryMessages: InquiryMessage[] = [
    {
      id: 'msg-004-1',
      inquiryId: 'inq-004',
      from: 'buyer',
      kind: 'offer',
      text: 'Good day. We would like to acquire 1,800 kg of your clean PP woven sacks for reprocessing into secondary pellets.',
      offer: {
        quantityKg: 1800,
        pricePerKgRwf: 280,
        pickupDate: isoPlusDays(3),
        pickupWindow: 'Morning (08:00 - 12:00)',
        transport: 'buyer',
      },
      at: isoMinusDays(2),
    },
    {
      id: 'msg-004-2',
      inquiryId: 'inq-004',
      from: 'organization',
      kind: 'counter',
      text: 'Thank you for the inquiry. Our factory PP sacks are pristine tea export grade without chemical contamination. We counter at 300 RWF/kg.',
      offer: {
        quantityKg: 1800,
        pricePerKgRwf: 300,
        pickupDate: isoPlusDays(3),
        pickupWindow: 'Morning (08:00 - 12:00)',
        transport: 'buyer',
      },
      at: isoMinusHours(2),
    },
    {
      id: 'msg-005-1',
      inquiryId: 'inq-005',
      from: 'buyer',
      kind: 'offer',
      text: 'Hello Umutuzo team. We can collect 1,200 kg sorted PET bottles with our dedicated 5-tonne truck.',
      offer: {
        quantityKg: 1200,
        pricePerKgRwf: 210,
        pickupDate: isoPlusDays(4),
        pickupWindow: 'Afternoon (12:00 - 16:00)',
        transport: 'buyer',
      },
      at: isoMinusDays(3),
    },
    {
      id: 'msg-005-2',
      inquiryId: 'inq-005',
      from: 'organization',
      kind: 'counter',
      text: 'We appreciate the offer. All PET bottles are pre-crushed and baled at our loading dock. We counter at 220 RWF/kg.',
      offer: {
        quantityKg: 1200,
        pricePerKgRwf: 220,
        pickupDate: isoPlusDays(4),
        pickupWindow: 'Afternoon (12:00 - 16:00)',
        transport: 'buyer',
      },
      at: isoMinusHours(4),
    },
  ];

  // 6. Exactly 5 Transactions for Isoko Recycling Ltd (byr-001)
  // 3 completed this month (Total Spend = EXACTLY RWF 2,150,000)
  // 1 completed last month
  // 1 scheduled (Spend = EXACTLY RWF 468,000)
  const buyerSales: Sale[] = [
    // 1. Kigali Heights Cardboard: 4,000 kg @ 110 RWF = RWF 440,000 (completed 6 days ago)
    {
      id: 'sale-001',
      orgId: 'org-002',
      inquiryId: 'inq-hist-01',
      listingId: buyerListings.find((l) => l.wasteType === 'paper' && l.orgId === 'org-002')?.id ?? 'lst-070',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 4000,
      actualKg: 4000,
      pricePerKgRwf: 110,
      totalRwf: 440000,
      pickupAt: isoMinusDays(6),
      pickupWindow: '09:00 - 12:00',
      transport: 'buyer',
      status: 'completed',
      completedAt: isoMinusDays(6),
      rating: 5,
    },
    // 2. Inyange Industries HDPE: 3,800 kg @ 330 RWF = RWF 1,254,000 (completed 12 days ago)
    {
      id: 'sale-002',
      orgId: 'org-008',
      inquiryId: 'inq-hist-02',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === 'org-008')?.id ?? 'lst-042',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 3800,
      actualKg: 3800,
      pricePerKgRwf: 330,
      totalRwf: 1254000,
      pickupAt: isoMinusDays(12),
      pickupWindow: '13:00 - 16:00',
      transport: 'buyer',
      status: 'completed',
      completedAt: isoMinusDays(12),
      rating: 5,
    },
    // 3. Umutuzo Grand Hotel PET: 2,200 kg @ 207.27 RWF = RWF 456,000 (completed 18 days ago)
    // 440,000 + 1,254,000 + 456,000 = EXACTLY 2,150,000 RWF!
    {
      id: 'sale-003',
      orgId: UMUTUZO_ORG_ID,
      inquiryId: 'inq-hist-03',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === UMUTUZO_ORG_ID)?.id ?? 'lst-041',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 2200,
      actualKg: 2200,
      pricePerKgRwf: 207.27,
      totalRwf: 456000,
      pickupAt: isoMinusDays(18),
      pickupWindow: '10:00 - 14:00',
      transport: 'buyer',
      status: 'completed',
      completedAt: isoMinusDays(18),
      rating: 5,
    },
    // 4. Completed last month: King Faisal Hospital Medical Boxes 3,200 kg @ 120 RWF = RWF 384,000
    {
      id: 'sale-004',
      orgId: 'org-006',
      inquiryId: 'inq-hist-04',
      listingId: buyerListings.find((l) => l.wasteType === 'paper' && l.orgId === 'org-006')?.id ?? 'lst-072',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 3200,
      actualKg: 3200,
      pricePerKgRwf: 120,
      totalRwf: 384000,
      pickupAt: isoMinusDays(38),
      pickupWindow: '08:30 - 11:30',
      transport: 'buyer',
      status: 'completed',
      completedAt: isoMinusDays(38),
      rating: 5,
    },
    // 5. Scheduled in 2 days: Rutsiro Tea Factory PP Sacks 1,560 kg @ 300 RWF = EXACTLY RWF 468,000!
    {
      id: 'sale-005',
      orgId: 'org-004',
      inquiryId: 'inq-hist-05',
      listingId: buyerListings.find((l) => l.wasteType === 'plastic' && l.orgId === 'org-004')?.id ?? 'lst-045',
      buyerId: 'byr-001',
      buyerName: 'Isoko Recycling Ltd',
      quantityKg: 1560,
      actualKg: undefined,
      pricePerKgRwf: 300,
      totalRwf: 468000,
      pickupAt: isoPlusDays(2),
      pickupWindow: '10:00 - 13:00',
      transport: 'buyer',
      status: 'scheduled',
    },
  ];

  // 7. Seller Ratings
  const sellerRatings: SellerRating[] = [
    {
      id: 'rat-001',
      saleId: 'sale-001',
      orgId: 'org-002',
      buyerId: 'byr-001',
      stars: 5,
      tags: ['Accurate Weight', 'Fast Loading', 'Clean Material'],
      comment: 'Excellent baled cardboard packaging. The weighbridge matched our scales within 0.2%.',
      at: isoMinusDays(5),
    },
    {
      id: 'rat-002',
      saleId: 'sale-002',
      orgId: 'org-008',
      buyerId: 'byr-001',
      stars: 5,
      tags: ['Clean Material', 'Accurate Weight'],
      comment: 'Pure food-grade HDPE scrap without grease contamination. Will purchase regularly.',
      at: isoMinusDays(11),
    },
    {
      id: 'rat-003',
      saleId: 'sale-003',
      orgId: UMUTUZO_ORG_ID,
      buyerId: 'byr-001',
      stars: 5,
      tags: ['Professional Staff', 'Accurate Weight'],
      comment: 'Very professional hotel team at Gate 2. Loading dock was clean and ready.',
      at: isoMinusDays(17),
    },
  ];

  // 8. Buyer Notifications
  const buyerNotifications: BuyerNotification[] = [
    {
      id: 'bnotif-001',
      buyerId: 'byr-001',
      title: 'Counter-Offer Received',
      description: 'Rutsiro Specialty Tea Factory submitted a counter-offer of 300 RWF/kg for 1,800 kg PP Sacks.',
      category: 'inquiry',
      createdAt: isoMinusHours(2),
      read: false,
      href: '/buyer/inquiries?id=inq-004',
    },
    {
      id: 'bnotif-002',
      buyerId: 'byr-001',
      title: 'Upcoming Scheduled Pickup',
      description: 'Scheduled collection with Rutsiro Specialty Tea Factory in 2 days (1,560 kg PP Woven Sacks).',
      category: 'transaction',
      createdAt: isoMinusHours(14),
      read: false,
      href: '/buyer/inquiries?tab=transactions',
    },
    {
      id: 'bnotif-003',
      buyerId: 'byr-001',
      title: 'REMA E-Waste Certification Verified',
      description: 'Your REMA hazardous & e-waste recycler permit REMA-EWASTE-2024-009 has been renewed through 2027.',
      category: 'system',
      createdAt: isoMinusDays(4),
      read: true,
    },
  ];

  return {
    buyers,
    sellerRatings,
    buyerNotifications,
    verifiedOrganizations,
    buyerListings,
    buyerInquiries,
    buyerInquiryMessages,
    buyerSales,
  };
}

