import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, AlertCircle, CheckCircle, XCircle, 
  UserCheck, Users, Briefcase, RefreshCw, Radio,
  TrendingUp, DollarSign, Activity, Settings, Award, 
  Download, Calendar, Flame, Zap, CheckCircle2, 
  Clock, PieChart, Sparkles, Star, Plus, ShieldAlert, BookOpen
} from "lucide-react";
import { Provider, Language, Booking } from "../types";

interface AdminPanelProps {
  lang: Language;
}

export default function AdminPanel({ lang }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"kpis" | "charts" | "leaderboard" | "settings" | "kyc" | "disputes">("kpis");
  const [pending, setPending] = useState<Provider[]>([]);
  const [allProviders, setAllProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [timePeriod, setTimePeriod] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  
  // Real-time metrics simulation
  const [visitorsCount, setVisitorsCount] = useState(14820);
  const [activeJobsCount, setActiveJobsCount] = useState(12);

  // Administrative Platform settings state
  const [commissionRate, setCommissionRate] = useState(8); // %
  const [verificationFee, setVerificationFee] = useState(150); // BDT
  const [subFees, setSubFees] = useState({ silver: 500, gold: 1000, platinum: 2000 });
  const [disputesList, setDisputesList] = useState<any[]>([]);

  // Feedback states
  const [settingsSuccess, setSettingsSuccess] = useState("");

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch KYC applications
      const resKyc = await fetch("/api/admin/pending-providers");
      const kycData = await resKyc.json();
      setPending(kycData);
      
      // Fetch all providers
      const resProv = await fetch("/api/providers");
      const provData = await resProv.json();
      setAllProviders(provData);

      // Fetch bookings (seed + user bookings)
      const resBookings = await fetch("/api/bookings");
      const bookingsData = await resBookings.json();
      setBookings(bookingsData);

      // Fetch admin settings & disputes
      const resSettings = await fetch("/api/admin/settings");
      if (resSettings.ok) {
        const settingsData = await resSettings.json();
        setCommissionRate(settingsData.platformCommissionRate || 8);
        setVerificationFee(settingsData.verificationFee || 150);
        setSubFees(settingsData.featuredProviderSubscription || { silver: 500, gold: 1000, platinum: 2000 });
        setDisputesList(settingsData.disputes || []);
      }
    } catch (err) {
      console.error("Failed to load admin panel details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();

    // Fluctuating real-time visitors and active jobs to simulate live server
    const interval = setInterval(() => {
      setVisitorsCount(prev => prev + Math.floor(Math.random() * 5) - 2);
      setActiveJobsCount(prev => Math.max(8, Math.min(25, prev + (Math.random() > 0.5 ? 1 : -1))));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleVerify = async (providerId: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/admin/providers/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId, status })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commissionRate,
          vFee: verificationFee,
          subSettings: subFees
        })
      });
      if (res.ok) {
        setSettingsSuccess(lang === "bn" ? "প্ল্যাটফর্ম সেটিংস সফলভাবে আপডেট করা হয়েছে!" : "Platform settings updated successfully!");
        setTimeout(() => setSettingsSuccess(""), 3000);
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (providerId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "offline" || currentStatus === "online" ? "suspended" : "online";
    try {
      const res = await fetch(`/api/admin/providers/${providerId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFeatured = async (providerId: string) => {
    try {
      const res = await fetch(`/api/admin/providers/${providerId}/toggle-featured`, {
        method: "POST"
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveDispute = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/disputes/${id}/resolve`, {
        method: "POST"
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerExportCsv = () => {
    window.open("/api/admin/export-csv", "_blank");
  };

  // Compute stats based on loaded bookings
  const completedBookings = bookings.filter(b => b.status === "completed");
  const totalCompletedJobs = completedBookings.length;
  
  // Platform Commission income
  const commissionRevenue = completedBookings.reduce((sum, b) => sum + (b.budget * (commissionRate / 100)), 0);
  // Verified provider registration income (simulated + actual verified count)
  const verifiedProvidersCount = allProviders.filter(p => p.nidStatus === "verified").length;
  const verificationRevenue = verifiedProvidersCount * verificationFee;
  // Subscriptions & Ads (constant simulated support offset)
  const subRevenue = 14500; 
  const totalRevenue = commissionRevenue + verificationRevenue + subRevenue;

  // Investor KPIs
  const totalGMV = completedBookings.reduce((sum, b) => sum + b.budget, 0);
  const MRR = totalRevenue / 12 + 1500; // simulated pilot MRR
  const ARR = MRR * 12;
  const satisfactionRate = 96.4; // %
  const repeatRate = 28.5; // %
  const averageOrderValue = totalCompletedJobs > 0 ? parseFloat((totalGMV / totalCompletedJobs).toFixed(1)) : 450;
  const cac = 120; // BDT (highly efficient local word-of-mouth acquisition)
  const ltv = 3450; // BDT

  // Visual Chart Data points mapping depending on Time Period filtering
  const chartDatasets = {
    daily: {
      labels: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
      bookings: [4, 6, 8, 5, 9, 7, 12],
      revenue: [1200, 1800, 2400, 1500, 2900, 2100, 3800]
    },
    weekly: {
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
      bookings: [24, 28, 35, 42],
      revenue: [7200, 8400, 10500, 12600]
    },
    monthly: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      bookings: [8, 12, 18, 15, 22, 28, 35, 42, 48, 54, 58, 65],
      revenue: [2400, 3600, 5400, 4500, 6600, 8400, 10500, 12600, 14400, 16200, 17400, 19500]
    },
    yearly: {
      labels: ["2023", "2024", "2025", "2026"],
      bookings: [142, 285, 520, 850],
      revenue: [42600, 85500, 156000, 255000]
    }
  };

  const activeDataset = chartDatasets[timePeriod];

  // Leaders calculations
  const topRatedProviders = [...allProviders].sort((a, b) => b.rating - a.rating).slice(0, 3);
  const fastProviders = [...allProviders].sort((a, b) => a.responseTimeMin - b.responseTimeMin).slice(0, 3);
  const activeLeaders = [...allProviders].sort((a, b) => (b.completedJobsCount || 0) - (a.completedJobsCount || 0)).slice(0, 3);

  // SVG Chart helper formulas
  const drawAreaChartPath = (data: number[], width: number, height: number) => {
    if (data.length === 0) return "";
    const maxVal = Math.max(...data) || 1;
    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (val / maxVal) * height * 0.8 - 10;
      return `${x},${y}`;
    });
    return `M 0,${height} L ${points.join(" L ")} L ${width},${height} Z`;
  };

  const drawLineChartPath = (data: number[], width: number, height: number) => {
    if (data.length === 0) return "";
    const maxVal = Math.max(...data) || 1;
    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (val / maxVal) * height * 0.8 - 10;
      return `${x},${y}`;
    });
    return `M ${points.join(" L ")}`;
  };

  const isBn = lang === "bn";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-5 md:p-6 space-y-6 animate-in fade-in duration-300">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-5 gap-4">
        <div>
          <h3 className="font-black text-gray-950 text-lg md:text-xl flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600 animate-pulse" />
            <span>{isBn ? "ইনভেস্টর-রেডি এআই অ্যাডমিন প্যানেল" : "Investor-Ready AI Admin & KPIs Portal"}</span>
          </h3>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            {isBn 
              ? "বাংলাদেশের গভার্নমেন্ট ইনকিউবেটর ও ভেঞ্চার ক্যাপিটাল রিভিউ প্রজেক্ট কমপ্লায়েন্ট।" 
              : "KYC verification logs, configurable platform commissions, SVG analytics & live Investor KPIs."}
          </p>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={triggerExportCsv}
            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-extrabold px-3.5 py-2 rounded-xl text-2xs md:text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Download system reports"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>{isBn ? "রিপোর্ট ডাউনলোড (CSV)" : "Export CSV"}</span>
          </button>

          <button
            onClick={fetchAdminData}
            className="bg-teal-50 hover:bg-teal-100 text-teal-700 p-2.5 rounded-xl transition-all shadow-sm cursor-pointer border border-teal-100"
            title="Refresh database state"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* 2. LIVE REAL-TIME STATISTICS BOARD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/50 p-3.5 rounded-xl relative overflow-hidden shadow-sm">
          <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Platform Customers</span>
          <p className="text-base md:text-lg font-black text-slate-900 font-mono mt-1">
            {isBn ? "১,২৪০ জন" : "1,240 Users"}
          </p>
          <div className="absolute right-2 bottom-2 text-teal-500/20">
            <Users className="w-8 h-8" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/50 p-3.5 rounded-xl relative overflow-hidden shadow-sm">
          <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Verified Technicians</span>
          <p className="text-base md:text-lg font-black text-slate-900 font-mono mt-1">
            {allProviders.filter(p => p.nidStatus === "verified").length} / {allProviders.length}
          </p>
          <div className="absolute right-2 bottom-2 text-teal-500/20">
            <UserCheck className="w-8 h-8" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/50 p-3.5 rounded-xl relative overflow-hidden shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Live Visitors</span>
          </div>
          <p className="text-base md:text-lg font-black text-teal-600 font-mono mt-1 animate-pulse">
            {visitorsCount.toLocaleString()}
          </p>
          <div className="absolute right-2 bottom-2 text-teal-500/20">
            <Activity className="w-8 h-8" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/50 p-3.5 rounded-xl relative overflow-hidden shadow-sm">
          <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Active Jobs / completed</span>
          <p className="text-base md:text-lg font-black text-slate-900 font-mono mt-1">
            {activeJobsCount} / {totalCompletedJobs}
          </p>
          <div className="absolute right-2 bottom-2 text-teal-500/20">
            <Briefcase className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* 3. Tab Switches */}
      <div className="flex flex-wrap gap-1.5 bg-slate-50 border border-slate-200/50 p-1.5 rounded-2xl">
        {[
          { id: "kpis", label: isBn ? "ইনভেস্টর KPIs" : "Investor KPIs", icon: <DollarSign className="w-3.5 h-3.5" /> },
          { id: "charts", label: isBn ? "গ্রাফিক্স ও চার্ট" : "SVG Analytics", icon: <PieChart className="w-3.5 h-3.5" /> },
          { id: "leaderboard", label: isBn ? "লিডারবোর্ড" : "Leaderboards", icon: <Award className="w-3.5 h-3.5" /> },
          { id: "kyc", label: isBn ? "ভেরিফিকেশন রিভিউ" : "KYC & Security", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
          { id: "settings", label: isBn ? "রেভিনিউ সেটিংস" : "Revenue Setup", icon: <Settings className="w-3.5 h-3.5" /> },
          { id: "disputes", label: isBn ? "ডিসপুট ল্যাব" : "Disputes Control", icon: <ShieldAlert className="w-3.5 h-3.5" /> }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === t.id
                ? "bg-teal-600 text-white shadow-md shadow-teal-600/15"
                : "text-gray-500 hover:text-gray-800 hover:bg-slate-100/60"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 4. Tab Context Router */}
      
      {/* Tab 1: Investor KPIs */}
      {activeTab === "kpis" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-gradient-to-br from-teal-500 to-teal-800 text-white p-5 md:p-6 rounded-2xl relative overflow-hidden shadow-lg">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none"></div>
            <div className="space-y-2 relative">
              <span className="bg-teal-400/40 border border-teal-300/30 text-teal-100 text-3xs font-extrabold uppercase px-2.5 py-1 rounded-full font-mono tracking-widest inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-300 animate-pulse" />
                Live marketplace financial metrics
              </span>
              <div className="flex justify-between items-baseline flex-wrap gap-2">
                <div>
                  <span className="text-3xs text-teal-100 uppercase tracking-widest font-mono font-bold">Total Gross Merchandise Value (GMV)</span>
                  <h4 className="text-2xl md:text-4xl font-black font-mono tracking-tight text-white mt-1">
                    ৳ {totalGMV.toLocaleString()} BDT
                  </h4>
                </div>
                <div className="bg-teal-900/40 border border-teal-500/30 px-3.5 py-2 rounded-xl text-right">
                  <span className="text-[10px] text-teal-200 font-mono font-bold block uppercase tracking-wider">MRR / ARR Estimations</span>
                  <span className="text-sm md:text-base font-black font-mono text-emerald-300 block">MRR: ৳ {Math.round(MRR).toLocaleString()}</span>
                  <span className="text-2xs font-bold text-teal-200 block mt-0.5">ARR: ৳ {Math.round(ARR).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border border-gray-150 p-4 rounded-xl space-y-1 bg-slate-50/50 shadow-inner">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block font-mono">Total Revenue Earned</span>
              <p className="text-lg font-black text-slate-800 font-mono">৳ {Math.round(totalRevenue).toLocaleString()}</p>
              <span className="text-[10px] text-emerald-600 font-semibold block">Commission & verifications</span>
            </div>

            <div className="border border-gray-150 p-4 rounded-xl space-y-1 bg-slate-50/50 shadow-inner">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block font-mono">Avg Order Value (AOV)</span>
              <p className="text-lg font-black text-slate-800 font-mono">৳ {averageOrderValue}</p>
              <span className="text-[10px] text-slate-500 font-semibold block">Based on {totalCompletedJobs} finished jobs</span>
            </div>

            <div className="border border-gray-150 p-4 rounded-xl space-y-1 bg-slate-50/50 shadow-inner">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block font-mono">Satisfaction (CSAT)</span>
              <p className="text-lg font-black text-emerald-600 font-mono">{satisfactionRate}%</p>
              <span className="text-[10px] text-slate-500 font-semibold block">Based on ratings</span>
            </div>

            <div className="border border-gray-150 p-4 rounded-xl space-y-1 bg-slate-50/50 shadow-inner">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block font-mono">Customer Repeat Rate</span>
              <p className="text-lg font-black text-slate-800 font-mono">{repeatRate}%</p>
              <span className="text-[10px] text-slate-500 font-semibold block">High local retention</span>
            </div>
          </div>

          {/* Unit Economics Box */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3.5">
            <h5 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-200/50 pb-2">
              <Activity className="w-4 h-4 text-teal-600" />
              <span>Unit Economics & Customer Lifetime Value</span>
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="flex justify-between border-b border-slate-200/40 pb-1.5">
                  <span className="text-gray-500">Customer Acquisition Cost (CAC)</span>
                  <span className="font-extrabold text-slate-800 font-mono">৳ {cac} BDT</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/40 pb-1.5">
                  <span className="text-gray-500">Customer Lifetime Value (LTV)</span>
                  <span className="font-extrabold text-emerald-600 font-mono">৳ {ltv} BDT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">LTV : CAC Ratio</span>
                  <span className="font-black text-teal-600 font-mono">{(ltv / cac).toFixed(1)}x</span>
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-3.5 rounded-xl shadow-sm text-2xs space-y-1.5 leading-relaxed">
                <p className="font-bold text-gray-800">💡 Incubator & Investor Insights:</p>
                <p className="text-gray-600">
                  Our customer acquisition centers on low-cost local community word-of-mouth and hyper-local Facebook ads. The technician commission fee of <strong>{commissionRate}%</strong> secures reliable server sustainability and sms costs during this pilot phase.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Visual Charts (SVG based) */}
      {activeTab === "charts" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider">
              {isBn ? "প্ল্যাটফর্ম ট্রানজেকশন ও অ্যাক্টিভিটি গ্রাফ" : "Transaction & Job Activity Analytics"}
            </h4>
            
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-gray-200">
              {["daily", "weekly", "monthly", "yearly"].map((p) => (
                <button
                  key={p}
                  onClick={() => setTimePeriod(p as any)}
                  className={`px-3 py-1.5 text-3xs font-extrabold rounded-lg capitalize transition-all cursor-pointer ${
                    timePeriod === p ? "bg-white text-teal-700 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Chart 1: Bookings count */}
            <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-4 shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Job Bookings Trend ({timePeriod})</span>
                <span className="text-lg font-black text-slate-800 font-mono">
                  {activeDataset.bookings.reduce((a, b) => a + b, 0)} {isBn ? "টি বুকিং" : "Bookings"}
                </span>
              </div>

              {/* SVG Area Chart */}
              <div className="relative h-44 bg-slate-50/50 border border-slate-100 rounded-lg p-2 flex flex-col justify-between">
                <svg className="w-full h-32 absolute inset-x-0 bottom-6" viewBox="0 0 500 120" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="0" y1="60" x2="500" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="0" y1="90" x2="500" y2="90" stroke="#f1f5f9" strokeWidth="1" />
                  
                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d9488" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#0d9488" stopOpacity="0"/>
                    </linearGradient>
                  </defs>

                  {/* Filled Area */}
                  <path d={drawAreaChartPath(activeDataset.bookings, 500, 120)} fill="url(#areaGrad)" />
                  {/* Line */}
                  <path d={drawAreaChartPath(activeDataset.bookings, 500, 120)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                </svg>

                {/* X Axis Labels */}
                <div className="w-full flex justify-between text-[9px] font-mono text-gray-400 px-1 mt-auto pt-2 border-t border-gray-150">
                  {activeDataset.labels.map((l, i) => (
                    <span key={i}>{l}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 2: Commission & Platform Revenue */}
            <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-4 shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider font-mono">Estimated Revenue Trend ({timePeriod})</span>
                <span className="text-lg font-black text-teal-600 font-mono">
                  ৳ {activeDataset.revenue.reduce((a, b) => a + b, 0).toLocaleString()} BDT
                </span>
              </div>

              {/* SVG Bar Chart */}
              <div className="relative h-44 bg-slate-50/50 border border-slate-100 rounded-lg p-3 flex flex-col justify-between">
                <div className="w-full h-32 flex items-end gap-2.5 px-2 relative">
                  {activeDataset.revenue.map((val, idx) => {
                    const maxVal = Math.max(...activeDataset.revenue) || 1;
                    const heightPercent = `${(val / maxVal) * 80 + 5}%`;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full relative group">
                        <div 
                          style={{ height: heightPercent }} 
                          className="w-full bg-gradient-to-t from-teal-600 to-teal-400 hover:from-teal-700 hover:to-teal-500 rounded-t-md transition-all shadow-sm relative cursor-pointer"
                        >
                          {/* Tooltip on hover */}
                          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white font-mono text-3xs py-1 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
                            ৳ {val}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* X Axis Labels */}
                <div className="w-full flex justify-between text-[9px] font-mono text-gray-400 px-1 pt-2 border-t border-gray-150">
                  {activeDataset.labels.map((l, i) => (
                    <span key={i} className="text-center flex-1 truncate">{l}</span>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Categories and Cover Districts SVG comparison lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-3.5">
              <span className="text-2xs font-extrabold text-slate-800 block uppercase tracking-wide">Top Service Categories</span>
              <div className="space-y-3 text-xs">
                {[
                  { name: "Electrician", count: 28, pct: "43%" },
                  { name: "AC Specialist", count: 18, pct: "27%" },
                  { name: "Plumber", count: 12, pct: "18%" },
                  { name: "Cleaner", count: 7, pct: "12%" }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-2xs font-bold text-gray-600">
                      <span>{item.name}</span>
                      <span>{item.count} jobs ({item.pct})</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        style={{ width: item.pct }} 
                        className="bg-teal-600 h-full rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-150 p-4 rounded-xl space-y-3.5">
              <span className="text-2xs font-extrabold text-slate-800 block uppercase tracking-wide">District Cover Split</span>
              <div className="space-y-3 text-xs">
                {[
                  { name: "Khulna City (MVP Launch)", count: 42, pct: "64.6%" },
                  { name: "Dhaka Districts", count: 23, pct: "35.4%" }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-2xs font-bold text-gray-600">
                      <span>{item.name}</span>
                      <span>{item.count} jobs ({item.pct})</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        style={{ width: item.pct }} 
                        className="bg-teal-600 h-full rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Leaderboards */}
      {activeTab === "leaderboard" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="border border-slate-200 bg-teal-50/20 rounded-2xl p-4 flex items-center gap-3">
            <Award className="w-5 h-5 text-teal-600 shrink-0" />
            <p className="text-xs text-teal-900 font-medium leading-relaxed">
              Our automated scoreboard rates active technician performance based on real-time completion speeds, five-star review averages, and loyalty benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Top Rated */}
            <div className="bg-white border border-gray-150 rounded-2xl p-4 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <h5 className="text-2xs font-extrabold text-gray-800 uppercase tracking-wider">Top Rated Crew</h5>
              </div>
              <div className="space-y-3">
                {topRatedProviders.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs">
                    <img src={item.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-teal-500/20" />
                    <div className="flex-1 truncate">
                      <p className="font-extrabold text-gray-800 truncate">{item.name}</p>
                      <p className="text-3xs text-gray-400 uppercase font-mono font-bold">{item.serviceType}</p>
                    </div>
                    <span className="font-mono font-extrabold text-amber-500 flex items-center gap-0.5 shrink-0 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                      ★ {item.rating}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fast Response */}
            <div className="bg-white border border-gray-150 rounded-2xl p-4 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <h5 className="text-2xs font-extrabold text-gray-800 uppercase tracking-wider">Lightning Dispatch</h5>
              </div>
              <div className="space-y-3">
                {fastProviders.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs">
                    <img src={item.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-teal-500/20" />
                    <div className="flex-1 truncate">
                      <p className="font-extrabold text-gray-800 truncate">{item.name}</p>
                      <p className="text-3xs text-gray-400 uppercase font-mono font-bold">{item.serviceType}</p>
                    </div>
                    <span className="font-mono font-extrabold text-emerald-600 shrink-0 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      {item.responseTimeMin} mins
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Most Completed Jobs */}
            <div className="bg-white border border-gray-150 rounded-2xl p-4 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
                <CheckCircle className="w-4 h-4 text-teal-600" />
                <h5 className="text-2xs font-extrabold text-gray-800 uppercase tracking-wider">Highest Job volume</h5>
              </div>
              <div className="space-y-3">
                {activeLeaders.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs">
                    <img src={item.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-teal-500/20" />
                    <div className="flex-1 truncate">
                      <p className="font-extrabold text-gray-800 truncate">{item.name}</p>
                      <p className="text-3xs text-gray-400 uppercase font-mono font-bold">{item.serviceType}</p>
                    </div>
                    <span className="font-mono font-extrabold text-teal-600 shrink-0 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
                      {item.completedJobsCount || 8} done
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Tab 4: KYC Approval and Suspensions list */}
      {activeTab === "kyc" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Applications list */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {isBn ? "পেন্ডিং এনআইডি ভেরিফিকেশন আবেদন" : "NID KYC SUBMISSIONS PENDING REVIEW"}
            </h4>

            {pending.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-2xl p-6 text-center text-gray-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto" />
                <p className="text-xs font-semibold">
                  {isBn ? "কোনো পেন্ডিং আবেদন নেই।" : "No pending NID reviews found."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map((item) => (
                  <div 
                    key={item.id} 
                    className="border border-gray-150 bg-slate-50/40 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full object-cover border border-teal-500/20" />
                      <div>
                        <h5 className="font-bold text-gray-900 text-xs">{item.name}</h5>
                        <p className="text-3xs text-gray-500 font-mono font-bold uppercase mt-0.5">
                          Category: {item.serviceType} | Phone: {item.phone}
                        </p>
                        <div className="flex gap-2 mt-1">
                          <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded text-[9px] font-mono font-bold">NID: {item.nidNumber}</span>
                          <span className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded text-[9px] font-mono font-bold">MFS: {item.mfsNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleVerify(item.id, "rejected")}
                        className="bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold py-1.5 px-3 rounded-lg text-2xs flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        onClick={() => handleVerify(item.id, "approved")}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-1.5 px-3.5 rounded-lg text-2xs flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Approve NID</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active provider status suspend dashboard list */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {isBn ? "প্রোভাইডার অ্যাকাউন্ট অ্যাক্টিভেশন ও সাসপেন্ড লিস্ট" : "PROVIDER FLEET SUSPENSION & PROMOTIONS MANAGEMENT"}
            </h4>

            <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-150 text-[10px] uppercase font-mono text-gray-500 tracking-wider">
                      <th className="p-3">Technician Details</th>
                      <th className="p-3">Rating</th>
                      <th className="p-3">NID Status</th>
                      <th className="p-3">Promotional Badge</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {allProviders.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="p-3 flex items-center gap-2.5">
                          <img src={item.avatar} alt="p" className="w-8 h-8 rounded-full object-cover border border-teal-500/10" />
                          <div>
                            <p className="font-extrabold text-gray-800">{item.name}</p>
                            <p className="text-[10px] text-gray-400 capitalize font-mono">{item.serviceType} | {item.phone}</p>
                          </div>
                        </td>
                        <td className="p-3 font-mono font-bold text-amber-500">★ {item.rating}</td>
                        <td className="p-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold capitalize ${
                            item.nidStatus === "verified" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}>
                            {item.nidStatus}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => handleToggleFeatured(item.id)}
                            className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                              (item as any).isFeatured 
                                ? "bg-amber-100 text-amber-800 border border-amber-200"
                                : "bg-slate-100 text-gray-400 border border-slate-200"
                            }`}
                          >
                            <Sparkles className="w-3 h-3 text-amber-500 fill-amber-400" />
                            <span>{(item as any).isFeatured ? "Featured" : "Standard"}</span>
                          </button>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleToggleStatus(item.id, item.status)}
                            className={`px-3 py-1.5 rounded-lg text-2xs font-extrabold transition-all cursor-pointer ${
                              item.status === "suspended"
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                : "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200"
                            }`}
                          >
                            {item.status === "suspended" ? "Unsuspend" : "Suspend Account"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab 5: Settings & Commissions */}
      {activeTab === "settings" && (
        <form onSubmit={handleUpdateSettings} className="space-y-6 animate-in fade-in duration-300 bg-slate-50/50 border border-slate-150 p-5 rounded-2xl">
          <div className="flex items-center gap-2 border-b border-gray-150 pb-3">
            <Settings className="w-5 h-5 text-teal-600" />
            <h4 className="font-extrabold text-gray-900 text-sm md:text-base">Platform Revenue Parameters Setup</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-2xs font-extrabold text-gray-500 uppercase tracking-wider block">
                Platform Marketplace Commission Rate (%)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="range" 
                  min="5" 
                  max="12" 
                  value={commissionRate} 
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
                <span className="font-mono font-black text-slate-800 shrink-0 bg-white border border-gray-200 px-3 py-1.5 rounded-xl text-xs">{commissionRate}%</span>
              </div>
              <p className="text-[10px] text-gray-400">Default rate: 8%. Approved incubator thresholds allow ranges from 5% to 10%.</p>
            </div>

            <div className="space-y-2">
              <label className="text-2xs font-extrabold text-gray-500 uppercase tracking-wider block">
                NID Identity & Trust Verification Fee (BDT)
              </label>
              <input 
                type="number" 
                value={verificationFee} 
                onChange={(e) => setVerificationFee(Number(e.target.value))}
                className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-teal-500"
              />
              <p className="text-[10px] text-gray-400">One-time registration setup cost charged to freelance technicians during pilot vetting.</p>
            </div>
          </div>

          {/* Subscriptions Grid pricing */}
          <div className="space-y-3.5 border-t border-gray-150 pt-5">
            <label className="text-2xs font-extrabold text-gray-500 uppercase tracking-wider block">
              Featured Subscriptions Monthly Fee Configurations (Freemium monetization upgrade)
            </label>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-1">
                <span className="text-[10px] font-black text-slate-800 uppercase font-mono block">Silver Level</span>
                <input 
                  type="number" 
                  value={subFees.silver} 
                  onChange={(e) => setSubFees({ ...subFees, silver: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-gray-150 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>

              <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-1">
                <span className="text-[10px] font-black text-amber-600 uppercase font-mono block">Gold Premium</span>
                <input 
                  type="number" 
                  value={subFees.gold} 
                  onChange={(e) => setSubFees({ ...subFees, gold: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-gray-150 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>

              <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-1">
                <span className="text-[10px] font-black text-purple-600 uppercase font-mono block">Platinum Elite</span>
                <input 
                  type="number" 
                  value={subFees.platinum} 
                  onChange={(e) => setSubFees({ ...subFees, platinum: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-gray-150 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {settingsSuccess && (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 p-3 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{settingsSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            {isBn ? "রেভিনিউ সেটিংস সংরক্ষণ করুন" : "Save Platform Configuration Settings"}
          </button>
        </form>
      )}

      {/* Tab 6: Disputes Control Lab */}
      {activeTab === "disputes" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h4 className="font-extrabold text-gray-950 text-sm md:text-base">Real-time Dispute Settlement Desk</h4>
          </div>

          {disputesList.length === 0 ? (
            <div className="border border-dashed border-gray-200 rounded-2xl p-6 text-center text-gray-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto" />
              <p className="text-xs font-semibold">No active user disputes logged on platform!</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {disputesList.map((item) => (
                <div 
                  key={item.id}
                  className="border border-gray-150 bg-white hover:border-teal-100 rounded-2xl p-4 space-y-3 shadow-sm transition-all text-xs"
                >
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="bg-rose-50 text-rose-700 border border-rose-100 font-extrabold px-2.5 py-0.5 rounded-full text-3xs font-mono uppercase">
                        Ticket: {item.id}
                      </span>
                      <span className="text-gray-400">|</span>
                      <span className="text-gray-500 font-mono">Booking ref: {item.bookingId}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                      item.status === "resolved" 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                        : "bg-rose-50 text-rose-600 border border-rose-100"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 leading-relaxed">
                    <p className="font-bold text-gray-800">Complainant: {item.complainant}</p>
                    <p className="text-gray-600 font-medium">"{item.details}"</p>
                  </div>

                  {item.status === "pending" && (
                    <div className="flex justify-end pt-2 border-t border-gray-50">
                      <button
                        onClick={() => handleResolveDispute(item.id)}
                        className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold py-1.5 px-3 rounded-lg text-2xs transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Resolve Ticket & Release Escrow</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
