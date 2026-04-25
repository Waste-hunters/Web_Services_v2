'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function ReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('This Month');
  const [reportType, setReportType] = useState('overview');

  const reports = [
    {
      id: 'RPT-001',
      title: 'Monthly Waste Collection Report',
      type: 'Monthly',
      date: '2026-04-01 to 2026-04-30',
      status: 'completed',
      generatedBy: 'System',
      size: '2.4 MB',
      format: 'PDF'
    },
    {
      id: 'RPT-002',
      title: 'Company Performance Analysis',
      type: 'Quarterly',
      date: '2026-01-01 to 2026-03-31',
      status: 'completed',
      generatedBy: 'Admin',
      size: '5.1 MB',
      format: 'PDF'
    },
    {
      id: 'RPT-003',
      title: 'Regional Waste Distribution',
      type: 'Weekly',
      date: '2026-04-14 to 2026-04-20',
      status: 'completed',
      generatedBy: 'System',
      size: '1.8 MB',
      format: 'Excel'
    },
    {
      id: 'RPT-004',
      title: 'Environmental Impact Assessment',
      type: 'Annual',
      date: '2025-01-01 to 2025-12-31',
      status: 'completed',
      generatedBy: 'Admin',
      size: '12.3 MB',
      format: 'PDF'
    },
    {
      id: 'RPT-005',
      title: 'Collection Efficiency Report',
      type: 'Monthly',
      date: '2026-04-01 to 2026-04-30',
      status: 'generating',
      generatedBy: 'System',
      size: 'N/A',
      format: 'PDF'
    },
  ];

  const metrics = {
    totalWaste: 156.8,
    recycled: 54.9,
    collectionRate: 94.2,
    companies: 5,
    regions: 4,
    bins: 445,
    avgResponseTime: '2.3 hours',
    complaints: 46
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'generating': return 'bg-blue-100 text-blue-700';
      case 'failed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="district" />
      
      <div className="flex-1 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600">Generate and view comprehensive waste management reports</p>
          </div>
          <button className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors font-medium">
            + Generate New Report
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Waste"
            value={`${metrics.totalWaste}t`}
            change="+12.5%"
            positive={false}
            icon="🗑️"
          />
          <StatsCard
            title="Recycled"
            value={`${metrics.recycled}t`}
            change="+8.3%"
            positive={true}
            icon="♻️"
          />
          <StatsCard
            title="Collection Rate"
            value={`${metrics.collectionRate}%`}
            change="+3.1%"
            positive={true}
            icon="✅"
          />
          <StatsCard
            title="Complaints"
            value={metrics.complaints.toString()}
            change="-12"
            positive={true}
            icon="📋"
          />
        </div>

        {/* Report Type Tabs */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setReportType('overview')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                reportType === 'overview' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setReportType('waste')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                reportType === 'waste' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Waste Analysis
            </button>
            <button
              onClick={() => setReportType('companies')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                reportType === 'companies' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Company Performance
            </button>
            <button
              onClick={() => setReportType('environmental')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                reportType === 'environmental' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Environmental
            </button>
          </div>

          {/* Quick Stats for Selected Report Type */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{metrics.regions}</p>
              <p className="text-xs text-gray-600">Regions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{metrics.companies}</p>
              <p className="text-xs text-gray-600">Companies</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{metrics.bins}</p>
              <p className="text-xs text-gray-600">Collection Points</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{metrics.avgResponseTime}</p>
              <p className="text-xs text-gray-600">Avg Response</p>
            </div>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Reports</h2>
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📄</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{report.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span>📅 {report.date}</span>
                      <span>👤 {report.generatedBy}</span>
                      <span>📦 {report.size}</span>
                      <span>📋 {report.format}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                  {report.status === 'completed' && (
                    <button className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm font-medium">
                      Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Custom Report</h3>
            <p className="text-sm text-gray-600 mb-4">Create a custom report with specific metrics and date ranges</p>
            <button className="w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
              Create Custom
            </button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">📅</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Schedule Report</h3>
            <p className="text-sm text-gray-600 mb-4">Set up automatic report generation on a schedule</p>
            <button className="w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
              Schedule
            </button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">📧</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Email Reports</h3>
            <p className="text-sm text-gray-600 mb-4">Send reports directly to stakeholders via email</p>
            <button className="w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
              Configure
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
