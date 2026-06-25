'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import Image from 'next/image';

function tryRegisteredOrganizationLogin(
  email: string,
  password: string
): { organization: Record<string, unknown> } | null {
  if (typeof window === 'undefined') return null;
  const orgs: Array<Record<string, unknown> & { email: string; password: string }> = JSON.parse(
    localStorage.getItem('wastrica_registered_orgs') || '[]'
  );
  const match = orgs.find((o) => o.email === email && o.password === password);
  if (!match) return null;
  const organization = {
    _id: match._id,
    organizationName: match.organizationName,
    organizationType: match.organizationType,
    email: match.email,
    phoneNumber: match.phoneNumber,
    contactPerson: match.contactPerson,
    location: {
      district: match.district,
      sector: match.sector,
      address: match.address,
    },
    devicesCount: 0,
    isVerified: false,
    registeredAt: new Date().toISOString(),
  };
  localStorage.setItem('wastrica_org_profile', JSON.stringify(organization));
  return { organization };
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    fetch('/login-video.mp4')
      .then((res) => res.blob())
      .then((blob) => setVideoUrl(URL.createObjectURL(blob)))
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const demoCredentials: Record<string, { role: string; route: string }> = {
        'admin@wastrica.io': { role: 'admin', route: '/admin' },
        'district@wastrica.io': { role: 'district', route: '/district' },
        'sector@wastrica.io': { role: 'district', route: '/district' },
        'coped@wastrica.io': { role: 'company', route: '/company' },
        'buyer@wastrica.io': { role: 'buyer', route: '/buyer' },
        'serenahotel@wastrica.io': { role: 'organization', route: '/organization' },
        'dev@wastrica.io': { role: 'developer', route: '/developer' },
      };

      if (demoCredentials[email] && password === 'password') {
        const { role, route } = demoCredentials[email];
        localStorage.setItem('wastrica_token', `demo_${role}_token`);
        localStorage.setItem('wastrica_role', role);
        if (role === 'organization') {
          localStorage.setItem(
            'wastrica_org_profile',
            JSON.stringify({
              _id: 'org_demo_hotel',
              organizationName: 'Serena Hotel Kigali',
              organizationType: 'Hotel',
              email: 'serenahotel@wastrica.io',
              phoneNumber: '+250 788 555 005',
              contactPerson: 'Marie Uwase',
              location: { district: 'Kigali', sector: 'Kiyovu', address: 'KN 3 Ave' },
              devicesCount: 3,
              isVerified: true,
              registeredAt: '2025-04-01',
            })
          );
        }
        router.push(route);
        return;
      }

      const registered = tryRegisteredOrganizationLogin(email, password);
      if (registered) {
        localStorage.setItem('wastrica_token', 'demo_organization_token');
        localStorage.setItem('wastrica_role', 'organization');
        router.push('/organization');
        return;
      }

      setError('Invalid credentials. Try demo accounts or register your organization.');
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const demoCredentials: Record<string, { role: string; route: string }> = {
        'admin@wastrica.io': { role: 'admin', route: '/admin' },
        'district@wastrica.io': { role: 'district', route: '/district' },
        'coped@wastrica.io': { role: 'company', route: '/company' },
        'buyer@wastrica.io': { role: 'buyer', route: '/buyer' },
        'serenahotel@wastrica.io': { role: 'organization', route: '/organization' },
        'dev@wastrica.io': { role: 'developer', route: '/developer' },
      };

      if (demoCredentials[demoEmail]) {
        const { role, route } = demoCredentials[demoEmail];
        localStorage.setItem('wastrica_token', `demo_${role}_token`);
        localStorage.setItem('wastrica_role', role);
        if (role === 'organization') {
          localStorage.setItem(
            'wastrica_org_profile',
            JSON.stringify({
              _id: 'org_demo_hotel',
              organizationName: 'Serena Hotel Kigali',
              organizationType: 'Hotel',
              email: 'serenahotel@wastrica.io',
              phoneNumber: '+250 788 555 005',
              contactPerson: 'Marie Uwase',
              location: { district: 'Kigali', sector: 'Kiyovu', address: 'KN 3 Ave' },
              devicesCount: 3,
              isVerified: true,
              registeredAt: '2025-04-01',
            })
          );
        }
        router.push(route);
        return;
      }
    } catch {
      setError('Demo Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex items-center justify-center" style={{ padding: '30px' }}>
      <div className="w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden flex">
        <div className="w-full md:w-[45%] shrink-0 flex items-center justify-center px-8 overflow-y-auto py-6">
          <div className="w-full max-w-sm">
            <div className="flex items-center gap-2 mb-4">
              <Image src="/logo_main.png" alt="Wastrica" width={40} height={40} />
              <span className="text-xl font-bold text-gray-900">Wastrica</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-400 mb-4">Sign in to your portal.</p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-gray-50 placeholder-gray-300 rounded-2xl"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full pl-11 pr-11 py-2.5 border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-gray-50 placeholder-gray-300 rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 px-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded accent-emerald-600" />
                  Remember for 30 days
                </label>
                <button type="button" className="hover:text-emerald-600 transition-colors">
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors rounded-2xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Log In'
                )}
              </button>
            </form>

            {/* Showcase Quick Access Panel */}
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-gray-150 shadow-inner">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                <span>✨</span> Showcase Quick Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@wastrica.io')}
                  className="px-2.5 py-1.5 bg-white border border-gray-100 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 hover:text-emerald-700 rounded-xl text-left text-xs font-semibold transition-all flex flex-col justify-between cursor-pointer"
                >
                  <span className="text-[9px] text-gray-400 font-bold block uppercase">Admin</span>
                  <span>System Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('district@wastrica.io')}
                  className="px-2.5 py-1.5 bg-white border border-gray-100 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 hover:text-emerald-700 rounded-xl text-left text-xs font-semibold transition-all flex flex-col justify-between cursor-pointer"
                >
                  <span className="text-[9px] text-gray-400 font-bold block uppercase">District</span>
                  <span>Sector Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('coped@wastrica.io')}
                  className="px-2.5 py-1.5 bg-white border border-gray-100 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 hover:text-emerald-700 rounded-xl text-left text-xs font-semibold transition-all flex flex-col justify-between cursor-pointer"
                >
                  <span className="text-[9px] text-gray-400 font-bold block uppercase">Company</span>
                  <span>Waste Company</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('buyer@wastrica.io')}
                  className="px-2.5 py-1.5 bg-white border border-gray-100 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 hover:text-emerald-700 rounded-xl text-left text-xs font-semibold transition-all flex flex-col justify-between cursor-pointer"
                >
                  <span className="text-[9px] text-gray-400 font-bold block uppercase">Buyer</span>
                  <span>Waste Buyer</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('serenahotel@wastrica.io')}
                  className="col-span-2 px-2.5 py-1.5 bg-white border border-gray-100 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 hover:text-emerald-700 rounded-xl text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 font-bold block uppercase font-black">Generator Organization</span>
                    <span>Serena Hotel Kigali</span>
                  </div>
                  <span className="text-emerald-500 text-[10px] font-bold">Try me!</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('dev@wastrica.io')}
                  className="col-span-2 px-2.5 py-1.5 bg-black border border-emerald-900 hover:border-emerald-500 hover:bg-emerald-950/30 text-white hover:text-emerald-400 rounded-xl text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="text-[9px] text-emerald-500 font-bold block uppercase font-black">AI & Core Systems</span>
                    <span>Developer Dashboard</span>
                  </div>
                  <span className="text-emerald-400 text-[10px] font-bold">New!</span>
                </button>
              </div>
            </div>

            <div className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <p className="text-xs font-semibold text-emerald-800 mb-2">
                Organization?
              </p>
              <Link
                href="/auth/register"
                className="block w-full text-center py-2.5 bg-white border-2 border-emerald-600 text-emerald-700 text-sm font-bold rounded-xl hover:bg-emerald-600 hover:text-white transition-colors"
              >
                Register your organization
              </Link>
            </div>

            <p className="text-center text-xs text-gray-400 mt-5">
              Other portals?{' '}
              <a href="/contact" className="font-semibold text-gray-800 hover:text-emerald-600">
                Contact us
              </a>
            </p>
          </div>
        </div>

        <div className="hidden md:block flex-1 relative m-3 rounded-2xl overflow-hidden">
          {videoUrl && (
            <video
              src={videoUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute bottom-8 left-8 right-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
              <p className="text-white font-bold text-lg mb-1">Waste Intelligence Platform</p>
              <p className="text-white/80 text-sm">
                Track waste you generate, sell it on the marketplace, and automate REMA compliance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
