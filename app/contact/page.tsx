'use client';
import { useState } from 'react';
import { Leaf } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ContactAdmin() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call for saving the contact form to the DB
    setStatus('Message sent successfully. Group admin will contact you shortly.');
    setTimeout(() => {
      router.push('/');
    }, 3000);
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
             <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">GreenIQ</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Contact Admin</h1>
        <p className="text-sm text-gray-500 mb-6">Request an account for your sector or company.</p>

        {status && <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl">{status}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
            <input type="text" required
                   value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
            <input type="email" required
                   value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
            <input type="text" required
                   value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                   className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Message / Request</label>
            <textarea required rows={4}
                      value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"></textarea>
          </div>
          <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition">
             Send Message
          </button>
        </form>
        <button onClick={() => router.push('/')} className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-900 block">
           Back to Login
        </button>
      </div>
    </div>
  );
}
