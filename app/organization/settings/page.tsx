'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getOrganizationProfile } from '@/lib/api';
import { User, Save } from 'lucide-react';

export default function OrganizationSettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState({
    organizationName: '',
    organizationType: '',
    contactPerson: '',
    email: '',
    phoneNumber: '',
    district: '',
    sector: '',
    address: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('wastrica_token');
    if (localStorage.getItem('wastrica_role') !== 'organization') {
      router.replace('/auth/login');
      return;
    }
    getOrganizationProfile(token!).then((res) => {
      const o = res.organization;
      setProfile({
        organizationName: o.organizationName,
        organizationType: o.organizationType,
        contactPerson: o.contactPerson,
        email: o.email,
        phoneNumber: o.phoneNumber,
        district: o.location.district,
        sector: o.location.sector,
        address: o.location.address,
      });
    });
  }, [router]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const stored = localStorage.getItem('wastrica_org_profile');
    if (stored) {
      const org = JSON.parse(stored);
      localStorage.setItem(
        'wastrica_org_profile',
        JSON.stringify({
          ...org,
          organizationName: profile.organizationName,
          organizationType: profile.organizationType,
          contactPerson: profile.contactPerson,
          phoneNumber: profile.phoneNumber,
          location: {
            district: profile.district,
            sector: profile.sector,
            address: profile.address,
          },
        })
      );
    }
    alert('Profile saved (demo mode).');
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Organization settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Update your organization profile</p>
          </div>

          <div className="max-w-2xl bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5" /> Profile
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Organization name</label>
                <input
                  value={profile.organizationName}
                  onChange={(e) => setProfile({ ...profile, organizationName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <input
                    value={profile.organizationType}
                    onChange={(e) => setProfile({ ...profile, organizationType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact person</label>
                  <input
                    value={profile.contactPerson}
                    onChange={(e) => setProfile({ ...profile, contactPerson: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input value={profile.email} disabled className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  value={profile.phoneNumber}
                  onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                  <input
                    value={profile.district}
                    onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
                  <input
                    value={profile.sector}
                    onChange={(e) => setProfile({ ...profile, sector: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium"
              >
                <Save className="w-4 h-4" /> Save changes
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
