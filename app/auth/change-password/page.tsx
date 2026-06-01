'use client';
import { useState } from 'react';
import { Leaf, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ChangePassword() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('wastrica_token');
      const role = localStorage.getItem('wastrica_role');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      const response = await fetch(`${apiUrl}/create-new-password`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to update password');
        return;
      }

      // Password changed successfully. Route to correct dashboard
      if (role === 'admin') router.push('/admin');
      else if (role === 'district') router.push('/district');
      else if (role === 'company') router.push('/company');
      else if (role === 'buyer') router.push('/buyer');
      else if (role === 'organization') router.push('/organization');
      else router.push('/'); // Fallback
      
    } catch {
      setError('Network error updating password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex items-center justify-center p-3">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col p-8">
        
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">Wastrica</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Change your password</h1>
        <p className="text-sm text-gray-500 mb-6">Since this is your first time signing in with an auto-generated password, please create a new permanent password.</p>

        {error && (
            <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2">
            <p className="text-xs text-red-600">{error}</p>
            </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password" minLength={8}
                className="w-full pl-11 pr-4 py-2.5 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 rounded-xl"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
                type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password" minLength={8}
                className="w-full pl-11 pr-4 py-2.5 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 rounded-xl"
            />
          </div>

          <button type="submit" disabled={loading} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>

      </div>
    </div>
  );
}
