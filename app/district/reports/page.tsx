'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { FileText, Calendar, Mail, Download } from 'lucide-react';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('overview');

  const reports = [
    { id: 'RPT-001', title: 'Monthly Waste Collection Report', type: 'Monthly', date: '2026-04-01 to 2026-04-30', status: 'completed', generatedBy: 'System', size: '2.4 MB', format: 'PDF' },
    { id: 'RPT-002', title: 'Company Performance Analysis', type: 'Quarterly', date: '2026-01-01 to 2026-03-31', status: 'completed', generatedBy: 'Admin', size: '5.1 MB', format: 'PDF' },
    { id: 'RPT-003', title: 'Regional Waste Distribution', type: 'Weekly', date: '2026-04-14 to 2026-04-20', status: 'completed', generatedBy: 'System', size: '1.8 MB', format: 'Excel' },
    { id: 'RPT-004', title: 'Environmental Impact Assessment', type: 'Annual', date: '2025-01-01 to 2025-12-31', status: 'completed', generatedBy: 'Admin', size: '12.3 MB', format: 'PDF' },
    { id: 'RPT-005', title: 'Collection Efficiency Report', type: 'Monthly', date: '2026-04-01 to 2026-04-30', status: 'generating', generatedBy: 'System', size: 'N/A', format: 'PDF' },
  ];

  const metrics = { totalWaste: 156.8, recycled: 54.9, collectionRate: 94.2, complaints: 46, regions: 4, companies: 5, bins: 445, avgResponseTime: '2.3 hours' };

  const statusStyle = (status: string) => {
    if (status === 'completed') return 'bg-emerald-50 text-emerald-700';
    if (status === 'generating') return 'bg-blue-50 text-blue-700';
    return 'bg-red-50 text-red-700';
  };

  const reportTabs = ['overview', 'waste', 'companies', 'environmental'];

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-sm text-gray-500 mt-0.5">Generate and view comprehensive waste management reports</p>
          </div>
          <button className="px-4 py-2 bg-[#0d2b1e] text-white rounded-lg hover:bg-[#1a3d2b] transition-colors text-sm font-medium">
            Generate New Report
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Waste" value={`${metrics.totalWaste}t`} change="+12.5%" positive={false} />
          <StatsCard title="Recycled" value={`${metrics.recycled}t`} change="+8.3%" positive={true} />
          <StatsCard title="Collection Rate" value={`${metrics.collectionRate}%`} change="+3.1%" positive={true} />
          <StatsCard title="Complaints" value={metrics.complaints.toString()} change="-12" positive={true} />
        </div>

        {/* Report type tabs + quick stats */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
          <div className="flex gap-2 mb-4 flex-wrap">
            {reportTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setReportType(tab)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  reportType === tab ? 'bg-[#0d2b1e] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab === 'waste' ? 'Waste Analysis' : tab === 'companies' ? 'Company Performance' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            {[
              { label: 'Regions', value: metrics.regions },
              { label: 'Companies', value: metrics.companies },
              { label: 'Collection Points', value: metrics.bins },
              { label: 'Avg Response', value: metrics.avgResponseTime },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <p className="text-xl font-bold text-gray-900">{item.value}</p>
                <p className="text-xs text-gray-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent reports */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Reports</h2>
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-emerald-200 hover:bg-gray-50 transition-all"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-gray-900 truncate">{report.title}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5 flex-wrap">
                      <span>{report.date}</span>
                      <span>{report.generatedBy}</span>
                      <span>{report.size}</span>
                      <span>{report.format}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(report.status)}`}>
                    {report.status}
                  </span>
                  {report.status === 'completed' && (
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: FileText, title: 'Custom Report', desc: 'Create a custom report with specific metrics and date ranges', action: 'Create Custom', bg: 'bg-blue-50', iconColor: 'text-blue-600' },
            { icon: Calendar, title: 'Schedule Report', desc: 'Set up automatic report generation on a schedule', action: 'Schedule', bg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
            { icon: Mail, title: 'Email Reports', desc: 'Send reports directly to stakeholders via email', action: 'Configure', bg: 'bg-gray-100', iconColor: 'text-gray-600' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className={`w-10 h-10 ${item.bg} rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${item.iconColor}`} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">{item.title}</h3>
                <p className="text-xs text-gray-500 mb-4">{item.desc}</p>
                <button className="w-full py-2 px-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                  {item.action}
                </button>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
