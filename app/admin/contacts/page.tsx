'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AlertTriangle, CheckCircle2, Clock, Mail, Search, X } from 'lucide-react';
import { getAllContacts, type Contact } from '@/lib/api';

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [page] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAllContacts(token, {
        status: filterStatus !== 'all' ? filterStatus : undefined,
        priority: filterPriority !== 'all' ? filterPriority : undefined,
        page,
        limit: 20
      });

      setContacts(result.contacts);
      setTotal(result.total);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority, page]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchContacts();
    });
    return () => {
      active = false;
    };
  }, [fetchContacts]);

  const filtered = contacts.filter(c => {
    const s = searchTerm.toLowerCase();
    return c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || c.subject.toLowerCase().includes(s);
  });

  const statusStyle = (status: string) => {
    const map: Record<string, string> = {
      'pending': 'bg-yellow-50 text-yellow-700',
      'in_progress': 'bg-blue-50 text-blue-700',
      'resolved': 'bg-emerald-50 text-emerald-700',
      'closed': 'bg-gray-100 text-gray-500'
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  const priorityStyle = (priority: string) => {
    const map: Record<string, string> = {
      'low': 'bg-gray-100 text-gray-600',
      'medium': 'bg-blue-50 text-blue-700',
      'high': 'bg-rose-50 text-rose-700',
      'urgent': 'bg-rose-100 text-rose-800'
    };
    return map[priority] || 'bg-gray-100 text-gray-600';
  };

  const pendingCount = contacts.filter(c => c.status === 'pending').length;
  const resolvedCount = contacts.filter(c => c.status === 'resolved').length;
  const highPriorityCount = contacts.filter(c => c.priority === 'high' || c.priority === 'urgent').length;

  return (
    <div className="space-y-6">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage and respond to user inquiries</p>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Total Messages"
              value={loading ? '...' : total.toString()}
              icon={Mail}
              trendValue="+5"
              trendPeriod="recent"
            />
            <AdminStatCard
              label="Pending"
              value={loading ? '...' : pendingCount.toString()}
              icon={Clock}
              sublabel="Awaiting reply"
            />
            <AdminStatCard
              label="Resolved"
              value={loading ? '...' : resolvedCount.toString()}
              icon={CheckCircle2}
              sublabel="Completed threads"
            />
            <AdminStatCard
              label="High Priority"
              value={loading ? '...' : highPriorityCount.toString()}
              icon={AlertTriangle}
              sublabel="Urgent follow-up"
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by name, email, or subject..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    {['Contact', 'Subject', 'Role', 'Priority', 'Status', 'Date', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-white/95 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-gray-400">Loading contacts...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-gray-400">No contacts found</td></tr>
                  ) : filtered.map(contact => (
                    <tr key={contact._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{contact.name}</p>
                          <p className="text-xs text-gray-500">{contact.email}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-gray-700 max-w-xs truncate">{contact.subject}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 capitalize">
                          {contact.userRole || 'User'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${priorityStyle(contact.priority)}`}>
                          {contact.priority}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(contact.status)}`}>
                          {contact.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <button onClick={() => { setSelectedContact(contact); setShowDetailModal(true); }} className="text-[#01402E] hover:text-[#012F22] text-sm font-medium">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {showDetailModal && selectedContact && (
            <ContactDetailModal contact={selectedContact} onClose={() => setShowDetailModal(false)} onUpdate={fetchContacts} />
          )}

    </div>
  );
}

function ContactDetailModal({ contact, onClose, onUpdate }: { contact: Contact; onClose: () => void; onUpdate: () => void }) {
  const statusStyle = (status: string) => {
    const map: Record<string, string> = {
      'pending': 'bg-yellow-50 text-yellow-700',
      'in_progress': 'bg-blue-50 text-blue-700',
      'resolved': 'bg-emerald-50 text-emerald-700',
      'closed': 'bg-gray-100 text-gray-500'
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  const priorityStyle = (priority: string) => {
    const map: Record<string, string> = {
      'low': 'bg-gray-100 text-gray-600',
      'medium': 'bg-blue-50 text-blue-700',
      'high': 'bg-rose-50 text-rose-700',
      'urgent': 'bg-rose-100 text-rose-800'
    };
    return map[priority] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Contact Message Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">Message ID</p>
              <p className="text-lg font-bold text-gray-900">{contact._id.slice(-8).toUpperCase()}</p>
            </div>
            <div className="flex gap-2">
              <span className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize ${priorityStyle(contact.priority)}`}>
                {contact.priority}
              </span>
              <span className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize ${statusStyle(contact.status)}`}>
                {contact.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Name</p>
              <p className="font-semibold text-gray-900">{contact.name}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="font-semibold text-gray-900">{contact.email}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">User Role</p>
              <p className="font-semibold text-gray-900 capitalize">{contact.userRole || 'User'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Date Submitted</p>
              <p className="font-semibold text-gray-900">{new Date(contact.createdAt).toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-2">Subject</p>
            <p className="font-semibold text-gray-900">{contact.subject}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-2">Message</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{contact.message}</p>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
              Close
            </button>
            <button className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
              Mark as Resolved
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
