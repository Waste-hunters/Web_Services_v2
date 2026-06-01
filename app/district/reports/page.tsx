'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { Calendar, Download, FileText } from 'lucide-react';
import { generateDistrictReport } from '@/lib/api';

export default function ReportsPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    district: 'Kimironko Sector',
    startDate: '',
    endDate: '',
    format: 'json' as 'json' | 'csv'
  });
  const [reportData, setReportData] = useState<any>(null);

  const handleGenerate = async () => {
    if (!formData.startDate || !formData.endDate) {
      alert('Please select both start and end dates');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await generateDistrictReport(token, formData);
      setReportData(result);

      if (formData.format === 'csv') {
        // Trigger CSV download
        const blob = new Blob([JSON.stringify(result)], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `district-report-${formData.startDate}-to-${formData.endDate}.csv`;
        a.click();
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJSON = () => {
    if (!reportData) return;
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `district-report-${formData.startDate}-to-${formData.endDate}.json`;
    a.click();
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Sector Reports</h1>
            <p className="text-sm text-gray-500 mt-0.5">Generate payment & collection reports for payers in your sector</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Report Generator */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900">Generate Report</h2>
                    <p className="text-xs text-gray-500">Select date range and format</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector</label>
                    <input 
                      value={formData.district}
                      onChange={e => setFormData(prev => ({ ...prev, district: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Start Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="date"
                        value={formData.startDate}
                        onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">End Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="date"
                        value={formData.endDate}
                        onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Format</label>
                    <select 
                      value={formData.format}
                      onChange={e => setFormData(prev => ({ ...prev, format: e.target.value as 'json' | 'csv' }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
                    >
                      <option value="json">JSON</option>
                      <option value="csv">CSV</option>
                    </select>
                  </div>

                  <button 
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        Generate Report
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Report Preview */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-gray-900">Report Preview</h2>
                  {reportData && (
                    <button 
                      onClick={handleDownloadJSON}
                      className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium hover:bg-emerald-100"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download JSON
                    </button>
                  )}
                </div>

                {!reportData ? (
                  <div className="py-16 text-center">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">No report generated yet</p>
                    <p className="text-gray-400 text-xs mt-1">Select date range and click Generate Report</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Summary */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">Summary</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500">District</p>
                          <p className="font-semibold text-gray-900">{reportData.district}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-500">Period</p>
                          <p className="font-semibold text-gray-900 text-xs">
                            {reportData.period?.startDate} to {reportData.period?.endDate}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    {reportData.summary && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Statistics</h3>
                        <div className="grid grid-cols-3 gap-3">
                          {Object.entries(reportData.summary).map(([key, value]) => (
                            <div key={key} className="bg-emerald-50 rounded-lg p-3 text-center">
                              <p className="text-lg font-bold text-emerald-700">{String(value)}</p>
                              <p className="text-xs text-emerald-600 capitalize">{key.replace(/_/g, ' ')}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Collections */}
                    {reportData.collections && reportData.collections.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Collections ({reportData.collections.length})</h3>
                        <div className="max-h-64 overflow-y-auto border border-gray-100 rounded-lg">
                          <table className="w-full text-xs">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left font-semibold text-gray-600">Sector</th>
                                <th className="px-3 py-2 text-left font-semibold text-gray-600">Status</th>
                                <th className="px-3 py-2 text-left font-semibold text-gray-600">Weight</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              {reportData.collections.slice(0, 10).map((col: any, idx: number) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                  <td className="px-3 py-2 text-gray-700">{col.sector || 'N/A'}</td>
                                  <td className="px-3 py-2 text-gray-600">{col.status || 'N/A'}</td>
                                  <td className="px-3 py-2 text-gray-600">{col.weight || 'N/A'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Raw JSON */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">Raw Data</h3>
                      <div className="bg-gray-900 rounded-lg p-4 max-h-64 overflow-auto">
                        <pre className="text-xs text-emerald-400 font-mono">
                          {JSON.stringify(reportData, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
