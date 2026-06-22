/**
 * Demo Data for Pitch Presentation
 * This file contains all demo data used when backend is not available
 */

// Demo credentials
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@wastrica.io', password: 'password' },
  district: { email: 'sector@wastrica.io', password: 'password' },
  company: { email: 'copedgroup@wastrica.io', password: 'password' },
  buyer: { email: 'buyer@wastrica.io', password: 'password' },
  organization: { email: 'serenahotel@wastrica.io', password: 'password' },
};

// Demo Users
export const DEMO_USERS = [
  { _id: '1', fullNames: 'System Administrator', email: 'admin@wastrica.io', userRole: 'admin', isVerified: true, createdAt: '2025-01-15' },
  { _id: '2', fullNames: 'Kigali District Admin', email: 'district@wastrica.io', userRole: 'district', isVerified: true, createdAt: '2025-03-10' },
  { _id: '3', fullNames: 'EcoClean Rwanda', email: 'company@wastrica.io', userRole: 'company', isVerified: true, createdAt: '2025-04-01' },
  { _id: '4', fullNames: 'Green Solutions Ltd', email: 'green@solutions.rw', userRole: 'company', isVerified: true, createdAt: '2025-04-15' },
  { _id: '5', fullNames: 'Rwanda Recyclers Ltd', email: 'buyer@wastrica.io', userRole: 'buyer', isVerified: true, createdAt: '2025-05-01' },
];

/** Businesses listing waste for sale on the Wastrica marketplace */
export const DEMO_WASTE_SELLERS = [
  {
    _id: 's1',
    companyName: 'Kigali Marriott Hotel',
    businessType: 'Hotel',
    email: 'waste@marriott-kigali.rw',
    phoneNumber: '+250 788 111 001',
    location: { district: 'Kigali', sector: 'Nyarutarama' },
    wasteAvailable: [
      { type: 'plastic', estimatedKgPerMonth: 420, pricePerKgRwf: 180 },
      { type: 'paper', estimatedKgPerMonth: 280, pricePerKgRwf: 120 },
      { type: 'organic', estimatedKgPerMonth: 650, pricePerKgRwf: 45 },
    ],
    totalEstimatedKgPerMonth: 1350,
    isVerified: true,
    lastListedAt: '2026-05-30T08:00:00Z',
    rating: 4.8,
  },
  {
    _id: 's2',
    companyName: 'King Faisal Hospital',
    businessType: 'Hospital',
    email: 'facilities@kfh.rw',
    phoneNumber: '+250 788 222 002',
    location: { district: 'Kigali', sector: 'Kacyiru' },
    wasteAvailable: [
      { type: 'plastic', estimatedKgPerMonth: 310, pricePerKgRwf: 175 },
      { type: 'paper', estimatedKgPerMonth: 190, pricePerKgRwf: 115 },
      { type: 'hazardous', estimatedKgPerMonth: 45, pricePerKgRwf: 850 },
    ],
    totalEstimatedKgPerMonth: 545,
    isVerified: true,
    lastListedAt: '2026-05-29T14:30:00Z',
    rating: 4.6,
  },
  {
    _id: 's3',
    companyName: 'Bralirwa Brewery',
    businessType: 'Factory',
    email: 'sustainability@bralirwa.com',
    phoneNumber: '+250 788 333 003',
    location: { district: 'Kigali', sector: 'Gikondo' },
    wasteAvailable: [
      { type: 'metal', estimatedKgPerMonth: 890, pricePerKgRwf: 420 },
      { type: 'plastic', estimatedKgPerMonth: 520, pricePerKgRwf: 190 },
      { type: 'glass', estimatedKgPerMonth: 340, pricePerKgRwf: 95 },
    ],
    totalEstimatedKgPerMonth: 1750,
    isVerified: true,
    lastListedAt: '2026-05-31T06:15:00Z',
    rating: 4.9,
  },
  {
    _id: 's4',
    companyName: 'UTC Kigali Office Tower',
    businessType: 'Office',
    email: 'admin@utckigali.rw',
    phoneNumber: '+250 788 444 004',
    location: { district: 'Kigali', sector: 'Kacyiru' },
    wasteAvailable: [
      { type: 'paper', estimatedKgPerMonth: 410, pricePerKgRwf: 125 },
      { type: 'e-waste', estimatedKgPerMonth: 28, pricePerKgRwf: 1200 },
    ],
    totalEstimatedKgPerMonth: 438,
    isVerified: true,
    lastListedAt: '2026-05-28T11:00:00Z',
    rating: 4.5,
  },
  {
    _id: 's5',
    companyName: 'Serena Hotel Kigali',
    businessType: 'Hotel',
    email: 'operations@serena.rw',
    phoneNumber: '+250 788 555 005',
    location: { district: 'Kigali', sector: 'Kiyovu' },
    wasteAvailable: [
      { type: 'plastic', estimatedKgPerMonth: 380, pricePerKgRwf: 185 },
      { type: 'organic', estimatedKgPerMonth: 720, pricePerKgRwf: 50 },
    ],
    totalEstimatedKgPerMonth: 1100,
    isVerified: true, // this is false for the demo data
    lastListedAt: '2026-05-30T16:45:00Z',
    rating: 4.7,
  },
  {
    _id: 's6',
    companyName: 'Rwanda Manufacturing Co.',
    businessType: 'Factory',
    email: 'waste@rwandamfg.rw',
    phoneNumber: '+250 788 666 006',
    location: { district: 'Kigali', sector: 'Kicukiro' },
    wasteAvailable: [
      { type: 'metal', estimatedKgPerMonth: 1200, pricePerKgRwf: 450 },
      { type: 'plastic', estimatedKgPerMonth: 480, pricePerKgRwf: 195 },
      { type: 'non_biodegradable', estimatedKgPerMonth: 220, pricePerKgRwf: 80 },
    ],
    totalEstimatedKgPerMonth: 1900,
    isVerified: false,
    lastListedAt: '2026-05-27T09:20:00Z',
    rating: 4.3,
  },
];

export const DEMO_BUYER_INQUIRIES = [
  {
    _id: 'i1',
    sellerId: 's1',
    sellerName: 'Kigali Marriott Hotel',
    wasteType: 'plastic',
    quantityKg: 200,
    status: 'pending' as const,
    message: 'Interested in monthly plastic pickup',
    createdAt: '2026-05-25T10:00:00Z',
  },
  {
    _id: 'i2',
    sellerId: 's3',
    sellerName: 'Bralirwa Brewery',
    wasteType: 'metal',
    quantityKg: 500,
    status: 'accepted' as const,
    message: 'Bulk metal purchase for Q2',
    createdAt: '2026-05-20T14:30:00Z',
  },
];

// Demo Companies
export const DEMO_COMPANIES = [
  {
    _id: '1',
    companyName: 'EcoClean Rwanda',
    email: 'company@wastrica.io',
    phoneNumber: '+250 788 598 775',
    companyAddress: { district: 'Kigali', sector: 'Kimironko' },
    wasteTypeHandled: ['biodegradable', 'non_biodegradable', 'recyclable'],
    isVerified: true
  },
  {
    _id: '2',
    companyName: 'Green Solutions Ltd',
    email: 'green@solutions.rw',
    phoneNumber: '+250 788 234 567',
    companyAddress: { district: 'Kigali', sector: 'Gikondo' },
    wasteTypeHandled: ['recyclable', 'non_biodegradable'],
    isVerified: true
  },
  {
    _id: '3',
    companyName: 'City Clean Co',
    email: 'contact@cityclean.rw',
    phoneNumber: '+250 788 345 678',
    companyAddress: { district: 'Kigali', sector: 'Remera' },
    wasteTypeHandled: ['biodegradable', 'sewage'],
    isVerified: true
  }
];

// Demo Collections
export const DEMO_COLLECTIONS = [
  {
    _id: '1',
    sector: 'Kimironko',
    driverId: { _id: '1', fullName: 'Jean Mugabo', truckPlate: 'RW-001-A' },
    status: 'completed',
    estimatedWeight: 3.8,
    actualWeight: 3.6,
    scheduledDate: '2026-05-02T08:30:00Z',
    wasteType: 'mixed',
    priority: 'normal',
    notes: 'Regular collection'
  },
  {
    _id: '2',
    sector: 'Nyabugogo',
    driverId: { _id: '2', fullName: 'Marie Uwase', truckPlate: 'RW-002-B' },
    status: 'in_progress',
    estimatedWeight: 2.1,
    actualWeight: null,
    scheduledDate: '2026-05-02T09:15:00Z',
    wasteType: 'biodegradable',
    priority: 'high',
    notes: 'Market area'
  },
  {
    _id: '3',
    sector: 'Gikondo',
    driverId: null,
    status: 'assigned_to_company',
    estimatedWeight: 4.2,
    actualWeight: null,
    scheduledDate: '2026-05-02T10:00:00Z',
    wasteType: 'recyclable',
    priority: 'normal',
    notes: 'Industrial zone'
  },
  {
    _id: '4',
    sector: 'Remera',
    driverId: { _id: '3', fullName: 'Eric Habimana', truckPlate: 'RW-005-E' },
    status: 'completed',
    estimatedWeight: 1.9,
    actualWeight: 2.1,
    scheduledDate: '2026-05-02T07:45:00Z',
    wasteType: 'mixed',
    priority: 'normal',
    notes: ''
  },
  {
    _id: '5',
    sector: 'Kacyiru',
    driverId: { _id: '1', fullName: 'Jean Mugabo', truckPlate: 'RW-001-A' },
    status: 'completed',
    estimatedWeight: 1.2,
    actualWeight: 1.3,
    scheduledDate: '2026-05-02T11:30:00Z',
    wasteType: 'biodegradable',
    priority: 'normal',
    notes: 'Residential area'
  }
];

// Demo Drivers
export const DEMO_DRIVERS = [
  {
    _id: '1',
    fullName: 'Jean Mugabo',
    email: 'jean.mugabo@ecoclean.rw',
    phoneNumber: '+250 788 598 775',
    licenseNumber: 'RW-DL-001',
    truckPlate: 'RW-001-A',
    status: 'available',
    totalCollections: 247,
    rating: 4.8,
    isActive: true
  },
  {
    _id: '2',
    fullName: 'Marie Uwase',
    email: 'marie.uwase@ecoclean.rw',
    phoneNumber: '+250 788 234 567',
    licenseNumber: 'RW-DL-002',
    truckPlate: 'RW-002-B',
    status: 'on_route',
    totalCollections: 198,
    rating: 4.6,
    isActive: true
  },
  {
    _id: '3',
    fullName: 'Patrick Nkusi',
    email: 'patrick.nkusi@ecoclean.rw',
    phoneNumber: '+250 788 345 678',
    licenseNumber: 'RW-DL-003',
    truckPlate: 'RW-003-C',
    status: 'available',
    totalCollections: 312,
    rating: 4.9,
    isActive: true
  },
  {
    _id: '4',
    fullName: 'Grace Mukamana',
    email: 'grace.mukamana@ecoclean.rw',
    phoneNumber: '+250 788 456 789',
    licenseNumber: 'RW-DL-004',
    truckPlate: 'RW-004-D',
    status: 'maintenance',
    totalCollections: 156,
    rating: 4.5,
    isActive: true
  },
  {
    _id: '5',
    fullName: 'Eric Habimana',
    email: 'eric.habimana@ecoclean.rw',
    phoneNumber: '+250 788 567 890',
    licenseNumber: 'RW-DL-005',
    truckPlate: 'RW-005-E',
    status: 'available',
    totalCollections: 289,
    rating: 4.7,
    isActive: true
  }
];

// Demo Bin Areas
export const DEMO_BIN_AREAS = [
  {
    _id: '1',
    areaName: 'Kimironko Market',
    district: 'Kigali',
    sector: 'Kimironko',
    description: 'Main market area with high waste generation',
    coordinates: [[-1.9441, 30.1056], [-1.9445, 30.1060], [-1.9448, 30.1055], [-1.9444, 30.1051]],
    isActive: true,
    createdAt: '2025-01-10'
  },
  {
    _id: '2',
    areaName: 'Gikondo Industrial Zone',
    district: 'Kigali',
    sector: 'Gikondo',
    description: 'Industrial area requiring regular collection',
    coordinates: [[-1.9800, 30.0600], [-1.9805, 30.0605], [-1.9808, 30.0600], [-1.9803, 30.0595]],
    isActive: true,
    createdAt: '2025-02-15'
  },
  {
    _id: '3',
    areaName: 'Remera Residential',
    district: 'Kigali',
    sector: 'Remera',
    description: 'High-density residential area',
    coordinates: [[-1.9500, 30.1100], [-1.9505, 30.1105], [-1.9508, 30.1100], [-1.9503, 30.1095]],
    isActive: true,
    createdAt: '2025-03-20'
  }
];

// Demo Sectors
export const DEMO_SECTORS = [
  { _id: '1', name: 'Kimironko', district: 'Kigali', description: 'Commercial and residential area', isActive: true },
  { _id: '2', name: 'Gikondo', district: 'Kigali', description: 'Industrial zone', isActive: true },
  { _id: '3', name: 'Remera', district: 'Kigali', description: 'Business district', isActive: true },
  { _id: '4', name: 'Nyabugogo', district: 'Kigali', description: 'Transport hub and market', isActive: true },
  { _id: '5', name: 'Kacyiru', district: 'Kigali', description: 'Government offices area', isActive: true },
  { _id: '6', name: 'Kicukiro', district: 'Kigali', description: 'Residential area', isActive: true }
];

// Demo Contacts
export const DEMO_CONTACTS = [
  {
    _id: '1',
    name: 'Murangwa Innocent',
    email: 'innoc@wastrica.net',
    subject: 'Request for company account',
    message: 'I would like to register my waste collection company.',
    userRole: 'visitor',
    status: 'pending',
    priority: 'medium',
    createdAt: '2026-05-01T10:30:00Z'
  },
  {
    _id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    subject: 'District access request',
    message: 'Requesting access for Gasabo district management.',
    userRole: 'visitor',
    status: 'in_progress',
    priority: 'high',
    createdAt: '2026-05-01T14:20:00Z'
  }
];

// Demo Stats
export const DEMO_STATS = {
  collections: {
    total: 5,
    completed: 3,
    inProgress: 1,
    pending: 1,
    totalWeight: 13.2,
    avgWeight: 2.64,
    onTimeRate: 95
  },
  drivers: {
    total: 5,
    available: 3,
    onRoute: 1,
    offDuty: 1
  }
};

/** Residents & businesses in a sector who pay for waste collection */
export const DEMO_SECTOR_PAYERS = [
  {
    _id: 'p1',
    fullName: 'Jean Baptiste Nkurunziza',
    phoneNumber: '+250 788 100 101',
    email: 'jean.n@email.rw',
    address: 'KG 15 Ave, Kimironko',
    zone: 'Kimironko',
    paymentPlan: 'monthly' as const,
    monthlyFeeRwf: 5000,
    amountPaidRwf: 5000,
    amountDueRwf: 0,
    paymentStatus: 'paid' as const,
    lastPaymentDate: '2026-05-28',
    lastCollectionDate: '2026-05-29',
    collectionsThisMonth: 2,
    wasteType: 'household',
    isActive: true,
  },
  {
    _id: 'p2',
    fullName: 'Marie Claire Uwase',
    phoneNumber: '+250 788 200 202',
    address: 'Remera Plaza Block B',
    zone: 'Remera',
    paymentPlan: 'monthly' as const,
    monthlyFeeRwf: 5000,
    amountPaidRwf: 2500,
    amountDueRwf: 2500,
    paymentStatus: 'partial' as const,
    lastPaymentDate: '2026-05-10',
    lastCollectionDate: '2026-05-25',
    collectionsThisMonth: 1,
    wasteType: 'household',
    isActive: true,
  },
  {
    _id: 'p3',
    fullName: 'Kigali Corner Shop Ltd',
    phoneNumber: '+250 788 300 303',
    email: 'shop@kigali-corner.rw',
    address: 'Nyabugogo Market St. 12',
    zone: 'Nyabugogo',
    paymentPlan: 'per_collection' as const,
    monthlyFeeRwf: 0,
    amountPaidRwf: 0,
    amountDueRwf: 15000,
    paymentStatus: 'overdue' as const,
    lastPaymentDate: '2026-04-15',
    lastCollectionDate: '2026-05-20',
    collectionsThisMonth: 3,
    wasteType: 'commercial',
    isActive: true,
  },
  {
    _id: 'p4',
    fullName: 'Eric Habimana',
    phoneNumber: '+250 788 400 404',
    address: 'Gikondo Industrial Rd 8',
    zone: 'Gikondo',
    paymentPlan: 'monthly' as const,
    monthlyFeeRwf: 8000,
    amountPaidRwf: 8000,
    amountDueRwf: 0,
    paymentStatus: 'paid' as const,
    lastPaymentDate: '2026-05-30',
    lastCollectionDate: '2026-05-31',
    collectionsThisMonth: 2,
    wasteType: 'commercial',
    isActive: true,
  },
  {
    _id: 'p5',
    fullName: 'Grace Mukamana',
    phoneNumber: '+250 788 500 505',
    address: 'Kacyiru Cell 4',
    zone: 'Kacyiru',
    paymentPlan: 'monthly' as const,
    monthlyFeeRwf: 5000,
    amountPaidRwf: 0,
    amountDueRwf: 5000,
    paymentStatus: 'pending' as const,
    lastPaymentDate: null,
    lastCollectionDate: null,
    collectionsThisMonth: 0,
    wasteType: 'household',
    isActive: true,
  },
  {
    _id: 'p6',
    fullName: 'Sunrise Restaurant',
    phoneNumber: '+250 788 600 606',
    email: 'admin@sunrise.rw',
    address: 'Kicukiro Main Rd 22',
    zone: 'Kicukiro',
    paymentPlan: 'per_collection' as const,
    monthlyFeeRwf: 0,
    amountPaidRwf: 12000,
    amountDueRwf: 0,
    paymentStatus: 'paid' as const,
    lastPaymentDate: '2026-05-27',
    lastCollectionDate: '2026-05-28',
    collectionsThisMonth: 4,
    wasteType: 'commercial',
    isActive: true,
  },
  {
    _id: 'p7',
    fullName: 'Patrick Nkusi',
    phoneNumber: '+250 788 700 707',
    address: 'Kimironko Cell 9',
    zone: 'Kimironko',
    paymentPlan: 'monthly' as const,
    monthlyFeeRwf: 5000,
    amountPaidRwf: 5000,
    amountDueRwf: 0,
    paymentStatus: 'paid' as const,
    lastPaymentDate: '2026-05-26',
    lastCollectionDate: '2026-05-27',
    collectionsThisMonth: 2,
    wasteType: 'household',
    isActive: false,
  },
];

export const DEMO_SECTOR_NOTIFICATIONS = [
  {
    _id: 'n1',
    title: 'Payment overdue',
    message: 'Kigali Corner Shop Ltd has RWF 15,000 outstanding for waste collection.',
    type: 'payment_overdue',
    priority: 'high',
    isRead: false,
    payerId: 'p3',
    createdAt: '2026-05-31T09:00:00Z',
  },
  {
    _id: 'n2',
    title: 'Payment received',
    message: 'Eric Habimana paid RWF 8,000 for May waste collection.',
    type: 'payment_received',
    priority: 'normal',
    isRead: false,
    payerId: 'p4',
    createdAt: '2026-05-30T14:20:00Z',
  },
  {
    _id: 'n3',
    title: 'Collection completed',
    message: 'Waste collected from Jean Baptiste Nkurunziza — payment verified.',
    type: 'collection_completed',
    priority: 'normal',
    isRead: true,
    payerId: 'p1',
    createdAt: '2026-05-29T11:00:00Z',
  },
  {
    _id: 'n4',
    title: 'New payer registered',
    message: 'Grace Mukamana registered for monthly waste collection in Kacyiru.',
    type: 'payer_registered',
    priority: 'low',
    isRead: true,
    payerId: 'p5',
    createdAt: '2026-05-28T08:30:00Z',
  },
  {
    _id: 'n5',
    title: 'Monthly report ready',
    message: 'May 2026 sector payment & collection report is ready to download.',
    type: 'report_ready',
    priority: 'normal',
    isRead: false,
    createdAt: '2026-05-31T07:00:00Z',
  },
];

/** Default demo organization (hotel) — schools/hospitals get tailored analytics in API */
export const DEMO_ORGANIZATION = {
  _id: 'org_demo_hotel',
  organizationName: 'Serena Hotel Kigali',
  organizationType: 'Hotel',
  email: 'hotel@wastrica.io',
  phoneNumber: '+250 788 555 005',
  contactPerson: 'Marie Uwase',
  location: { district: 'Kigali', sector: 'Kiyovu', address: 'KN 3 Ave' },
  devicesCount: 3,
  isVerified: true,
  registeredAt: '2025-04-01',
};

export const DEMO_ORG_WASTE_ANALYTICS = {
  summary: {
    totalKgThisMonth: 1100,
    changePercent: 5.2,
    recyclablePercent: 42,
    revenueFromSalesRwf: 185000,
    activeListings: 2,
    complianceScore: 88,
    collectionsThisMonth: 12,
  },
  byType: [
    { type: 'organic', label: 'Organic / Food waste', kg: 420, percent: 38 },
    { type: 'plastic', label: 'Plastic', kg: 280, percent: 25 },
    { type: 'paper', label: 'Paper & cardboard', kg: 190, percent: 17 },
    { type: 'glass', label: 'Glass', kg: 110, percent: 10 },
    { type: 'metal', label: 'Metal', kg: 60, percent: 5 },
    { type: 'other', label: 'Other', kg: 40, percent: 5 },
  ],
  weeklyTrend: [
    { day: 'Mon', kg: 145 },
    { day: 'Tue', kg: 162 },
    { day: 'Wed', kg: 158 },
    { day: 'Thu', kg: 171 },
    { day: 'Fri', kg: 189 },
    { day: 'Sat', kg: 142 },
    { day: 'Sun', kg: 133 },
  ],
  monthlyTrend: [
    { month: 'Jan', kg: 920 },
    { month: 'Feb', kg: 980 },
    { month: 'Mar', kg: 1010 },
    { month: 'Apr', kg: 1050 },
    { month: 'May', kg: 1100 },
  ],
  recentActivity: [
    { date: '2026-05-31', event: 'Plastic batch classified', kg: 24, type: 'plastic' },
    { date: '2026-05-30', event: 'Organic waste collected', kg: 65, type: 'organic' },
    { date: '2026-05-29', event: 'Listing inquiry received', kg: 200, type: 'plastic' },
    { date: '2026-05-28', event: 'Paper waste sold', kg: 80, type: 'paper' },
  ],
};

export const DEMO_ORG_MARKETPLACE_LISTINGS = [
  {
    _id: 'ol1',
    wasteType: 'plastic',
    label: 'Plastic packaging & bottles',
    estimatedKgPerMonth: 280,
    pricePerKgRwf: 185,
    status: 'active' as const,
    inquiries: 2,
    lastUpdated: '2026-05-30',
  },
  {
    _id: 'ol2',
    wasteType: 'organic',
    label: 'Kitchen & food prep organic waste',
    estimatedKgPerMonth: 420,
    pricePerKgRwf: 50,
    status: 'active' as const,
    inquiries: 5,
    lastUpdated: '2026-05-31',
  },
  {
    _id: 'ol3',
    wasteType: 'paper',
    label: 'Office paper & cardboard',
    estimatedKgPerMonth: 190,
    pricePerKgRwf: 120,
    status: 'draft' as const,
    inquiries: 0,
    lastUpdated: '2026-05-25',
  },
];

export const DEMO_SECTOR_OVERVIEW = {
  sectorName: 'Kimironko Sector',
  district: 'Kigali',
  summary: {
    totalPayers: 7,
    activePayers: 6,
    paidThisMonth: 4,
    overduePayers: 1,
    pendingPayments: 2,
    totalCollectedRwf: 32500,
    totalDueRwf: 22500,
    collectionsThisMonth: 14,
    collectionsCompleted: 11,
  },
};
