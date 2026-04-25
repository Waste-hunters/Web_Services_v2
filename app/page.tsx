'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Leaf, ArrowRight, Building2, Truck, Shield } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'district@gmail.com') router.push('/district');
    else if (email === 'company@gmail.com') router.push('/company');
    else if (email === 'org@gmail.com') router.push('/organization');
    else alert('Invalid credentials. Please use the dummy accounts below.');
  };

  const setDummyAccount = (accountEmail: string) => {
    setEmail(accountEmail);
    setPassword('12345678');
  };

  return (
    <div className="min-h-screen flex text-slate-900 bg-white">
      {/* Left Pane - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-emerald-950 overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-emerald-500" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-500/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-emerald-500/30">
            <Leaf className="w-6 h-6 text-emerald-400" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">GreenIQ</span>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <h1 className="text-5xl font-bold text-white leading-tight">
            Smart Waste Logistics Management.
          </h1>
          <p className="text-emerald-100 text-lg leading-relaxed">
            Monitor fill levels, optimize collection routes, and manage resources efficiently with our comprehensive district and company dashboards.
          </p>
        </div>

        <div className="relative z-10 text-emerald-400 text-sm font-medium">
          Hult Prize Nationals - Rwanda 2026
        </div>
      </div>

      {/* Right Pane - Login */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Leaf className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="text-2xl font-bold tracking-tight">GreenIQ</span>
          </div>

          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2">Welcome back</h2>
            <p className="text-slate-500">Sign in to access your dashboard.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-slate-50/50"
                  placeholder="name@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-slate-50/50"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 group"
            >
              Sign In
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="relative pt-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm font-medium">
              <span className="bg-white px-4 text-slate-400">Or use demo accounts</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button onClick={() => setDummyAccount('district@gmail.com')} className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 fade-in transition-all text-left">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">District Admin</p>
                <p className="text-xs text-slate-500">district@gmail.com</p>
              </div>
            </button>
            <button onClick={() => setDummyAccount('company@gmail.com')} className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Waste Company</p>
                <p className="text-xs text-slate-500">company@gmail.com</p>
              </div>
            </button>
            <button onClick={() => setDummyAccount('org@gmail.com')} className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-violet-500 hover:bg-violet-50 transition-all text-left">
              <div className="w-10 h-10 bg-violet-100 text-violet-600 rounded-lg flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Organization</p>
                <p className="text-xs text-slate-500">org@gmail.com</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
