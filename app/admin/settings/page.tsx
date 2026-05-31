'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { User, Lock, Save, Bell, Globe } from 'lucide-react';

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState({ name: 'System Admin', email: 'admin@wastenet.rw', phone: '+250 788 000 000' });
  const [password, setPassword] = useState({ current: '', newPwd: '', confirm: '' });
  const [notifications, setNotifications] = useState({ email: true, sms: false, criticalAlerts: true, weeklyReport: true });
  const [system, setSystem] = useState({ timezone: 'Africa/Kigali', language: 'en', autoAssign: true, fillThreshold: 80 });

  const handleProfileSave = (e: React.FormEvent) => { e.preventDefault(); alert('Profile saved successfully!'); };
  const handlePasswordSave = (e: React.FormEvent) => { e.preventDefault(); if (password.newPwd !== password.confirm) return alert('Passwords do not match'); alert('Password updated!'); };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage your account, security, and system preferences</p>
          </div>

          <div className="max-w-2xl grid gap-6">
            {/* Profile */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><User className="w-5 h-5" /> Profile Settings</h2>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label><input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label><input type="text" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition"><Save className="w-4 h-4" /> Save Profile</button>
              </form>
            </div>

            {/* Security */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Lock className="w-5 h-5" /> Security</h2>
              <form onSubmit={handlePasswordSave} className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label><input type="password" value={password.current} onChange={e => setPassword({...password, current: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">New Password</label><input type="password" value={password.newPwd} onChange={e => setPassword({...password, newPwd: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label><input type="password" value={password.confirm} onChange={e => setPassword({...password, confirm: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition"><Save className="w-4 h-4" /> Update Password</button>
              </form>
            </div>

            {/* Notifications */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Bell className="w-5 h-5" /> Notifications</h2>
              <div className="space-y-4">
                {[
                  { key: 'email' as const, label: 'Email Notifications', desc: 'Receive updates via email' },
                  { key: 'sms' as const, label: 'SMS Alerts', desc: 'Receive SMS for urgent issues' },
                  { key: 'criticalAlerts' as const, label: 'Critical Alerts', desc: 'Get notified when bins reach critical fill level' },
                  { key: 'weeklyReport' as const, label: 'Weekly Report', desc: 'Receive weekly summary reports' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div><p className="text-sm font-medium text-gray-900">{item.label}</p><p className="text-xs text-gray-500">{item.desc}</p></div>
                    <button onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))} className={`w-10 h-6 rounded-full transition-colors relative ${notifications[item.key] ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${notifications[item.key] ? 'left-5' : 'left-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* System Config */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Globe className="w-5 h-5" /> System Configuration</h2>
              <div className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                  <select value={system.timezone} onChange={e => setSystem({...system, timezone: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                    <option value="Africa/Kigali">Africa/Kigali (CAT)</option><option value="UTC">UTC</option><option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
                  </select>
                </div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                  <select value={system.language} onChange={e => setSystem({...system, language: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                    <option value="en">English</option><option value="rw">Kinyarwanda</option><option value="fr">French</option>
                  </select>
                </div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Critical Fill Threshold (%)</label>
                  <input type="number" value={system.fillThreshold} onChange={e => setSystem({...system, fillThreshold: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-gray-900">Auto-Assign Companies</p><p className="text-xs text-gray-500">Automatically assign companies when bins reach threshold</p></div>
                  <button onClick={() => setSystem(prev => ({ ...prev, autoAssign: !prev.autoAssign }))} className={`w-10 h-6 rounded-full transition-colors relative ${system.autoAssign ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${system.autoAssign ? 'left-5' : 'left-1'}`} />
                  </button>
                </div>
                <button onClick={() => alert('Settings saved!')} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition"><Save className="w-4 h-4" /> Save Settings</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
