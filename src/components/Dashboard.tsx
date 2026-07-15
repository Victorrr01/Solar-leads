import React, { useState, useEffect } from 'react';
import { Lead } from '../types';
import { Shield, Download, Trash2, X, Lock, Database, Sparkles, FileSpreadsheet, Users, MapPin, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Dashboard({ isOpen, onClose }: DashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadLeads();
    }
  }, [isOpen]);

  const loadLeads = () => {
    const saved = localStorage.getItem('solar_quote_leads');
    if (saved) {
      try {
        setLeads(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse leads', e);
      }
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.toLowerCase() === 'admin' || passcode === '2026' || passcode === '') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid passcode. Hint: Leave empty or enter "admin"');
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to permanently delete all collected leads?')) {
      localStorage.removeItem('solar_quote_leads');
      setLeads([]);
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) return;

    const headers = [
      'ID',
      'Timestamp',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Zip Code',
      'City',
      'State',
      'Utility',
      'Monthly Bill ($)',
      'Shade Level',
      'Owns Home',
      'Home Type',
      'TCPA Consent Given',
      'Consent Text',
    ];

    const rows = leads.map((lead) => [
      lead.id,
      lead.timestamp,
      lead.firstName,
      lead.lastName,
      lead.email,
      lead.phone,
      lead.zipCode,
      lead.city,
      lead.state,
      lead.utilityProvider,
      lead.monthlyBill,
      lead.shadeLevel,
      lead.ownsHome ? 'Yes' : 'No',
      lead.homeType,
      lead.tcpaConsented ? 'Yes' : 'No',
      `"${lead.tcpaConsentText.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `solar_leads_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const calculateStats = () => {
    if (leads.length === 0) return { count: 0, avgBill: 0, totalSavings: 0, homeOwnerPct: 0 };
    const count = leads.length;
    const avgBill = Math.round(leads.reduce((acc, l) => acc + l.monthlyBill, 0) / count);
    const homeOwnerPct = Math.round((leads.filter((l) => l.ownsHome).length / count) * 100);
    // Rough estimate of total 20-yr savings generated
    const totalSavings = leads.reduce((acc, l) => {
      // Simulate simple 20yr savings based on bill
      return acc + (l.monthlyBill * 12 * 20 * 0.65);
    }, 0);

    return {
      count,
      avgBill,
      totalSavings: Math.round(totalSavings),
      homeOwnerPct,
    };
  };

  const stats = calculateStats();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-6xl h-[85vh] bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-slate-100 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-800/80 shadow-slate-950/50"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-850 px-6 py-5 bg-slate-950/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-yellow-500 rounded-xl text-slate-950 shadow-md shadow-amber-500/10">
              <Database className="w-5 h-5 font-black" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-display font-black tracking-tight text-white leading-none">
                SolarQuote<span className="text-amber-400">Direct</span> Admin Leads
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Lead Capture & TCPA Audit Hub</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800/80 rounded-xl transition-colors text-slate-400 hover:text-white cursor-pointer border border-transparent hover:border-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900/40">
          {!isAuthenticated ? (
            /* Auth screen */
            <div className="max-w-md mx-auto mt-16 text-center space-y-6">
              <div className="inline-flex p-4.5 bg-slate-950 rounded-2xl border border-slate-800/80 shadow-inner">
                <Shield className="w-8 h-8 text-amber-500 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-display font-black text-white">Secure Administrative Portal</h3>
                <p className="text-xs md:text-sm text-slate-400 mt-2 leading-relaxed">
                  Enter your administrative passcode to view real-time solar customer leads and TCPA regulatory compliance logs.
                </p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4 pt-2">
                <div className="relative">
                  <Lock className="absolute left-4 top-4.5 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    placeholder="Enter passcode (Leave blank to demo)"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl py-3.5 pl-11 pr-4 text-slate-200 placeholder:text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/10 transition-all duration-200"
                    autoFocus
                  />
                </div>
                {error && <p className="text-xs text-red-400 font-bold tracking-wide">{error}</p>}
                
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-105 active:scale-99 text-slate-950 font-display font-black tracking-wide py-4 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  Access Lead Database
                </button>
              </form>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                ⚡ Demo mode: No passcode required. Just click the button.
              </p>
            </div>
          ) : (
            /* Authenticated screen */
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-950 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4 shadow-sm shadow-black/20">
                  <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
                    <Users className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Total Leads</p>
                    <p className="text-xl md:text-2xl font-display font-black text-white mt-0.5">{stats.count}</p>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4 shadow-sm shadow-black/20">
                  <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                    <DollarSign className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Avg. Current Bill</p>
                    <p className="text-xl md:text-2xl font-display font-black text-white mt-0.5">${stats.avgBill}/mo</p>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4 shadow-sm shadow-black/20">
                  <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
                    <Sparkles className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Projected Savings</p>
                    <p className="text-xl md:text-2xl font-display font-black text-white mt-0.5">${stats.totalSavings.toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4 shadow-sm shadow-black/20">
                  <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                    <MapPin className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Homeowner Ratio</p>
                    <p className="text-xl md:text-2xl font-display font-black text-white mt-0.5">{stats.homeOwnerPct}%</p>
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-950/80 border border-slate-800/80 p-4.5 rounded-2xl">
                <div className="flex items-center gap-3">
                  <h4 className="text-sm font-bold text-white font-display">Collected Prospect Leads</h4>
                  <span className="bg-slate-800 text-[10px] font-bold text-slate-300 px-2.5 py-1 rounded-full border border-slate-700/80">
                    {leads.length} records
                  </span>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={handleExportCSV}
                    disabled={leads.length === 0}
                    className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-xs shadow-xs"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    Export CSV
                  </button>
                  <button
                    onClick={handleClearAll}
                    disabled={leads.length === 0}
                    className="flex-1 sm:flex-none border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed font-display font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-xs"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                  </button>
                </div>
              </div>

              {/* Leads Table */}
              <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden shadow-inner">
                {leads.length === 0 ? (
                  <div className="p-16 text-center text-slate-500 space-y-4">
                    <Database className="w-12 h-12 mx-auto text-slate-800 animate-pulse" />
                    <div>
                      <p className="font-bold text-slate-400 text-base font-display">No Leads Collected Yet</p>
                      <p className="text-xs text-slate-600 mt-1.5 max-w-sm mx-auto leading-relaxed">
                        Fill out the solar quote lead generation form on the homepage. Submissions will appear here instantly!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900 border-b border-slate-800/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">
                          <th className="px-5 py-4">Date & Prospect</th>
                          <th className="px-5 py-4">Contact Details</th>
                          <th className="px-5 py-4">Location & Utility</th>
                          <th className="px-5 py-4">Financials</th>
                          <th className="px-5 py-4">Home & Roof</th>
                          <th className="px-5 py-4 text-center">TCPA Consent Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-xs text-slate-300">
                        {leads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-900/40 transition-colors duration-150">
                            <td className="px-5 py-4">
                              <div className="font-display font-bold text-white text-sm">
                                {lead.firstName} {lead.lastName}
                              </div>
                              <div className="text-[10px] font-mono text-slate-500 mt-1">
                                {new Date(lead.timestamp).toLocaleString()}
                              </div>
                            </td>
                            <td className="px-5 py-4 space-y-1">
                              <div className="font-mono text-xs text-slate-200">{lead.email}</div>
                              <div className="font-mono font-bold text-xs text-amber-400">{lead.phone}</div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-display font-bold text-slate-100">
                                {lead.city}, {lead.state} <span className="font-mono text-[10px] text-slate-400">({lead.zipCode})</span>
                              </div>
                              <div className="text-[11px] text-slate-400 mt-1 truncate max-w-[180px]" title={lead.utilityProvider}>
                                {lead.utilityProvider}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-display font-black text-sm text-emerald-400">${lead.monthlyBill}/mo</div>
                              <div className="text-[10px] font-mono text-slate-500 mt-1">
                                Est. ${Math.round(lead.monthlyBill * 12).toLocaleString()}/yr
                              </div>
                            </td>
                            <td className="px-5 py-4 space-y-1 text-[11px]">
                              <div>
                                Status: <span className={`font-bold ${lead.ownsHome ? 'text-emerald-400' : 'text-amber-500'}`}>
                                  {lead.ownsHome ? 'Homeowner' : 'Renter'}
                                </span>
                              </div>
                              <div className="capitalize text-slate-400 font-medium">
                                Type: {lead.homeType}
                              </div>
                              <div>
                                Sun: <span className="font-bold text-amber-400 capitalize">{lead.shadeLevel}</span>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-center">
                              <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                <Shield className="w-3.5 h-3.5" />
                                CONSENTED
                              </span>
                              <div className="text-[10px] text-slate-500 mt-1.5 max-w-[150px] mx-auto truncate" title={lead.tcpaConsentText}>
                                Explicit Checkbox Agreed
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                 )}
               </div>
             </div>
           )}
         </div>
       </motion.div>
     </div>
  );
}
