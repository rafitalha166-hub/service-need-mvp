import React, { useState } from "react";
import { 
  Wrench, Compass, Landmark, DollarSign, Calendar, Sparkles, CheckCircle, 
  Clock, Zap, MapPin, Search, Flag, Layers, ShieldCheck, ShieldAlert, Navigation 
} from "lucide-react";
import { ServiceType, Booking, Language } from "../types";
import { translations } from "../utils/translations";

interface MatchmakerProps {
  lang: Language;
  onSubmitBooking: (bookingData: any) => void;
  activeBooking: Booking | null;
  onConfirmBooking: () => void;
  onCancelBooking: () => void;
  matchedProvider: any | null;
  suggestedPrices?: Record<string, { min: number; max: number }>;
  onOpenProfile?: (provider: any) => void;
}

const serviceList: { id: ServiceType; icon: string; defaultPrice: number }[] = [
  { id: "electrician", icon: "⚡", defaultPrice: 350 },
  { id: "plumber", icon: "🚰", defaultPrice: 400 },
  { id: "ac", icon: "❄️", defaultPrice: 600 },
  { id: "cctv", icon: "📹", defaultPrice: 500 },
  { id: "cleaner", icon: "🧹", defaultPrice: 250 },
  { id: "driver", icon: "🚗", defaultPrice: 800 },
  { id: "tutor", icon: "🎓", defaultPrice: 1200 },
  { id: "mason", icon: "🧱", defaultPrice: 700 }
];

const locationsByDivision: Record<string, string[]> = {
  Khulna: ["Shib bari Mor", "Sonadanga", "Gollamari", "Boyra Mor", "Mujgunni", "Rupsha"],
  Dhaka: ["Gulshan-1", "Gulshan-2", "Banani", "Uttara", "Dhanmondi", "Mirpur-10", "Savar EPZ"],
  Chittagong: ["GEC Mor", "Agrabad", "Halishahar", "EPZ Area", "Nasirabad"],
  Rajshahi: ["Kazla Mor", "Shaheb Bazar", "Talaimari", "Motihar"],
  Sylhet: ["Zindabazar", "Amberkhana", "Shahjalal Uposhohor", "Subidbazar"]
};

const bangladeshiSearchPlaces = [
  { name: "Dhanmondi Road 27, Dhaka", div: "Dhaka", area: "Dhanmondi", x: 120, y: 150 },
  { name: "Gulshan-1 Circle, Dhaka", div: "Dhaka", area: "Gulshan-1", x: 280, y: 70 },
  { name: "Banani Road 11, Dhaka", div: "Dhaka", area: "Banani", x: 250, y: 50 },
  { name: "Uttara Sector 7, Dhaka", div: "Dhaka", area: "Uttara", x: 230, y: 30 },
  { name: "Mirpur-10 Circle, Dhaka", div: "Dhaka", area: "Mirpur-10", x: 90, y: 90 },
  { name: "Shib bari Mor, Khulna", div: "Khulna", area: "Shib bari Mor", x: 140, y: 160 },
  { name: "Sonadanga Bus Terminal, Khulna", div: "Khulna", area: "Sonadanga", x: 60, y: 180 },
  { name: "GEC Mor, Chittagong", div: "Chittagong", area: "GEC Mor", x: 310, y: 140 },
  { name: "Agrabad Commercial Area, Chittagong", div: "Chittagong", area: "Agrabad", x: 290, y: 170 },
  { name: "Zindabazar Point, Sylhet", div: "Sylhet", area: "Zindabazar", x: 340, y: 60 }
];

export default function Matchmaker({
  lang,
  onSubmitBooking,
  activeBooking,
  onConfirmBooking,
  onCancelBooking,
  matchedProvider,
  suggestedPrices = {},
  onOpenProfile
}: MatchmakerProps) {
  const [serviceType, setServiceType] = useState<ServiceType>("electrician");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [division, setDivision] = useState("Khulna");
  const [area, setArea] = useState("Shib bari Mor");
  const [addressDetails, setAddressDetails] = useState("");
  const [budget, setBudget] = useState(350);
  const [urgency, setUrgency] = useState<"instant" | "today" | "scheduled">("instant");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "bkash" | "nagad">("cash");
  const [matchingLoader, setMatchingLoader] = useState(false);

  // Pathao Location Picker & Map Engine States
  const [mapMode, setMapMode] = useState<"vector" | "satellite">("vector");
  const [pathaoSearch, setPathaoSearch] = useState("");
  const [searchMatches, setSearchMatches] = useState<typeof bangladeshiSearchPlaces>([]);
  const [redPinCoords, setRedPinCoords] = useState({ x: 220, y: 110 });
  const [pinnedLocationName, setPinnedLocationName] = useState("");

  const t = translations[lang];

  const handlePathaoSearchChange = (q: string) => {
    setPathaoSearch(q);
    if (q.trim().length > 0) {
      const results = bangladeshiSearchPlaces.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
      setSearchMatches(results);
    } else {
      setSearchMatches([]);
    }
  };

  const handleSelectSearchPlace = (place: typeof bangladeshiSearchPlaces[0]) => {
    setDivision(place.div);
    setArea(place.area);
    setPathaoSearch(place.name);
    setAddressDetails(place.name);
    setPinnedLocationName(place.name);
    setRedPinCoords({ x: place.x, y: place.y });
    setSearchMatches([]);
  };

  const handleMapPinClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.round(((e.clientX - rect.left) / rect.width) * 400);
    const clickY = Math.round(((e.clientY - rect.top) / rect.height) * 200);
    
    setRedPinCoords({ x: clickX, y: clickY });
    const approxLat = (23.7500 + (200 - clickY) * 0.0005).toFixed(5);
    const approxLng = (90.3500 + clickX * 0.0005).toFixed(5);
    const pinName = `${area || division} (Pin GPS: ${approxLat}, ${approxLng})`;
    
    setPinnedLocationName(pinName);
    if (!addressDetails) {
      setAddressDetails(pinName);
    }
  };

  const handleServiceChange = (id: ServiceType) => {
    setServiceType(id);
    // Auto-update budget helper
    const def = serviceList.find(s => s.id === id);
    if (def) setBudget(def.defaultPrice);
  };

  const handleDivisionChange = (div: string) => {
    setDivision(div);
    const subAreas = locationsByDivision[div];
    if (subAreas && subAreas.length > 0) {
      setArea(subAreas[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !addressDetails) {
      alert(lang === "bn" ? "দয়া করে সম্পূর্ণ তথ্য প্রদান করুন।" : "Please provide complete contact & address details.");
      return;
    }

    setMatchingLoader(true);
    // Simulate AI computing engine delay
    setTimeout(() => {
      setMatchingLoader(false);
      onSubmitBooking({
        serviceType,
        customerName,
        customerPhone,
        division,
        area,
        addressDetails,
        budget,
        urgency,
        paymentMethod
      });
    }, 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 md:p-6" id="matchmaker_wizard">
      
      {matchingLoader && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-teal-100 border-t-teal-600 animate-spin"></div>
            <Sparkles className="w-6 h-6 text-amber-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div>
            <h4 className="font-extrabold text-gray-800 text-sm md:text-base animate-pulse">
              {t.searchingTitle}
            </h4>
            <p className="text-xs text-gray-400 font-mono mt-1">
              Score = Distance 40% + Rating 20% + Completion 15% + Response 15% + Price 10%
            </p>
          </div>
        </div>
      )}

      {/* Booking Form (If no active booking matched yet) */}
      {!matchingLoader && !activeBooking && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-base md:text-lg flex items-center gap-2">
              <Wrench className="w-5 h-5 text-teal-600" />
              <span>{lang === "bn" ? "তাত্ক্ষণিক টেকনিশিয়ান বুকিং" : "Book a Verified Service Instantly"}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1 leading-normal">
              {lang === "bn" ? "ভেরিফাইড স্থানীয় টেকনিশিয়ান এবং দোকানের সাথে সরাসরি কানেক্ট করুন।" : "Find verified plumbers, electricians, cleaners & technicians nearest to you with smart ratings."}
            </p>
          </div>

          {/* 1. Category Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 block uppercase tracking-wider">
              {t.serviceSelect}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {serviceList.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => handleServiceChange(service.id)}
                  className={`border p-2.5 rounded-xl text-center flex flex-col items-center justify-center gap-1.5 transition-all ${
                    serviceType === service.id
                      ? "border-teal-500 bg-teal-50/50 text-teal-800 font-bold scale-[1.03] shadow-sm"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-lg md:text-xl">{service.icon}</span>
                  <span className="text-[10px] md:text-xs tracking-tight line-clamp-1 truncate">
                    {lang === "bn" ? t[service.id].split(" ")[0] : service.id.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Customer Contact details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "আপনার নাম" : "Your Name"}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rafid Talha"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "মোবাইল নম্বর" : "Contact Phone"}
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 01712345678"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                required
              />
            </div>
          </div>

          {/* 3. PATHAO STYLE GEOGRAPHIC & MAP LOCATION PICKER */}
          <div className="bg-slate-50 border border-gray-200 rounded-2xl p-4 space-y-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-teal-600" />
                <div>
                  <h4 className="font-extrabold text-xs md:text-sm text-gray-900 flex items-center gap-1">
                    <span>{lang === "bn" ? "পাঠাও ম্যাপ লোকেশন নির্বাচন (Pathao Map Engine)" : "Pathao-Style Precise Map Location Selector"}</span>
                  </h4>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {lang === "bn" ? "টাইপ করুন অথবা ম্যাপে লাল ফ্ল্যাগ দিয়ে সুনির্দিষ্ট জায়গা চিহ্নিত করুন" : "Type location below or drop red location flag on map"}
                  </p>
                </div>
              </div>

              {/* Vector vs Satellite Map Toggle */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setMapMode("vector")}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                    mapMode === "vector"
                      ? "bg-teal-600 text-white"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode("satellite")}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                    mapMode === "satellite"
                      ? "bg-slate-900 text-amber-300"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Satellite</span>
                </button>
              </div>
            </div>

            {/* Division & Area Selectors */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold text-gray-600 block mb-1 uppercase tracking-wider">
                  {t.divisionLabel}
                </label>
                <select
                  value={division}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-teal-500"
                >
                  <option value="Khulna">Khulna (খুলনা)</option>
                  <option value="Dhaka">Dhaka (ঢাকা)</option>
                  <option value="Chittagong">Chittagong (চট্টগ্রাম)</option>
                  <option value="Rajshahi">Rajshahi (রাজশাহী)</option>
                  <option value="Sylhet">Sylhet (সিলেট)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-600 block mb-1 uppercase tracking-wider">
                  {t.areaLabel}
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-teal-500"
                >
                  {locationsByDivision[division]?.map((item, idx) => (
                    <option key={idx} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pathao Instant Search Bar */}
            <div className="relative">
              <label className="text-[10px] font-extrabold text-gray-700 block mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Search className="w-3 h-3 text-teal-600" />
                  <span>{lang === "bn" ? "টাইপ করে সুনির্দিষ্ট স্থান খুঁজুন (Pathao Search):" : "Type Location Search (Pathao Autocomplete):"}</span>
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={pathaoSearch}
                  onChange={(e) => handlePathaoSearchChange(e.target.value)}
                  placeholder={lang === "bn" ? "ধানমন্ডি ২৭, গুলশান-১, শিব বাড়ি মোড়, জিইসি মোড়..." : "Type Dhanmondi 27, Gulshan-1, Shib bari Mor..."}
                  className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-teal-500"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              </div>

              {/* Search Suggestions dropdown */}
              {searchMatches.length > 0 && (
                <div className="absolute z-30 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-40 overflow-y-auto divide-y divide-gray-100">
                  {searchMatches.map((place, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSearchPlace(place)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 hover:text-teal-900 flex items-center gap-2 font-semibold"
                    >
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{place.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive SVG Map with Red Location Flag Pinpoint */}
            <div className="relative border-2 border-gray-200 rounded-xl overflow-hidden aspect-[16/8] shadow-inner group cursor-crosshair">
              <svg 
                viewBox="0 0 400 200" 
                onClick={handleMapPinClick}
                className={`w-full h-full select-none transition-all duration-300 ${
                  mapMode === "satellite" ? "bg-[#0b1320]" : "bg-white"
                }`}
              >
                {mapMode === "satellite" ? (
                  <g>
                    <rect width="400" height="200" fill="#0f172a" />
                    <rect x="20" y="20" width="160" height="80" fill="#1e293b" rx="6" opacity="0.8" />
                    <rect x="210" y="30" width="160" height="70" fill="#14213d" rx="6" opacity="0.8" />
                    <rect x="30" y="110" width="140" height="70" fill="#132a13" rx="6" opacity="0.6" />
                    <line x1="10" y1="30" x2="390" y2="30" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 2" />
                    <line x1="10" y1="100" x2="390" y2="100" stroke="#f59e0b" strokeWidth="2" />
                    <line x1="10" y1="160" x2="390" y2="160" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 3" />
                    <line x1="100" y1="10" x2="100" y2="190" stroke="#f59e0b" strokeWidth="2" />
                    <line x1="220" y1="10" x2="220" y2="190" stroke="#f59e0b" strokeWidth="2" />
                  </g>
                ) : (
                  <g stroke="#e2e8f0" strokeWidth="1.5">
                    <line x1="10" y1="30" x2="390" y2="30" />
                    <line x1="10" y1="100" x2="390" y2="100" />
                    <line x1="10" y1="160" x2="390" y2="160" />
                    <line x1="100" y1="10" x2="100" y2="190" />
                    <line x1="220" y1="10" x2="220" y2="190" />
                    <line x1="310" y1="10" x2="310" y2="190" />
                  </g>
                )}

                {/* River Stream */}
                <path d="M 10,190 C 100,170 160,80 390,50" fill="none" stroke={mapMode === "satellite" ? "#0284c7" : "#bae6fd"} strokeWidth="24" opacity="0.7" />

                {/* Pathao Style RED LOCATION FLAG MARKER */}
                <g transform={`translate(${redPinCoords.x}, ${redPinCoords.y})`} className="cursor-pointer">
                  <circle cx="0" cy="0" r="14" fill="#f43f5e" fillOpacity="0.25" className="animate-ping" />
                  <circle cx="0" cy="0" r="5" fill="#be123c" />
                  <path d="M0 0 V-22 M0 -22 L14 -17 L0 -12 Z" fill="#e11d48" stroke="#ffffff" strokeWidth="1" />
                  <g transform="translate(-28, -32)">
                    <rect width="56" height="12" rx="3" fill="#be123c" />
                    <text x="28" y="9" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">RED FLAG</text>
                  </g>
                </g>
              </svg>

              {/* Floating Exact Location Banner */}
              <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 text-white p-2 rounded-lg flex items-center justify-between border border-slate-700 backdrop-blur-md">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Flag className="w-3.5 h-3.5 text-rose-500 shrink-0 animate-bounce" />
                  <span className="text-[10px] font-bold text-slate-100 truncate">
                    {pinnedLocationName || `${area}, ${division} (Click map to adjust flag)`}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800 shrink-0">
                  Exact Pin
                </span>
              </div>
            </div>

            {/* Address Details input */}
            <div>
              <label className="text-[10px] font-bold text-gray-700 block mb-1">
                {t.addressDetails}
              </label>
              <input
                type="text"
                value={addressDetails}
                onChange={(e) => setAddressDetails(e.target.value)}
                placeholder="e.g. House 43, Road 2, Near Mosque Gate"
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-teal-500"
                required
              />
            </div>

            {/* Anti-Scam Fraud Detection Intelligence Shield Indicator */}
            <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-black text-emerald-900 block leading-tight">
                    {lang === "bn" ? "অ্যান্টি-স্ক্যাম সিকিউরিটি শিল্ড সক্রিয়" : "Anti-Scam Trust Shield Active"}
                  </span>
                  <span className="text-[9px] text-emerald-700 font-medium">
                    {lang === "bn" ? "ভুয়া অর্ডার প্রতিরোধে জিপিএস কোঅর্ডিনেট এবং ডিভাইস ট্র্যাকিং সংযুক্ত।" : "GPS Geofence & Device Fingerprint verified for scam-free service."}
                  </span>
                </div>
              </div>
              <span className="bg-emerald-600 text-white text-[9px] font-mono font-black px-2 py-0.5 rounded-full">
                100% Verified
              </span>
            </div>
          </div>

          {/* 4. Budget Slider & Urgency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-700 block">
                  {t.budgetSelect}
                </label>
                <span className="text-xs font-mono font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                  ৳ {budget}
                </span>
              </div>
              <input
                type="range"
                min="200"
                max="3000"
                step="50"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>৳ ২০০</span>
                {suggestedPrices[serviceType] && (
                  <span className="text-teal-700 font-bold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                    {lang === "bn" ? "বাজার দর: " : "Market Rate: "} 
                    ৳ {suggestedPrices[serviceType].min} - ৳ {suggestedPrices[serviceType].max}
                  </span>
                )}
                <span>৳ ৩,০০০</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.urgencySelect}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "instant", label: "Instant", icon: <Zap className="w-3 h-3 text-amber-500" /> },
                  { id: "today", label: "Today", icon: <Clock className="w-3 h-3 text-teal-500" /> },
                  { id: "scheduled", label: "Later", icon: <Calendar className="w-3 h-3 text-slate-500" /> }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setUrgency(item.id as any)}
                    className={`p-2 border rounded-xl text-center text-xs flex items-center justify-center gap-1 transition-all ${
                      urgency === item.id
                        ? "border-teal-500 bg-teal-50/50 text-teal-800 font-bold"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Payment option */}
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1.5">
              {lang === "bn" ? "পেমেন্ট মাধ্যম বেছে নিন" : "Preferred Payment Method"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "cash", name: "Cash", color: "bg-slate-500" },
                { id: "bkash", name: "bKash", color: "bg-rose-600" },
                { id: "nagad", name: "Nagad", color: "bg-orange-500" }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`border p-2.5 rounded-xl text-xs font-bold transition-all ${
                    paymentMethod === m.id
                      ? "border-teal-500 bg-teal-50/50 text-teal-800 ring-1 ring-teal-500"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${m.color}`}></span>
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 text-xs md:text-sm flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>{t.submitOrder}</span>
          </button>
        </form>
      )}

      {/* AI MATCHMAKING REPORT CARD VIEW */}
      {!matchingLoader && activeBooking && matchedProvider && (
        <div className="space-y-5 animate-in fade-in duration-300">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-teal-700 text-base md:text-lg flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                <span>{t.matchingFormulaTitle}</span>
              </h3>
              <p className="text-2xs text-gray-400 font-mono mt-0.5">
                Matchmaking formula based on Distance 40%, Rating 20%, Completion 15%, Response 15%, Price 10%
              </p>
            </div>
            {activeBooking.status === "searching" || activeBooking.status === "matched" ? (
              <span className="bg-amber-50 text-amber-700 text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono animate-pulse">
                Pending Match
              </span>
            ) : (
              <span className="bg-teal-50 text-teal-700 text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono">
                {activeBooking.status.toUpperCase()}
              </span>
            )}
          </div>

          {/* Matched Profile Details */}
          <div className="bg-slate-50 border border-gray-100 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row gap-4 items-center md:items-start">
            <img
              src={matchedProvider.avatar}
              alt={matchedProvider.name}
              className="w-16 h-16 rounded-full border-2 border-teal-500 object-cover shrink-0 shadow-sm"
            />
            <div className="text-center md:text-left flex-1 min-w-0">
              <div className="flex flex-col md:flex-row md:items-center gap-1.5 justify-center md:justify-start">
                <h4 className="font-extrabold text-gray-900 text-sm md:text-base truncate">
                  {matchedProvider.name}
                </h4>
                {matchedProvider.isVerified && (
                  <span className="bg-teal-500 text-white p-0.5 rounded-full inline-flex self-center md:self-auto shrink-0" title={t.verifyBadge}>
                    <CheckCircle className="w-3 h-3 fill-current" />
                  </span>
                )}
              </div>
              <p className="text-2xs font-mono text-gray-400 uppercase mt-0.5">
                {lang === "bn" ? t[matchedProvider.serviceType] : matchedProvider.serviceType.toUpperCase()} TECHNICIAN
              </p>
              
              <div className="flex flex-wrap gap-1.5 mt-2 justify-center md:justify-start">
                <span className="bg-white px-2 py-0.5 rounded border border-gray-100 text-[10px] font-semibold text-gray-600">
                  ⭐ {matchedProvider.rating} / 5.0
                </span>
                <span className="bg-white px-2 py-0.5 rounded border border-gray-100 text-[10px] font-semibold text-gray-600">
                  ⚡ {matchedProvider.completionRate}% Completion
                </span>
                <span className="bg-white px-2 py-0.5 rounded border border-gray-100 text-[10px] font-semibold text-teal-600 font-mono font-bold">
                  ৳ {matchedProvider.basePrice} Base Price
                </span>
              </div>

              {onOpenProfile && (
                <button
                  type="button"
                  onClick={() => onOpenProfile(matchedProvider)}
                  className="mt-3.5 bg-white hover:bg-teal-50 border border-teal-200 text-teal-700 font-extrabold px-3 py-1.5 rounded-xl text-[10px] flex items-center gap-1 cursor-pointer transition-all active:scale-95 mx-auto md:mx-0"
                >
                  <span>🔍 {lang === "bn" ? "বিস্তারিত প্রোফাইল ও রিভিউ দেখুন" : "View Detailed Profile & Reviews"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Transparent Score Breakdown details */}
          {activeBooking.scoreBreakdown && (
            <div className="space-y-2.5 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                {t.scoreBreakdown}
              </h5>

              <div className="space-y-2 text-2xs md:text-xs">
                {/* 1. Distance */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">{t.scoreDistance}</span>
                    <span className="font-bold text-slate-700">{activeBooking.scoreBreakdown.distanceScore} / 40</span>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(activeBooking.scoreBreakdown.distanceScore / 40) * 100}%` }}></div>
                  </div>
                </div>

                {/* 2. Rating */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">{t.scoreRating}</span>
                    <span className="font-bold text-slate-700">{activeBooking.scoreBreakdown.ratingScore} / 20</span>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(activeBooking.scoreBreakdown.ratingScore / 20) * 100}%` }}></div>
                  </div>
                </div>

                {/* 3. Completion Rate */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">{t.scoreCompletion}</span>
                    <span className="font-bold text-slate-700">{activeBooking.scoreBreakdown.completionScore} / 15</span>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(activeBooking.scoreBreakdown.completionScore / 15) * 100}%` }}></div>
                  </div>
                </div>

                {/* 4. Response Time */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">{t.scoreResponse}</span>
                    <span className="font-bold text-slate-700">{activeBooking.scoreBreakdown.responseScore} / 15</span>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(activeBooking.scoreBreakdown.responseScore / 15) * 100}%` }}></div>
                  </div>
                </div>

                {/* 5. Price Match */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">{t.scorePrice}</span>
                    <span className="font-bold text-slate-700">{activeBooking.scoreBreakdown.priceScore} / 10</span>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(activeBooking.scoreBreakdown.priceScore / 10) * 100}%` }}></div>
                  </div>
                </div>

                {/* 6. Premium Subscriptions Matching Booster */}
                {activeBooking.scoreBreakdown.premiumBoost !== undefined && activeBooking.scoreBreakdown.premiumBoost > 0 && (
                  <div className="bg-amber-50/50 p-2 rounded-xl border border-amber-100">
                    <div className="flex justify-between items-center text-2xs">
                      <span className="text-amber-700 font-bold flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                        <span>{lang === "bn" ? "প্রিমিয়াম প্রায়োরিটি বুস্ট" : "Premium Priority Boost"}</span>
                      </span>
                      <span className="font-black text-amber-700">+{activeBooking.scoreBreakdown.premiumBoost} Pts Booster</span>
                    </div>
                  </div>
                )}

                {/* Total Combined */}
                <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-xs md:text-sm font-extrabold text-slate-800">
                  <span className="uppercase tracking-wider text-teal-700">{t.totalMatchScore}</span>
                  <span className="bg-teal-600 text-white px-2.5 py-0.5 rounded font-mono">
                    {activeBooking.scoreBreakdown.totalScore} / 100
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Action triggers */}
          {activeBooking.status === "matched" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onCancelBooking}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3.5 rounded-xl transition-all duration-200 text-xs text-center"
              >
                {lang === "bn" ? "বুকিং বাতিল" : "Cancel & Re-search"}
              </button>
              <button
                onClick={onConfirmBooking}
                className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 text-xs text-center flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4 text-teal-100" />
                <span>{t.bookNow}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
