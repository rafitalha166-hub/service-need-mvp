import React, { useState, useEffect } from "react";
import { 
  User, Phone, CheckCircle, ShieldCheck, Camera, CreditCard, ToggleLeft, ToggleRight, 
  Radio, Bell, ArrowRight, X, Wallet, QrCode, Award, Check, Gift, AlertTriangle, 
  Sparkles, Copy, MapPin, ExternalLink
} from "lucide-react";
import { Provider, ServiceType, Language, Booking } from "../types";
import { translations } from "../utils/translations";

interface ProviderDashboardProps {
  lang: Language;
  onProviderUpdate: (provider: Provider) => void;
  activeProvider: Provider | null;
  incomingOrder: { id: string; service: string; budget: number; customer: string; location: string } | null;
  onAcceptOrder: (bookingId: string) => void;
  onRejectOrder: () => void;
  activeBooking?: Booking | null;
  onCompleteJobWithOtp?: (otp: string) => Promise<{ success: boolean; bonusMessageEn?: string; bonusMessageBn?: string; error?: string }>;
  onVerifyRecharge?: (amount: number, senderPhone: string, paymentMethod: string) => Promise<{ success: boolean; messageEn?: string; messageBn?: string; error?: string }>;
}

export default function ProviderDashboard({
  lang,
  onProviderUpdate,
  activeProvider,
  incomingOrder,
  onAcceptOrder,
  onRejectOrder,
  activeBooking,
  onCompleteJobWithOtp,
  onVerifyRecharge,
}: ProviderDashboardProps) {
  // Local states for registration
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>("electrician");
  const [nidNumber, setNidNumber] = useState("");
  const [mfsNumber, setMfsNumber] = useState("");
  const [selfieMock, setSelfieMock] = useState<string | null>(null);
  const [nidMock, setNidMock] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  // OpenCV biometric scan mock state
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [faceVerified, setFaceVerified] = useState(false);

  // Modals
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  
  // Wallet Recharge state
  const [rechargeAmount, setRechargeAmount] = useState("200");
  const [rechargeSender, setRechargeSender] = useState("");
  const [rechargeMfs, setRechargeMfs] = useState<"bkash" | "nagad">("bkash");
  const [rechargeSuccess, setRechargeSuccess] = useState("");
  const [rechargeError, setRechargeError] = useState("");
  const [rechargeLoading, setRechargeLoading] = useState(false);

  // Secure Job Completion OTP state
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [bonusAlert, setBonusAlert] = useState<{en: string; bn: string} | null>(null);

  // Referral copy
  const [copiedReferral, setCopiedReferral] = useState(false);

  // Countdown timer for incoming order (15 seconds)
  const [timeLeft, setTimeLeft] = useState(15);

  // Edit Profile States
  const [editBasePrice, setEditBasePrice] = useState(350);
  const [editExperience, setEditExperience] = useState(5);
  const [editAboutMeEn, setEditAboutMeEn] = useState("");
  const [editAboutMeBn, setEditAboutMeBn] = useState("");
  const [editServiceAreaEn, setEditServiceAreaEn] = useState("");
  const [editServiceAreaBn, setEditServiceAreaBn] = useState("");
  const [profileSaveSuccess, setProfileSaveSuccess] = useState("");
  const [profileSaveLoading, setProfileSaveLoading] = useState(false);

  // Subscription Tier States
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [subscriptionSuccess, setSubscriptionSuccess] = useState("");
  const [subscriptionError, setSubscriptionError] = useState("");

  // Commission & Fraud Simulation States
  const [commissionLoading, setCommissionLoading] = useState(false);
  const [commissionSuccess, setCommissionSuccess] = useState("");
  const [commissionError, setCommissionError] = useState("");
  const [simulationLoading, setSimulationLoading] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    if (activeProvider) {
      setName(activeProvider.name);
      setPhone(activeProvider.phone);
      setServiceType(activeProvider.serviceType);
      setNidNumber(activeProvider.nidNumber || "");
      setMfsNumber(activeProvider.mfsNumber || "");
      setIsRegistered(true);
      if (activeProvider.avatar && activeProvider.avatar.includes("unsplash")) {
        setSelfieMock(activeProvider.avatar);
        setFaceVerified(true);
      }
      setEditBasePrice(activeProvider.basePrice || 350);
      setEditExperience(activeProvider.experienceYears || 5);
      setEditAboutMeEn(activeProvider.aboutMeEn || "");
      setEditAboutMeBn(activeProvider.aboutMeBn || "");
      setEditServiceAreaEn(activeProvider.serviceAreaEn || "");
      setEditServiceAreaBn(activeProvider.serviceAreaBn || "");
    }
  }, [activeProvider]);

  // Handle incoming order countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (incomingOrder) {
      setTimeLeft(15);
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onRejectOrder(); // Reject automatically if times out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [incomingOrder]);

  // OpenCV Face verification simulation
  const startBiometricFaceScan = () => {
    setIsScanningFace(true);
    setScanProgress(0);
    setFaceVerified(false);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsScanningFace(false);
            setFaceVerified(true);
            setSelfieMock("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80");
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !nidNumber || !mfsNumber) {
      alert(lang === "bn" ? "দয়া করে সব তথ্য পূরণ করুন।" : "Please fill in all details.");
      return;
    }
    if (!faceVerified) {
      alert(lang === "bn" ? "দয়া করে প্রথমে ফেস ভেরিফিকেশন সম্পন্ন করুন।" : "Please complete OpenCV Face Verification first.");
      return;
    }

    const newProvider: Provider = {
      id: activeProvider?.id || "p_user_" + Date.now(),
      name,
      serviceType,
      rating: 4.9,
      completionRate: 98,
      responseTimeMin: 5,
      basePrice: serviceType === "ac" ? 600 : serviceType === "tutor" ? 1200 : 350,
      distanceKm: 1.0,
      isVerified: true, 
      phone,
      avatar: selfieMock || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150",
      status: "online",
      nidStatus: "verified",
      nidNumber,
      mfsNumber,
      walletBalance: 250, // Starting balance
      completedJobsCount: 8, // Near 10 jobs milestone
      portfolioUrls: [
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300",
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300",
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300"
      ],
      skillsCertificateUrl: "https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=300"
    };

    onProviderUpdate(newProvider);
    setIsRegistered(true);
  };

  const handleToggleOnline = () => {
    if (!activeProvider) return;
    const updatedStatus = activeProvider.status === "online" ? "offline" : "online";
    onProviderUpdate({
      ...activeProvider,
      status: updatedStatus
    });
  };

  // Mock upload for NID Card
  const simulateNidUpload = () => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setNidMock("NID_SCAN_CONFIRMED.PDF");
    }, 1000);
  };

  // Handle OTP complete submission
  const handleOtpVerifyAndComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) return;
    setOtpLoading(true);
    setOtpError("");
    setOtpSuccess("");

    if (onCompleteJobWithOtp) {
      const res = await onCompleteJobWithOtp(otpCode);
      setOtpLoading(false);
      if (res.success) {
        setOtpSuccess(lang === "bn" ? "কাজ সফলভাবে সম্পন্ন হয়েছে!" : "Job successfully completed!");
        setOtpCode("");
        if (res.bonusMessageEn && res.bonusMessageBn) {
          setBonusAlert({
            en: res.bonusMessageEn,
            bn: res.bonusMessageBn
          });
        }
      } else {
        setOtpError(res.error || (lang === "bn" ? "ভুল ওটিপি কোড। অনুগ্রহ করে সঠিক ৪-ডিজিট কোড দিন।" : "Incorrect OTP code. Please enter the correct code."));
      }
    } else {
      setOtpLoading(false);
      setOtpError("Integration helper missing.");
    }
  };

  // Handle Wallet Recharge
  const handleRechargeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rechargeAmount.trim() || !rechargeSender.trim()) {
      setRechargeError(lang === "bn" ? "সব ঘর পূরণ করুন" : "Fill all fields");
      return;
    }
    setRechargeLoading(true);
    setRechargeError("");
    setRechargeSuccess("");

    if (onVerifyRecharge) {
      const amount = Number(rechargeAmount);
      const res = await onVerifyRecharge(amount, rechargeSender, rechargeMfs);
      setRechargeLoading(false);
      if (res.success) {
        setRechargeSuccess(lang === "bn" ? res.messageBn || "রিচার্জ সফল!" : res.messageEn || "Recharge successful!");
        setRechargeSender("");
      } else {
        setRechargeError(res.error || "Failed");
      }
    } else {
      setRechargeLoading(false);
      setRechargeError("Recharge integration helper missing.");
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProvider) return;
    setProfileSaveLoading(true);
    setProfileSaveSuccess("");
    try {
      const response = await fetch("/api/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeProvider.id,
          basePrice: Number(editBasePrice),
          experienceYears: Number(editExperience),
          aboutMeEn: editAboutMeEn,
          aboutMeBn: editAboutMeBn,
          serviceAreaEn: editServiceAreaEn,
          serviceAreaBn: editServiceAreaBn,
        })
      });
      if (response.ok) {
        const updated = await response.json();
        onProviderUpdate(updated);
        setProfileSaveSuccess(lang === "bn" ? "প্রোফাইল ও রেট সফলভাবে আপডেট করা হয়েছে!" : "Profile & Base Rate successfully updated!");
        setTimeout(() => setProfileSaveSuccess(""), 4000);
      } else {
        alert("Failed to update profile settings.");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating profile.");
    } finally {
      setProfileSaveLoading(false);
    }
  };

  const handleUpgradeSubscription = async (tier: 'free' | 'silver' | 'gold' | 'platinum') => {
    if (!activeProvider) return;
    setSubscriptionLoading(true);
    setSubscriptionSuccess("");
    setSubscriptionError("");
    try {
      const response = await fetch(`/api/providers/${activeProvider.id}/upgrade-subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        onProviderUpdate(data.provider);
        setSubscriptionSuccess(lang === "bn" ? data.messageBn : data.messageEn);
        setTimeout(() => setSubscriptionSuccess(""), 5000);
      } else {
        setSubscriptionError(data.error || "Failed to upgrade subscription.");
        setTimeout(() => setSubscriptionError(""), 5000);
      }
    } catch (err) {
      console.error(err);
      setSubscriptionError("Connection error. Could not upgrade subscription.");
      setTimeout(() => setSubscriptionError(""), 5000);
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const handlePayCommission = async (method: 'wallet' | 'bkash' | 'nagad') => {
    if (!activeProvider) return;
    setCommissionLoading(true);
    setCommissionSuccess("");
    setCommissionError("");
    try {
      const response = await fetch(`/api/providers/${activeProvider.id}/pay-commission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        onProviderUpdate(data.provider);
        setCommissionSuccess(lang === "bn" ? data.messageBn : data.messageEn);
        setTimeout(() => setCommissionSuccess(""), 5000);
      } else {
        setCommissionError(data.error || "Failed to pay commission.");
        setTimeout(() => setCommissionError(""), 5000);
      }
    } catch (err) {
      console.error(err);
      setCommissionError("Connection error. Could not process payment.");
      setTimeout(() => setCommissionError(""), 5000);
    } finally {
      setCommissionLoading(false);
    }
  };

  const handleSetCommissionDeadline = async (deadline: '7days' | '30days') => {
    if (!activeProvider) return;
    try {
      const response = await fetch(`/api/providers/${activeProvider.id}/set-commission-deadline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deadline })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        onProviderUpdate(data.provider);
      }
    } catch (err) {
      console.error("Failed to update payment choice:", err);
    }
  };

  const handleSimulateSuspensionTrigger = async (action: 'warn' | 'suspend' | 'clear') => {
    if (!activeProvider) return;
    setSimulationLoading(true);
    try {
      const response = await fetch(`/api/providers/${activeProvider.id}/simulate-suspension-trigger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        onProviderUpdate(data.provider);
        alert(lang === "bn" ? data.messageBn : data.messageEn);
      }
    } catch (err) {
      console.error(err);
      alert("Simulation error.");
    } finally {
      setSimulationLoading(false);
    }
  };

  // Mask sensitive credentials for privacy compliance
  const maskPhone = (ph: string) => {
    if (!ph || ph.length < 7) return ph;
    return ph.slice(0, 3) + "*****" + ph.slice(-3);
  };

  const maskNid = (nid: string) => {
    if (!nid || nid.length < 6) return nid;
    return nid.slice(0, 3) + "*****" + nid.slice(-2);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 md:p-6" id="provider_workspace">
      
      {/* 1. Registration Screen */}
      {!isRegistered ? (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-teal-600" />
              <span>{lang === "bn" ? "টেকনিশিয়ান রেজিস্ট্রেশন ফর্ম" : "Become an Independent Service Provider"}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {lang === "bn" 
                ? "আইডি কার্ড সাবমিট ও লাইভ ফেস স্ক্যান করে ইনস্ট্যান্ট ভেরিফাইড ব্যাজ লাভ করুন এবং সরাসরি কাজ শুরু করুন।"
                : "Verify your credentials, complete the dynamic biometric check & unlock direct client orders."
              }
            </p>
          </div>

          {/* OpenCV camera scanner widget */}
          <div className="bg-slate-900 rounded-2xl p-4 text-center border border-slate-800 text-white relative overflow-hidden flex flex-col items-center justify-center min-h-[160px]">
            {isScanningFace ? (
              <div className="space-y-3.5 w-full max-w-[240px]">
                <div className="relative w-24 h-24 mx-auto rounded-full border-4 border-dashed border-teal-400 animate-spin flex items-center justify-center">
                  <Camera className="w-8 h-8 text-teal-300 absolute" />
                </div>
                <div className="space-y-1">
                  <p className="text-2xs font-mono text-teal-400 animate-pulse">
                    [ OpenCV Biometric Matcher active ]
                  </p>
                  <p className="text-xs font-bold font-mono">Scanning Face: {scanProgress}%</p>
                </div>
              </div>
            ) : faceVerified ? (
              <div className="space-y-2 text-center">
                <div className="bg-emerald-500/10 border border-emerald-500 p-2 rounded-full inline-flex">
                  <CheckCircle className="w-8 h-8 text-emerald-400 fill-current" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-400 font-mono">[ FACE BIOMETRIC REGISTERED ]</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Similarity match 99.4% with Smart ID Card photo.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 py-2 text-center">
                <Camera className="w-8 h-8 text-slate-500 mx-auto" />
                <div>
                  <h4 className="text-xs font-extrabold text-slate-300">OpenCV Face ID Verification</h4>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                    {lang === "bn" 
                      ? "আমাদের এআই সিস্টেম ক্যামেরা ব্যবহার করে আপনার ফেস স্ক্যান করবে সিকিউরিটি এবং সেফটির জন্য।"
                      : "We use an integrated computer-vision frame mapping to prevent fake profiles & scam duplication."
                    }
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startBiometricFaceScan}
                  className="bg-teal-600 hover:bg-teal-500 text-white text-2xs font-extrabold px-4 py-2 rounded-xl transition-all shadow active:scale-95 cursor-pointer"
                >
                  📸 Start Live Face Check
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "আপনার পুরো নাম" : "Full Name"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Al-Amin Hossain"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "মোবাইল নম্বর (ওটিপি ভেরিফাইড)" : "Phone Number (OTP Verification)"}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01712345678"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.serviceSelect}
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceType)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="electrician">{t.electrician}</option>
                <option value="plumber">{t.plumber}</option>
                <option value="ac">{t.ac}</option>
                <option value="cctv">{t.cctv}</option>
                <option value="cleaner">{t.cleaner}</option>
                <option value="driver">{t.driver}</option>
                <option value="tutor">{t.tutor}</option>
                <option value="mason">{t.mason}</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "বিকাশ/নগদ নম্বর (উইথড্র ও রিচার্জ)" : "bKash/Nagad Wallet Number"}
              </label>
              <input
                type="tel"
                value={mfsNumber}
                onChange={(e) => setMfsNumber(e.target.value)}
                placeholder="e.g. 01712345678"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          {/* Verification details */}
          <div className="bg-slate-50 rounded-xl p-4 border border-gray-100 space-y-3">
            <h4 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>{t.nidVerification}</span>
            </h4>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.nidPlaceholder}
              </label>
              <input
                type="text"
                value={nidNumber}
                onChange={(e) => setNidNumber(e.target.value)}
                placeholder="NID / Smart Card Number"
                maxLength={10}
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-teal-500 font-mono"
                required
              />
            </div>

            {/* Simulated file upload */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={simulateNidUpload}
                className="bg-white hover:bg-gray-50 border border-dashed border-gray-300 rounded-lg p-3 text-center text-2xs font-semibold text-gray-600 flex flex-col items-center justify-center gap-1"
              >
                <CreditCard className="w-4 h-4 text-teal-600" />
                <span>{nidMock ? "✓ NID Front Saved" : t.nidFront}</span>
              </button>
              <button
                type="button"
                onClick={simulateNidUpload}
                className="bg-white hover:bg-gray-50 border border-dashed border-gray-300 rounded-lg p-3 text-center text-2xs font-semibold text-gray-600 flex flex-col items-center justify-center gap-1"
              >
                <Award className="w-4 h-4 text-teal-600" />
                <span>{nidMock ? "✓ Vocational Certificate" : "Skills Cert Photo"}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all duration-300 text-xs md:text-sm flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{t.submitVerification}</span>
          </button>
        </form>
      ) : (
        /* 2. Active Logged-In Profile Screen */
        <div className="space-y-6">
          <div className="flex items-start justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <img
                src={activeProvider?.avatar}
                alt={activeProvider?.name}
                className="w-14 h-14 rounded-full border-2 border-teal-500 object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-gray-900 text-sm md:text-base">
                    {activeProvider?.name}
                  </h4>
                  {activeProvider?.isVerified && (
                    <span className="bg-teal-500 text-white p-0.5 rounded-full shrink-0" title={t.verifyBadge}>
                      <CheckCircle className="w-3.5 h-3.5 fill-current" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-mono">
                  {lang === "bn" ? t[activeProvider!.serviceType] : activeProvider?.serviceType} Expert
                </p>
                <span className="inline-flex bg-teal-50 text-teal-700 px-2 py-0.5 rounded text-[10px] font-bold mt-1 font-mono">
                  {t.verificationApproved}
                </span>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={handleToggleOnline}
              className="flex items-center gap-1.5 focus:outline-none"
            >
              {activeProvider?.status === "online" ? (
                <>
                  <span className="text-2xs font-bold text-teal-600 uppercase font-mono">{t.statusOnline}</span>
                  <ToggleRight className="w-9 h-9 text-teal-600 cursor-pointer" />
                </>
              ) : activeProvider?.status === "busy" ? (
                <>
                  <span className="text-2xs font-bold text-amber-600 uppercase font-mono">BUSY</span>
                  <span className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs font-black">⚙️</span>
                </>
              ) : (
                <>
                  <span className="text-2xs font-bold text-gray-400 uppercase font-mono">{t.statusOffline}</span>
                  <ToggleLeft className="w-9 h-9 text-gray-300 cursor-pointer" />
                </>
              )}
            </button>
          </div>

          {activeProvider?.isSuspended ? (
            /* SUSPENDED VIEW - BLOCKS ALL FUNCTIONALITY */
            <div className="bg-rose-50 border-2 border-rose-500 rounded-3xl p-5 md:p-6 space-y-6 shadow-xl animate-in fade-in zoom-in-95" id="suspended_notice_block">
              <div className="text-center space-y-3">
                <div className="inline-flex bg-rose-600 text-white p-3 rounded-full animate-bounce">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-rose-700 font-black text-sm md:text-base uppercase tracking-wide">
                    ⚠️ Account Temporarily Suspended
                  </h3>
                  <p className="text-xs text-rose-800 font-bold">
                    প্রোভাইডার অ্যাকাউন্ট সাময়িকভাবে লক করা হয়েছে
                  </p>
                  <p className="text-3xs text-gray-400 font-mono tracking-wider">
                    REASON: COMM_ARREARS_EXCEEDED // IP_FLAGGED
                  </p>
                </div>
              </div>

              {/* Warnings and Legal Threats details */}
              <div className="bg-white border border-rose-200 rounded-2xl p-4 space-y-3 text-2xs text-slate-700 leading-relaxed font-medium">
                <p className="text-rose-600 font-extrabold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{lang === "bn" ? "জরুরি নোটিশ এবং আইনানুগ সতর্কবার্তা:" : "URGENT LEGAL NOTICE & WARNING:"}</span>
                </p>
                <p>
                  {lang === "bn"
                    ? "সার্ভিসনিড প্ল্যাটফর্মে গ্রাহকদের থেকে Cash on Service-এর মাধ্যমে আপনি পূর্ণ পেমেন্ট গ্রহণ করেছেন, কিন্তু কোম্পানির পাওনা কমিশন ৳" + (activeProvider.dueCommission || 0) + " পরিশোধ করেননি।"
                    : "You have completed jobs and collected payments directly in Cash from customers, but failed to settle the platform's due commission of ৳" + (activeProvider.dueCommission || 0) + "."
                  }
                </p>
                <div className="border-l-2 border-rose-500 pl-2.5 space-y-1 bg-rose-50/30 py-1 font-bold text-slate-800">
                  <p>🚫 {lang === "bn" ? "১. আপনার ডিভাইস আইডি এবং আইপি অ্যাড্রেস (IP Address) স্থায়ীভাবে নিষিদ্ধ করা হবে।" : "1. Your Device ID and IP Address will be permanently banned from the ServiceNeed network."}</p>
                  <p>🚫 {lang === "bn" ? "২. আপনার স্মার্ট কার্ড (NID) এবং লাইভ ফেস রেকর্ড স্থায়ীভাবে কালোতালিকাভুক্ত (Blacklisted) করা হবে।" : "2. Your NID / Smart Card and live face biometric profile will be blacklisted across all job networks."}</p>
                  <p>💼 {lang === "bn" ? "৩. ডিজিটাল বিশ্বাসভঙ্গ এবং বাণিজ্যিক প্রতারণার অভিযোগে আইনগত মামলার সম্মুখীন হতে হবে।" : "3. You will face formal legal action / prosecution under the Consumer Trust Acts of Bangladesh."}</p>
                </div>
                <p className="text-slate-500 text-3xs italic">
                  {lang === "bn"
                    ? "* কমিশন পরিশোধের সাথে সাথে আপনার অ্যাকাউন্টটি স্বয়ংক্রিয়ভাবে পুনরায় সচল হবে এবং আপনি নতুন কাজ গ্রহণ করতে পারবেন।"
                    : "* Settle your dues immediately to restore clean status and unlock new customer job assignments."
                  }
                </p>
              </div>

              {/* Payment Settlement panel */}
              <div className="bg-white border border-rose-150 rounded-2xl p-4 space-y-4 shadow-sm">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-2xs font-bold text-gray-700">
                    {lang === "bn" ? "পরিশোধযোগ্য মোট পাওনা:" : "Total Amount Owed:"}
                  </span>
                  <span className="text-lg font-black text-rose-600 font-mono">
                    ৳ {activeProvider.dueCommission || 0}
                  </span>
                </div>

                {/* Preferred schedule settings choice */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-600 block">
                    {lang === "bn" ? "আপনার কমিশন পরিশোধের মেয়াদ নির্বাচন করুন:" : "Choose Your Preferred Payment Schedule:"}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetCommissionDeadline("7days")}
                      className={`py-1.5 px-2 rounded-lg text-3xs font-bold font-mono transition-all border ${
                        activeProvider.dueCommissionDeadline === "7days"
                          ? "bg-rose-500 border-rose-500 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {lang === "bn" ? "৭ দিন (সাপ্তাহিক)" : "Weekly (7 Days)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetCommissionDeadline("30days")}
                      className={`py-1.5 px-2 rounded-lg text-3xs font-bold font-mono transition-all border ${
                        activeProvider.dueCommissionDeadline === "30days"
                          ? "bg-rose-500 border-rose-500 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {lang === "bn" ? "৩০ দিন (মাসিক)" : "Monthly (30 Days)"}
                    </button>
                  </div>
                </div>

                {/* Payment Action buttons */}
                {commissionError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-800 rounded-xl p-3 text-3xs font-bold">
                    ⚠️ {commissionError}
                  </div>
                )}
                {commissionSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 text-3xs font-bold">
                    ✓ {commissionSuccess}
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={commissionLoading}
                    onClick={() => handlePayCommission("bkash")}
                    className="w-full bg-[#e11d48] hover:bg-rose-700 text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span>{commissionLoading ? "Processing..." : (lang === "bn" ? "বিকাশ / নগদ দিয়ে সরাসরি পরিশোধ" : "Settle Now via bKash / Nagad")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={commissionLoading || (activeProvider.walletBalance || 0) < (activeProvider.dueCommission || 0)}
                    onClick={() => handlePayCommission("wallet")}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-2xs font-extrabold transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span>{lang === "bn" ? `ওয়ালেট ব্যালেন্স থেকে কাটুন (ব্যালেন্স: ৳${activeProvider.walletBalance || 0})` : `Deduct from Wallet (Balance: ৳${activeProvider.walletBalance || 0})`}</span>
                  </button>
                </div>
              </div>

              {/* Sandbox Control block to easily toggle for proof of work */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <p className="text-[10px] font-bold font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1">
                  <span>⚙️ Sandbox Security Simulator Panel</span>
                </p>
                <p className="text-[10px] text-slate-300 font-medium">
                  Use these simulation buttons to toggle warning or suspension states for testing the fraud protection features.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSimulateSuspensionTrigger("clear")}
                    className="bg-emerald-600 hover:bg-emerald-500 px-2 py-1 rounded text-3xs font-bold font-mono uppercase tracking-wider"
                  >
                    Clear Suspension & Due
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Normal Dashboard Warning Banner if they have dues or warnings */}
              {activeProvider && (activeProvider.dueCommission || 0) > 0 && (
                <div className={`border rounded-2xl p-4 space-y-3 shadow-sm animate-in slide-in-from-top duration-300 ${
                  activeProvider.suspensionWarning 
                    ? "bg-rose-50 border-rose-200 text-rose-900" 
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}>
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className={`w-5 h-5 shrink-0 ${activeProvider.suspensionWarning ? "text-rose-600 animate-pulse" : "text-amber-600"}`} />
                    <div className="space-y-1">
                      <h5 className="font-extrabold text-xs">
                        {activeProvider.suspensionWarning
                          ? (lang === "bn" ? "⚠️ জরুরি সতর্কবার্তা: পেমেন্ট না দিলে অ্যাকাউন্ট ব্লক করা হবে!" : "⚠️ CRITICAL WARNING: Impending IP & Account Suspension!")
                          : (lang === "bn" ? "💡 বকেয়া কমিশন পরিশোধ করুন" : "💡 Outstanding Platform Commission Due")
                        }
                      </h5>
                      <p className="text-[10px] md:text-xs leading-normal font-semibold">
                        {lang === "bn"
                          ? `কাস্টমারদের থেকে ক্যাশ নিয়ে কাজ সম্পন্ন করায় কোম্পানির বকেয়া কমিশন: ৳${activeProvider.dueCommission}। পরিশোধের নির্ধারিত মেয়াদ: ${activeProvider.dueCommissionDeadline === "7days" ? "৭ দিন (সাপ্তাহিক)" : "৩০ দিন (মাসিক)"}। দ্রুত পরিশোধ না করলে অ্যাকাউন্টটি ব্লক করে আইনানুগ ব্যবস্থা নেওয়া হবে।`
                          : `You have ৳${activeProvider.dueCommission} unpaid platform commission from Cash jobs. Selected schedule choice: ${activeProvider.dueCommissionDeadline === "7days" ? "Weekly (7 days)" : "Monthly (30 days)"}. Please settle soon to protect your NID/IP registration.`
                        }
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 border-t border-gray-150/50 justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-gray-500">
                        {lang === "bn" ? "মেয়াদ পরিবর্তন করুন:" : "Change Schedule:"}
                      </span>
                      <select
                        value={activeProvider.dueCommissionDeadline || "7days"}
                        onChange={(e) => handleSetCommissionDeadline(e.target.value as '7days' | '30days')}
                        className="bg-white border border-gray-200 rounded px-1.5 py-0.5 text-3xs font-bold font-mono focus:outline-none"
                      >
                        <option value="7days">{lang === "bn" ? "৭ দিন (সাপ্তাহিক)" : "7 Days (Weekly)"}</option>
                        <option value="30days">{lang === "bn" ? "৩০ দিন (মাসিক)" : "30 Days (Monthly)"}</option>
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={commissionLoading}
                        onClick={() => handlePayCommission("bkash")}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer"
                      >
                        {lang === "bn" ? `বিকাশে দিন ৳${activeProvider.dueCommission}` : `Pay ৳${activeProvider.dueCommission} via bKash`}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Metrics (Dynamically Loaded) */}
              <div className="grid grid-cols-4 gap-2.5">
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center shadow-inner">
              <span className="text-[9px] text-gray-400 block uppercase tracking-wider">Rating</span>
              <span className="text-xs md:text-sm font-extrabold text-slate-800 font-mono">⭐ {activeProvider?.rating || "4.9"}</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center shadow-inner">
              <span className="text-[9px] text-gray-400 block uppercase tracking-wider">Jobs Done</span>
              <span className="text-xs md:text-sm font-extrabold text-slate-800 font-mono">💼 {activeProvider?.completedJobsCount ?? 8}</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center shadow-inner">
              <span className="text-[9px] text-gray-400 block uppercase tracking-wider">Accept Rate</span>
              <span className="text-xs md:text-sm font-extrabold text-slate-800 font-mono">📈 98%</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center shadow-inner relative group">
              <span className="text-[9px] text-gray-400 block uppercase tracking-wider">Wallet</span>
              <span className="text-xs md:text-sm font-extrabold text-teal-600 font-mono">৳ {activeProvider?.walletBalance ?? 250}</span>
            </div>
          </div>

          {/* Core Trust Actions Row */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 py-3 px-4 rounded-xl text-2xs md:text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-teal-600" />
              <span>{lang === "bn" ? "ডিজিটাল আইডি ও কিউআর" : "Verified QR Card Badge"}</span>
            </button>
            <button
              onClick={() => setIsRechargeModalOpen(true)}
              className="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 py-3 px-4 rounded-xl text-2xs md:text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            >
              <Wallet className="w-4 h-4 text-amber-600" />
              <span>{lang === "bn" ? "ওয়ালেট রিচার্জ" : "Recharge Wallet"}</span>
            </button>
          </div>

          {/* ACTIVE JOB TRACKER PANEL - CRITICAL ENGINE FOR OTP COMPLETION */}
          {activeBooking && activeBooking.matchedProviderId === activeProvider?.id && (
            <div className="bg-slate-900 text-white rounded-2xl p-4 md:p-5 border border-slate-800 space-y-4 shadow-xl animate-in fade-in duration-300">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500"></span>
                  </span>
                  <h4 className="font-extrabold text-teal-400 text-xs md:text-sm uppercase tracking-wider">
                    {lang === "bn" ? "চলমান কাজের বিবরণ" : "ACTIVE JOB ASSIGNED"}
                  </h4>
                </div>
                <span className="bg-teal-600/20 text-teal-400 text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono border border-teal-500/20">
                  {activeBooking.status.replace("_", " ")}
                </span>
              </div>

              {/* Security Warning about off-app contact leakage */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[10px] md:text-xs text-amber-300 leading-normal font-medium">
                  {lang === "bn"
                    ? "সতর্কতা: অ্যাপের বাইরে ব্যক্তিগত নম্বর বা বিকাশ শেয়ার করবেন না। অফ-অ্যাপ বুকিং করলে অ্যাকাউন্ট সাসপেন্ড হতে পারে।"
                    : "SCAM ALERT: Do not share personal phone numbers inside chat. Exchanging private contact details leads to automatic wallet lock."
                  }
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3 text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Customer</span>
                    <p className="font-bold text-slate-100">{activeBooking.customerName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Contact Phone</span>
                    {/* Phone masking in provider view to prevent platform leakage until accepted */}
                    <p className="font-bold text-teal-400 font-mono">
                      {activeBooking.status === "accepted" || activeBooking.status === "on_the_way" 
                        ? activeBooking.customerPhone 
                        : maskPhone(activeBooking.customerPhone)
                      }
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Budget Payout</span>
                    <p className="font-black text-emerald-400 font-mono text-sm">৳ {activeBooking.budget}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Address Details</span>
                    <p className="text-slate-100 truncate">{activeBooking.addressDetails}, {activeBooking.area}</p>
                  </div>
                </div>
              </div>

              {/* OTP Input Verification Form */}
              {activeBooking.status === "on_the_way" ? (
                <form onSubmit={handleOtpVerifyAndComplete} className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div>
                    <label className="text-2xs font-extrabold text-amber-400 uppercase tracking-widest block mb-1">
                      🔐 ENTER SECURE JOB COMPLETION OTP
                    </label>
                    <p className="text-3xs text-slate-400 leading-relaxed mb-2">
                      {lang === "bn"
                        ? "কাজ সফলভাবে সম্পন্ন করে কাস্টমারের স্ক্রিনে প্রদর্শিত ৪ সংখ্যার ওটিপি-টি সংগ্রহ করুন এবং নিচে দিন।"
                        : "Ask your customer for the 4-digit code shown on their map screen once your repair job is finished."
                      }
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="e.g. 1234"
                        maxLength={4}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-center font-bold font-mono text-teal-300 tracking-widest focus:outline-none focus:border-teal-500 focus:bg-slate-950"
                        required
                      />
                      <button
                        type="submit"
                        disabled={otpLoading}
                        className="bg-teal-600 hover:bg-teal-500 text-white font-extrabold px-4 py-2 rounded-xl text-2xs transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {otpLoading ? "Verifying..." : "Verify & Complete"}
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {otpError && (
                    <div className="text-rose-400 text-3xs font-bold font-mono bg-rose-900/10 p-2 rounded border border-rose-900/30">
                      ❌ {otpError}
                    </div>
                  )}

                  {otpSuccess && (
                    <div className="text-emerald-400 text-3xs font-bold font-mono bg-emerald-900/10 p-2 rounded border border-emerald-900/30">
                      🎉 {otpSuccess}
                    </div>
                  )}
                </form>
              ) : (
                <div className="text-center text-xs text-slate-400 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                  {lang === "bn"
                    ? "কাজ শুরু করার জন্য কাস্টমার স্ক্রিনে 'রওনা দিন' এ ক্লিক করুন।"
                    : "Departing simulation triggers GPS live route in real-time."
                  }
                </div>
              )}
            </div>
          )}

          {/* Interactive Confetti / Bonus notification banner */}
          {bonusAlert && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-4 shadow-lg space-y-2 animate-bounce relative">
              <button 
                onClick={() => setBonusAlert(null)}
                className="absolute top-2.5 right-2.5 text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                <Gift className="w-5 h-5 text-yellow-300 animate-bounce" />
                <h5 className="font-extrabold text-xs tracking-wider uppercase">
                  🏆 TRIP BONUSES ACCUMULATED!
                </h5>
              </div>
              <p className="text-2xs leading-relaxed font-semibold">
                {lang === "bn" ? bonusAlert.bn : bonusAlert.en}
              </p>
              <div className="flex items-center gap-1 text-yellow-200 text-3xs font-bold font-mono">
                <span>⭐ Fast Delivery Bonus (+৳50)</span>
                <span>•</span>
                <span>⭐ 5-Star Rating Bonus (+৳30)</span>
                {activeProvider && activeProvider.completedJobsCount && activeProvider.completedJobsCount % 10 === 0 && (
                  <>
                    <span>•</span>
                    <span>⭐ 10-Job Loyalty Bonus (+৳100)</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Referral loyalty program: Invite friends, earn ৳50 */}
          <div className="bg-gradient-to-br from-teal-600 to-teal-700 text-white rounded-2xl p-4 flex items-center justify-between shadow-md relative overflow-hidden group">
            <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-15 pointer-events-none transition-transform group-hover:scale-110">
              <Gift className="w-24 h-24 text-white" />
            </div>
            <div className="space-y-1 z-10">
              <span className="bg-teal-500 text-teal-100 text-[8px] font-extrabold uppercase px-2 py-0.5 rounded tracking-widest">
                REFERRAL ENGINE
              </span>
              <h5 className="font-extrabold text-xs md:text-sm">
                {lang === "bn" ? "বন্ধু রেফার করুন → ৫০৳ বোনাস পান!" : "Invite Friend → Earn ৳50"}
              </h5>
              <p className="text-[10px] text-teal-100/90 leading-normal max-w-xs">
                {lang === "bn"
                  ? "আপনার রেফারেল আইডি দিয়ে নতুন টেকনিশিয়ান জয়েন করালেই দুজনেই পাবেন ৫০/- টাকা ক্যাশ।"
                  : "Invite plumbing, electrical & vocational buddies to verify today and secure credits."
                }
              </p>
            </div>
            <button
              onClick={() => {
                setCopiedReferral(true);
                setTimeout(() => setCopiedReferral(false), 2000);
              }}
              className="bg-white hover:bg-teal-50 text-teal-800 px-3 py-2 rounded-xl text-2xs font-extrabold shadow-sm active:scale-95 shrink-0 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-teal-600" />
              <span>{copiedReferral ? "Copied" : "Copy Code"}</span>
            </button>
          </div>

          {/* Guidelines Banner */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex items-start gap-2.5">
            <Radio className="w-4 h-4 text-teal-600 animate-pulse shrink-0 mt-0.5" />
            <div>
              <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {lang === "bn" ? "স্বাধীন ইনকামের সুবর্ণ সুযোগ" : "FLEXIBLE FREEDOM EARNINGS"}
              </h5>
              <p className="text-xs text-slate-600 italic mt-0.5 leading-relaxed">
                "{t.banglaQuote}"
              </p>
            </div>
          </div>

          {/* SUBSCRIPTION PLANS PANEL */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 md:p-6 shadow-sm space-y-5" id="provider_subscriptions_section">
            <div className="border-b border-gray-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm md:text-base flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span>{lang === "bn" ? "প্রিমিয়াম সাবস্ক্রিপশন প্ল্যান" : "Premium Subscription & Benefits"}</span>
                </h4>
                <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase tracking-wider">
                  {lang === "bn" ? "০% কমিশন, অগ্রাধিকার ম্যাচিং এবং ভিজিবিলিটি বুস্ট" : "0% commission, prioritized matchmaking and instant job visibility"}
                </p>
              </div>
              <div className="shrink-0">
                <span className="bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                  {lang === "bn" ? "চলতি প্ল্যান: " : "Active Tier: "} 
                  <span className="font-black text-teal-600">
                    {activeProvider?.subscriptionTier ? activeProvider.subscriptionTier.toUpperCase() : "FREE"}
                  </span>
                </span>
              </div>
            </div>

            {/* Explanatory banner about unlimited free plan jobs */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-[10px] text-emerald-800 leading-relaxed font-semibold">
                {lang === "bn"
                  ? "✓ আনলিমিটেড কাজের সুবিধা: সার্ভিসনিড প্ল্যাটফর্মে ফ্রি প্ল্যানেও কাজের কোনো সীমা নেই! যত খুশি কাজ তত আয়। তবে প্রিমিয়াম ফিচারসমূহ (০% কমিশন ও ম্যাচিং বুস্টার) পেতে আপগ্রেড করুন।"
                  : "✓ Unlimited Job Guarantee: The FREE standard plan allows unlimited jobs & earnings forever! Upgrade only if you want 0% commission deductions and prioritised AI matching score boosts."
                }
              </p>
            </div>

            {/* Error & Success Feedback inside subscription section */}
            {subscriptionError && (
              <div className="bg-rose-50 border border-rose-150 text-rose-800 rounded-xl p-3 text-2xs font-extrabold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{subscriptionError}</span>
              </div>
            )}
            {subscriptionSuccess && (
              <div className="bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl p-3 text-2xs font-extrabold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{subscriptionSuccess}</span>
              </div>
            )}

            {/* Grid of Tiers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { 
                  id: "free" as const, 
                  nameEn: "Standard (Free)", 
                  nameBn: "স্ট্যান্ডার্ড (ফ্রি)", 
                  price: 0, 
                  commission: "8% commission", 
                  boosterEn: "Default Speed", 
                  boosterBn: "ডিফল্ট স্পিড", 
                  descEn: "Unlimited jobs. Standard matching rate.", 
                  descBn: "কাজের কোনো সীমা নেই। স্ট্যান্ডার্ড রেটে কাজের অফার পাবেন।" 
                },
                { 
                  id: "silver" as const, 
                  nameEn: "Silver Partner", 
                  nameBn: "সিলভার মেম্বার", 
                  price: 500, 
                  commission: "0% Commission", 
                  boosterEn: "+3 Pts Priority Booster", 
                  boosterBn: "+৩ পয়েন্ট অগ্রাধিকার", 
                  descEn: "0% platform commission on completed jobs.", 
                  descBn: "কোনো কমিশন কাটা হবে না। ৩ পয়েন্ট অগ্রাধিকার বুস্ট পাবেন।" 
                },
                { 
                  id: "gold" as const, 
                  nameEn: "Gold Partner", 
                  nameBn: "গোল্ড পার্টনার", 
                  price: 1000, 
                  commission: "0% Commission", 
                  boosterEn: "+6 Pts Priority Booster", 
                  boosterBn: "+৬ পয়েন্ট অগ্রাধিকার", 
                  descEn: "0% platform commission + 6 pts score boost.", 
                  descBn: "কমিশন ০%, সাথে ৬ পয়েন্ট অগ্রাধিকার এআই বুস্ট লাভ করুন।" 
                },
                { 
                  id: "platinum" as const, 
                  nameEn: "Platinum Elite", 
                  nameBn: "প্লাটিনাম এলিট", 
                  price: 2000, 
                  commission: "0% Commission", 
                  boosterEn: "+10 Pts Priority Booster", 
                  boosterBn: "+১০ পয়েন্ট অগ্রাধিকার", 
                  descEn: "0% platform commission + VIP matching priority.", 
                  descBn: "০% কমিশন ও সর্বোচ্চ ১০ পয়েন্ট এআই অগ্রাধিকার বুস্টার।" 
                }
              ].map((tier) => {
                const isCurrent = (activeProvider?.subscriptionTier || "free") === tier.id;
                return (
                  <div 
                    key={tier.id} 
                    className={`border rounded-2xl p-4 flex flex-col justify-between transition-all ${
                      isCurrent 
                        ? "border-teal-500 bg-teal-50/20 ring-1 ring-teal-500" 
                        : "border-gray-150 bg-white hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <h5 className="font-extrabold text-xs text-gray-900">
                          {lang === "bn" ? tier.nameBn : tier.nameEn}
                        </h5>
                        {isCurrent && (
                          <span className="bg-teal-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-lg font-black text-gray-900 font-mono">৳{tier.price}</span>
                        <span className="text-[10px] text-gray-400 block">/ {lang === "bn" ? "মাস" : "month"}</span>
                      </div>
                      <div className="space-y-1 pt-1.5 text-3xs font-semibold text-slate-700">
                        <p className="flex items-center gap-1 text-emerald-600">
                          <Check className="w-3 h-3" />
                          <span>{tier.commission}</span>
                        </p>
                        <p className="flex items-center gap-1 text-teal-600">
                          <Check className="w-3 h-3" />
                          <span>{lang === "bn" ? tier.boosterBn : tier.boosterEn}</span>
                        </p>
                      </div>
                      <p className="text-[10px] text-gray-400 pt-1 leading-normal font-medium">
                        {lang === "bn" ? tier.descBn : tier.descEn}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isCurrent || subscriptionLoading}
                      onClick={() => handleUpgradeSubscription(tier.id)}
                      className={`w-full mt-4 py-2 rounded-xl text-3xs font-extrabold uppercase transition-all tracking-wider ${
                        isCurrent
                          ? "bg-teal-100 text-teal-700 cursor-not-allowed"
                          : "bg-slate-900 hover:bg-slate-800 text-white active:scale-95 cursor-pointer"
                      }`}
                    >
                      {isCurrent 
                        ? (lang === "bn" ? "চলমান প্ল্যান" : "Active Plan") 
                        : (lang === "bn" ? `৳${tier.price} দিয়ে আপগ্রেড` : `Buy for ৳${tier.price}`)
                      }
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EDIT PROFILE & RATE SETTINGS PANEL */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
            <div className="border-b border-gray-100 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm md:text-base flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>{lang === "bn" ? "প্রোফাইল ও রেট সেটিংস" : "Edit Profile & Base Rate Settings"}</span>
              </h4>
              <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase tracking-wider">
                {lang === "bn" ? "আপনার রেট এবং প্রোফাইল তথ্য পরিবর্তন করুন" : "Set your custom pricing and business profile details"}
              </p>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4 text-left">
              
              {/* Custom Base Price Setup */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-700 block uppercase tracking-wide">
                    {lang === "bn" ? "সার্ভিস ফি / বেস রেট (টাকা)" : "Custom Base Rate (BDT)"}
                  </label>
                  <span className="text-xs font-mono font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                    ৳ {editBasePrice}
                  </span>
                </div>
                <input 
                  type="range"
                  min="200"
                  max="3000"
                  step="50"
                  value={editBasePrice}
                  onChange={(e) => setEditBasePrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                  <span>৳ ২০০</span>
                  <span>{lang === "bn" ? "প্রস্তাবিত: ৪৫০ - ৮০০ টাকা" : "Suggested: BDT 450 - 800"}</span>
                  <span>৳ ৩,০০০</span>
                </div>
              </div>

              {/* Experience and Service Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "অভিজ্ঞতা (বছর)" : "Experience Years"}
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="40"
                    value={editExperience}
                    onChange={(e) => setEditExperience(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "সেবা প্রদানের এলাকা (বাংলা)" : "Service Area (Bangla)"}
                  </label>
                  <input 
                    type="text"
                    value={editServiceAreaBn}
                    onChange={(e) => setEditServiceAreaBn(e.target.value)}
                    placeholder="যেমন: খুলনা শহর, সোনাডাঙ্গা"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Service Area English */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  {lang === "bn" ? "সেবা প্রদানের এলাকা (English)" : "Service Area (English)"}
                </label>
                <input 
                  type="text"
                  value={editServiceAreaEn}
                  onChange={(e) => setEditServiceAreaEn(e.target.value)}
                  placeholder="e.g. Khulna City, Sonadanga, Gollamari"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
                  required
                />
              </div>

              {/* About Me Bilingual Description */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "আমার সম্পর্কে বিবরণ (বাংলা)" : "About Me Description (Bangla)"}
                  </label>
                  <textarea 
                    value={editAboutMeBn}
                    onChange={(e) => setEditAboutMeBn(e.target.value)}
                    rows={2}
                    placeholder="যেমন: আমি সোনাডাঙ্গা ও শিব বাড়ি মোড় এলাকায় ১০ বছরের অভিজ্ঞতাসম্পন্ন টেকনিশিয়ান..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    {lang === "bn" ? "আমার সম্পর্কে বিবরণ (English)" : "About Me Description (English)"}
                  </label>
                  <textarea 
                    value={editAboutMeEn}
                    onChange={(e) => setEditAboutMeEn(e.target.value)}
                    rows={2}
                    placeholder="e.g. Professional technician with 10 years experience servicing appliances around Khulna City..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white resize-none"
                    required
                  />
                </div>
              </div>

              {profileSaveSuccess && (
                <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl p-3 text-2xs font-extrabold flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{profileSaveSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={profileSaveLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {profileSaveLoading ? (
                  <span>{lang === "bn" ? "সংরক্ষণ করা হচ্ছে..." : "Saving..."}</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{lang === "bn" ? "সেটিংস সংরক্ষণ করুন" : "Save Profile Settings"}</span>
                  </>
                )}
              </button>
            </form>
          </div>
            </>
          )}

          {/* Sandbox Controls for testing/demonstration at the bottom of active dashboard */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 md:p-5 border border-slate-800 space-y-4 shadow-lg" id="simulation_settings_dashboard">
            <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <span className="text-xs">⚖️</span>
              <h5 className="font-extrabold text-xs text-amber-400 font-mono uppercase tracking-wider">
                ServiceNeed Fraud & Commission Sandbox Simulator
              </h5>
            </div>
            <p className="text-3xs text-slate-300 leading-relaxed font-semibold">
              {lang === "bn"
                ? "✓ প্রুফ-অব-কনসেপ্ট ডেমো: আইপি সাসপেনশন, লিগ্যাল ওয়ার্নিং এবং কমিশন এভিয়েশন প্রটেকশন সিস্টেম রিভিউ করার জন্য নিচের ডেমো বাটনগুলো ব্যবহার করুন।"
                : "✓ Proof-of-Concept Demo: Use the sandbox toggles below to easily simulate client commission evasion, warn technicians, lock devices, and review automatic bKash settlements."
              }
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={simulationLoading}
                onClick={() => handleSimulateSuspensionTrigger("warn")}
                className="bg-amber-600 hover:bg-amber-500 text-white text-3xs font-black py-1.5 px-3 rounded-lg uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
              >
                ⚠️ Trigger Warning
              </button>
              <button
                type="button"
                disabled={simulationLoading}
                onClick={() => handleSimulateSuspensionTrigger("suspend")}
                className="bg-rose-600 hover:bg-rose-500 text-white text-3xs font-black py-1.5 px-3 rounded-lg uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
              >
                🚨 Trigger IP Suspension
              </button>
              <button
                type="button"
                disabled={simulationLoading}
                onClick={() => handleSimulateSuspensionTrigger("clear")}
                className="bg-teal-600 hover:bg-teal-500 text-white text-3xs font-black py-1.5 px-3 rounded-lg uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
              >
                ✅ Reset/Clear Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* A. DIGITAL STORE VERIFIED ID QR BADGE MODAL */}
      {isQrModalOpen && activeProvider && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-teal-100 relative max-h-[90vh] overflow-y-auto space-y-5 animate-in zoom-in-95 duration-300">
            
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-full text-gray-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header branding */}
            <div className="text-center border-b border-gray-100 pb-3">
              <div className="inline-flex bg-teal-500 text-white px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest mb-1 shadow-sm shadow-teal-500/20">
                ServiceNeed TRUST BADGE
              </div>
              <h4 className="font-black text-gray-900 text-sm md:text-base tracking-tight">
                ServiceNeed Verified ID
              </h4>
              <p className="text-[10px] text-gray-400 font-mono uppercase mt-0.5">
                Offline ⇄ Online Trust Bridge Connected
              </p>
            </div>

            {/* ID Badge Frame */}
            <div className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-2xl p-4 border border-teal-500/30 relative overflow-hidden flex flex-col md:flex-row items-center gap-4">
              
              {/* Left/Top detail */}
              <div className="text-center md:text-left space-y-2.5 flex-1 min-w-0">
                <div className="relative inline-block">
                  <img
                    src={activeProvider.avatar}
                    alt={activeProvider.name}
                    className="w-16 h-16 rounded-2xl border-2 border-teal-400 object-cover mx-auto"
                  />
                  <span className="absolute -bottom-1 -right-1 bg-teal-500 text-white p-0.5 rounded-full border border-slate-900 shadow">
                    <Check className="w-3 h-3 font-bold" />
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h5 className="font-extrabold text-sm truncate">{activeProvider.name}</h5>
                  <p className="text-[9px] text-teal-400 font-mono uppercase tracking-wider">{activeProvider.serviceType} Specialist</p>
                </div>

                <div className="space-y-1 text-3xs font-mono text-slate-300">
                  <p>🛡️ NID Status: <span className="text-teal-400 font-bold">VERIFIED</span></p>
                  <p>🆔 NID Number: {maskNid(activeProvider.nidNumber || "45XXXXXXXX")}</p>
                  <p>📞 Phone Masked: {maskPhone(activeProvider.phone)}</p>
                </div>
              </div>

              {/* Right Side: QR Code Drawing */}
              <div className="bg-white p-3 rounded-xl shadow-inner text-center shrink-0 border border-teal-200">
                {/* Custom SVG QR Code Drawing representation */}
                <svg viewBox="0 0 100 100" className="w-24 h-24 mx-auto select-none" fill="#0f172a">
                  {/* Outer Frame boundary */}
                  <rect x="0" y="0" width="24" height="24" />
                  <rect x="2" y="2" width="20" height="20" fill="white" />
                  <rect x="6" y="6" width="12" height="12" />

                  <rect x="76" y="0" width="24" height="24" />
                  <rect x="78" y="2" width="20" height="20" fill="white" />
                  <rect x="82" y="6" width="12" height="12" />

                  <rect x="0" y="76" width="24" height="24" />
                  <rect x="2" y="78" width="20" height="20" fill="white" />
                  <rect x="6" y="82" width="12" height="12" />

                  {/* Random QR block matrix points */}
                  <rect x="30" y="4" width="6" height="6" />
                  <rect x="44" y="10" width="8" height="6" />
                  <rect x="60" y="2" width="10" height="8" />
                  <rect x="38" y="24" width="12" height="12" />
                  <rect x="64" y="32" width="8" height="8" />
                  <rect x="12" y="40" width="10" height="6" />
                  <rect x="2" y="58" width="8" height="10" />
                  <rect x="32" y="60" width="14" height="8" />
                  <rect x="80" y="50" width="12" height="12" />
                  <rect x="52" y="70" width="16" height="16" />
                  <rect x="32" y="86" width="12" height="10" />
                  <rect x="82" y="82" width="10" height="10" />

                  {/* Logo center badge overlay */}
                  <rect x="42" y="42" width="16" height="16" fill="white" rx="2" />
                  <text x="50" y="52" fontSize="10" fontWeight="black" fill="#0d9488" textAnchor="middle">SN</text>
                </svg>
                <p className="text-[7px] text-slate-500 font-extrabold uppercase mt-1.5 tracking-wider font-mono">
                  Scan to View Shop Profile
                </p>
              </div>

            </div>

            {/* Offline To Online Trust Banner */}
            <div className="bg-teal-50 border border-teal-100 p-3 rounded-xl text-center">
              <p className="text-2xs font-extrabold text-teal-800 leading-normal">
                📢 "আজই আপনার দোকান অনলাইন করুন এবং একটি QR কোড পান!"
              </p>
              <p className="text-3xs text-teal-600 mt-0.5 leading-relaxed">
                Print this card and place it on your physical shop counter or toolbox so offline customers can scan and book you instantly on ServiceNeed!
              </p>
            </div>

            {/* Verified Portfolio Gallery Section */}
            <div className="space-y-2">
              <h5 className="text-2xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                <span>🎨 PORTFOLIO & WORK SAMPLES</span>
                <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[8px] font-bold">VERIFIED</span>
              </h5>
              <div className="grid grid-cols-3 gap-2">
                {activeProvider.portfolioUrls?.map((url, idx) => (
                  <div key={idx} className="relative rounded-lg overflow-hidden border border-gray-100 shadow-sm aspect-video">
                    <img src={url} alt={`Portfolio ${idx+1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>

            {/* Vocactional/TTC Training Certificate photo */}
            {activeProvider.skillsCertificateUrl && (
              <div className="space-y-1.5">
                <h5 className="text-2xs font-extrabold text-slate-800 uppercase tracking-widest">
                  📜 VOCATIONAL/POLYTECHNIC CERTIFICATION
                </h5>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5 flex items-center gap-3">
                  <img
                    src={activeProvider.skillsCertificateUrl}
                    alt="Skills Certificate"
                    className="w-14 h-10 object-cover rounded border border-gray-200"
                  />
                  <div>
                    <p className="text-3xs font-bold text-slate-700 uppercase">Government Polytechnic Certificate</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Verified directly by vocational TTC partners.</p>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setIsQrModalOpen(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 rounded-xl text-xs"
            >
              Close Trust Profile
            </button>
          </div>
        </div>
      )}

      {/* B. WALLET RECHARGE MODAL - BKASH & NAGAD PERSONAL */}
      {isRechargeModalOpen && activeProvider && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-amber-100 relative space-y-4 animate-in zoom-in-95 duration-300">
            
            <button
              onClick={() => setIsRechargeModalOpen(false)}
              className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-full text-gray-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-gray-100 pb-2">
              <h4 className="font-extrabold text-slate-900 text-sm md:text-base flex items-center gap-1.5">
                <Wallet className="w-5 h-5 text-amber-500" />
                <span>MFS Personal Send Money</span>
              </h4>
              <p className="text-3xs text-slate-400 font-mono mt-0.5">
                Instant Top-Up Wallet System
              </p>
            </div>

            {/* BKASH/NAGAD SENDER NUMBER INSTRUCTIONS */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
              <span className="bg-amber-100 text-amber-800 text-[8px] font-extrabold px-2 py-0.5 rounded tracking-wider">
                PAYMENT INSTRUCTIONS
              </span>
              
              <div className="text-xs space-y-1 text-slate-800 leading-normal">
                <p>১. আপনার বিকাশ বা নগদ পার্সোনাল থেকে নিচে উল্লেখিত নম্বরে <span className="font-bold">Send Money</span> করুন।</p>
                <p className="bg-white border border-amber-300 p-2 rounded-xl text-center font-bold text-slate-900 font-mono tracking-wider select-all text-sm mt-1.5">
                  📞 01605695638
                </p>
                <p className="text-3xs text-amber-700 font-medium text-center mt-0.5">
                  [ bKash & Nagad Personal Send Money Only ]
                </p>
                <p className="mt-2">২. টাকা পাঠানোর পর নিচের ফর্মে রিচার্জের পরিমাণ এবং আপনার যে নম্বর থেকে টাকা পাঠিয়েছেন তার <span className="font-bold">শেষ ৪টি ডিজিট</span> দিন।</p>
              </div>
            </div>

            {/* Recharge Submission Form */}
            <form onSubmit={handleRechargeSubmit} className="space-y-3">
              <div>
                <label className="text-3xs font-extrabold text-slate-500 block uppercase mb-1">
                  Payment Gateway MFS
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRechargeMfs("bkash")}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                      rechargeMfs === "bkash"
                        ? "border-rose-500 bg-rose-50 text-rose-700"
                        : "border-gray-200 bg-white text-gray-500"
                    }`}
                  >
                    bKash
                  </button>
                  <button
                    type="button"
                    onClick={() => setRechargeMfs("nagad")}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                      rechargeMfs === "nagad"
                        ? "border-orange-500 bg-orange-50 text-orange-700"
                        : "border-gray-200 bg-white text-gray-500"
                    }`}
                  >
                    Nagad
                  </button>
                </div>
              </div>

              <div>
                <label className="text-3xs font-extrabold text-slate-500 block uppercase mb-1">
                  Recharge Amount (৳)
                </label>
                <input
                  type="number"
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  placeholder="e.g. 200"
                  min="50"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-3xs font-extrabold text-slate-500 block uppercase mb-1">
                  Sender Last 4 Digits
                </label>
                <input
                  type="text"
                  value={rechargeSender}
                  onChange={(e) => setRechargeSender(e.target.value)}
                  placeholder="e.g. 5638"
                  maxLength={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              {rechargeError && (
                <div className="text-rose-600 text-3xs font-bold bg-rose-50 p-2 rounded border border-rose-100">
                  ❌ {rechargeError}
                </div>
              )}

              {rechargeSuccess && (
                <div className="text-emerald-700 text-3xs font-bold bg-emerald-50 p-2 rounded border border-emerald-100">
                  🎉 {rechargeSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={rechargeLoading}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold py-3 rounded-xl text-xs shadow transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {rechargeLoading ? "Verifying..." : "Verify & Add Balance"}
              </button>
            </form>

            <button
              onClick={() => setIsRechargeModalOpen(false)}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-xs"
            >
              Close Terminal
            </button>
          </div>
        </div>
      )}

      {/* 3. UBER MODEL INCOMING ORDER MODAL ALARM OVERLAY */}
      {incomingOrder && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-teal-100 relative overflow-hidden animate-in fade-in zoom-in duration-300">
            
            {/* Alarm ticking banner */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500 animate-pulse"></div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full text-2xs font-bold">
                <Bell className="w-3.5 h-3.5 animate-bounce" />
                <span>{lang === "bn" ? "নতুন কাজের অফার!" : "INCOMING SERVICE OFFER!"}</span>
              </div>
              <span className="text-xs font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
              </span>
            </div>

            <div className="space-y-3.5 mb-6">
              <div>
                <span className="text-2xs text-gray-400 block uppercase tracking-wider">
                  {lang === "bn" ? "গ্রাহক" : "Client"}
                </span>
                <p className="text-sm font-bold text-slate-800">{incomingOrder.customer}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-2xs text-gray-400 block uppercase tracking-wider">
                    {lang === "bn" ? "সার্ভিস ক্যাটাগরি" : "Service Requested"}
                  </span>
                  <p className="text-xs font-bold text-slate-700 uppercase font-mono">{incomingOrder.service}</p>
                </div>
                <div>
                  <span className="text-2xs text-gray-400 block uppercase tracking-wider">
                    {lang === "bn" ? "অফার বাজেট" : "Offered Budget"}
                  </span>
                  <p className="text-xs font-extrabold text-teal-600 font-mono">৳ {incomingOrder.budget}</p>
                </div>
              </div>

              <div>
                <span className="text-2xs text-gray-400 block uppercase tracking-wider">
                  {lang === "bn" ? "এলাকা / ঠিকানা" : "Location"}
                </span>
                <p className="text-xs text-slate-600 leading-normal">{incomingOrder.location}</p>
              </div>
            </div>

            {/* Form actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onRejectOrder}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors text-xs"
              >
                {lang === "bn" ? "প্রত্যাখ্যান" : "Reject"}
              </button>
              <button
                onClick={() => onAcceptOrder(incomingOrder.id)}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 text-xs flex items-center justify-center gap-1.5"
              >
                <span>{lang === "bn" ? "গ্রহণ করুন" : "Accept Job"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
