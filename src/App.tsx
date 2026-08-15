import React, { useState, useEffect } from "react";
import { 
  Wrench, Store, User, CheckCircle, ShieldCheck, 
  Radio, Globe, MapPin, Activity, Sparkles, 
  Wallet, Check, ArrowRight, BookOpen, Clock, Zap, Compass, DollarSign,
  ShieldAlert, LogOut, Lock, Heart, ClipboardList, Bell, Printer, Eye, ListFilter
} from "lucide-react";
import { Language, Booking, Provider, AgentShop, User as UserType } from "./types";
import { translations } from "./utils/translations";

import Matchmaker from "./components/Matchmaker";
import MapSimulator from "./components/MapSimulator";
import ProviderDashboard from "./components/ProviderDashboard";
import AgentShopDashboard from "./components/AgentShopDashboard";
import AIChatbot from "./components/AIChatbot";
import MonetizationDashboard from "./components/MonetizationDashboard";
import AuthModal from "./components/AuthModal";
import AdminPanel from "./components/AdminPanel";
import ProviderProfileModal from "./components/ProviderProfileModal";

export default function App() {
  const [lang, setLang] = useState<Language>("bn");
  const [activeRole, setActiveRole] = useState<"customer" | "provider" | "agent" | "monetize" | "admin">("customer");
  
  // Real-time synchronization states
  const [providers, setProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [registeredShops, setRegisteredShops] = useState<AgentShop[]>([]);
  
  // Authentication & Session States
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialRole, setAuthModalInitialRole] = useState<"customer" | "provider" | null>(null);

  // Customer sub-tab navigation states
  const [customerSubTab, setCustomerSubTab] = useState<"book" | "wishlist" | "history" | "tracking">("book");
  const [favorites, setFavorites] = useState<string[]>(["p1", "p3"]); // Seed with a couple of favorite providers
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [notifications, setNotifications] = useState<any[]>([
    { id: 1, text: "Welcome to ServiceNeed Bangladesh! Get ৳50 discount on your first AC repair booking.", read: false, time: "5 mins ago" },
    { id: 2, text: "Verified Electrician 'Rashedul Islam' is now online in Khulna.", read: true, time: "2 hours ago" },
    { id: 3, text: "ServiceNeed matches you with background-vetted, real professional freelancers.", read: false, time: "Just now" }
  ]);

  // App context states
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);
  const [incomingOrderAlert, setIncomingOrderAlert] = useState<{ id: string; service: string; budget: number; customer: string; location: string } | null>(null);

  // Dynamic Pricing & Profile Overlay States
  const [suggestedPrices, setSuggestedPrices] = useState<Record<string, { min: number; max: number }>>({});
  const [profileModalProvider, setProfileModalProvider] = useState<Provider | null>(null);

  // Customer Review form states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState("");


  // MFS transaction details
  const [txId, setTxId] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [selectedMfs, setSelectedMfs] = useState<"bkash" | "nagad" | null>(null);

  const t = translations[lang];

  // Fetch initial state from Express Server
  const fetchState = async () => {
    try {
      const provRes = await fetch("/api/providers");
      const provData = await provRes.json();
      setProviders(provData);

      const bookRes = await fetch("/api/bookings");
      const bookData = await bookRes.json();
      setBookings(bookData);

      const shopRes = await fetch("/api/shops");
      const shopData = await shopRes.json();
      setRegisteredShops(shopData);

      const priceRes = await fetch("/api/suggested-prices");
      const priceData = await priceRes.json();
      setSuggestedPrices(priceData);
    } catch (err) {
      console.error("Error fetching full-stack state:", err);
    }
  };

  useEffect(() => {
    fetchState();
    
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        setCurrentUser(u);
        if (u.role === "provider") {
          fetch("/api/providers")
            .then(res => res.json())
            .then((data: Provider[]) => {
              const p = data.find(item => item.id === u.id || item.phone === u.phone);
              if (p) {
                setActiveProvider(p);
                setActiveRole("provider");
              }
            });
        } else if (u.role === "admin") {
          setActiveRole("admin");
        } else {
          setActiveRole("customer");
        }
      } catch (err) {
        console.error("Failed to parse saved user", err);
      }
    }
  }, []);

  const handleLoginSuccess = (user: UserType, providerProfile?: any) => {
    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
    if (providerProfile) {
      setActiveProvider(providerProfile);
    }
    // Switch active role based on logged in user's role
    if (user.role === "provider") {
      setActiveRole("provider");
    } else if (user.role === "admin") {
      setActiveRole("admin");
    } else {
      setActiveRole("customer");
    }
    fetchState();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveProvider(null);
    localStorage.removeItem("currentUser");
    setActiveRole("customer");
  };

  // Customer triggers booking creation
  const handleSubmitBooking = async (bookingData: any) => {
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });
      const data: Booking = await response.json();
      setActiveBooking(data);
      setPaymentSuccess(false);
      setTxId("");

      // Trigger UBER Model order alert to Freelance Provider Dashboard 
      // if category matches active login provider and they are online!
      if (activeProvider && activeProvider.status === "online" && activeProvider.serviceType === bookingData.serviceType) {
        setIncomingOrderAlert({
          id: data.id,
          service: bookingData.serviceType,
          budget: Number(bookingData.budget),
          customer: bookingData.customerName,
          location: `${bookingData.area}, ${bookingData.division}`
        });
      }
      
      fetchState();
    } catch (err) {
      console.error("Failed to create booking:", err);
    }
  };

  // Provider accepts order
  const handleAcceptOrder = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "accepted" })
      });
      const updatedBooking: Booking = await response.json();
      
      // Update customer screen booking too
      if (activeBooking && activeBooking.id === bookingId) {
        setActiveBooking(updatedBooking);
      }
      setIncomingOrderAlert(null);
      
      // Set local provider to busy
      if (activeProvider) {
        setActiveProvider({ ...activeProvider, status: "busy" });
      }

      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Provider rejects or order times out
  const handleRejectOrder = () => {
    setIncomingOrderAlert(null);
    // Silent match with next fallback scorer
    if (activeBooking) {
      setActiveBooking({
        ...activeBooking,
        status: "matched"
      });
    }
  };

  // Customer confirms booking
  const handleConfirmBooking = async () => {
    if (!activeBooking) return;
    try {
      const response = await fetch(`/api/bookings/${activeBooking.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "on_the_way" })
      });
      const updated: Booking = await response.json();
      setActiveBooking(updated);
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Customer cancels booking
  const handleCancelBooking = async () => {
    if (!activeBooking) return;
    try {
      await fetch(`/api/bookings/${activeBooking.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" })
      });
      setActiveBooking(null);
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Status updates directly from GPS tracking simulation or button
  const handleSimulationStatusChange = async (newStatus: string) => {
    if (!activeBooking) return;
    try {
      const response = await fetch(`/api/bookings/${activeBooking.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const updated: Booking = await response.json();
      setActiveBooking(updated);
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // MFS Payment submit
  const handleVerifyPayment = async () => {
    if (!txId.trim() || !activeBooking) {
      alert(lang === "bn" ? "দয়া করে ট্রানজেকশন আইডি দিন।" : "Please enter a transaction ID.");
      return;
    }
    try {
      const response = await fetch(`/api/bookings/${activeBooking.id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId: txId,
          paymentMethod: selectedMfs || "bkash"
        })
      });
      const updated: Booking = await response.json();
      setActiveBooking(updated);
      setPaymentSuccess(true);
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Register Agent Shop
  const handleRegisterShop = async (shopData: AgentShop) => {
    try {
      const response = await fetch("/api/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shopData)
      });
      const data = await response.json();
      setRegisteredShops(prev => [...prev, data]);
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Complete job using the 4-digit customer OTP
  const handleCompleteJobWithOtp = async (otp: string): Promise<{ success: boolean; bonusMessageEn?: string; bonusMessageBn?: string; error?: string }> => {
    if (!activeBooking) return { success: false, error: "No active booking found." };
    try {
      const response = await fetch(`/api/bookings/${activeBooking.id}/complete-with-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp })
      });
      const resData = await response.json();
      if (response.ok && resData.success) {
        setActiveBooking(resData.booking);
        // Refresh provider balance and metrics if logged in
        if (activeProvider) {
          const provRes = await fetch("/api/providers");
          const allProvs: Provider[] = await provRes.json();
          const updatedProv = allProvs.find(p => p.id === activeProvider.id);
          if (updatedProv) {
            setActiveProvider(updatedProv);
          }
        }
        fetchState();
        return {
          success: true,
          bonusMessageEn: resData.bonusMessageEn,
          bonusMessageBn: resData.bonusMessageBn
        };
      } else {
        return { success: false, error: resData.error || "Failed to complete job. Invalid OTP code." };
      }
    } catch (err) {
      console.error(err);
      return { success: false, error: "Server connection failed." };
    }
  };

  // Recharge provider wallet balance
  const handleVerifyRecharge = async (amount: number, senderPhone: string, paymentMethod: string): Promise<{ success: boolean; messageEn?: string; messageBn?: string; error?: string }> => {
    if (!activeProvider) return { success: false, error: "Please log in first." };
    try {
      const response = await fetch(`/api/providers/${activeProvider.id}/recharge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, senderPhone, paymentMethod })
      });
      const resData = await response.json();
      if (response.ok && resData.success) {
        setActiveProvider(resData.provider);
        fetchState();
        return {
          success: true,
          messageEn: resData.messageEn,
          messageBn: resData.messageBn
        };
      } else {
        return { success: false, error: resData.error || "Failed to recharge." };
      }
    } catch (err) {
      console.error(err);
      return { success: false, error: "Server error." };
    }
  };

  const handleSubmittingReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;
    try {
      const response = await fetch(`/api/bookings/${activeBooking.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment,
          customerName: activeBooking.customerName || currentUser?.name || "Customer"
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setReviewSuccessMsg(lang === "bn" ? "রিভিউ দেওয়ার জন্য আপনাকে ধন্যবাদ!" : "Thank you for your feedback!");
        setTimeout(() => {
          setReviewSuccessMsg("");
          setReviewComment("");
          setReviewRating(5);
          setActiveBooking(null);
          fetchState();
        }, 3000);
      } else {
        alert("Failed to submit review.");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting review.");
    }
  };

  // Find matched provider info for customer view
  const matchedProviderInfo = activeBooking 
    ? providers.find(p => p.id === activeBooking.matchedProviderId) || null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 flex flex-col selection:bg-teal-500 selection:text-white">
      
      {/* 1. Header Navigation bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="bg-teal-600 text-white p-2.5 rounded-2xl shadow-md shadow-teal-600/15">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-1">
                Service<span className="text-teal-600">Need</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Bilingual Language toggle & Stats */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full text-2xs font-mono font-medium">
              <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span className="text-gray-500">Fleet:</span>
              <span className="text-slate-800 font-bold">{providers.length} Online</span>
            </div>

            <button
              onClick={() => setLang(prev => prev === "en" ? "bn" : "en")}
              className="bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all border border-teal-100/50"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === "en" ? "বাং" : "EN"}</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2.5 bg-slate-50 border border-gray-100 rounded-xl px-3 py-1.5 shadow-sm">
                <div className="bg-teal-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-black text-xs uppercase shadow-inner">
                  {currentUser.name[0]}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-2xs font-extrabold text-gray-800 leading-none">{currentUser.name}</p>
                  <p className="text-[9px] text-gray-400 capitalize font-mono leading-none mt-1 font-bold">{currentUser.role}</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-rose-650 p-1 rounded-lg transition-colors ml-1.5"
                  title={lang === "bn" ? "লগআউট" : "Log Out"}
                >
                  <LogOut className="w-4 h-4 text-gray-400 hover:text-rose-500 transition-colors" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="bg-teal-600 hover:bg-teal-700 text-white font-black px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-teal-600/15 active:scale-95"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{lang === "bn" ? "লগইন / রেজিস্টার" : "Login / Register"}</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 2. Top Mottos & Hero Notice (MANDATORY Bangladeshi shop slogan) */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-800 text-white py-8 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto space-y-3.5">
          <span className="bg-teal-500/30 text-teal-200 border border-teal-500/50 px-3.5 py-1 rounded-full text-2xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            Bangladesh MVP Pilot launch
          </span>
          
          <h2 className="text-xl md:text-3xl font-extrabold tracking-tight leading-normal">
            {t.heroTitle}
          </h2>

          {/* Bold Bangla quota */}
          <div className="bg-teal-900/60 border border-teal-600/50 rounded-2xl p-4 shadow-inner max-w-2xl mx-auto">
            <p className="text-xs md:text-sm text-emerald-300 italic font-medium leading-relaxed">
              "{t.banglaQuote}"
            </p>
          </div>

          <p className="text-xs text-teal-100 leading-relaxed max-w-3xl mx-auto opacity-90">
            {t.heroSubtitle}
          </p>

          {/* Homepage Dual CTA buttons requested by user */}
          {!currentUser && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4 max-w-md mx-auto">
              <button
                onClick={() => {
                  setAuthModalInitialRole("customer");
                  setIsAuthModalOpen(true);
                }}
                className="w-full bg-white hover:bg-teal-50 text-teal-900 font-extrabold px-6 py-3 rounded-xl text-xs md:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <span>🔧 {lang === "bn" ? "সার্ভিস প্রয়োজন" : "Service Needed"}</span>
              </button>
              
              <button
                onClick={() => {
                  setAuthModalInitialRole("provider");
                  setIsAuthModalOpen(true);
                }}
                className="w-full bg-teal-600 hover:bg-teal-500 text-white font-extrabold px-6 py-3 rounded-xl text-xs md:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer border border-teal-500/50"
              >
                <span>💼 {lang === "bn" ? "টেকনিশিয়ান হতে চাই" : "Become a Provider"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Main content body with Side Bar Role tabs */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-6 md:py-8 space-y-6">
        
        {/* Role choosing segment tabs with customized high contrast layout */}
        <div className={`grid grid-cols-2 ${currentUser?.role === "admin" ? "sm:grid-cols-5" : "sm:grid-cols-4"} gap-2.5 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm max-w-3xl mx-auto`}>
          {[
            { id: "customer", label: t.roleCustomer, icon: <MapPin className="w-4 h-4" /> },
            { id: "provider", label: t.roleProvider, icon: <User className="w-4 h-4" /> },
            { id: "agent", label: t.roleAgent, icon: <Store className="w-4 h-4" /> },
            { id: "monetize", label: lang === "bn" ? "রেভিনিউ ও KPIs" : "Revenue & KPIs", icon: <DollarSign className="w-4 h-4" /> },
            ...(currentUser?.role === "admin" ? [{ id: "admin", label: lang === "bn" ? "অ্যাডমিন প্যানেল" : "Admin Panel", icon: <ShieldAlert className="w-4 h-4 text-rose-500" /> }] : [])
          ].map((role) => (
            <button
              key={role.id}
              onClick={() => setActiveRole(role.id as any)}
              className={`p-3 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-2 transition-all text-xs font-extrabold ${
                activeRole === role.id
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/10 scale-[1.02]"
                  : "bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {role.icon}
              <span className="text-[10px] md:text-xs tracking-tight">{role.label.split(" ")[0]} {role.label.includes("?") ? "?" : ""}</span>
            </button>
          ))}
        </div>

        {/* Workspace router */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Main workspace (8 columns on large screens) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* ROLE 1: CUSTOMER VIEW */}
            {activeRole === "customer" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                
                {/* Customer Sub-tabs Navigation */}
                <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-gray-200">
                  {[
                    { id: "book", label: lang === "bn" ? "সার্ভিস বুকিং ও সিমুলেটর" : "Book & Simulator", icon: <Wrench className="w-3.5 h-3.5" /> },
                    { id: "wishlist", label: lang === "bn" ? "পছন্দের টেকনিশিয়ান" : "Saved Crew (Wishlist)", icon: <Heart className="w-3.5 h-3.5" /> },
                    { id: "history", label: lang === "bn" ? "অর্ডার ইতিহাস ও রসিদ" : "Invoices & History", icon: <ClipboardList className="w-3.5 h-3.5" /> },
                    { id: "tracking", label: lang === "bn" ? "লাইভ ট্র্যাকিং ও নোটিফিকেশন" : "Tracking & Alerts", icon: <Bell className="w-3.5 h-3.5" /> }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setCustomerSubTab(tab.id as any)}
                      className={`px-3.5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                        customerSubTab === tab.id
                          ? "bg-teal-600 text-white shadow-sm"
                          : "text-gray-500 hover:text-gray-800 hover:bg-slate-200/50"
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Sub-tab 1: Book Service (Contains Matchmaker and Map Simulator) */}
                {customerSubTab === "book" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Matchmaker Booking Panel */}
                    <div className="space-y-6">
                      <Matchmaker
                        lang={lang}
                        onSubmitBooking={handleSubmitBooking}
                        activeBooking={activeBooking}
                        onConfirmBooking={handleConfirmBooking}
                        onCancelBooking={handleCancelBooking}
                        matchedProvider={matchedProviderInfo}
                        suggestedPrices={suggestedPrices}
                        onOpenProfile={(p) => setProfileModalProvider(p)}
                      />

                      {/* SECURE MFS PAYMENT COMPONENT */}
                      {activeBooking && matchedProviderInfo && (activeBooking.status === "on_the_way" || activeBooking.status === "completed") && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 space-y-4">
                          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                            <Wallet className="w-5 h-5 text-teal-600" />
                            <h4 className="font-bold text-gray-900 text-sm md:text-base">
                              {t.paymentTitle}
                            </h4>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: "cash", name: t.cashOnService, color: "bg-slate-600", colorText: "text-slate-600" },
                              { id: "bkash", name: "bKash MFS", color: "bg-rose-600", colorText: "text-rose-600" },
                              { id: "nagad", name: "Nagad MFS", color: "bg-orange-500", colorText: "text-orange-500" }
                            ].map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setSelectedMfs(m.id as any);
                                  if (m.id === "cash") {
                                    setPaymentSuccess(true);
                                    handleSimulationStatusChange("completed");
                                  } else {
                                    setPaymentSuccess(false);
                                  }
                                }}
                                className={`p-3 rounded-xl border text-center text-xs font-extrabold flex flex-col items-center justify-center gap-1.5 transition-all ${
                                  selectedMfs === m.id
                                    ? "border-teal-500 bg-teal-50/50 text-teal-800"
                                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full ${m.color}`}></span>
                                <span>{m.name.split(" ")[0]}</span>
                              </button>
                            ))}
                          </div>

                          {/* Cash settlement status */}
                          {selectedMfs === "cash" && (
                            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center text-xs text-slate-700 font-medium leading-relaxed">
                              {lang === "bn"
                                ? "কাজ সম্পন্ন হওয়ার পর সরাসরি টেকনিশিয়ানকে ক্যাশ ৩৫০/- টাকা পরিশোধ করুন।"
                                : "Please hand-over BDT 350 cash directly to the technician once service is fully completed."
                              }
                            </div>
                          )}

                          {/* bKash / Nagad prompt details */}
                          {(selectedMfs === "bkash" || selectedMfs === "nagad") && (
                            <div className="space-y-3.5 animate-in fade-in duration-200">
                              <p className="text-xs text-gray-600 leading-relaxed bg-teal-50/40 p-3.5 rounded-xl border border-teal-50/80">
                                {t.mfsInstruction.replace("{amount}", activeBooking.budget.toString())}
                              </p>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={txId}
                                  onChange={(e) => setTxId(e.target.value)}
                                  placeholder={t.txPlaceholder}
                                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-teal-500 focus:bg-white"
                                />
                                <button
                                  onClick={handleVerifyPayment}
                                  className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md"
                                >
                                  {t.verifyTxBtn}
                                </button>
                              </div>

                              {paymentSuccess && (
                                <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 p-3 rounded-xl text-xs flex items-center gap-2">
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                  <span className="font-semibold">{t.verifySuccess} Transaction ID: {txId}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* REVIEW AND STAR RATING SYSTEM FOR SCAM CONTROL */}
                      {activeBooking && activeBooking.status === "completed" && (
                        <div className="bg-white rounded-2xl border border-teal-100 shadow-xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-300">
                          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                            <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
                            <h4 className="font-extrabold text-gray-900 text-sm md:text-base">
                              {lang === "bn" ? "সার্ভিস কেমন ছিল? রেটিং দিন!" : "Rate & Review Your Technician"}
                            </h4>
                          </div>

                          <form onSubmit={handleSubmittingReview} className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-gray-500 uppercase tracking-wide block">
                                {lang === "bn" ? "স্টার রেটিং সিলেক্ট করুন" : "Select Star Rating"}
                              </label>
                              <div className="flex gap-2 justify-center py-2 bg-slate-50/50 border border-slate-100 rounded-xl">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className={`text-2xl transition-all hover:scale-110 cursor-pointer ${
                                      reviewRating >= star ? "text-amber-400 scale-105" : "text-gray-250"
                                    }`}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>
                              <div className="text-center text-xs font-bold text-gray-650">
                                {reviewRating === 5 && (lang === "bn" ? "অসাধারণ! (৫/৫)" : "Excellent! (5/5)")}
                                {reviewRating === 4 && (lang === "bn" ? "ভালো লেগেছে! (৪/৫)" : "Very Good! (4/5)")}
                                {reviewRating === 3 && (lang === "bn" ? "চলনসই (৩/৫)" : "Average (3/5)")}
                                {reviewRating === 2 && (lang === "bn" ? "উন্নত করা প্রয়োজন (২/৫)" : "Needs Improvement (2/5)")}
                                {reviewRating === 1 && (lang === "bn" ? "খুবই বাজে অভিজ্ঞতা (১/৫)" : "Poor Experience (1/5)")}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-2xs font-extrabold text-gray-500 uppercase tracking-wide block">
                                {lang === "bn" ? "আপনার মন্তব্য (অপショナル)" : "Your Comment (Optional)"}
                              </label>
                              <textarea
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                rows={3}
                                placeholder={lang === "bn" ? "টেকনিশিয়ানের কাজ কেমন লেগেছে লিখুন..." : "Describe your service experience with the technician..."}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-teal-500 focus:bg-white resize-none"
                              />
                            </div>

                            {reviewSuccessMsg && (
                              <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 p-3 rounded-xl text-xs flex items-center gap-2">
                                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span className="font-semibold">{reviewSuccessMsg}</span>
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={!!reviewSuccessMsg}
                              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
                            >
                              {lang === "bn" ? "রিভিউ ও রেটিং জমা দিন" : "Submit Feedback & Rating"}
                            </button>
                          </form>
                        </div>
                      )}
                    </div>

                    {/* Map Simulator Panel */}
                    <div>
                      <MapSimulator
                        lang={lang}
                        bookingStatus={activeBooking ? activeBooking.status : "idle"}
                        providerName={matchedProviderInfo ? matchedProviderInfo.name : ""}
                        onStatusChange={handleSimulationStatusChange}
                      />

                      {activeBooking && activeBooking.status === "on_the_way" && activeBooking.completionOtp && (
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 mt-5 shadow-sm text-center animate-in face-in duration-300">
                          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                            <span>🔐 SECURE JOB COMPLETION OTP</span>
                          </div>
                          <p className="text-[11px] md:text-xs text-amber-800 max-w-sm mx-auto leading-relaxed mb-3.5">
                            {lang === "bn"
                              ? "টেকনিশিয়ান কাজ শেষ করার পর এই ৪ সংখ্যার কোডটি তাকে দিন। এটি ছাড়া ফেক বা ভুল কমপ্লিশন সম্ভব নয়।"
                              : "Give this secure 4-digit OTP to your technician ONLY when the job is fully completed. This protects you from unauthorized completions."
                            }
                          </p>
                          <div className="inline-flex items-center gap-2 bg-white border-2 border-dashed border-amber-400 px-6 py-2.5 rounded-2xl shadow-inner">
                            <span className="text-2xl font-black font-mono tracking-widest text-amber-600">
                              {activeBooking.completionOtp}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      {/* Tutorial vector guidelines if idle */}
                      {!activeBooking && (
                        <div className="bg-gradient-to-br from-white to-teal-50/20 border border-gray-100 rounded-2xl p-5 md:p-6 mt-6 space-y-4 shadow-sm text-center">
                          <div className="bg-teal-100/60 p-3.5 rounded-full w-12 h-12 mx-auto flex items-center justify-center text-teal-700">
                            <Compass className="w-6 h-6 animate-spin" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-gray-900 text-xs md:text-sm uppercase tracking-wider">
                              {lang === "bn" ? "কিভাবে অর্ডার ম্যাচ করা হয়?" : "HOW MATCHMAKING WORKS?"}
                            </h4>
                            <p className="text-xs text-gray-500 leading-relaxed mt-1.5 max-w-sm mx-auto">
                              {lang === "bn"
                                ? "গ্রাহক অর্ডার প্লেস করার সাথে সাথে আমাদের এআই ইঞ্জিন প্রতিটি টেকনিশিয়ানের দূরত্ব, কাজ সম্পন্ন করার হার, সময় এবং বাজেট পর্যালোচনা করে সেরা স্কোরধারীকে ম্যাচ করে।"
                                : "Our AI Matchmaker dynamically weights distance (40%), rating (20%), completion speed (15%), response time (15%), and budget match (10%) to book the best technical partner."
                              }
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* Sub-tab 2: Saved Crew / Wishlist */}
                {customerSubTab === "wishlist" && (
                  <div className="bg-white border border-gray-150 p-5 rounded-2xl space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-teal-600 fill-teal-600/10" />
                        <h4 className="font-extrabold text-gray-950 text-sm md:text-base">
                          {lang === "bn" ? "আমার পছন্দের টেকনিশিয়ান উইশলিস্ট" : "Favorite Technicians Wishlist"}
                        </h4>
                      </div>
                      <span className="text-2xs bg-teal-50 border border-teal-100 text-teal-700 px-3 py-1 rounded-full font-mono font-black">
                        {favorites.length} {lang === "bn" ? "সংরক্ষিত" : "Saved"}
                      </span>
                    </div>

                    {favorites.length === 0 ? (
                      <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400">
                        <Heart className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                        <p className="text-xs font-semibold">Your favorite technician roster is empty.</p>
                        <p className="text-3xs text-gray-400 mt-1">Click the heart icon on any provider profile modal to save them here!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {providers.filter(p => favorites.includes(p.id)).map(prov => (
                          <div key={prov.id} className="border border-gray-150 rounded-xl p-3.5 flex items-center justify-between gap-3 bg-slate-50/40 relative">
                            <div className="flex items-center gap-3">
                              <img src={prov.avatar} alt="avatar" className="w-11 h-11 rounded-full object-cover border border-teal-500/20" />
                              <div>
                                <h5 className="font-bold text-gray-800 text-xs flex items-center gap-1">
                                  <span>{prov.name}</span>
                                  {prov.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-teal-600 fill-current" />}
                                </h5>
                                <p className="text-3xs text-gray-400 uppercase tracking-wider font-bold mt-0.5">{prov.serviceType}</p>
                                <div className="flex items-center gap-2 mt-1 text-3xs text-gray-500 font-bold">
                                  <span>★ {prov.rating}</span>
                                  <span>•</span>
                                  <span>৳{prov.basePrice || 350} {lang === "bn" ? "রেট" : "Rate"}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <button
                                onClick={() => {
                                  // Quick hiring matching simulation
                                  setActiveBooking({
                                    id: "b_quick_" + Date.now(),
                                    serviceType: prov.serviceType,
                                    customerName: currentUser?.name || "Customer",
                                    customerPhone: currentUser?.phone || "01712345678",
                                    division: "Khulna",
                                    area: "Sonadanga",
                                    addressDetails: "User Quick booking",
                                    budget: prov.basePrice,
                                    urgency: "instant",
                                    status: "matched",
                                    matchedProviderId: prov.id,
                                    createdAt: Date.now(),
                                    completionOtp: "1234"
                                  });
                                  setCustomerSubTab("book");
                                }}
                                className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-3xs transition-all active:scale-95 shadow-sm cursor-pointer"
                              >
                                {lang === "bn" ? "সরাসরি বুক" : "Quick Book"}
                              </button>
                              <button
                                onClick={() => setFavorites(prev => prev.filter(id => id !== prov.id))}
                                className="text-rose-500 hover:text-rose-700 font-bold text-3xs flex items-center justify-center gap-0.5"
                              >
                                <Heart className="w-3 h-3 fill-rose-500" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* General list so they can easily search and heart more */}
                    <div className="border-t border-gray-150 pt-5 space-y-3">
                      <h5 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                        <ListFilter className="w-4 h-4 text-gray-400" />
                        <span>{lang === "bn" ? "প্রোভাইডার ডিরেক্টরি" : "Browse Service Fleet"}</span>
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {providers.slice(0, 6).map(prov => {
                          const isFav = favorites.includes(prov.id);
                          return (
                            <div key={prov.id} className="border border-gray-150 rounded-xl p-3 flex flex-col justify-between gap-3 bg-white hover:border-teal-100 transition-all text-xs">
                              <div className="flex items-center gap-2.5">
                                <img src={prov.avatar} alt="p" className="w-9 h-9 rounded-full object-cover" />
                                <div className="truncate">
                                  <p className="font-extrabold text-gray-800 truncate">{prov.name}</p>
                                  <p className="text-3xs text-gray-400 uppercase font-mono font-bold">{prov.serviceType}</p>
                                </div>
                              </div>
                              <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                                <span className="font-mono text-3xs font-extrabold text-gray-500">★ {prov.rating} | ৳{prov.basePrice}</span>
                                <button
                                  onClick={() => {
                                    if (isFav) {
                                      setFavorites(prev => prev.filter(id => id !== prov.id));
                                    } else {
                                      setFavorites(prev => [...prev, prov.id]);
                                    }
                                  }}
                                  className={`p-1.5 rounded-lg transition-all ${
                                    isFav ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-slate-50 text-gray-400 hover:text-gray-600 border border-gray-200"
                                  }`}
                                >
                                  <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}

                {/* Sub-tab 3: Invoices & History */}
                {customerSubTab === "history" && (
                  <div className="bg-white border border-gray-150 p-5 rounded-2xl space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-teal-600" />
                        <h4 className="font-extrabold text-gray-950 text-sm md:text-base">
                          {lang === "bn" ? "আমার কাজের ইতিহাস ও ডিজিটাল রশিদ" : "My Service Orders & Digital Invoices"}
                        </h4>
                      </div>
                      <span className="text-2xs bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1 rounded-full font-mono font-black">
                        {bookings.length} {lang === "bn" ? "অর্ডার" : "Orders"}
                      </span>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 text-amber-900 rounded-xl p-3.5 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-3xs md:text-2xs font-medium leading-relaxed">
                        To protect customers from scams and double-billing, ServiceNeed requires freelance providers to upload official digital receipts. Click the <strong>"View Invoice"</strong> button next to any completed order to view, download, or print your official pilot invoice receipt.
                      </p>
                    </div>

                    {bookings.length === 0 ? (
                      <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400">
                        <ClipboardList className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                        <p className="text-xs font-semibold">You haven't booked any service yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {/* Render active booking if exists */}
                        {activeBooking && (
                          <div className="border-2 border-teal-500 bg-teal-50/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="bg-teal-100 text-teal-800 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full font-mono">
                                  Current Active Order
                                </span>
                                <span className="text-[10px] text-gray-400 font-mono">#{activeBooking.id}</span>
                              </div>
                              <p className="font-extrabold text-slate-800 capitalize">{activeBooking.serviceType} Repair</p>
                              <p className="text-3xs text-gray-400">Status: <strong className="text-teal-600 capitalize">{activeBooking.status.replace("_", " ")}</strong></p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono font-black text-slate-800">৳{activeBooking.budget}</p>
                              <button
                                onClick={() => setCustomerSubTab("book")}
                                className="text-teal-600 hover:text-teal-800 font-bold text-3xs flex items-center gap-0.5 mt-1 ml-auto"
                              >
                                <span>Track Progress</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* List sorted bookings */}
                        {[...bookings].reverse().map(book => (
                          <div key={book.id} className="border border-gray-150 rounded-xl p-3.5 flex items-center justify-between gap-4 bg-slate-50/40 hover:border-teal-150 transition-all text-xs">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-3xs font-extrabold text-gray-400">#{book.id}</span>
                                <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold capitalize ${
                                  book.status === "completed" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                  book.status === "cancelled" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                                  "bg-amber-50 text-amber-700 border border-amber-100"
                                }`}>
                                  {book.status}
                                </span>
                              </div>
                              <p className="font-bold text-gray-800 capitalize">{book.serviceType} Service</p>
                              <p className="text-3xs text-gray-400">Location: {book.area}, {book.division}</p>
                            </div>

                            <div className="text-right flex flex-col items-end gap-1.5">
                              <p className="font-mono font-bold text-gray-900">৳{book.budget}</p>
                              {book.status === "completed" && (
                                <button
                                  onClick={() => setInvoiceBooking(book)}
                                  className="bg-white hover:bg-teal-50 border border-teal-200 text-teal-700 font-extrabold px-3 py-1.5 rounded-lg text-3xs transition-all flex items-center gap-1 active:scale-95 cursor-pointer shadow-xs"
                                >
                                  <Eye className="w-3.5 h-3.5 text-teal-600" />
                                  <span>Invoice</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 4: Tracking & Push notifications */}
                {customerSubTab === "tracking" && (
                  <div className="bg-white border border-gray-150 p-5 rounded-2xl space-y-6">
                    
                    {/* Live active order step tracking timeline */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        {lang === "bn" ? "সরাসরি সার্ভিস ডেলিভারি ট্র্যাকার" : "LIVE SERVICE DELIVERY TIMELINE"}
                      </h4>

                      {!activeBooking ? (
                        <div className="border border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-xs">
                          <p className="font-semibold">No active service order currently running.</p>
                          <p className="text-3xs text-gray-400 mt-1">Book an expert using the "Book & Simulator" dashboard to track live milestones.</p>
                        </div>
                      ) : (
                        <div className="bg-slate-50/50 border border-gray-150 rounded-2xl p-4 md:p-5 space-y-5 animate-in fade-in duration-300">
                          <div className="flex justify-between items-center flex-wrap gap-2 pb-3 border-b border-gray-200/50 text-xs">
                            <div>
                              <p className="font-extrabold text-slate-800">Booking Ref: <span className="font-mono text-teal-600">#{activeBooking.id}</span></p>
                              <p className="text-3xs text-gray-400 uppercase font-mono mt-0.5">Partner: {matchedProviderInfo?.name || "Assigning AI Match..."}</p>
                            </div>
                            <span className="font-mono font-black text-slate-800 bg-white border border-gray-200 px-3 py-1.5 rounded-xl">৳{activeBooking.budget}</span>
                          </div>

                          {/* Horizontal / Vertical Stepper timeline */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-medium">
                            {[
                              { label: "1. Matchmaker Vetted", desc: "AI matched scoring completed", active: true },
                              { label: "2. Partner Dispatched", desc: "Technician transit to house", active: activeBooking.status === "on_the_way" || activeBooking.status === "completed" },
                              { label: "3. On-Site Service", desc: "Expert at home resolving issues", active: activeBooking.status === "completed" },
                              { label: "4. OTP Settlement", desc: "Payment processed & rating done", active: activeBooking.status === "completed" && activeBooking.paymentStatus === "paid" }
                            ].map((step, idx) => (
                              <div key={idx} className="space-y-1 relative pl-6 md:pl-0">
                                <div className="absolute left-0 top-1 md:relative md:top-auto md:left-auto flex items-center justify-center">
                                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                                    step.active 
                                      ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                                      : "bg-white border-gray-200 text-gray-300"
                                  }`}>
                                    {step.active ? "✓" : idx + 1}
                                  </div>
                                </div>
                                <div className="md:pt-1">
                                  <p className={`font-bold ${step.active ? "text-slate-900" : "text-gray-300"}`}>{step.label}</p>
                                  <p className="text-3xs text-gray-400 mt-0.5 leading-normal">{step.desc}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Push Notifications Hub console */}
                    <div className="space-y-4 border-t border-gray-150 pt-5">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-teal-600" />
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                            {lang === "bn" ? "গ্রাহক পুশ নোটিফিকেশন সেন্টার" : "CUSTOMER PUSH ALERTS CONSOLE"}
                          </h4>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              const newAlert = {
                                id: Date.now(),
                                text: `[TEST ALERT] Live GPS Check: Technician is now 0.8km near Sonadanga City Center, Khulna.`,
                                read: false,
                                time: "Just now"
                              };
                              setNotifications(prev => [newAlert, ...prev]);
                            }}
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded-lg text-3xs cursor-pointer active:scale-95"
                          >
                            Send Test Alert
                          </button>
                          <button
                            onClick={() => setNotifications([])}
                            className="text-gray-400 hover:text-gray-600 font-bold text-3xs cursor-pointer"
                          >
                            Clear All
                          </button>
                        </div>
                      </div>

                      {notifications.length === 0 ? (
                        <div className="border border-dashed border-gray-150 rounded-xl p-5 text-center text-gray-400 text-3xs">
                          No notifications logged.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {notifications.map(item => (
                            <div 
                              key={item.id} 
                              className={`p-2.5 rounded-xl text-3xs border transition-all flex items-center justify-between gap-3 ${
                                item.read 
                                  ? "bg-slate-50/50 text-gray-500 border-gray-100" 
                                  : "bg-teal-50/30 text-teal-900 border-teal-50/80 font-semibold"
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${item.read ? "bg-gray-300" : "bg-teal-500 animate-pulse"}`}></span>
                                <div>
                                  <p className="leading-relaxed">{item.text}</p>
                                  <span className="text-[9px] text-gray-400 font-mono block mt-0.5">{item.time}</span>
                                </div>
                              </div>
                              <button
                                onClick={() => setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, read: true } : n))}
                                className="text-gray-400 hover:text-gray-600 text-3xs underline shrink-0 cursor-pointer"
                              >
                                {item.read ? "" : "Read"}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* ROLE 2: INDEPENDENT PROVIDER VIEW */}
            {activeRole === "provider" && (
              <ProviderDashboard
                lang={lang}
                onProviderUpdate={(updatedProv) => {
                  setActiveProvider(updatedProv);
                  // Update providers state too
                  setProviders(prev => prev.map(p => p.id === updatedProv.id ? updatedProv : p));
                }}
                activeProvider={activeProvider}
                incomingOrder={incomingOrderAlert}
                onAcceptOrder={handleAcceptOrder}
                onRejectOrder={handleRejectOrder}
                activeBooking={activeBooking}
                onCompleteJobWithOtp={handleCompleteJobWithOtp}
                onVerifyRecharge={handleVerifyRecharge}
              />
            )}

            {/* ROLE 3: AGENT / SHOP OWNER VIEW */}
            {activeRole === "agent" && (
              <AgentShopDashboard
                lang={lang}
                onRegisterShop={handleRegisterShop}
                registeredShops={registeredShops}
              />
            )}

            {/* ROLE 4: REVENUE MODEL & INVESTOR KPI DASHBOARD */}
            {activeRole === "monetize" && (
              <MonetizationDashboard lang={lang} />
            )}

            {/* ROLE 5: ADMIN KYC PANEL */}
            {activeRole === "admin" && (
              <AdminPanel lang={lang} />
            )}

          </div>

          {/* Side panel (4 columns) - Gemini AI Companion Bot */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Gemini Companion bot renders globally so users can ask technical support questions */}
            <AIChatbot lang={lang} />

            {/* Expansion Roadmap & details from prompt */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 space-y-3.5">
              <h4 className="font-extrabold text-gray-900 text-xs md:text-sm flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-50 pb-2.5">
                <BookOpen className="w-4 h-4 text-teal-600" />
                <span>ServiceNeed Pilot Roadmap</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-teal-600 text-white font-bold font-mono flex items-center justify-center text-[10px] shrink-0">1</span>
                  <div>
                    <h5 className="font-bold text-gray-800">MVP (Stage 1)</h5>
                    <p className="text-2xs text-gray-500 mt-0.5 leading-normal">
                      Khulna Launch: Verified freelance technicians & local shops register for direct customer matching.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-teal-500/30 text-teal-700 font-bold font-mono flex items-center justify-center text-[10px] shrink-0">2</span>
                  <div>
                    <h5 className="font-bold text-gray-800">Dhaka expansion (Stage 2)</h5>
                    <p className="text-2xs text-gray-500 mt-0.5 leading-normal">
                      Savar EPZ, industrial zones, Banani and residential districts matching.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-teal-500/30 text-teal-700 font-bold font-mono flex items-center justify-center text-[10px] shrink-0">3</span>
                  <div>
                    <h5 className="font-bold text-gray-800">Scale Up (Stage 3)</h5>
                    <p className="text-2xs text-gray-500 mt-0.5 leading-normal">
                      Barikoi maps, SSLCommerz online checkout gateways, and automated driver tracking APIs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* 4. Footer credits with Stage roadmap */}
      <footer className="bg-gray-900 text-gray-400 py-10 mt-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-base tracking-tight">
              Service<span className="text-teal-400">Need</span>
            </h4>
            <p className="text-xs leading-relaxed max-w-xs text-gray-400">
              {lang === "bn"
                ? "আমাদের লক্ষ্য বাংলাদেশের প্রতিটি দক্ষ মেকানিক, ইলেকট্রিশিয়ান এবং খুচরা মেরামত দোকানকে সরাসরি অনলাইনে কাস্টমারদের সাথে যুক্ত করে স্বাবলম্বী করা।"
                : "Empowering mechanics, plumbers, and local workshop owners across Bangladesh to grow their businesses with real-time customer routing."
              }
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="text-white font-extrabold uppercase tracking-wider text-2xs text-teal-400">
              Matchmaking Metrics
            </h4>
            <ul className="space-y-1.5 font-mono text-gray-400 text-2xs">
              <li>• Distance Factor (দূরত্ব): 40%</li>
              <li>• Ratings Factor (রেটিং): 20%</li>
              <li>• Completion Rate (সম্পূর্ণতার হার): 15%</li>
              <li>• Response Speed (সাড়া দেওয়ার গতি): 15%</li>
              <li>• Price Compatibility (বাজেট সামঞ্জস্য): 10%</li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="text-white font-extrabold uppercase tracking-wider text-2xs text-teal-400">
              Government Innovation Support
            </h4>
            <p className="text-2xs leading-relaxed text-gray-400">
              ICT Division Startup Bangladesh iDEA project support guidelines for MVP & pilot launches across residential, industrial & university EPZ clusters in Khulna & Dhaka.
            </p>
            <div className="pt-1 text-[10px] text-gray-500 font-mono">
              © {new Date().getFullYear()} ServiceNeed App. Developed for Bangladesh Tech Empowerment.
            </div>
          </div>

        </div>
      </footer>

      {/* 5. Accounts / Authentication Modal Overlay */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthModalInitialRole(null);
        }}
        lang={lang}
        onLoginSuccess={handleLoginSuccess}
        initialRole={authModalInitialRole}
      />

      <ProviderProfileModal
        isOpen={!!profileModalProvider}
        onClose={() => setProfileModalProvider(null)}
        provider={profileModalProvider}
        lang={lang}
      />

      {invoiceBooking && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-gray-150 shadow-2xl relative overflow-hidden flex flex-col p-6 space-y-6">
            
            {/* Header branding */}
            <div className="text-center space-y-1 pb-4 border-b border-dashed border-gray-200">
              <div className="bg-teal-600 text-white w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xl mx-auto mb-2 shadow-md">
                SN
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm md:text-base uppercase tracking-tight">ServiceNeed Bangladesh</h3>
              <p className="text-[10px] text-gray-400 font-mono">PILOT OFFICIAL DIGITAL RECEIPT</p>
              <p className="text-[9px] text-gray-400 font-mono">Ref ID: SN-{invoiceBooking.id.toUpperCase()}</p>
            </div>

            {/* Core details */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Client Name:</span>
                <span className="font-extrabold text-slate-800">{invoiceBooking.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Client Phone:</span>
                <span className="font-mono font-bold text-slate-800">{invoiceBooking.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Assigned Expert ID:</span>
                <span className="font-mono font-bold text-slate-800">#{invoiceBooking.matchedProviderId || "FREELANCE"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Service Category:</span>
                <span className="font-bold text-slate-800 capitalize">{invoiceBooking.serviceType} Repair</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Service Zone:</span>
                <span className="font-medium text-slate-800">{invoiceBooking.area}, {invoiceBooking.division}</span>
              </div>
            </div>

            {/* Price breakdown */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-2 font-mono text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Base Service Rate:</span>
                <span>৳{invoiceBooking.budget}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>VAT/Tax (5%):</span>
                <span>৳{Math.round(invoiceBooking.budget * 0.05)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Platform Fee (8%):</span>
                <span>৳{Math.round(invoiceBooking.budget * 0.08)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200/60 pt-2 font-black text-slate-900 text-sm">
                <span>Grand Total:</span>
                <span>৳{invoiceBooking.budget + Math.round(invoiceBooking.budget * 0.05) + Math.round(invoiceBooking.budget * 0.08)}</span>
              </div>
            </div>

            {/* Paid Stamp & MFS method details */}
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-150 px-4 py-3 rounded-2xl">
              <div className="space-y-0.5">
                <p className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">PAYMENT RECEIVED</p>
                <p className="text-[9px] text-emerald-600 font-mono">Ref: {invoiceBooking.paymentMethod?.toUpperCase() || "CASH"} / Verified</p>
              </div>
              <div className="bg-emerald-500 text-white font-black text-[10px] tracking-widest px-3 py-1 rounded-full uppercase">
                PAID
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>{lang === "bn" ? "প্রিন্ট রশিদ" : "Print Receipt"}</span>
              </button>
              <button
                onClick={() => setInvoiceBooking(null)}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all text-center cursor-pointer"
              >
                {lang === "bn" ? "বন্ধ করুন" : "Close"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
