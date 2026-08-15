import React, { useState } from "react";
import { 
  DollarSign, TrendingUp, ShieldCheck, Award, Flame, Users, 
  Layers, HelpCircle, HardDrive, MessageSquare, MapPin, 
  Check, ArrowRight, Zap, RefreshCw, BarChart3, Building
} from "lucide-react";
import { Language } from "../types";

interface MonetizationDashboardProps {
  lang: Language;
}

export default function MonetizationDashboard({ lang }: MonetizationDashboardProps) {
  // Calculator states for the Hosting & Sustainability model
  const [activeProviders, setActiveProviders] = useState(150);
  const [monthlyJobs, setMonthlyJobs] = useState(1200);
  const [avgOrderValue, setAvgOrderValue] = useState(450);
  
  // Conversion percentages
  const [verificationRate, setVerificationRate] = useState(65); // % of new providers paying BDT 150 one-time
  const [featuredRate, setFeaturedRate] = useState(15);      // % of providers paying BDT 300/mo for featured lists
  const [subscriptionRate, setSubscriptionRate] = useState(10);  // % of providers buying Silver/Gold/Platinum (Freemium model)

  // Subscriptions weighted averages
  // Silver: 150, Gold: 350, Platinum: 750 BDT
  const avgSubscriptionPrice = 280; 

  // One-time verification fee: BDT 150
  const verificationFee = 150;
  // Featured Listing monthly fee: BDT 300
  const featuredFee = 300;

  // Let's compute jobs categories for dynamic graded commission
  // Assuming: 50% small jobs (5%), 35% medium jobs (8%), 15% large jobs (10%)
  const totalGMV = monthlyJobs * avgOrderValue;
  
  const smallJobsGMV = totalGMV * 0.50;
  const mediumJobsGMV = totalGMV * 0.35;
  const largeJobsGMV = totalGMV * 0.15;

  const commissionRevenue = 
    (smallJobsGMV * 0.05) + 
    (mediumJobsGMV * 0.08) + 
    (largeJobsGMV * 0.10);

  // New provider registrations per month (approx 15% of active fleet growth)
  const monthlyNewProviders = Math.max(5, Math.round(activeProviders * 0.15));
  const verificationRevenue = monthlyNewProviders * (verificationRate / 100) * verificationFee;

  // Featured listing revenue
  const featuredRevenue = activeProviders * (featuredRate / 100) * featuredFee;

  // Subscription revenue
  const subscriptionRevenue = activeProviders * (subscriptionRate / 100) * avgSubscriptionPrice;

  // Total Platform Revenue
  const totalPlatformRevenue = commissionRevenue + verificationRevenue + featuredRevenue + subscriptionRevenue;

  // Hosting & Server Sustainability Costs (Calculated based on Active Providers & Customers)
  // Scaled linearly and in tiers
  const hostingCost = 1500 + (activeProviders * 4); // Base cloud run + volume scaling
  const firebaseDatabaseCost = 1200 + (monthlyJobs * 0.8); // Writes & Reads
  const smsGatewayCost = monthlyJobs * 2.5 * 2; // 2 SMS per job (Dispatch + Completion) @ 2.5 BDT/SMS
  const mapsApiCost = monthlyJobs * 3.5; // Barikoi or Google Maps API routing calls
  const pushNotificationCost = 450; // Push subscription cost
  const operationalSupportCost = 4000 + (activeProviders * 12); // Call center / local helpline agents

  const totalPlatformCost = hostingCost + firebaseDatabaseCost + smsGatewayCost + mapsApiCost + pushNotificationCost + operationalSupportCost;
  const netSurplus = totalPlatformRevenue - totalPlatformCost;

  // Presets based on pilot phases
  const handleLoadPhase = (phase: number) => {
    if (phase === 1) {
      setActiveProviders(100);
      setMonthlyJobs(800);
      setAvgOrderValue(400);
      setVerificationRate(80); // In early phases, Trust-building is key, so verification rate is higher
      setFeaturedRate(10);
      setSubscriptionRate(5);  // Very low subscription rate to ensure high growth
    } else if (phase === 2) {
      setActiveProviders(1000);
      setMonthlyJobs(9000);
      setAvgOrderValue(450);
      setVerificationRate(70);
      setFeaturedRate(20);
      setSubscriptionRate(15);
    } else if (phase === 3) {
      setActiveProviders(10000);
      setMonthlyJobs(110000);
      setAvgOrderValue(550);
      setVerificationRate(60);
      setFeaturedRate(25);
      setSubscriptionRate(22);
    }
  };

  const isBn = lang === "bn";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 text-emerald-700 p-3 rounded-2xl">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-lg md:text-xl">
                {isBn ? "রেভিনিউ মডেল ও ইনভেস্টর ড্যাশবোর্ড" : "Revenue Architecture & Investor KPIs"}
              </h3>
              <p className="text-xs text-gray-500 font-mono mt-0.5">
                {isBn 
                  ? "বাংলাদেশি স্টার্টআপ ইকোসিস্টেমের জন্য টেকসই ও লাভজনক প্রবৃদ্ধি মডেল" 
                  : "A sustainable monetization engine crafted for the Bangladeshi freelance marketplace"
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500 text-white text-3xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono animate-pulse">
              {isBn ? "আইডিইএ প্রজেক্ট রেডি" : "iDEA Project Compliant"}
            </span>
          </div>
        </div>

        {/* Bangladeshi Market Survival Quote */}
        <div className="mt-4 bg-emerald-50/50 border border-emerald-100/70 rounded-xl p-4">
          <h5 className="text-2xs font-extrabold text-emerald-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>{isBn ? "বাংলাদেশ মার্কেট সারভাইভাল মন্ত্র" : "Bangladesh Market Survival Blueprint"}</span>
          </h5>
          <p className="text-xs text-emerald-900 leading-relaxed font-medium">
            {isBn 
              ? "শুরুতেই সব টেকনিশিয়ানকে মান্থলি সাবস্ক্রিপশন কিনতে বাধ্য করলে প্ল্যাটফর্ম বড় হবে না। বাংলাদেশে প্রথম ১-২ বছর আমাদের প্রধান শক্তি হবে— ভেরিফিকেশন ফি (Trust), ফিচার্ড লিস্টিং (Visibility) এবং সফল কাজের উপর কমিশন (Pay-per-value)। সাবস্ক্রিপশন আসবে পরে!" 
              : "Forcing monthly subscriptions on local technicians early kills growth. In Bangladesh, 80-90% of providers will only pay when they get real jobs. Our initial monetization centers on Verification Fees (Trust), Featured Area Listings, and graded commissions on completed jobs."
            }
          </p>
        </div>
      </div>

      {/* 2. Interactive Sustainability & Server Cost Calculator */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 md:p-6 space-y-6">
        <div>
          <h4 className="font-extrabold text-gray-900 text-sm md:text-base flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600" />
            <span>{isBn ? "১. লাইভ প্ল্যাটফর্ম ক্যাশ-ফ্লো ক্যালকুলেটর" : "1. Live Cash-Flow & Hosting Sustainability Simulator"}</span>
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            {isBn 
              ? "স্লাইডারগুলো ঘুরিয়ে পরিবর্তন করুন এবং দেখুন প্ল্যাটফর্ম সার্ভার খরচ, এসএমএস গেটওয়ে, এবং কাস্টমার সাপোর্ট মিটিয়ে লাভজনক হতে পারছে কিনা।"
              : "Drag the sliders to simulate live pilot growth metrics and observe real-time platform unit economics."
            }
          </p>
        </div>

        {/* Preset stage triggers */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1.5 rounded-xl border border-gray-100">
          <button 
            onClick={() => handleLoadPhase(1)} 
            className="py-2 text-3xs md:text-2xs font-bold rounded-lg transition-all bg-white shadow text-slate-800 border border-gray-100 hover:bg-slate-50"
          >
            🚀 {isBn ? "পাইলট ১ (১০০ প্রোভাইডার)" : "Phase 1: Pilot (100 Prov)"}
          </button>
          <button 
            onClick={() => handleLoadPhase(2)} 
            className="py-2 text-3xs md:text-2xs font-bold rounded-lg transition-all bg-white shadow text-slate-800 border border-gray-100 hover:bg-slate-50"
          >
            🔥 {isBn ? "প্রবৃদ্ধি ২ (১,০০০ প্রোভাইডার)" : "Phase 2: Scale (1k Prov)"}
          </button>
          <button 
            onClick={() => handleLoadPhase(3)} 
            className="py-2 text-3xs md:text-2xs font-bold rounded-lg transition-all bg-white shadow text-slate-800 border border-gray-100 hover:bg-slate-50"
          >
            👑 {isBn ? "ম্যাসিভ ৩ (১০,০০০ প্রোভাইডার)" : "Phase 3: Hyper (10k Prov)"}
          </button>
        </div>

        {/* Inputs section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          
          {/* Left Column inputs */}
          <div className="space-y-4">
            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "অনলাইন টেকনিশিয়ান সংখ্যা" : "Active Service Fleet"}</span>
                <span className="font-mono text-teal-600">{activeProviders} {isBn ? "জন" : "Providers"}</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="15000" 
                step="10"
                value={activeProviders} 
                onChange={(e) => setActiveProviders(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block font-mono">Min: 10 | Max: 15,000</span>
            </div>

            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "মাসে সম্পন্ন কাজের সংখ্যা (অর্ডার)" : "Completed Monthly Bookings"}</span>
                <span className="font-mono text-teal-600">{monthlyJobs} {isBn ? "টি" : "Jobs"}</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="200000" 
                step="50"
                value={monthlyJobs} 
                onChange={(e) => setMonthlyJobs(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block font-mono">Min: 50 | Max: 200,000</span>
            </div>

            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "গড় কাজের মূল্য (টাকা)" : "Average Order Value"}</span>
                <span className="font-mono text-teal-600">৳ {avgOrderValue}</span>
              </div>
              <input 
                type="range" 
                min="200" 
                max="2500" 
                step="25"
                value={avgOrderValue} 
                onChange={(e) => setAvgOrderValue(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block font-mono">Min: ৳ ২০০ | Max: ৳ ২,৫০০</span>
            </div>
          </div>

          {/* Right Column inputs */}
          <div className="space-y-4">
            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "ভেরিফিকেশন ফি প্রদানের হার (৳১৫০)" : "NID/Trust Verification Rate"}</span>
                <span className="font-mono text-teal-600">{verificationRate}%</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="100" 
                value={verificationRate} 
                onChange={(e) => setVerificationRate(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block leading-normal">
                {isBn ? "নতুন ভেরিফাইড টেকনিশিয়ানদের এককালীন এনআইডি ও ফেস রিভিউ ফি" : "% of new providers opting for BDT 150 one-time physical review badge"}
              </span>
            </div>

            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "ফিচার্ড লিস্টিং নেওয়ার হার (৳৩০০/মাস)" : "Featured Listing Conversion"}</span>
                <span className="font-mono text-teal-600">{featuredRate}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="50" 
                value={featuredRate} 
                onChange={(e) => setFeaturedRate(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block leading-normal">
                {isBn ? "% প্রোভাইডার যারা এলাকায় নিজের প্রচার বাড়াতে মাসিক ফি দিবেন" : "% of providers paying BDT 300 to stand out in specific search areas"}
              </span>
            </div>

            <div className="bg-slate-50/50 p-3.5 rounded-xl border border-gray-100 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{isBn ? "মান্থলি সাবস্ক্রিপশন কনভার্সন" : "Premium Subscription Conversion"}</span>
                <span className="font-mono text-teal-600">{subscriptionRate}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="50" 
                value={subscriptionRate} 
                onChange={(e) => setSubscriptionRate(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <span className="text-3xs text-gray-400 block leading-normal">
                {isBn ? "শুরুতে কম থাকবে (৫%-১০%) যা অত্যন্ত বাস্তবসম্মত" : "% of fleet subscribing to Silver/Gold/Platinum (Weighted: BDT 280/mo)"}
              </span>
            </div>
          </div>

        </div>

        {/* Live Calculation Output Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-3.5 border-t border-gray-100">
          
          {/* Gross Merchandise Value */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
            <span className="text-3xs text-gray-400 block uppercase tracking-wider mb-0.5">
              {isBn ? "মোট কাজের লেনেদেন (GMV)" : "Gross Merchandise Value"}
            </span>
            <span className="text-xl md:text-2xl font-black text-slate-800 font-mono">
              ৳ {totalGMV.toLocaleString()}
            </span>
            <span className="text-3xs text-gray-500 block mt-1.5">
              {isBn ? `${monthlyJobs} টি কাজের লেনদেন` : `${monthlyJobs} total trades processed`}
            </span>
          </div>

          {/* Breakdown of Platform Revenues */}
          <div className="bg-teal-50/40 border border-teal-100 rounded-2xl p-4 space-y-2">
            <span className="text-3xs text-teal-600 block uppercase font-extrabold tracking-wider text-center">
              {isBn ? "প্ল্যাটফর্মের মোট মাসিক আয়" : "Platform Monthly Revenues"}
            </span>
            
            <div className="text-2xs font-medium text-slate-600 space-y-1">
              <div className="flex justify-between">
                <span>• {isBn ? "কাজ কমিশন (৫%-১০%)" : "Graded Commissions"}:</span>
                <span className="font-mono font-bold">৳ {Math.round(commissionRevenue).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>• {isBn ? "এককালীন ভেরিফিকেশন ফি" : "One-time Verifications"}:</span>
                <span className="font-mono font-bold">৳ {Math.round(verificationRevenue).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>• {isBn ? "ফিচার্ড লিস্টিং ফি" : "Featured Listings"}:</span>
                <span className="font-mono font-bold">৳ {Math.round(featuredRevenue).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>• {isBn ? "প্রিমিয়াম সাবস্ক্রিপশন" : "Freemium Subscriptions"}:</span>
                <span className="font-mono font-bold">৳ {Math.round(subscriptionRevenue).toLocaleString()}</span>
              </div>
            </div>

            <div className="border-t border-teal-200/60 pt-1.5 flex justify-between items-center text-xs font-bold text-teal-800">
              <span>{isBn ? "মোট রেভিনিউ" : "Total Revenue"}:</span>
              <span className="font-mono text-sm">৳ {Math.round(totalPlatformRevenue).toLocaleString()}</span>
            </div>
          </div>

          {/* Hosting & Server Sustainability Net */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between space-y-3.5">
            <div className="space-y-1">
              <span className="text-3xs text-gray-400 block uppercase tracking-wider text-center">
                {isBn ? "হোস্টিং ও অপারেশনাল খরচ" : "Hosting & Operational Costs"}
              </span>
              <div className="text-3xs text-gray-600 font-mono space-y-0.5">
                <div className="flex justify-between">
                  <span>Cloud Run & Node Hosting:</span>
                  <span>৳ {Math.round(hostingCost).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Firebase DB Reads/Writes:</span>
                  <span>৳ {Math.round(firebaseDatabaseCost).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>bKash SMS Gateways:</span>
                  <span>৳ {Math.round(smsGatewayCost).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Routing Maps / Helpdesk:</span>
                  <span>৳ {Math.round(mapsApiCost + operationalSupportCost).toLocaleString()}</span>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-1 flex justify-between text-2xs font-bold text-slate-700">
                <span>Total Costs:</span>
                <span>৳ {Math.round(totalPlatformCost).toLocaleString()}</span>
              </div>
            </div>

            {/* Net Profits status */}
            <div className={`p-2.5 rounded-xl text-center text-xs font-extrabold flex items-center justify-center gap-1.5 ${
              netSurplus >= 0 
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                : "bg-rose-100 text-rose-800 border border-rose-200"
            }`}>
              <span className="text-base">
                {netSurplus >= 0 ? "✅" : "⚠️"}
              </span>
              <div className="text-left leading-tight">
                <span className="block text-[9px] uppercase font-bold tracking-wider">
                  {netSurplus >= 0 ? (isBn ? "প্ল্যাটফর্ম উদ্বৃত্ত (লাভ)" : "NET MONTHLY SURPLUS") : (isBn ? "ঘাটতি (ইনভেস্টমেন্ট প্রয়োজন)" : "NET MONTHLY DEFICIT")}
                </span>
                <span className="font-mono text-sm font-black">
                  ৳ {Math.round(netSurplus).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 3. Freemium Pricing Table */}
      <div className="space-y-4">
        <div className="text-center md:text-left">
          <h4 className="font-extrabold text-gray-900 text-sm md:text-base flex items-center justify-center md:justify-start gap-2">
            <Layers className="w-5 h-5 text-teal-600" />
            <span>{isBn ? "২. প্রোভাইডার ফ্রিমিয়াম সাবস্ক্রিপশন প্ল্যান" : "2. Provider Freemium Subscription Tiers"}</span>
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            {isBn 
              ? "প্রোভাইডারদের জন্য সম্পূর্ণ ঐচ্ছিক। কোনো টেকনিশিয়ানকে শুরুতে জোর করা হয় না।" 
              : "Entirely optional for service professionals. Keeping registration friction low to prioritize fleet growth."
            }
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* FREE PLAN */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-3">
              <span className="text-3xs bg-slate-100 text-slate-700 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                {isBn ? "ফ্রি প্ল্যান" : "FREE PLAN"}
              </span>
              <div>
                <span className="text-xl md:text-2xl font-black text-slate-800 font-mono">৳ ০</span>
                <span className="text-3xs text-gray-400 block mt-0.5">{isBn ? "সারাজীবন ফ্রি" : "Forever Free"}</span>
              </div>
              <ul className="text-3xs md:text-2xs space-y-1.5 text-gray-600 font-medium">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "পাবলিক প্রোফাইল লিস্টিং" : "Basic Public Profile"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "প্রতি মাসে ৫ টি ফ্রি লিড" : "Receive up to 5 Leads/mo"}</span>
                </li>
                <li className="flex items-center gap-1.5 text-gray-400 line-through">
                  <span>{isBn ? "ভেরিফাইড ব্যাজ প্রোফাইল" : "Verified Badge Priority"}</span>
                </li>
                <li className="flex items-center gap-1.5 text-gray-400 line-through">
                  <span>{isBn ? "হোমপেজ ফিচার্ড লিস্টিং" : "Homepage Placement"}</span>
                </li>
              </ul>
            </div>
            <button className="w-full mt-5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-3xs py-2 rounded-xl transition-all uppercase tracking-wider">
              {isBn ? "ডিফল্ট সচল" : "Active by Default"}
            </button>
          </div>

          {/* SILVER PLAN */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-3">
              <span className="text-3xs bg-teal-100 text-teal-800 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                {isBn ? "সিলভার প্ল্যান" : "SILVER PLAN"}
              </span>
              <div>
                <span className="text-xl md:text-2xl font-black text-slate-800 font-mono">৳ ১৫০</span>
                <span className="text-3xs text-gray-400 block mt-0.5">/ {isBn ? "মাস" : "month"}</span>
              </div>
              <ul className="text-3xs md:text-2xs space-y-1.5 text-gray-600 font-medium">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "উন্নত সার্চ ভিজিবিলিটি" : "Enhanced Search Rank"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "প্রতি মাসে ২০ টি কাস্টমার লিড" : "Receive 20 Leads/mo"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "ভেরিফিকেশন ব্যাজ প্রায়োরিটি" : "Verified Badge priority"}</span>
                </li>
                <li className="flex items-center gap-1.5 text-gray-400 line-through">
                  <span>{isBn ? "এজেন্ট ড্যাশবোর্ড এক্সেস" : "Agency Dashboard Access"}</span>
                </li>
              </ul>
            </div>
            <button className="w-full mt-5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-3xs py-2 rounded-xl transition-all uppercase tracking-wider shadow-sm">
              {isBn ? "সাবস্ক্রাইব করুন" : "Subscribe Now"}
            </button>
          </div>

          {/* GOLD PLAN */}
          <div className="bg-teal-50/50 border-2 border-teal-500 rounded-2xl p-5 shadow-lg flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-teal-500 text-white p-1 text-[8px] font-bold uppercase tracking-wider rounded-bl">
              {isBn ? "সেরা ভ্যালু" : "BEST VALUE"}
            </div>
            <div className="space-y-3">
              <span className="text-3xs bg-teal-600 text-white font-extrabold px-2 py-0.5 rounded uppercase tracking-wider font-mono flex items-center gap-1 self-start w-max">
                <Zap className="w-3 h-3 text-amber-300 fill-current" />
                <span>{isBn ? "গোল্ড প্ল্যান" : "GOLD PLAN"}</span>
              </span>
              <div>
                <span className="text-xl md:text-2xl font-black text-teal-950 font-mono">৳ ৩৫০</span>
                <span className="text-3xs text-teal-700 block mt-0.5">/ {isBn ? "মাস" : "month"}</span>
              </div>
              <ul className="text-3xs md:text-2xs space-y-1.5 text-slate-800 font-semibold">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{isBn ? "সার্চ রেজাল্টসের সবার উপরে স্থান" : "Top Search Rank Placement"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{isBn ? "আনলিমিটেড কাস্টমার লিড" : "Unlimited Direct Leads"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{isBn ? "হোমপেজ ফিচার্ড লিস্টিং" : "Featured Listings Option"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{isBn ? "অগ্রাধিকার লাইভ নোটিফিকেশন" : "Priority Push Notifications"}</span>
                </li>
              </ul>
            </div>
            <button className="w-full mt-5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-3xs py-2.5 rounded-xl transition-all uppercase tracking-wider shadow-md">
              {isBn ? "গোল্ড মেম্বারশিপ" : "Go Gold Member"}
            </button>
          </div>

          {/* PLATINUM PLAN */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-3">
              <span className="text-3xs bg-indigo-100 text-indigo-800 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                {isBn ? "প্লাটিনাম (এজেন্সি)" : "PLATINUM PLAN"}
              </span>
              <div>
                <span className="text-xl md:text-2xl font-black text-slate-800 font-mono">৳ ৭৫০</span>
                <span className="text-3xs text-gray-400 block mt-0.5">/ {isBn ? "মাস" : "month"}</span>
              </div>
              <ul className="text-3xs md:text-2xs space-y-1.5 text-gray-600 font-medium">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "হোমপেজ ও ক্যাটাগরি ব্যানার" : "Homepage Showcase Banner"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "এজেন্ট টিম ম্যানেজমেন্ট" : "Manage 10+ Staff Fleet"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "উন্নত টিম অ্যানালিটিক্স" : "Advanced Team Analytics"}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{isBn ? "২৪/৭ ভিআইপি সাপোর্ট হেল্পলাইন" : "24/7 Priority Support Desk"}</span>
                </li>
              </ul>
            </div>
            <button className="w-full mt-5 bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-3xs py-2 rounded-xl transition-all uppercase tracking-wider">
              {isBn ? "এজেন্সি এক্টিভ" : "Activate Agency"}
            </button>
          </div>

        </div>
      </div>

      {/* 4. Graded Commission & One-Time Verification Revenue Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Graded Commission */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-2.5">
            <DollarSign className="w-5 h-5 text-teal-600" />
            <h5 className="font-extrabold text-gray-900 text-xs md:text-sm uppercase tracking-wider">
              {isBn ? "৩. কাজের সাইজ ভিত্তিক গ্রেডেড কমিশন" : "3. Graded Transaction Commissions"}
            </h5>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            {isBn 
              ? "কাজের মোট বাজেট অনুযায়ী কমিশন কাটা হবে। ছোট কাজে প্রোভাইডারদের উপর চাপ কমাতে কম কমিশন নেওয়া হয়।" 
              : "We charge commissions on successful transactions. Graded pricing ensures smaller neighborhood tasks remain highly lucrative for local handymen."
            }
          </p>

          <div className="space-y-2.5">
            <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span>{isBn ? "ছোট কাজ (< ৳৫০০)" : "Small Jobs (< BDT 500)"}</span>
              </div>
              <span className="font-mono text-teal-600 bg-teal-50 px-2 py-0.5 rounded font-bold">৫% কমিশন (5%)</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                <span>{isBn ? "মাঝারি কাজ (৳৫০০ - ৳১৫০০)" : "Medium Jobs (BDT 500 - 1500)"}</span>
              </div>
              <span className="font-mono text-teal-600 bg-teal-50 px-2 py-0.5 rounded font-bold">৮% কমিশন (8%)</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                <span>{isBn ? "বড়/শিল্প কাজ (> ৳১৫০০)" : "Large/Industrial Jobs (> BDT 1500)"}</span>
              </div>
              <span className="font-mono text-teal-600 bg-teal-50 px-2 py-0.5 rounded font-bold">১০% কমিশন (10%)</span>
            </div>
          </div>
        </div>

        {/* Verification & Featured Fees */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <h5 className="font-extrabold text-gray-900 text-xs md:text-sm uppercase tracking-wider">
              {isBn ? "৪. ভেরিফিকেশন ও লোকাল বিজ্ঞাপন ফি" : "4. Verification & Area Ad Campaigns"}
            </h5>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            {isBn 
              ? "ভেরিফাইড ব্যাজের জন্য এককালীন ফি এবং নির্দিষ্ট মহল্লায় নিজের কাস্টমার লিড বাড়াতে লোকাল বিজ্ঞাপন ফি।" 
              : "One-time setup and physical routing overhead costs are recovered through verified badging and specialized geo-targeted ads."
            }
          </p>

          <div className="space-y-2.5 text-2xs md:text-xs">
            <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{isBn ? "এনআইডি ও সেলফি ভেরিফিকেশন ফি" : "NID & Biometric verification"}</p>
                <span className="text-3xs text-gray-400">{isBn ? "এককালীন ফিজিক্যাল ও ডিজিটাল রিভিও" : "One-time manual check"}</span>
              </div>
              <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">৳ ১৫০ (এককালীন)</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{isBn ? "হোমপেজ ও ক্যাটাগরি টপ পজিশন" : "Category Top Position Ads"}</p>
                <span className="text-3xs text-gray-400">{isBn ? "সাতদিনের জন্য কাস্টমার সার্চের প্রথমে" : "Featured first for 7 days"}</span>
              </div>
              <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">৳ ২০০ / ৭ দিন</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{isBn ? "নির্দিষ্ট মহল্লা / মোড়ে ব্যানার অ্যাড" : "Local Area Featured Spot"}</p>
                <span className="text-3xs text-gray-400">{isBn ? "পছন্দের এলাকায় সবার আগে কল পাবেন" : "Priority match inside neighborhood"}</span>
              </div>
              <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">৳ ৩০০ / মাস</span>
            </div>
          </div>
        </div>

      </div>

      {/* 5. Trust, Escrow & Fraud prevention pipelines */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6 shadow-lg space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h4 className="font-extrabold text-gray-900 text-sm md:text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>{isBn ? "৫. ট্রাস্ট ও নিরাপদ লেনদেন প্রক্রিয়া (MFS Escrow & Refund)" : "5. Multi-Party Trust, Escrow & Refund Architecture"}</span>
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            {isBn 
              ? "ক্যাশ-অন-সার্ভিস এবং মোবাইল ব্যাংকিংয়ের মাধ্যমে ফ্রড প্রতিরোধে কাস্টমার ও টেকনিশিয়ানের জন্য চমৎকার সমাধান।" 
              : "Our transparent operational workflows eliminate payment risk and protect both customers and non-tech-savvy technicians."
            }
          </p>
        </div>

        {/* Visual Pipeline cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
          
          <div className="bg-slate-50/50 p-3 rounded-xl border border-gray-100 space-y-1">
            <span className="bg-teal-600 text-white w-5 h-5 rounded-full font-mono font-bold text-2xs flex items-center justify-center mx-auto mb-1">১</span>
            <h6 className="font-bold text-gray-800 text-3xs uppercase tracking-wider">{isBn ? "তাত্ক্ষণিক বুকিং" : "1. Request Match"}</h6>
            <p className="text-[10px] text-gray-500 leading-snug">
              {isBn ? "কাস্টমার সম্পূর্ণ ফ্রিতে সেরা টেকনিশিয়ানের সাথে ম্যাচ হয়।" : "Customer requests service. Matches with best nearby specialist."}
            </p>
          </div>

          <div className="bg-slate-50/50 p-3 rounded-xl border border-gray-100 space-y-1">
            <span className="bg-teal-600 text-white w-5 h-5 rounded-full font-mono font-bold text-2xs flex items-center justify-center mx-auto mb-1">২</span>
            <h6 className="font-bold text-gray-800 text-3xs uppercase tracking-wider">{isBn ? "কমিটমেন্ট সিকিউরিটি" : "2. Job Done First"}</h6>
            <p className="text-[10px] text-gray-500 leading-snug">
              {isBn ? "কাজ সম্পূর্ণ হওয়ার আগে কাস্টমারকে কোনো পেমেন্ট দিতে হয় না।" : "No advance payments required. Payment only triggers upon service check."}
            </p>
          </div>

          <div className="bg-slate-50/50 p-3 rounded-xl border border-gray-100 space-y-1">
            <span className="bg-teal-600 text-white w-5 h-5 rounded-full font-mono font-bold text-2xs flex items-center justify-center mx-auto mb-1">৩</span>
            <h6 className="font-bold text-gray-800 text-3xs uppercase tracking-wider">{isBn ? "মোবাইল গেটওয়ে" : "3. Direct / MFS"}</h6>
            <p className="text-[10px] text-gray-500 leading-snug">
              {isBn ? "কাজ শেষে ক্যাশ অথবা বিকাশ/নগদে ট্রানজেকশন আইডি দিয়ে পেমেন্ট ভেরিফাই।" : "Verify instantly via hand-cash or digital bKash Transaction ID."}
            </p>
          </div>

          <div className="bg-slate-50/50 p-3 rounded-xl border border-gray-100 space-y-1">
            <span className="bg-teal-600 text-white w-5 h-5 rounded-full font-mono font-bold text-2xs flex items-center justify-center mx-auto mb-1">৪</span>
            <h6 className="font-bold text-gray-800 text-3xs uppercase tracking-wider">{isBn ? "ডিসপুট ও রিফান্ড" : "4. Dispute Safe"}</h6>
            <p className="text-[10px] text-gray-500 leading-snug">
              {isBn ? "কাজ পছন্দ না হলে ২৪ ঘণ্টার মধ্যে অভিযোগ করে রিফান্ড দাবি করা সম্ভব।" : "Disputes held in buffer for 24-hours for safe customer complaints."}
            </p>
          </div>

        </div>

        {/* Dispute Resolution notice */}
        <div className="bg-amber-50 text-amber-900 border border-amber-100 rounded-xl p-3.5 text-xs flex flex-col md:flex-row gap-3 items-center">
          <span className="text-xl">🛡️</span>
          <div>
            <h6 className="font-bold uppercase text-2xs tracking-wider mb-0.5">{isBn ? "ফ্রড প্রতিরোধ নীতিমালা (Anti-Fraud Policy)" : "Anti-Fraud / Cancellation Shields"}</h6>
            <p className="text-[11px] leading-relaxed">
              {isBn 
                ? "কোনো টেকনিশিয়ান কাস্টমারের সাথে খারাপ ব্যবহার করলে বা অতিরিক্ত টাকা দাবি করলে কাস্টমার সরাসরি অ্যাপের 'সেবা এআই হেল্পলাইন' দিয়ে ডিসপুট ফাইল করতে পারবে। রিভিউ শেষে অভিযুক্ত টেকনিশিয়ানের আইডি স্থায়ীভাবে ব্যান বা ভেরিফিকেশন বাতিল করা হবে।"
                : "Customers can trigger support tickets with a single click. Validated technician complaints lead to immediate verified-status revocation and blacklisting."
              }
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
