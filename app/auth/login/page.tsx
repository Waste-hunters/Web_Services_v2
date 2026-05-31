'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import Image from 'next/image';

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
      .then(res => res.blob())
      .then(blob => setVideoUrl(URL.createObjectURL(blob)))
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Demo mode - hardcoded credentials for pitch
      const demoCredentials: Record<string, { role: string; route: string }> = {
        'admin@wastrica.io': { role: 'admin', route: '/admin' },
        'district@wastrica.io': { role: 'district', route: '/district' },
        'company@wastrica.io': { role: 'company', route: '/company' },
        'buyer@wastrica.io': { role: 'buyer', route: '/buyer' },
      };

      if (demoCredentials[email] && password === 'password') {
        const { role, route } = demoCredentials[email];
        localStorage.setItem('wastrica_token', `demo_${role}_token`);
        localStorage.setItem('wastrica_role', role);
        router.push(route);
        return;
      }

      // If not demo credentials, show error
      setError('Invalid credentials. Please use the provided demo accounts.');
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex items-center justify-center" style={{ padding: '30px' }}>
      <div className="w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden flex">

        {/* Left — Form */}
        <div className="w-full md:w-[45%] shrink-0 flex items-center justify-center px-8">
          <div className="w-full max-w-sm">
            {/* Logo */}
            <div className="flex items-center gap-2 mb-8">
              <Image
                src="/logo-green.png"
                alt="Wastrica"
                width={40}
                height={40}
              />
              <span className="text-xl font-bold text-gray-900">Wastrica</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-400 mb-6">Sign in to your portal.</p>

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
          {/* Overlay text */}
          <div className="absolute bottom-8 left-8 right-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
              <p className="text-white font-bold text-lg mb-1">Waste Intelligence Platform</p>
              <p className="text-white/80 text-sm">
                AI-powered waste identification, compliance automation, and real-time waste data for businesses in Rwanda.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
