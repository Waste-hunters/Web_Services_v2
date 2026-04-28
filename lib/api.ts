/**
 * GreenIQ Web Services API Client
 * Connects to the Green-IQ-backend REST API
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Generic fetch wrapper with auth token support
async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string
): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
}

// ============================================================
// AUTH
// ============================================================
export async function loginUser(email: string, password: string) {
    return apiFetch<{ token: string; user: Record<string, unknown> }>('/Login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

// ============================================================
// DISTRICT PORTAL
// ============================================================
export async function getDistrictOverview(token: string, district = 'Kigali') {
    return apiFetch<DistrictOverview>(`/api/district/overview?district=${district}`, {}, token);
}

export async function getSectorData(token: string, district = 'Kigali', days = 7) {
    return apiFetch<{ sectorData: SectorWasteData[] }>(
        `/api/district/sectors?district=${district}&days=${days}`,
        {},
        token
    );
}

export async function getDistrictCollections(token: string, district = 'Kigali', status?: string) {
    const params = new URLSearchParams({ district });
    if (status) params.append('status', status);
    return apiFetch<{ collections: WasteCollection[]; total: number }>(
        `/api/district/collections?${params}`,
        {},
        token
    );
}

export async function getDistrictAnalytics(token: string, district = 'Kigali', days = 30) {
    return apiFetch<DistrictAnalytics>(
        `/api/district/analytics?district=${district}&days=${days}`,
        {},
        token
    );
}

export async function getAvailableCompanies(token: string, wasteType?: string) {
    const params = wasteType ? `?wasteType=${wasteType}` : '';
    return apiFetch<{ companies: Company[] }>(`/api/district/available-companies${params}`, {}, token);
}

export async function assignCompanyToSector(
    token: string,
    data: { sector: string; companyId: string; scheduledDate: string; wasteType?: string; priority?: string; notes?: string }
) {
    return apiFetch<{ message: string; collection: WasteCollection }>('/api/district/assign-company', {
        method: 'POST',
        body: JSON.stringify(data),
    }, token);
}

// ============================================================
// SMART BINS
// ============================================================
export async function getBinsByDistrict(token: string, district = 'Kigali') {
    return apiFetch<{ district: string; bySector: Record<string, unknown>; totalBins: number }>(
        `/api/smart-bins/district/${district}`,
        {},
        token
    );
}

export async function getBinsBySector(token: string, sector: string) {
    return apiFetch<{ bins: SmartBin[]; total: number }>(`/api/smart-bins/sector/${sector}`, {}, token);
}

// ============================================================
// COMPANY PORTAL
// ============================================================
export async function getCompanyCollections(token: string, status?: string) {
    const params = status ? `?status=${status}` : '';
    return apiFetch<{ collections: WasteCollection[]; total: number; stats: CollectionStats }>(
        `/api/collections/company${params}`,
        {},
        token
    );
}

export async function getCompanyStats(token: string) {
    return apiFetch<{ collectionStats: CollectionStats; driverStats: DriverStats }>(
        '/api/collections/company/stats',
        {},
        token
    );
}

export async function getCompanyDrivers(token: string, status?: string) {
    const params = status ? `?status=${status}` : '';
    return apiFetch<{ drivers: Driver[]; total: number }>(`/api/drivers${params}`, {}, token);
}

export async function addDriver(token: string, data: Partial<Driver>) {
    return apiFetch<{ message: string; driver: Driver }>('/api/drivers', {
        method: 'POST',
        body: JSON.stringify(data),
    }, token);
}

export async function updateDriverStatus(token: string, driverId: string, status: string) {
    return apiFetch<{ message: string; driver: Driver }>(`/api/drivers/${driverId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
    }, token);
}

export async function assignDriverToCollection(token: string, collectionId: string, driverId: string) {
    return apiFetch<{ message: string; collection: WasteCollection }>('/api/drivers/assign', {
        method: 'POST',
        body: JSON.stringify({ collectionId, driverId }),
    }, token);
}

export async function startCollection(token: string, collectionId: string) {
    return apiFetch<{ message: string; collection: WasteCollection }>(
        `/api/drivers/collections/${collectionId}/start`,
        { method: 'POST' },
        token
    );
}

export async function completeCollection(token: string, collectionId: string, actualWeight?: number) {
    return apiFetch<{ message: string; collection: WasteCollection }>(
        `/api/drivers/collections/${collectionId}/complete`,
        { method: 'POST', body: JSON.stringify({ actualWeight }) },
        token
    );
}

export async function cancelCollection(token: string, collectionId: string, reason?: string) {
    return apiFetch<{ message: string; collection: WasteCollection }>(
        `/api/collections/${collectionId}/cancel`,
        { method: 'POST', body: JSON.stringify({ reason }) },
        token
    );
}

// ============================================================
// EXISTING ENDPOINTS
// ============================================================
export async function getCompanyInfo(token: string) {
    return apiFetch<{ companies: Company[] }>('/companyInfo', {}, token);
}

export async function getLeaderboard(token: string) {
    return apiFetch<{ leaderBoard: User[] }>('/leaderboard', {}, token);
}

// ============================================================
// TYPES
// ============================================================
export interface DistrictOverview {
    district: string;
    date: string;
    summary: {
        totalBins: number;
        fullBins: number;
        activeBins: number;
        pendingCollections: number;
        completedToday: number;
        totalWeight: number;
        avgFillLevel: number;
        sectorsNeedingCollection: number;
        totalSectors: number;
    };
    sectors: SectorSummary[];
}

export interface SectorSummary {
    sector: string;
    overallFillLevel: number;
    totalBins: number;
    totalEstimatedWeight: number;
    needsCollection: boolean;
    collectionAssigned: boolean;
    wasteBreakdown: {
        biodegradable: { avgFillLevel: number; estimatedWeight: number };
        non_biodegradable: { avgFillLevel: number; estimatedWeight: number };
        sewage: { avgFillLevel: number; estimatedWeight: number };
        recyclable: { avgFillLevel: number; estimatedWeight: number };
        other: { avgFillLevel: number; estimatedWeight: number };
    };
}

export interface SectorWasteData {
    sector: string;
    district: string;
    date: string;
    overallFillLevel: number;
    totalBins: number;
    totalEstimatedWeight: number;
    needsCollection: boolean;
    collectionAssigned: boolean;
}

export interface WasteCollection {
    _id: string;
    districtId: string;
    sector: string;
    companyId: { _id: string; companyName: string; email: string; phoneNumber: string } | null;
    driverId: { _id: string; fullName: string; phoneNumber: string; truckPlate: string } | null;
    truckId: string | null;
    wasteType: string;
    estimatedWeight: number;
    actualWeight: number | null;
    binIds: string[];
    status: string;
    scheduledDate: string;
    startedAt: string | null;
    completedAt: string | null;
    notes: string;
    priority: string;
    createdAt: string;
}

export interface Company {
    _id: string;
    companyName: string;
    email: string;
    phoneNumber: string;
    companyAddress: { district: string; sector: string };
    wasteTypeHandled: string[];
}

export interface Driver {
    _id: string;
    companyId: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    licenseNumber: string;
    truckId: string | null;
    truckPlate: string | null;
    status: 'available' | 'on_route' | 'off_duty' | 'maintenance';
    totalCollections: number;
    rating: number;
    isActive: boolean;
}

export interface SmartBin {
    _id: string;
    binId: string;
    address: string;
    sector: string;
    district: string;
    status: string;
    compartments: Array<{
        type: string;
        fillLevel: number;
        lastUpdated: string;
    }>;
    lastCollected: string | null;
}

export interface CollectionStats {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    totalWeight: number;
    avgWeight: number;
    onTimeRate: number;
}

export interface DriverStats {
    total: number;
    available: number;
    onRoute: number;
    offDuty: number;
}

export interface DistrictAnalytics {
    district: string;
    trends: Array<{
        date: string;
        totalWeight: number;
        avgFillLevel: number;
        biodegradable: number;
        non_biodegradable: number;
        recyclable: number;
    }>;
    companyPerformance: Array<{
        name: string;
        collections: number;
        totalWeight: number;
    }>;
}

export interface User {
    _id: string;
    fullNames: string;
    email: string;
    points: number;
    profilePic: string;
}
