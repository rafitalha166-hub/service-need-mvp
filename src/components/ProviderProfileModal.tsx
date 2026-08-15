import React from "react";
import { X, ShieldCheck, Star, Clock, MapPin, Globe, BookOpen, Lock, CheckCircle2 } from "lucide-react";
import { Provider, Language } from "../types";

interface ProviderProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: Provider | null;
  lang: Language;
}

export default function ProviderProfileModal({ isOpen, onClose, provider, lang }: ProviderProfileModalProps) {
  if (!isOpen || !provider) return null;

  const displayService = {
    electrician: { en: "Electrician", bn: "ইলেকট্রিশিয়ান" },
    plumber: { en: "Plumber", bn: "প্লাম্বার" },
    ac: { en: "AC Specialist", bn: "এসি টেকনিশিয়ান" },
    cctv: { en: "CCTV Expert", bn: "সিসিটিভি এক্সপার্ট" },
    cleaner: { en: "Cleaner", bn: "ক্লিনার / ঝাড়ুদার" },
    driver: { en: "Driver", bn: "ড্রাইভার" },
    tutor: { en: "Private Tutor", bn: "গৃহশিক্ষক (টিউটর)" },
    mason: { en: "Mason", bn: "রাজমিস্ত্রী" }
  };

  const serviceName = displayService[provider.serviceType]?.[lang] || provider.serviceType;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-gray-100 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] flex flex-col">
        
        {/* Header Branding */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-6 relative shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-teal-900/40 hover:bg-teal-900/60 text-white p-1.5 rounded-full transition-all"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-4">
            <img 
              src={provider.avatar || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150"} 
              alt={provider.name} 
              className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-300 shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-lg md:text-xl font-black text-white leading-tight">
                  {provider.name}
                </h3>
                {provider.isVerified && (
                  <span className="bg-teal-500 text-white p-0.5 rounded-full inline-flex shrink-0" title={lang === "bn" ? "ভেরিফাইড টেকনিশিয়ান" : "Verified Partner"}>
                    <ShieldCheck className="w-4 h-4 fill-current text-white" />
                  </span>
                )}
              </div>
              <p className="text-2xs font-mono text-teal-200 uppercase tracking-wider mt-1 font-extrabold bg-teal-800/40 px-2 py-0.5 rounded inline-block">
                {serviceName}
              </p>
              <div className="flex items-center gap-3 mt-2 text-2xs text-teal-100">
                <span className="flex items-center gap-0.5">
                  <Star className="w-3.5 h-3.5 fill-current text-amber-300" />
                  <strong className="text-white">{provider.rating}</strong> ({provider.reviews?.length || 2} {lang === "bn" ? "রিভিউ" : "Reviews"})
                </span>
                <span>•</span>
                <span>{provider.completedJobsCount || 8} {lang === "bn" ? "কাজ সম্পন্ন" : "Jobs Done"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
          
          {/* 1. Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
            <div className="text-center sm:text-left space-y-0.5">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">{lang === "bn" ? "রেট / ফি" : "Base Rate"}</span>
              <p className="text-sm font-black text-teal-700">৳ {provider.basePrice || 350}</p>
            </div>
            <div className="text-center sm:text-left space-y-0.5 border-l border-gray-200/60 pl-3">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">{lang === "bn" ? "অভিজ্ঞতা" : "Experience"}</span>
              <p className="text-sm font-extrabold text-gray-800">{provider.experienceYears || 5} {lang === "bn" ? "বছর" : "Years"}</p>
            </div>
            <div className="text-center sm:text-left space-y-0.5 border-l border-gray-200/60 pl-3">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">{lang === "bn" ? "সাড়া দেওয়ার সময়" : "Response Time"}</span>
              <p className="text-sm font-extrabold text-gray-800 flex items-center justify-center sm:justify-start gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span>{provider.responseTimeMin || 10} min</span>
              </p>
            </div>
            <div className="text-center sm:text-left space-y-0.5 border-l border-gray-200/60 pl-3">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">{lang === "bn" ? "অবস্থান" : "Availability"}</span>
              <span className={`inline-flex items-center gap-1 text-2xs font-extrabold rounded-full px-2 py-0.5 mt-0.5 ${
                provider.status === "online" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                provider.status === "busy" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                "bg-gray-100 text-gray-600"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${provider.status === "online" ? "bg-emerald-500 animate-pulse" : provider.status === "busy" ? "bg-amber-500" : "bg-gray-400"}`}></span>
                <span className="capitalize">{provider.status}</span>
              </span>
            </div>
          </div>

          {/* 2. About Me */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5 uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>{lang === "bn" ? "পরিচিতি ও বিবরণ" : "About Me"}</span>
            </h4>
            <p className="text-xs md:text-sm text-gray-600 leading-relaxed font-medium bg-teal-50/20 p-4 rounded-2xl border border-teal-50/50">
              {lang === "bn" ? (provider.aboutMeBn || "পেশাদার সার্ভিস প্রদানকারী। সব ধরনের গৃহস্থালি মেরামতের কাজ বিশ্বস্ত ও যত্ন সহকারে সম্পন্ন করি।") : (provider.aboutMeEn || "Professional service provider. Committed to high quality maintenance work with reliable safety parameters.")}
            </p>
          </div>

          {/* 3. Service Area & Languages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>{lang === "bn" ? "সেবা প্রদানের এলাকা" : "Service Area"}</span>
              </span>
              <p className="text-xs text-gray-700 font-semibold leading-relaxed">
                {lang === "bn" ? (provider.serviceAreaBn || "খুলনা শহর, শিব বাড়ি মোড় এবং সংলগ্ন এলাকা") : (provider.serviceAreaEn || "Khulna City, Shib bari Mor and neighboring neighborhoods")}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-gray-400" />
                <span>{lang === "bn" ? "ভাষা সমূহ" : "Languages"}</span>
              </span>
              <div className="flex gap-1.5">
                {(provider.languages || ["Bangla", "English"]).map((l, i) => (
                  <span key={i} className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-lg text-2xs font-extrabold text-gray-700">
                    {l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Portfolio Photos */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">
              📸 {lang === "bn" ? "পূর্ববর্তী কাজের ছবিসমূহ (পোর্টফোলিও)" : "PREVIOUS WORK PORTFOLIO PHOTOS"}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(provider.portfolioUrls || [
                "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300",
                "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300",
                "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300"
              ]).map((url, idx) => (
                <div key={idx} className="relative group aspect-video rounded-xl overflow-hidden border border-gray-150 bg-slate-50 shadow-inner">
                  <img 
                    src={url} 
                    alt={`Portfolio ${idx}`} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5. Masked Privacy Notice */}
          <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-2xl flex items-start gap-3">
            <Lock className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-2xs font-black text-rose-800 uppercase tracking-wider leading-none">{lang === "bn" ? "প্রাইভেসি ও সিকিউরিটি প্রোটেকশন" : "PRIVACY & SECURITY ENFORCED"}</h5>
              <p className="text-[11px] text-gray-600 mt-1 leading-normal font-medium">
                {lang === "bn" 
                  ? "গ্রাহক এবং টেকনিশিয়ানের ব্যক্তিগত নিরাপত্তা রক্ষার্থে ফোন নাম্বার ও ইমেইল ঠিকানা সরাসরি দেখানো নিষেধ। বুকিং সম্পন্ন হওয়ার পর অ্যাপের মাধ্যমেই নিরাপদ যোগাযোগ করতে পারবেন।"
                  : "To guard both client and technician privacy, actual contact numbers are secure and masked. You can interact safely via secure in-app messaging once a booking is confirmed!"}
              </p>
              <div className="mt-2 text-2xs text-gray-500 font-mono space-y-1 bg-white/70 p-2 rounded-lg border border-rose-50">
                <p>• Mobile No: <span className="font-bold text-gray-700 tracking-wider">BD +88 017******{provider.phone.slice(-3)} (Masked)</span></p>
                <p>• Verification: <span className="text-emerald-600 font-extrabold flex inline-flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> NID Verified</span></p>
              </div>
            </div>
          </div>

          {/* 6. Dynamic Reviews list */}
          <div className="space-y-3">
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">
              ⭐ {lang === "bn" ? `গ্রাহক মতামত ও রিভিউসমূহ (${provider.reviews?.length || 2})` : `CUSTOMER REVIEWS & COMMENTS (${provider.reviews?.length || 2})`}
            </span>
            <div className="space-y-3">
              {(provider.reviews || [
                { customerName: "Sabbir Rahman", rating: 5, comment: "দারুণ কাজ করেছেন। শর্ট সার্কিট খুব দ্রুত সমাধান করে দিলেন। (Great job!)", date: "2026-06-15" },
                { customerName: "Farhana Parvin", rating: 4, comment: "ব্যবহার খুব অমায়িক ও কাজ অত্যন্ত নিখুঁত। (Highly recommended!)", date: "2026-06-22" }
              ]).map((rev, i) => (
                <div key={i} className="bg-slate-50/50 border border-gray-100 rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-gray-800">{rev.customerName}</span>
                    <span className="text-[10px] text-gray-400 font-mono font-medium">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star key={starIdx} className={`w-3.5 h-3.5 ${starIdx < rev.rating ? "fill-current" : "text-gray-200"}`} />
                    ))}
                  </div>
                  <p className="text-gray-600 italic font-medium">"{rev.comment}"</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-gray-100 flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            {lang === "bn" ? "ঠিক আছে" : "Close Profile"}
          </button>
        </div>

      </div>
    </div>
  );
}
