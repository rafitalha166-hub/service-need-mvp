import React, { useState, useEffect } from "react";
import { 
  X, Phone, ShieldCheck, KeyRound, User, 
  MapPin, CheckCircle, Upload, Camera, AlertCircle, Sparkles, Building
} from "lucide-react";
import { Language, ServiceType, User as UserType } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onLoginSuccess: (user: UserType, providerProfile?: any) => void;
  initialRole?: "customer" | "provider" | null;
}

export default function AuthModal({ isOpen, onClose, lang, onLoginSuccess, initialRole }: AuthModalProps) {
  const [step, setStep] = useState<"role" | "phone" | "otp" | "register_customer" | "register_provider">("role");
  const [selectedRole, setSelectedRole] = useState<"customer" | "provider">("customer");
  
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Registration States
  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("Dhaka");
  const [serviceType, setServiceType] = useState<ServiceType>("electrician");
  const [nidNumber, setNidNumber] = useState("");
  const [mfsNumber, setMfsNumber] = useState("");
  const [selfieFile, setSelfieFile] = useState<string | null>(null);
  const [nidFrontFile, setNidFrontFile] = useState<string | null>(null);
  const [showOtpBanner, setShowOtpBanner] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialRole) {
        setSelectedRole(initialRole);
        setStep("phone"); // Skip selection, go straight to phone verification for that role
      } else {
        setStep("role");
        setSelectedRole("customer");
      }
      setError(null);
      setPhone("");
      setOtp("");
      setFullName("");
      setNidNumber("");
      setMfsNumber("");
      setSelfieFile(null);
      setNidFrontFile(null);
      setShowOtpBanner(false);
    }
  }, [isOpen, initialRole]);

  if (!isOpen) return null;

  const handleSendOtp = async () => {
    if (!phone || phone.length < 11) {
      setError(lang === "bn" ? "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।" : "Please enter a valid 11-digit mobile number.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (res.ok) {
        setSentOtp(data.otp);
        setShowOtpBanner(true);
        setStep("otp");
      } else {
        setError(data.error || "Failed to send OTP");
      }
    } catch (err) {
      setError("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError(lang === "bn" ? "ওটিপি কোড দিন।" : "Please enter the OTP.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.registerRequired) {
          // New user, proceed to registration wizard based on initially selected role
          if (selectedRole === "customer") {
            setStep("register_customer");
          } else {
            setStep("register_provider");
          }
        } else {
          // User exists, login directly!
          onLoginSuccess(data.user, data.provider);
          onClose();
        }
      } else {
        setError(data.error || "OTP Verification Failed");
      }
    } catch (err) {
      setError("Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterCustomer = async () => {
    if (!fullName || !location) {
      setError(lang === "bn" ? "সব তথ্য পূরণ করুন।" : "Please fill in all details.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register-customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name: fullName, location })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.error || "Customer registration failed");
      }
    } catch (err) {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterProvider = async () => {
    if (!fullName || !location || !nidNumber) {
      setError(lang === "bn" ? "দয়া করে আপনার নাম, এনআইডি এবং জেলা প্রদান করুন।" : "Please provide your Name, NID and District.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register-provider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          name: fullName,
          serviceType,
          district: location,
          nidNumber,
          mfsNumber: mfsNumber || phone,
          avatar: selfieFile
        })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.user, data.provider);
        onClose();
      } else {
        setError(data.error || "Provider registration failed");
      }
    } catch (err) {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const simulateUpload = (type: "selfie" | "nid") => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (type === "selfie") {
        setSelfieFile("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80");
      } else {
        setNidFrontFile("NID_FRONT_SAVED.JPG");
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-md w-full border border-teal-100 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header branding */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-6 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-teal-900/40 hover:bg-teal-900/60 text-white p-1.5 rounded-full transition-all"
          >
            <X className="w-4 h-4" />
          </button>
          
          <h3 className="text-xl font-black flex items-center gap-2">
            <Building className="w-5 h-5 text-teal-300" />
            <span>ServiceNeed Accounts</span>
          </h3>
          <p className="text-xs text-teal-100 mt-1 opacity-90">
            {lang === "bn" 
              ? "বাংলাদেশের যেকোনো মেকানিক ও কাস্টমারদের সহজ কানেকশন।"
              : "Connecting skilled mechanics and customers across Bangladesh."}
          </p>
        </div>

        {/* Inner Content wrapper */}
        <div className="p-6 space-y-4">
          
          {error && (
            <div className="bg-rose-50 text-rose-800 border border-rose-100 p-3 rounded-xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          {/* OTP Alert Toast overlay inside the modal */}
          {showOtpBanner && sentOtp && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-1 text-xs text-amber-900 shadow-sm animate-bounce">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  SMS GATEWAY SIMULATION
                </span>
                <span className="bg-amber-100 px-2 py-0.5 rounded text-2xs font-mono">SMS RECEIVED</span>
              </div>
              <p className="text-gray-700">
                {lang === "bn" 
                  ? `আপনার মোবাইল নম্বর ভেরিফিকেশন কোড হচ্ছে: ` 
                  : `Your ServiceNeed mobile verification code is: `}
                <strong className="text-teal-700 text-sm font-mono tracking-widest bg-white border border-amber-200 px-2.5 py-0.5 rounded ml-1 font-black">
                  {sentOtp}
                </strong>
              </p>
              <p className="text-[10px] text-amber-600 italic">
                {lang === "bn" 
                  ? "বাস্তব অভিজ্ঞতার জন্য এটি ব্যবহার করে ওটিপি ঘরে ইনপুট দিন।" 
                  : "Use this code above to complete your OTP login verification."}
              </p>
            </div>
          )}

          {/* Step 1: Role Chooser */}
          {step === "role" && (
            <div className="space-y-4">
              <p className="text-xs font-extrabold text-gray-500 uppercase tracking-widest text-center font-mono">
                {lang === "bn" ? "প্রবেশের ধরন নির্বাচন করুন" : "CHOOSE ACCCOUNT PURPOSE"}
              </p>
              
              <div className="grid grid-cols-1 gap-3.5">
                <button
                  onClick={() => {
                    setSelectedRole("customer");
                    setStep("phone");
                  }}
                  className="flex items-center justify-between p-4 bg-teal-50/50 hover:bg-teal-50 border-2 border-teal-500/20 hover:border-teal-500 rounded-2xl transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-teal-600 text-white p-3 rounded-xl shadow-md group-hover:scale-105 transition-transform">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-sm">
                        {lang === "bn" ? "🔧 আমার সার্ভিস প্রয়োজন" : "🔧 Service Needed (Customer)"}
                      </h4>
                      <p className="text-2xs text-gray-500 mt-0.5">
                        {lang === "bn" ? "বাসার ফ্যান, এসি, প্লাম্বিং ইত্যাদি মেরামত করান" : "Request verified technicians instantly to your home"}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setSelectedRole("provider");
                    setStep("phone");
                  }}
                  className="flex items-center justify-between p-4 bg-emerald-50/50 hover:bg-emerald-50 border-2 border-emerald-500/20 hover:border-emerald-500 rounded-2xl transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-600 text-white p-3 rounded-xl shadow-md group-hover:scale-105 transition-transform">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-sm">
                        {lang === "bn" ? "💼 আমি কাজ করতে চাই" : "💼 Become a Provider (Provider)"}
                      </h4>
                      <p className="text-2xs text-gray-500 mt-0.5">
                        {lang === "bn" ? "আপনার টেকনিক্যাল স্কিল দিয়ে প্রতিদিন স্বাধীন আয় করুন" : "Earn independently using your technical services & skills"}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="text-center pt-2">
                <p className="text-[11px] text-gray-400 font-medium">
                  {lang === "bn"
                    ? "টেস্ট করতে অ্যাডমিন অ্যাকাউন্টে লগইন করতে পারেন: 01999888777 (কোড: 1234)"
                    : "To test as admin, use phone: 01999888777 (OTP code: 1234)"}
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Phone Input */}
          {step === "phone" && (
            <div className="space-y-4">
              <div className="text-center">
                <h4 className="font-extrabold text-gray-800 text-sm">
                  {lang === "bn" ? "মোবাইল নম্বর যাচাই করুন" : "Verify Mobile Number"}
                </h4>
                <p className="text-2xs text-gray-500 mt-1">
                  {lang === "bn" ? "যেকোনো একটি সচল মোবাইল নম্বর দিয়ে ওটিপি পাঠান" : "Verify your identity with an 11-digit local mobile number"}
                </p>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold font-mono">
                    BD +88
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="01712345678"
                    maxLength={11}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-20 pr-4 py-3 text-sm focus:outline-none focus:border-teal-500 font-mono tracking-wider font-semibold"
                  />
                </div>

                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs md:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>{loading ? "Sending..." : (lang === "bn" ? "ভেরিফিকেশন কোড পাঠান" : "Send Verification Code")}</span>
                </button>

                <button
                  onClick={() => setStep("role")}
                  className="w-full text-center text-xs text-teal-600 hover:underline font-bold"
                >
                  {lang === "bn" ? "পেছনে যান" : "Go Back"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: OTP Code Entry */}
          {step === "otp" && (
            <div className="space-y-4">
              <div className="text-center">
                <h4 className="font-extrabold text-gray-800 text-sm">
                  {lang === "bn" ? "ওটিপি ইনপুট দিন" : "Enter Verification OTP"}
                </h4>
                <p className="text-2xs text-gray-500 mt-1">
                  {lang === "bn" ? `কোড পাঠানো হয়েছে: ${phone}` : `A code has been sent to ${phone}`}
                </p>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 4-Digit Code"
                    maxLength={4}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-teal-500 text-center font-mono tracking-[1rem] font-bold"
                  />
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs md:text-sm shadow-md transition-all"
                >
                  {loading ? "Verifying..." : (lang === "bn" ? "কোড যাচাই করুন" : "Verify & Continue")}
                </button>

                <div className="flex justify-between text-xs px-1">
                  <button
                    onClick={() => {
                      setStep("phone");
                      setShowOtpBanner(false);
                    }}
                    className="text-gray-400 hover:underline font-semibold"
                  >
                    {lang === "bn" ? "নম্বর পরিবর্তন করুন" : "Change Number"}
                  </button>
                  <button
                    onClick={handleSendOtp}
                    className="text-teal-600 hover:underline font-bold"
                  >
                    {lang === "bn" ? "কোড পাননি? আবার পাঠান" : "Resend Code"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Customer Register Wizard */}
          {step === "register_customer" && (
            <div className="space-y-4">
              <div className="text-center">
                <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-2xs font-bold uppercase tracking-wider font-mono">
                  CUSTOMER SIGNUP
                </span>
                <h4 className="font-extrabold text-gray-800 text-sm mt-2">
                  {lang === "bn" ? "নতুন প্রোফাইল তৈরি করুন" : "Create Customer Account"}
                </h4>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "আপনার পুরো নাম" : "Your Full Name"}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Shakil Ahmed"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-teal-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "আপনার ঠিকানা / বিভাগ" : "District / Division"}
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-teal-500 font-semibold text-gray-700"
                  >
                    <option value="Khulna">Khulna (খুলনা)</option>
                    <option value="Dhaka">Dhaka (ঢাকা)</option>
                    <option value="Chittagong">Chittagong (চট্টগ্রাম)</option>
                    <option value="Sylhet">Sylhet (সিলেট)</option>
                    <option value="Rajshahi">Rajshahi (রাজশাহী)</option>
                  </select>
                </div>

                <button
                  onClick={handleRegisterCustomer}
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs md:text-sm shadow-md transition-all mt-2"
                >
                  {loading ? "Creating..." : (lang === "bn" ? "অ্যাকাউন্ট তৈরি করুন" : "Complete Registration")}
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Provider Register Wizard */}
          {step === "register_provider" && (
            <div className="space-y-4 max-h-[35rem] overflow-y-auto pr-1">
              <div className="text-center">
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-2xs font-bold uppercase tracking-wider font-mono">
                  PROVIDER KYC REGISTRATION
                </span>
                <h4 className="font-extrabold text-gray-800 text-sm mt-2">
                  {lang === "bn" ? "টেকনিশিয়ান প্রোফাইল রেজিস্ট্রেশন" : "Skill Profile Setup"}
                </h4>
              </div>

              <div className="space-y-3 text-left">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    {lang === "bn" ? "আপনার পুরো নাম" : "Your Full Name"}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Al-Amin Hossain"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-teal-500 font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">
                      {lang === "bn" ? "সার্ভিস ক্যাটাগরি" : "Service Select"}
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value as ServiceType)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500"
                    >
                      <option value="electrician">Electrician</option>
                      <option value="plumber">Plumber</option>
                      <option value="ac">AC Specialist</option>
                      <option value="cctv">CCTV Expert</option>
                      <option value="cleaner">Cleaner</option>
                      <option value="driver">Driver</option>
                      <option value="tutor">Private Tutor</option>
                      <option value="mason">Mason</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">
                      {lang === "bn" ? "আপনার জেলা" : "District"}
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500"
                    >
                      <option value="Khulna">Khulna</option>
                      <option value="Dhaka">Dhaka</option>
                      <option value="Chittagong">Chittagong</option>
                      <option value="Sylhet">Sylhet</option>
                      <option value="Rajshahi">Rajshahi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    {lang === "bn" ? "এনআইডি নাম্বার (১০ ডিজিট)" : "NID Card Number (10 Digits)"}
                  </label>
                  <input
                    type="text"
                    value={nidNumber}
                    onChange={(e) => setNidNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="45XXXXXXXX"
                    maxLength={10}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-teal-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    {lang === "bn" ? "বিকাশ/নগদ নম্বর (পেমেন্ট)" : "bKash/Nagad Wallet Number"}
                  </label>
                  <input
                    type="tel"
                    value={mfsNumber}
                    onChange={(e) => setMfsNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="017XXXXXXXX"
                    maxLength={11}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-teal-500 font-mono font-bold"
                  />
                </div>

                {/* Simulated Document Upload */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-3">
                  <span className="text-[10px] font-extrabold text-gray-400 block uppercase tracking-wider">
                    {lang === "bn" ? "এনআইডি ও লাইভ সেলফি ডকুমেন্ট" : "VERIFICATION ATTACHMENTS"}
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => simulateUpload("selfie")}
                      className={`border-2 border-dashed rounded-xl p-3 text-center flex flex-col items-center justify-center gap-1 text-2xs transition-all ${
                        selfieFile ? "border-emerald-500 bg-emerald-50/50 text-emerald-800" : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500"
                      }`}
                    >
                      <Camera className="w-4 h-4 text-teal-600" />
                      <span className="font-bold">{selfieFile ? "✓ Selfie Captured" : "Selfie Photo"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => simulateUpload("nid")}
                      className={`border-2 border-dashed rounded-xl p-3 text-center flex flex-col items-center justify-center gap-1 text-2xs transition-all ${
                        nidFrontFile ? "border-emerald-500 bg-emerald-50/50 text-emerald-800" : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500"
                      }`}
                    >
                      <Upload className="w-4 h-4 text-teal-600" />
                      <span className="font-bold">{nidFrontFile ? "✓ NID Saved" : "NID Front Side"}</span>
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleRegisterProvider}
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs md:text-sm shadow-md transition-all mt-2.5"
                >
                  {loading ? "Submitting..." : (lang === "bn" ? "আবেদন সাবমিট করুন" : "Submit & Start Earning")}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
