'use client'
import { createClient } from '@supabase/supabase-js';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

// --- CONFIG ---
const SUPABASE_URL = "https://csnjbekgjhqkxjxcqnbr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzbmpiZWtnamhxa3hqeGNxbmJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxNDMyNzMsImV4cCI6MjA4MzcxOTI3M30.GIweg4fa3NnJbcUkZW3Ak_SKjtOLYpcifdiC69O4H5o";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function ReportContent() {
  const searchParams = useSearchParams();
  const address = searchParams.get('id'); // Get address from URL
  const [house, setHouse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHouse() {
      if (!address) return;
      const { data } = await supabase
        .from('houses')
        .select('*')
        .eq('address', address)
        .single();
      setHouse(data);
      setLoading(false);
    }
    fetchHouse();
  }, [address]);

  if (loading) return <div className="p-10 text-center">Generating Dossier...</div>;
  if (!house) return <div className="p-10 text-center text-red-600">Property Not Found</div>;

  // --- ANALYSIS LOGIC ---
  const activeComplaints = house.complaints.filter((c: any) => c.status !== 'Closed');
  const isDistressed = activeComplaints.length > 0;
  
  // Auto-generate an "Investor Sentiment" sentence
  let sentiment = "Stable Asset. No immediate distress signals detected.";
  if (isDistressed) {
      if (house.permits.length === 0) {
          sentiment = "HIGH MOTIVATION SIGNAL: Owner has active violations but no open permits to fix them.";
      } else {
          sentiment = "Active Rehab: Owner is likely fixing violations (permits are open).";
      }
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 font-sans">
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden print:shadow-none">
        
        {/* REPORT HEADER */}
        <div className="bg-slate-900 text-white p-8 border-b-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{house.address}</h1>
              <p className="text-slate-400 mt-1">OFF-MARKET INTELLIGENCE REPORT</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400 uppercase tracking-widest">Risk Score</div>
              <div className={`text-4xl font-black ${isDistressed ? 'text-red-400' : 'text-green-400'}`}>
                {house.risk_score}/100
              </div>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* EXECUTIVE SUMMARY */}
          <section className="mb-10">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">
              Investor Analysis
            </h2>
            <div className={`p-4 rounded-lg border-l-4 ${isDistressed ? 'bg-amber-50 border-amber-500 text-amber-900' : 'bg-green-50 border-green-500 text-green-900'}`}>
              <p className="font-bold text-lg">💡 {sentiment}</p>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            {/* COLUMN 1: DISTRESS SIGNALS */}
            <section>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">
                Distress Signals (Violations)
              </h2>
              {house.complaints.length > 0 ? (
                <div className="space-y-4">
                  {house.complaints.map((c: any, i: number) => (
                    <div key={i} className="flex gap-3">
                      <div className="mt-1 min-w-[4px] bg-red-500 rounded-full h-auto"></div>
                      <div>
                        <div className="font-bold text-slate-800">{c.issue}</div>
                        <div className="text-sm text-slate-500">
                          Opened: {c.date || "Unknown"} • Status: <span className="font-bold">{c.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No code violations on record.</p>
              )}
            </section>

            {/* COLUMN 2: ACTIVITY SIGNALS */}
            <section>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">
                Owner Activity (Permits)
              </h2>
              {house.permits.length > 0 ? (
                <div className="space-y-4">
                  {house.permits.map((p: any, i: number) => (
                    <div key={i} className="bg-slate-50 p-3 rounded border border-slate-100">
                      <div className="font-bold text-sm text-slate-700">{p.type}</div>
                      <div className="text-xs text-slate-500 mt-1">{p.desc}</div>
                      <div className="text-xs text-slate-400 mt-2 text-right">{p.date}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-6 bg-slate-50 rounded border border-dashed border-slate-300">
                  <p className="text-slate-400 text-sm">No recent permits.</p>
                  <p className="text-xs text-slate-400 mt-1">(Property is likely physically stagnant)</p>
                </div>
              )}
            </section>
          </div>

          {/* FINANCIALS PLACEHOLDER (Future Roadmap) */}
          <section className="opacity-50 grayscale select-none mb-10 relative">
             <div className="absolute inset-0 flex items-center justify-center z-10">
                <span className="bg-slate-200 text-slate-600 px-3 py-1 rounded text-xs font-bold">
                    COMING SOON: TAX & LIEN DATA
                </span>
             </div>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">
              Financial Stress Indicators
            </h2>
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded text-center">
                    <div className="text-xs text-slate-400">Tax Status</div>
                    <div className="font-bold text-slate-700">Unknown</div>
                </div>
                 <div className="bg-slate-50 p-4 rounded text-center">
                    <div className="text-xs text-slate-400">Est. Equity</div>
                    <div className="font-bold text-slate-700">--</div>
                </div>
                 <div className="bg-slate-50 p-4 rounded text-center">
                    <div className="text-xs text-slate-400">Liens</div>
                    <div className="font-bold text-slate-700">--</div>
                </div>
            </div>
          </section>

          {/* EXTERNAL LINKS FOOTER */}
          <div className="flex gap-4 border-t pt-8">
             <a 
                href={`https://www.zillow.com/homes/${encodeURIComponent(house.address + " Austin TX")}_rb/`} 
                target="_blank"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-center font-bold hover:bg-blue-700"
              >
                View on Zillow
              </a>
              <a href="/" className="flex-1 bg-gray-200 text-slate-700 py-3 rounded-lg text-center font-bold hover:bg-gray-300">
                ← Back to Dashboard
              </a>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ReportContent />
    </Suspense>
  );
}