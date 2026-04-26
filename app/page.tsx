'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'district@gmail.com') router.push('/district');
    else if (email === 'company@gmail.com') router.push('/company');
    else if (email === 'org@gmail.com') router.push('/organization');
    else alert('Invalid credentials.');
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex items-center justify-center p-3">

      {/* White card — fills screen with small gap */}
      <div className="w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex" style={{ height: 'calc(100vh - 24px)' }}>

        {/* Left — Form, centered tightly */}
        <div className="flex-1 flex items-center justify-center">
          {/* Compact form box — fixed width, no stretching */}
          <div className="w-full max-w-xs">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-400 mb-6">Please enter your details.</p>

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
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-gray-50 placeholder-gray-300"
                  style={{ borderRadius: '20px' }}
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
                  className="w-full pl-11 pr-11 py-2.5 border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-gray-50 placeholder-gray-300"
                  style={{ borderRadius: '20px' }}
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
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
                style={{ borderRadius: '20px' }}
              >
                Log In
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-5">
              Don&apos;t have an account?{' '}
              <a href="#" className="font-semibold text-gray-800 hover:text-emerald-600 transition-colors">
                Sign Up
              </a>
            </p>
          </div>
        </div>

        {/* Right — Image */}
        <div className="hidden md:block w-[52%] relative m-3 rounded-2xl overflow-hidden">
          <Image
            src="/login-image.png"
            alt="GreenIQ"
            fill
            sizes="52vw"
            className="object-cover"
            priority
          />
        </div>

      </div>
    </div>
  );
}
