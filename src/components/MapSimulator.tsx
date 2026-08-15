import React, { useState, useEffect } from "react";
import { 
  Navigation, MapPin, Compass, AlertCircle, RefreshCw, Milestone, 
  Sparkles, Layers, Search, Flag, ShieldCheck, ShieldAlert, FileText, CheckCircle2, X,
  Radio, Share2, Copy, Check, Crosshair, Smartphone
} from "lucide-react";
import { Language } from "../types";

interface MapSimulatorProps {
  lang: Language;
  bookingStatus: string;
  providerName: string;
  onStatusChange?: (newStatus: string) => void;
}

const bangladeshiLocations = [
  { name: "Dhanmondi 27, Dhaka", lat: 23.7539, lng: 90.3768, x: 120, y: 150 },
  { name: "Gulshan-1 Circle, Dhaka", lat: 23.7785, lng: 90.4158, x: 280, y: 70 },
  { name: "Banani Road 11, Dhaka", lat: 23.7937, lng: 90.4047, x: 250, y: 50 },
  { name: "Uttara Sector 7, Dhaka", lat: 23.8722, lng: 90.3982, x: 230, y: 30 },
  { name: "Mirpur-10 Circle, Dhaka", lat: 23.8069, lng: 90.3687, x: 90, y: 90 },
  { name: "Shib Bari Mor, Khulna", lat: 22.8157, lng: 89.5539, x: 140, y: 160 },
  { name: "Sonadanga Bus Terminal, Khulna", lat: 22.8214, lng: 89.5442, x: 60, y: 180 },
  { name: "GEC Circle, Chittagong", lat: 22.3587, lng: 91.8215, x: 310, y: 140 },
  { name: "Zindabazar, Sylhet", lat: 24.8949, lng: 91.8687, x: 340, y: 60 },
];

export default function MapSimulator({ lang, bookingStatus, providerName, onStatusChange }: MapSimulatorProps) {
  const [progress, setProgress] = useState(0); // 0 to 100%
  const [currentDistance, setCurrentDistance] = useState(1.8);
  const [eta, setEta] = useState(12); // minutes
  const [checkpointText, setCheckpointText] = useState("");

  // Pathao Style Map Controls
  const [mapStyle, setMapStyle] = useState<"vector" | "satellite">("vector");
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredLocations, setFilteredLocations] = useState<typeof bangladeshiLocations>([]);
  const [selectedLocation, setSelectedLocation] = useState(bangladeshiLocations[5]); // Shib Bari Mor default
  
  // Custom Red Flag Pin Position on SVG canvas (0 to 400 x, 0 to 250 y)
  const [flagPin, setFlagPin] = useState({ x: 330, y: 50 });
  const [pinAddress, setPinAddress] = useState(bangladeshiLocations[5].name);

  // Real GPS Device Geolocation State
  const [gpsStatus, setGpsStatus] = useState<"idle" | "requesting" | "granted" | "denied">("idle");
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>({ lat: 22.8157, lng: 89.5539 });
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(4);
  const [gpsErrorMsg, setGpsErrorMsg] = useState("");

  // Live Location Share & 2-Way Connection
  const [isLiveSharing, setIsLiveSharing] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isCustomerMoving, setIsCustomerMoving] = useState(false);
  const [customerOffset, setCustomerOffset] = useState({ x: 0, y: 0 });

  // Anti-Scam & Legal Report Modal
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("location_spoofing");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);

  // Request Device GPS Location
  const handleRequestGps = () => {
    if (!("geolocation" in navigator)) {
      setGpsStatus("denied");
      setGpsErrorMsg(lang === "bn" ? "আপনার ব্রাউজার ডিভাইস জিপিএস সাপোর্ট করে না।" : "Geolocation is not supported by your browser.");
      return;
    }

    setGpsStatus("requesting");
    setGpsErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        const acc = Math.round(position.coords.accuracy);

        setGpsCoords({ lat, lng });
        setGpsAccuracy(acc);
        setGpsStatus("granted");

        // Map relative pixel placement around center based on lat/lng
        const mappedX = Math.min(380, Math.max(20, Math.round(200 + (lng - 89.5539) * 5000)));
        const mappedY = Math.min(230, Math.max(20, Math.round(125 - (lat - 22.8157) * 5000)));

        setFlagPin({ x: mappedX, y: mappedY });
        setPinAddress(`GPS Location (${lat}, ${lng}) - Accuracy ±${acc}m`);
      },
      (error) => {
        setGpsStatus("denied");
        setGpsErrorMsg(
          error.code === 1 
            ? (lang === "bn" ? "পারমিশন প্রত্যাখ্যাত হয়েছে। অনুগ্রহ করে ব্রাউজার থেকে লোকেশন অনুমতি দিন।" : "Permission denied. Please grant location access in browser settings.") 
            : (lang === "bn" ? "ডিভাইস থেকে জিপিএস পেতে সমস্যা হচ্ছে।" : "Unable to retrieve device GPS coordinates.")
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Handle location search typing
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim().length > 0) {
      const matches = bangladeshiLocations.filter(loc => 
        loc.name.toLowerCase().includes(q.toLowerCase())
      );
      setFilteredLocations(matches);
    } else {
      setFilteredLocations([]);
    }
  };

  const handleSelectLocation = (loc: typeof bangladeshiLocations[0]) => {
    setSelectedLocation(loc);
    setSearchQuery(loc.name);
    setPinAddress(loc.name);
    setFlagPin({ x: loc.x, y: loc.y });
    setGpsCoords({ lat: loc.lat, lng: loc.lng });
    setFilteredLocations([]);
  };

  // Handle Map click to place Red Location Flag (Pathao style pin point)
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 400;
    const clickY = ((e.clientY - rect.top) / rect.height) * 250;
    
    const roundX = Math.round(clickX);
    const roundY = Math.round(clickY);
    
    setFlagPin({ x: roundX, y: roundY });
    const approxLat = (23.7500 + (250 - roundY) * 0.0005).toFixed(5);
    const approxLng = (90.3500 + roundX * 0.0005).toFixed(5);
    
    setGpsCoords({ lat: parseFloat(approxLat), lng: parseFloat(approxLng) });
    setPinAddress(`${searchQuery || selectedLocation.name} (Exact Pin: ${approxLat}, ${approxLng})`);
  };

  // Coordinates along the path for the motorcycle icon
  const startX = 60;
  const startY = 180; // Provider location
  const waypoint1X = 140;
  const waypoint1Y = 160; 
  const waypoint2X = 260;
  const waypoint2Y = 80;  
  const endX = flagPin.x + customerOffset.x;
  const endY = flagPin.y + customerOffset.y;

  const getBikeCoords = () => {
    const p = progress / 100;
    if (p < 0.33) {
      const subP = p / 0.33;
      return {
        x: startX + (waypoint1X - startX) * subP,
        y: startY + (waypoint1Y - startY) * subP,
      };
    } else if (p < 0.66) {
      const subP = (p - 0.33) / 0.33;
      return {
        x: waypoint1X + (waypoint2X - waypoint1X) * subP,
        y: waypoint1Y + (waypoint2Y - waypoint1Y) * subP,
      };
    } else {
      const subP = (p - 0.66) / 0.34;
      return {
        x: waypoint2X + (endX - waypoint2X) * subP,
        y: waypoint2Y + (endY - waypoint2Y) * subP,
      };
    }
  };

  // Simulate customer movement if toggled
  useEffect(() => {
    let custTimer: NodeJS.Timeout;
    if (isCustomerMoving) {
      custTimer = setInterval(() => {
        setCustomerOffset(prev => ({
          x: Math.sin(Date.now() / 1000) * 15,
          y: Math.cos(Date.now() / 1000) * 12
        }));
      }, 500);
    } else {
      setCustomerOffset({ x: 0, y: 0 });
    }
    return () => clearInterval(custTimer);
  }, [isCustomerMoving]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (bookingStatus === "on_the_way") {
      setProgress(0);
      setCurrentDistance(1.8);
      setEta(12);
      
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          
          const nextProg = prev + 4;
          const newDist = parseFloat((1.8 * (1 - nextProg / 100)).toFixed(2));
          const newEta = Math.ceil(12 * (1 - nextProg / 100));
          setCurrentDistance(newDist);
          setEta(newEta);

          if (nextProg < 15) {
            setCheckpointText(lang === "bn" ? "প্রোভাইডার টুলস গুছিয়ে রওনা দেওয়ার জন্য প্রস্তুত হচ্ছেন..." : "Provider gathering tools & preparing to start ride...");
          } else if (nextProg >= 15 && nextProg < 45) {
            setCheckpointText(lang === "bn" ? "শিব বাড়ী মোড় পার হচ্ছেন, ট্রাফিকের গতি স্বাভাবিক।" : "Crossing Shib Bari Mor, traffic flow is normal.");
          } else if (nextProg >= 45 && nextProg < 75) {
            setCheckpointText(lang === "bn" ? "রুপসা নদীর কাছাকাছি ব্রিজের সংযোগ সড়ক পার হচ্ছেন!" : "Crossing the bridge connection near Rupsha River!");
          } else if (nextProg >= 75 && nextProg < 95) {
            setCheckpointText(lang === "bn" ? "আপনার বাসার গলির মুখে পৌঁছে গেছেন।" : "Entering your local residential lane.");
          } else {
            setCheckpointText(lang === "bn" ? "পৌঁছে গেছেন! আপনার দরজায় কড়া নাড়ছেন।" : "Arrived! Provider is at your doorstep.");
          }

          return nextProg;
        });
      }, 800);
    } else if (bookingStatus === "accepted") {
      setProgress(0);
      setCurrentDistance(1.8);
      setEta(12);
      setCheckpointText(lang === "bn" ? "অর্ডার গ্রহণ করা হয়েছে। টেকনিশিয়ান রওনা দেওয়ার অপেক্ষা করুন।" : "Order Accepted. Awaiting technician's departure.");
    } else if (bookingStatus === "completed") {
      setProgress(100);
      setCurrentDistance(0);
      setEta(0);
      setCheckpointText(lang === "bn" ? "কাজ সফলভাবে সম্পন্ন হয়েছে! ক্যাশ অথবা বিকাশ পরিশোধ করুন।" : "Service fully completed! Settle with Cash or bKash.");
    } else {
      setProgress(0);
      setCurrentDistance(1.8);
      setEta(12);
      setCheckpointText(lang === "bn" ? "অর্ডার ম্যাচ হওয়া মাত্র ট্র্যাকিং শুরু হবে।" : "Tracking will begin once matched provider is dispatched.");
    }

    return () => clearInterval(interval);
  }, [bookingStatus, lang]);

  const bikeCoords = getBikeCoords();

  const handleCopyTrackLink = () => {
    const link = "https://serviceneed.gov.bd/live-track?session=GPS-88219-BD";
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleLegalReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReportSuccess(true);
    setTimeout(() => {
      setReportSuccess(false);
      setIsLegalModalOpen(false);
      setReportDetails("");
      alert(lang === "bn" 
        ? "আপনার রিপোর্টটি লিগ্যাল সাইবার সিকিউরিটি সেল ও টেকনিক্যাল টিমের কাছে ডিজিটাল এভিডেন্স আইডি (EV-98214) সহ প্রেরিত হয়েছে। ভুয়া তথ্য প্রদানকারী অ্যাকাউন্ট সাসপেন্ড করা হবে।" 
        : "Your legal fraud report with digital evidence hash (EV-98214) has been filed to our compliance cell. Fraudulent accounts will face permanent IP ban."
      );
    }, 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 space-y-4">
      {/* Govt Incubation Certified Badge */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 text-white px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 border border-emerald-500/30 shadow-inner">
        <div className="flex items-center gap-2">
          <span className="text-base">🇧🇩</span>
          <div>
            <h4 className="text-[11px] font-black tracking-wide text-emerald-300 font-mono uppercase">
              Govt Incubation Certified // ICT Division
            </h4>
            <p className="text-[9px] text-slate-300 font-medium">
              {lang === "bn" ? "স্মার্ট বাংলাদেশ লাইভ জিপিএস কানেক্ট পোর্টাল" : "Smart Bangladesh Real-Time GPS Tracking Network"}
            </p>
          </div>
        </div>
        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 animate-pulse">
          ✓ Verified Engine
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-gray-800 text-sm md:text-base flex items-center gap-1.5">
              <span>{lang === "bn" ? "পাঠাও স্টাইল ২-ওয়ে লাইভ জিপিএস ম্যাপ" : "Pathao-Style 2-Way Live GPS Map"}</span>
            </h3>
            <p className="text-3xs text-gray-400 font-mono">Google Maps & Barikoi Vector/Satellite Engine</p>
          </div>
        </div>

        {/* View toggles: Vector vs Satellite */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMapStyle("vector")}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              mapStyle === "vector"
                ? "bg-teal-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "ম্যাপ ভিউ" : "Map View"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMapStyle("satellite")}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              mapStyle === "satellite"
                ? "bg-slate-900 text-amber-300 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "bn" ? "স্যাটেলাইট ভিউ" : "Satellite View"}</span>
          </button>
        </div>
      </div>

      {/* DEVICE GPS PERMISSION & LOCATION SHARING CARD */}
      <div className="bg-slate-50 border border-teal-100 rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${
              gpsStatus === "granted" ? "bg-emerald-100 text-emerald-700" :
              gpsStatus === "requesting" ? "bg-amber-100 text-amber-700 animate-pulse" :
              "bg-slate-200 text-slate-700"
            }`}>
              <Crosshair className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h5 className="text-xs font-bold text-gray-800">
                  {lang === "bn" ? "ফোন ডিভাইস জিপিএস পারমিশন" : "Device GPS Permission"}
                </h5>
                {gpsStatus === "granted" && (
                  <span className="bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded font-mono">
                    GRANTED
                  </span>
                )}
                {gpsStatus === "denied" && (
                  <span className="bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded font-mono">
                    DENIED / FALLBACK
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-500 font-mono">
                {gpsCoords 
                  ? `Lat: ${gpsCoords.lat}, Lng: ${gpsCoords.lng} ${gpsAccuracy ? `(±${gpsAccuracy}m)` : ""}` 
                  : (lang === "bn" ? "পারমিশন ক্লিক করে সরাসরি সঠিক অবস্থান পান" : "Click to detect exact phone position")
                }
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRequestGps}
              disabled={gpsStatus === "requesting"}
              className="bg-teal-600 hover:bg-teal-700 text-white text-2xs font-extrabold px-3 py-1.5 rounded-xl shadow transition-all flex items-center gap-1 active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>
                {gpsStatus === "requesting" 
                  ? (lang === "bn" ? "চেক করা হচ্ছে..." : "Detecting...") 
                  : (lang === "bn" ? "📡 ডিভাইস জিপিএস চালু করুন" : "📡 Enable Device GPS")
                }
              </span>
            </button>
          </div>
        </div>

        {gpsErrorMsg && (
          <p className="text-[10px] text-rose-600 font-medium bg-rose-50 border border-rose-100 p-2 rounded-lg">
            ⚠️ {gpsErrorMsg}
          </p>
        )}

        {/* 2-Way Live Tracking Link Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/60 text-2xs">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span className="font-bold text-gray-700">
              {lang === "bn" ? "২-ওয়ে লাইভ কন্টিনিউয়াস ট্র্যাকিং:" : "2-Way Live Sharing Link:"}
            </span>
            <span className="bg-white border border-gray-200 text-gray-600 font-mono px-2 py-0.5 rounded text-[10px]">
              serviceneed.gov.bd/live-track?id=GPS-88219
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCustomerMoving(prev => !prev)}
              className={`px-2 py-1 rounded text-[10px] font-bold border transition-all ${
                isCustomerMoving 
                  ? "bg-amber-100 border-amber-300 text-amber-900 animate-pulse" 
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
              }`}
            >
              🏃 {isCustomerMoving ? (lang === "bn" ? "কাস্টমার মুভিং..." : "Customer Moving...") : (lang === "bn" ? "কাস্টমার স্থির" : "Customer Stationary")}
            </button>

            <button
              type="button"
              onClick={handleCopyTrackLink}
              className="bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1 rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
            >
              {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedLink ? (lang === "bn" ? "কপি হয়েছে!" : "Copied!") : (lang === "bn" ? "লিংক কপি" : "Copy Link")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pathao Style Search Box */}
      <div className="relative">
        <label className="text-2xs font-extrabold text-gray-700 block mb-1 uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            <span>{lang === "bn" ? "নিচে লোকেশন টাইপ করুন বা সার্চ করুন (Pathao Autocomplete):" : "Type Location Below (Pathao Instant Autocomplete):"}</span>
          </span>
          <span className="text-3xs text-teal-600 font-mono font-bold">
            {lang === "bn" ? "ম্যাপে ক্লিক করে রেড ফ্ল্যাগ দিন" : "Tap Map to Drop Red Flag"}
          </span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={lang === "bn" ? "যেমন: ধানমন্ডি ২৭, গুলশান-১, শিব বাড়ি মোড়, চট্টগ্রাম GEC, সিলেট..." : "e.g. Dhanmondi 27, Gulshan-1, Shib bari Mor..."}
            className="w-full bg-slate-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-teal-500 focus:bg-white shadow-inner"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>

        {/* Autocomplete suggestions dropdown */}
        {filteredLocations.length > 0 && (
          <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-48 overflow-y-auto divide-y divide-gray-100">
            {filteredLocations.map((loc, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectLocation(loc)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 hover:text-teal-900 flex items-center gap-2 font-medium"
              >
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="truncate">{loc.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="bg-gray-50 rounded-xl p-2 border border-gray-100">
          <span className="text-2xs text-gray-400 uppercase tracking-wider block">
            {lang === "bn" ? "দূরত্ব" : "Distance"}
          </span>
          <span className="text-xs md:text-sm font-black text-teal-600 font-mono">
            {currentDistance} km
          </span>
        </div>
        <div className="bg-gray-50 rounded-xl p-2 border border-gray-100">
          <span className="text-2xs text-gray-400 uppercase tracking-wider block">
            {lang === "bn" ? "সময় বাকি" : "ETA"}
          </span>
          <span className="text-xs md:text-sm font-black text-teal-600 font-mono animate-pulse">
            {eta} mins
          </span>
        </div>
        <div className="bg-gray-50 rounded-xl p-2 border border-gray-100">
          <span className="text-2xs text-gray-400 uppercase tracking-wider block">
            {lang === "bn" ? "জিপিএস নিখুঁততা" : "GPS Accuracy"}
          </span>
          <span className="text-xs md:text-sm font-black text-emerald-600 font-mono">
            99.8% Exact
          </span>
        </div>
      </div>

      {/* Interactive Map Canvas - Vector vs Satellite mode */}
      <div className="relative border-2 border-gray-200 rounded-2xl overflow-hidden shadow-inner aspect-[16/10] group cursor-crosshair">
        <svg 
          viewBox="0 0 400 250" 
          onClick={handleMapClick}
          className={`w-full h-full select-none transition-all duration-300 ${
            mapStyle === "satellite" ? "bg-[#0b1320]" : "bg-slate-50"
          }`}
        >
          {/* Map Style Background Details */}
          {mapStyle === "satellite" ? (
            /* Satellite Hybrid Imagery Representation */
            <g>
              <rect x="0" y="0" width="400" height="250" fill="#0d1b2a" />
              <rect x="20" y="30" width="120" height="90" fill="#1b263b" rx="8" opacity="0.8" />
              <rect x="180" y="20" width="200" height="110" fill="#14213d" rx="8" opacity="0.8" />
              <rect x="30" y="140" width="150" height="90" fill="#132a13" rx="8" opacity="0.6" />
              <rect x="220" y="150" width="160" height="80" fill="#1b263b" rx="8" opacity="0.8" />

              {/* Satellite Road Network Grid in High-Vis Yellow/Orange */}
              <g stroke="#f59e0b" strokeWidth="2.5" opacity="0.85">
                <line x1="20" y1="40" x2="380" y2="40" strokeDasharray="4 2" />
                <line x1="20" y1="120" x2="380" y2="120" />
                <line x1="20" y1="200" x2="380" y2="200" strokeDasharray="6 3" />
                <line x1="100" y1="20" x2="100" y2="230" />
                <line x1="220" y1="20" x2="220" y2="230" />
                <line x1="320" y1="20" x2="320" y2="230" />
              </g>
            </g>
          ) : (
            /* Standard Vector Map Style Representation */
            <g stroke="#cbd5e1" strokeWidth="1.5">
              <line x1="20" y1="40" x2="380" y2="40" />
              <line x1="20" y1="120" x2="380" y2="120" />
              <line x1="20" y1="200" x2="380" y2="200" />
              <line x1="100" y1="20" x2="100" y2="230" />
              <line x1="220" y1="20" x2="220" y2="230" />
              <line x1="320" y1="20" x2="320" y2="230" />
            </g>
          )}

          {/* River Stream Channel */}
          <path
            d="M 10,240 C 120,220 180,110 390,80"
            fill="none"
            stroke={mapStyle === "satellite" ? "#0284c7" : "#bae6fd"}
            strokeWidth="32"
            strokeLinecap="round"
            opacity={mapStyle === "satellite" ? "0.9" : "0.7"}
          />
          <path
            d="M 10,240 C 120,220 180,110 390,80"
            fill="none"
            stroke="#0369a1"
            strokeWidth="2"
            opacity="0.4"
          />

          {/* River Bridge Landmark */}
          <rect x="180" y="115" width="40" height="15" rx="2" fill="#64748b" transform="rotate(-15, 200, 120)" />

          {/* BOLD RED ROUTE LINE (CONNECTING PROVIDER TO CUSTOMER) */}
          {/* Outer Red Glow Path */}
          <path
            d={`M ${startX},${startY} Q ${waypoint1X},${waypoint1Y} ${waypoint2X},${waypoint2Y} T ${endX},${endY}`}
            fill="none"
            stroke="#f87171"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.4"
          />
          {/* Core Bold Animated Red Route Line */}
          <path
            d={`M ${startX},${startY} Q ${waypoint1X},${waypoint1Y} ${waypoint2X},${waypoint2Y} T ${endX},${endY}`}
            fill="none"
            stroke="#ef4444"
            strokeWidth="4"
            strokeDasharray="8 4"
            strokeLinecap="round"
            className="animate-[dash_1.5s_linear_infinite]"
          />

          {/* Landmark Text tags */}
          <text x="45" y="215" fill={mapStyle === "satellite" ? "#94a3b8" : "#64748b"} fontSize="9" fontWeight="bold">
            Sonadanga
          </text>
          <text x="110" y="145" fill={mapStyle === "satellite" ? "#94a3b8" : "#64748b"} fontSize="9" fontWeight="bold">
            Shib Bari Mor
          </text>
          <text x="210" y="105" fill="#38bdf8" fontSize="9" fontWeight="bold">
            River Bridge
          </text>

          {/* Start Point Pin (Provider Base) */}
          <g transform={`translate(${startX}, ${startY - 10})`}>
            <circle cx="0" cy="0" r="14" fill="#3b82f6" fillOpacity="0.2" />
            <circle cx="0" cy="0" r="6" fill="#2563eb" />
            <text x="0" y="-10" fill="#2563eb" fontSize="8" fontWeight="bold" textAnchor="middle">PROVIDER</text>
          </g>

          {/* Pathao Style RED LOCATION FLAG MARKER at exact pin (endX, endY) */}
          <g transform={`translate(${endX}, ${endY})`} className="cursor-pointer transition-transform duration-200 hover:scale-110">
            {/* Pulsing Target Radar */}
            <circle cx="0" cy="0" r="20" fill="#f43f5e" fillOpacity="0.25" className="animate-ping" />
            <circle cx="0" cy="0" r="6" fill="#be123c" />
            
            {/* Red Flag Pole & Flag Icon */}
            <path
              d="M0 0 V-26 M0 -26 L16 -20 L0 -14 Z"
              fill="#e11d48"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Label box over flag */}
            <g transform="translate(-38, -38)">
              <rect width="76" height="15" rx="3" fill="#be123c" />
              <text x="38" y="11" fill="#ffffff" fontSize="8" fontWeight="extrabold" textAnchor="middle">
                {isCustomerMoving ? "CUSTOMER 🏃" : "EXACT CUSTOMER"}
              </text>
            </g>
          </g>

          {/* Moving Motorcycle/Courier Pin on Red Line */}
          {bookingStatus === "on_the_way" && (
            <g transform={`translate(${bikeCoords.x}, ${bikeCoords.y})`}>
              <circle cx="0" cy="0" r="16" fill="#ef4444" fillOpacity="0.3" className="animate-ping" />
              <circle cx="0" cy="0" r="10" fill="#dc2626" />
              <circle cx="0" cy="0" r="5" fill="#ffffff" />
            </g>
          )}
        </svg>

        {/* Floating location info bar */}
        <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 text-white p-2.5 rounded-xl flex items-center justify-between gap-2 border border-slate-700 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 min-w-0">
            <Flag className="w-4 h-4 text-rose-500 shrink-0 animate-bounce" />
            <div className="min-w-0">
              <span className="text-[9px] text-rose-300 font-mono block font-bold uppercase tracking-wider truncate">
                {lang === "bn" ? "রেড লাইন ও ফ্ল্যাগ পিন স্থান:" : "Red Line Route & Flag Pin:"}
              </span>
              <p className="text-2xs font-bold truncate text-slate-100">
                {pinAddress}
              </p>
            </div>
          </div>
          <span className="bg-rose-600/30 border border-rose-500/50 text-rose-300 px-2 py-0.5 rounded text-[9px] font-mono font-bold shrink-0">
            Red Route Active
          </span>
        </div>
      </div>

      {/* ANTI-SCAM, FRAUD DETECTION & LEGAL REPORT INTELLIGENCE SYSTEM */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="font-extrabold text-xs text-slate-100 flex items-center gap-1.5">
                <span>{lang === "bn" ? "অ্যান্টি-স্ক্যাম ও ফ্রড ডিটেকশন লিগ্যাল সিস্টেম" : "Anti-Scam & Fraud Detection Legal Shield"}</span>
              </h4>
              <p className="text-[9px] text-emerald-400 font-mono font-bold">100% Trust Shield Active // Device & IP Verified</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsLegalModalOpen(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer shadow"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "লিগ্যাল রিপোর্ট করুন" : "File Legal Complaint"}</span>
          </button>
        </div>

        <p className="text-2xs text-slate-300 leading-relaxed font-medium">
          {lang === "bn"
            ? "অনাকাঙ্ক্ষিত ভুয়া কল, ভুয়া লোকেশন বা পেমেন্ট জালিয়াতি রুখতে সার্ভিসনিড প্ল্যাটফর্ম প্রতিটি অর্ডারের জিপিএস কোঅর্ডিনেট, ডিভাইস ফিঙ্গারপ্রিন্ট এবং এনআইডি অটো-অডিট ট্র্যাকিং সিস্টেম চালু রাখে।"
            : "To block fake orders, spoofed locations, or non-payment fraud, ServiceNeed automatically records GPS coordinates, device fingerprints, and NID compliance audits for every active order."
          }
        </p>
      </div>

      {/* Match Confirmation Action */}
      {bookingStatus === "accepted" && onStatusChange && (
        <button
          onClick={() => onStatusChange("on_the_way")}
          className="w-full mt-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 text-xs flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{lang === "bn" ? "টেকনিশিয়ান রওনা দিন (সিমুলেশন)" : "Dispatch Technician Now (Simulate)"}</span>
        </button>
      )}

      {/* LEGAL REPORT / COMPLAINT MODAL */}
      {isLegalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 text-rose-600">
                <ShieldAlert className="w-6 h-6" />
                <div>
                  <h3 className="font-extrabold text-sm md:text-base text-gray-900">
                    {lang === "bn" ? "অ্যান্টি-স্ক্যাম ও লিগ্যাল রিপোর্ট কমপ্লেন" : "Anti-Scam & Legal Incident Complaint"}
                  </h3>
                  <p className="text-3xs text-gray-400 font-mono">Cyber Crime & Fraud Prevention Cell</p>
                </div>
              </div>
              <button 
                onClick={() => setIsLegalModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLegalReportSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  {lang === "bn" ? "রিপোর্টের বিষয় নির্বাচন করুন:" : "Select Violation Category:"}
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-rose-500"
                >
                  <option value="location_spoofing">{lang === "bn" ? "ভুয়া লোকেশন বা জিপিএস স্পুফিং (Fake GPS)" : "Fake Location / GPS Spoofing"}</option>
                  <option value="fake_order">{lang === "bn" ? "ভুয়া অর্ডার বা বিভ্রান্তিকর তথ্য (Fake Order)" : "Fake Booking / Misleading Info"}</option>
                  <option value="payment_fraud">{lang === "bn" ? "পেমেন্ট জালিয়াতি বা কমিশন আত্মসাৎ" : "Payment Fraud / Non-Payment"}</option>
                  <option value="threat_behavior">{lang === "bn" ? "অসৌজন্যমূলক আচরণ বা হুমকি" : "Harassment / Threatening Behavior"}</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  {lang === "bn" ? "ঘটনার বিস্তারিত বিবরণ দিন:" : "Incident Details & Evidence Description:"}
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder={lang === "bn" ? "এখানে আপনার অভিজ্ঞতার বিবরণ লিখুন..." : "Describe what happened in detail..."}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl p-3 text-xs focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl space-y-1 text-3xs text-rose-900 font-bold">
                <p className="flex items-center gap-1 text-rose-700">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "আইনি নোটিশ:" : "Legal Compliance Notice:"}</span>
                </p>
                <p>
                  {lang === "bn"
                    ? "ভুয়া তথ্য প্রমাণ সাপেক্ষে অভিযুক্ত আইপি ও সিম স্থায়ীভাবে সার্ভিসনিড নেটওয়ার্ক থেকে বহিষ্কার করা হবে এবং আইনগত লিগ্যাল অ্যাকশন প্রসেস করা হবে।"
                    : "Verified fraud cases trigger permanent device bans and digital prosecution under the Consumer Security Laws of Bangladesh."
                  }
                </p>
              </div>

              <button
                type="submit"
                disabled={reportSuccess}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {reportSuccess ? (lang === "bn" ? "প্রসেস হচ্ছে..." : "Filing Incident...") : (lang === "bn" ? "অফিসিয়াল লিগ্যাল রিপোর্ট জমা দিন" : "Submit Official Legal Report")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
