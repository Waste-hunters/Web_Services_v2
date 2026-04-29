'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, Leaf, AlertCircle } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Demo credentials for testing without backend
      if (email === 'district@greeniq.rw' && password === 'password') {
        localStorage.setItem('greeniq_token', 'demo_district_token');
        localStorage.setItem('greeniq_role', 'district');
        router.push('/district');
        return;
      }
      if (email === 'company@greeniq.rw' && password === 'password') {
        localStorage.setItem('greeniq_token', 'demo_company_token');
        localStorage.setItem('greeniq_role', 'company');
        router.push('/company');
        return;
      }

      // Real API login
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/Login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid credentials');
        return;
      }

      // Store token
      localStorage.setItem('greeniq_token', data.token);

      const role = data.user?.userRole;
      localStorage.setItem('greeniq_role', role || 'unknown');

      if (data.user?.isGeneratedPassword) {
        router.push('/auth/change-password');
        return;
      }

      // Route based on user role
      if (role === 'admin') {
        router.push('/admin');
      } else if (role === 'district') {
        router.push('/district');
      } else if (role === 'company') {
        router.push('/company');
      } else {
        // Default routing based on email domain for demo
        if (email.includes('district')) {
          router.push('/district');
        } else {
          router.push('/company');
        }
      }
    } catch {
      setError('Unable to connect to server. Using demo mode — try district@greeniq.rw / password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex items-center justify-center p-3">
      <div className="w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex" style={{ height: 'calc(100vh - 24px)' }}>

        {/* Left — Form */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-xs">
            {/* Logo */}
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">GreenIQ</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-400 mb-6">Sign in to your portal.</p>

            {/* Demo credentials hint */}
            <div className="mb-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <p className="text-xs text-emerald-700 font-medium mb-1">Demo Credentials</p>
              <p className="text-xs text-emerald-600">District: district@greeniq.rw / password</p>
              <p className="text-xs text-emerald-600">Company: company@greeniq.rw / password</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3">
              {/* Email */}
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

              {/* Password */}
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

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between text-xs text-gray-400 px-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded accent-emerald-600" />
                  Remember for 30 days
                </label>
                <button type="button" className="hover:text-emerald-600 transition-colors">
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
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
                ) : 'Log In'}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-5">
              Don&apos;t have an account?{' '}
              <a href="/contact" className="font-semibold text-gray-800 hover:text-emerald-600 transition-colors">
                Contact Admin
              </a>
            </p>
          </div>
        </div>

        {/* Right — Image */}
        <div className="hidden md:block w-[52%] relative m-3 rounded-2xl overflow-hidden">
          <Image
            src="/login-image.png"
            alt="GreenIQ Smart Waste Management"
            fill
            sizes="52vw"
            className="object-cover"
            priority
          />
          {/* Overlay text */}
          <div className="absolute bottom-8 left-8 right-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
              <p className="text-white font-bold text-lg mb-1">Smart Waste Infrastructure</p>
              <p className="text-white/80 text-sm">
                AI-powered smart bins, sector-level analytics, and real-time collection management for a cleaner Rwanda.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
