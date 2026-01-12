'use client'
import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

// --- CONFIG ---
const SUPABASE_URL = "https://csnjbekgjhqkxjxcqnbr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzbmpiZWtnamhxa3hqeGNxbmJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxNDMyNzMsImV4cCI6MjA4MzcxOTI3M30.GIweg4fa3NnJbcUkZW3Ak_SKjtOLYpcifdiC69O4H5o";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Home() {
  const [houses, setHouses] = useState<any[]>([]);
  const [expandedAddress, setExpandedAddress] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHouses() {
      const { data } = await supabase
        .from('houses')
        .select('*')
        .order('risk_score', { ascending: false });
      if (data) setHouses(data);
    }
    fetchHouses();
  }, []);

  const toggleExpand = (addr: string) => {
    setExpandedAddress(expandedAddress === addr ? null : addr);
  };

  const getDaysActive = (dateStr: string) => {
    if (!dateStr) return null;
    const start = new Date(dateStr);
    const now = new Date();
    if (isNaN(start.getTime())) return null;
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 3600 * 24));
  };

  return (
    <main className="min-h-screen bg-gray-50 font-sans">
      {/* NAVBAR */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
             {/* Simple Logo Icon */}
            <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold text-lg">C</div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">CivicScope</h1>
          </div>
          <div className="text-sm text-slate-500">
            Austin, TX Market Intelligence
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Distressed Properties</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {houses.map((house) => {
            const activeComplaints = house.complaints.filter((c: any) => c.status === 'Open' || c.status === 'Active');
            const oldestIssue = activeComplaints.length > 0 ? activeComplaints[0] : null;
            const daysDistressed = oldestIssue ? (getDaysActive(oldestIssue.date) ?? 0) : 0;
            const isExpanded = expandedAddress === house.address;

            return (
              <div 
                key={house.address} 
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                {/* CARD HEADER - LOOKS LIKE A LISTING */}
                <div className="p-5 cursor-pointer" onClick={() => toggleExpand(house.address)}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{house.address}</h3>
                      <p className="text-slate-500 text-sm mt-1">Austin, TX</p>
                    </div>
                    {/* RISK BADGE */}
                    {daysDistressed > 0 ? (
                      <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-100">
                        {daysDistressed} DAYS OPEN
                      </span>
                    ) : (
                       <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                        CLEAN RECORD
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-900">{house.complaints.length}</span> Violations
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-900">{house.permits.length}</span> Permits
                    </div>
                  </div>
                </div>

                {/* EXPANDED DETAILS */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50 p-5">
                    
                    {/* ACTION BUTTONS */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                      
                      {/* NEW: THE REPORT BUTTON */}
                      <a 
                        href={`/report?id=${encodeURIComponent(house.address)}`}
                        className="bg-slate-800 text-white py-2.5 rounded-lg text-center font-semibold text-sm hover:bg-slate-900 transition flex items-center justify-center gap-2"
                      >
                        📄 OPEN FULL DOSSIER
                      </a>

                      <a 
                        href={`https://www.zillow.com/homes/${encodeURIComponent(house.address + " Austin TX")}_rb/`} 
                        target="_blank"
                        className="bg-blue-600 text-white py-2.5 rounded-lg text-center font-semibold text-sm hover:bg-blue-700 transition"
                      >
                        View on Zillow
                      </a>
                      
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(house.address + " Austin TX")}`} 
                        target="_blank"
                        className="bg-white border border-gray-300 text-slate-700 py-2.5 rounded-lg text-center font-semibold text-sm hover:bg-gray-100 transition"
                      >
                        Google Maps
                      </a>
                    </div>

                    {/* VIOLATIONS LIST */}
                    {house.complaints.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Active Violations</h4>
                        <div className="space-y-2">
                          {house.complaints.map((c: any, i: number) => (
                            <div key={i} className="bg-white p-3 rounded border border-gray-200 text-sm">
                              <div className="flex justify-between">
                                <span className="font-medium text-slate-800">{c.issue}</span>
                                <span className="text-slate-400 text-xs">{c.date || "Date Unknown"}</span>
                              </div>
                              <div className="mt-1">
                                <span className={`text-xs px-2 py-0.5 rounded ${c.status === 'Open' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'}`}>
                                  {c.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}