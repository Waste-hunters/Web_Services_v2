import type { District, Role, WasteType } from '@/types/admin';

export const ROLE_COLORS: Record<Role, string> = {
  district: '#2563EB',
  company: '#D97706',
  organization: '#0D9488',
  driver: '#64748B',
  buyer: '#9333EA',
  admin: '#6366F1',
  developer: '#6366F1',
};

export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  district: 'bg-blue-50 text-blue-700 border-blue-200/70 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
  company: 'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  organization: 'bg-teal-50 text-teal-700 border-teal-200/70 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/60',
  driver: 'bg-slate-100 text-slate-700 border-slate-200/70 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
  buyer: 'bg-purple-50 text-purple-700 border-purple-200/70 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/60',
  admin: 'bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60',
  developer: 'bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60',
};

export const WASTE_TYPE_CONFIG: Record<
  WasteType,
  { color: string; badgeClass: string; label: string; labelEn: string; labelRw: string }
> = {
  plastic: {
    color: '#2563EB',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/70 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
    label: 'Plastic',
    labelEn: 'Plastic',
    labelRw: 'Pulastiki',
  },
  organic: {
    color: '#16A34A',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    label: 'Organic',
    labelEn: 'Organic',
    labelRw: 'Imyanda ibora',
  },
  paper: {
    color: '#D97706',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    label: 'Paper / Cardboard',
    labelEn: 'Paper / Cardboard',
    labelRw: 'Impapuro / Ikarito',
  },
  metal: {
    color: '#64748B',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    label: 'Metal',
    labelEn: 'Metal',
    labelRw: 'Ibyuma',
  },
  glass: {
    color: '#0891B2',
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200/70 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800/60',
    label: 'Glass',
    labelEn: 'Glass',
    labelRw: 'Ibirahure',
  },
  ewaste: {
    color: '#7C3AED',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
    label: 'E-Waste',
    labelEn: 'E-Waste',
    labelRw: 'Imyanda y’ikoranabuhanga',
  },
  hazardous: {
    color: '#DC2626',
    badgeClass: 'bg-red-50 text-red-700 border-red-200/70 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
    label: 'Hazardous',
    labelEn: 'Hazardous',
    labelRw: 'Imyanda iteje akaga',
  },
};

export const ALL_WASTE_TYPES: WasteType[] = [
  'plastic',
  'organic',
  'paper',
  'metal',
  'glass',
  'ewaste',
  'hazardous',
];

export const BIN_CAPACITIES_L = [60, 120, 240, 660, 1100] as const;

export const RWANDA_CENTER = { lat: -1.9403, lng: 29.8739 };

export const RWANDA_DISTRICTS: District[] = [
  // Kigali City (3)
  {
    id: 'dist-gasabo',
    name: 'Gasabo',
    province: 'Kigali City',
    status: 'active',
    sectors: ['Kimironko', 'Remera', 'Kacyiru', 'Gisozi', 'Kimihurura', 'Bumbogo', 'Jabana', 'Rusororo'],
    lat: -1.918,
    lng: 30.105,
  },
  {
    id: 'dist-kicukiro',
    name: 'Kicukiro',
    province: 'Kigali City',
    status: 'active',
    sectors: ['Kagarama', 'Niboye', 'Kanombe', 'Gikondo', 'Gatenga', 'Kicukiro', 'Masaka'],
    lat: -1.985,
    lng: 30.112,
  },
  {
    id: 'dist-nyarugenge',
    name: 'Nyarugenge',
    province: 'Kigali City',
    status: 'active',
    sectors: ['Nyamirambo', 'Nyarugenge', 'Muhima', 'Kimisagara', 'Gitega', 'Rwezamenyo'],
    lat: -1.953,
    lng: 30.052,
  },

  // Northern Province (5)
  {
    id: 'dist-burera',
    name: 'Burera',
    province: 'Northern',
    status: 'active',
    sectors: ['Cyanika', 'Cyeru', 'Gahunga', 'Gatebe', 'Kagogo', 'Rusarabuye'],
    lat: -1.491,
    lng: 29.835,
  },
  {
    id: 'dist-gakenke',
    name: 'Gakenke',
    province: 'Northern',
    status: 'active',
    sectors: ['Busengo', 'Coko', 'Cyabingo', 'Gakenke', 'Janja', 'Nemba'],
    lat: -1.695,
    lng: 29.784,
  },
  {
    id: 'dist-gicumbi',
    name: 'Gicumbi',
    province: 'Northern',
    status: 'active',
    sectors: ['Byumba', 'Bukure', 'Cyumba', 'Kageyo', 'Mutete', 'Rukomo'],
    lat: -1.576,
    lng: 30.067,
  },
  {
    id: 'dist-musanze',
    name: 'Musanze',
    province: 'Northern',
    status: 'active',
    sectors: ['Muhoza', 'Cyuve', 'Kinigi', 'Busogo', 'Gataraga', 'Nyange'],
    lat: -1.499,
    lng: 29.634,
  },
  {
    id: 'dist-rulindo',
    name: 'Rulindo',
    province: 'Northern',
    status: 'active',
    sectors: ['Base', 'Burega', 'Bushoki', 'Buyoga', 'Cyinzuzi', 'Shyorongi'],
    lat: -1.734,
    lng: 29.992,
  },

  // Southern Province (8)
  {
    id: 'dist-gisagara',
    name: 'Gisagara',
    province: 'Southern',
    status: 'pending',
    sectors: ['Gikonko', 'Gishubi', 'Kansi', 'Muganza', 'Ndora', 'Save'],
    lat: -2.616,
    lng: 29.835,
  },
  {
    id: 'dist-huye',
    name: 'Huye',
    province: 'Southern',
    status: 'active',
    sectors: ['Ngoma', 'Tumba', 'Mukura', 'Mbazi', 'Huye', 'Rusatira', 'Simbi'],
    lat: -2.596,
    lng: 29.742,
  },
  {
    id: 'dist-kamonyi',
    name: 'Kamonyi',
    province: 'Southern',
    status: 'active',
    sectors: ['Gacurabwenge', 'Karama', 'Mugina', 'Musambira', 'Runda', 'Rugarika'],
    lat: -2.012,
    lng: 29.898,
  },
  {
    id: 'dist-muhanga',
    name: 'Muhanga',
    province: 'Southern',
    status: 'active',
    sectors: ['Nyamabuye', 'Shyogwe', 'Cyeza', 'Kabacuzi', 'Mushishiro', 'Rongi'],
    lat: -2.078,
    lng: 29.756,
  },
  {
    id: 'dist-nyamagabe',
    name: 'Nyamagabe',
    province: 'Southern',
    status: 'active',
    sectors: ['Gasaka', 'Cyanika', 'Kaduha', 'Kitabi', 'Tare', 'Uwinkingi'],
    lat: -2.467,
    lng: 29.566,
  },
  {
    id: 'dist-nyanza',
    name: 'Nyanza',
    province: 'Southern',
    status: 'active',
    sectors: ['Busasamana', 'Busoro', 'Cyabakamyi', 'Kigoma', 'Mukingo', 'Rwabicuma'],
    lat: -2.351,
    lng: 29.751,
  },
  {
    id: 'dist-nyaruguru',
    name: 'Nyaruguru',
    province: 'Southern',
    status: 'pending',
    sectors: ['Cyahinda', 'Kibeho', 'Mata', 'Munini', 'Ngera', 'Ruheru'],
    lat: -2.714,
    lng: 29.532,
  },
  {
    id: 'dist-ruhango',
    name: 'Ruhango',
    province: 'Southern',
    status: 'active',
    sectors: ['Byimana', 'Kinazi', 'Kinihira', 'Mbuye', 'Ntongwe', 'Ruhango'],
    lat: -2.233,
    lng: 29.781,
  },

  // Eastern Province (7)
  {
    id: 'dist-bugesera',
    name: 'Bugesera',
    province: 'Eastern',
    status: 'active',
    sectors: ['Nyamata', 'Mayange', 'Ntarama', 'Ngeruka', 'Rilima', 'Rweru'],
    lat: -2.148,
    lng: 30.091,
  },
  {
    id: 'dist-gatsibo',
    name: 'Gatsibo',
    province: 'Eastern',
    status: 'active',
    sectors: ['Kabarore', 'Kageyo', 'Kirambo', 'Kiziguro', 'Muhura', 'Rugarama'],
    lat: -1.589,
    lng: 30.443,
  },
  {
    id: 'dist-kayonza',
    name: 'Kayonza',
    province: 'Eastern',
    status: 'active',
    sectors: ['Mukarange', 'Gahini', 'Kabare', 'Kabarondo', 'Murundi', 'Rukara'],
    lat: -1.894,
    lng: 30.517,
  },
  {
    id: 'dist-kirehe',
    name: 'Kirehe',
    province: 'Eastern',
    status: 'active',
    sectors: ['Kigarama', 'Gatore', 'Kigina', 'Mahama', 'Mpanga', 'Nyamugari'],
    lat: -2.263,
    lng: 30.654,
  },
  {
    id: 'dist-ngoma',
    name: 'Ngoma',
    province: 'Eastern',
    status: 'active',
    sectors: ['Kibungo', 'Gashanda', 'Jarama', 'Kazo', 'Mugesera', 'Sake'],
    lat: -2.155,
    lng: 30.542,
  },
  {
    id: 'dist-nyagatare',
    name: 'Nyagatare',
    province: 'Eastern',
    status: 'active',
    sectors: ['Nyagatare', 'Karangazi', 'Katabagemu', 'Matimba', 'Mimuli', 'Tabagwe'],
    lat: -1.298,
    lng: 30.325,
  },
  {
    id: 'dist-rwamagana',
    name: 'Rwamagana',
    province: 'Eastern',
    status: 'active',
    sectors: ['Kigabiro', 'Fumbwe', 'Gahengeri', 'Karenge', 'Muhazi', 'Mwulire'],
    lat: -1.949,
    lng: 30.435,
  },

  // Western Province (7)
  {
    id: 'dist-karongi',
    name: 'Karongi',
    province: 'Western',
    status: 'active',
    sectors: ['Bwishyura', 'Gishyita', 'Mubuga', 'Murambi', 'Rubengera', 'Rugabano'],
    lat: -2.067,
    lng: 29.354,
  },
  {
    id: 'dist-ngororero',
    name: 'Ngororero',
    province: 'Western',
    status: 'active',
    sectors: ['Ngororero', 'Bwira', 'Gatumba', 'Hindiro', 'Kabaya', 'Muhanda'],
    lat: -1.868,
    lng: 29.622,
  },
  {
    id: 'dist-nyabihu',
    name: 'Nyabihu',
    province: 'Western',
    status: 'active',
    sectors: ['Mukamira', 'Bigogwe', 'Jenda', 'Jomba', 'Kabatwa', 'Rambura'],
    lat: -1.644,
    lng: 29.507,
  },
  {
    id: 'dist-nyamasheke',
    name: 'Nyamasheke',
    province: 'Western',
    status: 'active',
    sectors: ['Kagano', 'Bushekeri', 'Gihombo', 'Kanjongo', 'Macuba', 'Shangi'],
    lat: -2.352,
    lng: 29.136,
  },
  {
    id: 'dist-rubavu',
    name: 'Rubavu',
    province: 'Western',
    status: 'active',
    sectors: ['Gisenyi', 'Nyamyumba', 'Nyakiriba', 'Rugerero', 'Rubavu', 'Kanama'],
    lat: -1.696,
    lng: 29.261,
  },
  {
    id: 'dist-rusizi',
    name: 'Rusizi',
    province: 'Western',
    status: 'active',
    sectors: ['Kamembe', 'Bugarama', 'Giheke', 'Gihundwe', 'Mururu', 'Nkanka'],
    lat: -2.484,
    lng: 28.908,
  },
  {
    id: 'dist-rutsiro',
    name: 'Rutsiro',
    province: 'Western',
    status: 'active',
    sectors: ['Gihango', 'Boneza', 'Kigeyo', 'Kivumu', 'Mushonyi', 'Rusebeya'],
    lat: -1.938,
    lng: 29.327,
  },
];

export const DISTRICT_MAP: Record<string, District> = Object.fromEntries(
  RWANDA_DISTRICTS.map((d) => [d.id, d])
);

export const PROVINCE_ORDER = [
  'Kigali City',
  'Northern',
  'Southern',
  'Eastern',
  'Western',
] as const;

export const PERMISSION_MATRIX: {
  module: string;
  admin: string;
  district: string;
  company: string;
  organization: string;
  buyer: string;
  developer: string;
}[] = [
  {
    module: 'System & Settings',
    admin: 'Full',
    district: 'None',
    company: 'None',
    organization: 'None',
    buyer: 'None',
    developer: 'Read',
  },
  {
    module: 'User & District Accounts',
    admin: 'Full',
    district: 'Payers only',
    company: 'Drivers only',
    organization: 'Profile',
    buyer: 'Profile',
    developer: 'None',
  },
  {
    module: 'Waste Collection Companies',
    admin: 'Full',
    district: 'Assign',
    company: 'Own ops',
    organization: 'View',
    buyer: 'None',
    developer: 'None',
  },
  {
    module: 'Bin Areas & Smart Bins',
    admin: 'Full',
    district: 'Sector view',
    company: 'Route view',
    organization: 'Own bins',
    buyer: 'None',
    developer: 'Telemetry',
  },
  {
    module: 'System Alerts & Health',
    admin: 'Full',
    district: 'Sector alerts',
    company: 'Route alerts',
    organization: 'Compliance',
    buyer: 'Inquiries',
    developer: 'Full',
  },
  {
    module: 'Waste Marketplace',
    admin: 'Audit',
    district: 'None',
    company: 'None',
    organization: 'List & Sell',
    buyer: 'Browse & Buy',
    developer: 'None',
  },
];

