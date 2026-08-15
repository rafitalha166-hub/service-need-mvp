import React, { useState } from "react";
import { Store, UserPlus, Send, Users, ShieldCheck, Briefcase, Plus, CheckCircle, Trash, DollarSign } from "lucide-react";
import { AgentShop, Language, ServiceType } from "../types";
import { translations } from "../utils/translations";

interface AgentShopDashboardProps {
  lang: Language;
  onRegisterShop: (shop: AgentShop) => void;
  registeredShops: AgentShop[];
}

export default function AgentShopDashboard({ lang, onRegisterShop, registeredShops }: AgentShopDashboardProps) {
  // Form states
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("AC & Fridge Servicing Workshop");
  const [address, setAddress] = useState("");
  const [mfsNumber, setMfsNumber] = useState("");
  
  // Employees under the agent shop
  const [techInput, setTechInput] = useState("");
  const [technicians, setTechnicians] = useState<string[]>(["Mehedi Hasan", "Al-Amin", "Raju Mia"]);

  const [activeShop, setActiveShop] = useState<AgentShop | null>(registeredShops[0] || null);

  const t = translations[lang];

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName || !ownerName || !phone || !mfsNumber) {
      alert(lang === "bn" ? "দয়া করে সব তথ্য পূরণ করুন।" : "Please fill in all details.");
      return;
    }

    const newShop: AgentShop = {
      id: "shop_" + Date.now(),
      shopName,
      ownerName,
      phone,
      businessType,
      address,
      isVerified: true,
      mfsNumber,
      techniciansCount: technicians.length,
      technicianNames: technicians
    };

    onRegisterShop(newShop);
    setActiveShop(newShop);
  };

  const handleAddTech = () => {
    if (!techInput.trim()) return;
    setTechnicians(prev => [...prev, techInput.trim()]);
    setTechInput("");
  };

  const handleRemoveTech = (index: number) => {
    setTechnicians(prev => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 md:p-6">
      
      {/* Active Shop display if registered */}
      {activeShop ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-4 gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-teal-100 text-teal-700 p-3 rounded-2xl">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-gray-900 text-base md:text-lg">
                    {activeShop.shopName}
                  </h3>
                  <span className="bg-teal-500 text-white p-0.5 rounded-full" title={t.verifyBadge}>
                    <CheckCircle className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>
                <p className="text-xs text-gray-500 font-mono">
                  {lang === "bn" ? "দোকানদার পার্টনার আইডি" : "Agent Partner ID"}: {activeShop.id.toUpperCase()}
                </p>
              </div>
            </div>
            
            <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 self-start md:self-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t.verifyBadge} Active</span>
            </div>
          </div>

          {/* Business Stats row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center">
              <span className="text-3xs text-gray-400 block uppercase tracking-wider mb-0.5">
                {lang === "bn" ? "মোট কর্মচারী" : "Workforce Size"}
              </span>
              <span className="text-base font-extrabold text-slate-800 font-mono flex items-center justify-center gap-1">
                <Users className="w-4 h-4 text-teal-500" />
                {activeShop.technicianNames.length} Person(s)
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center">
              <span className="text-3xs text-gray-400 block uppercase tracking-wider mb-0.5">
                {lang === "bn" ? "দোকানের মোট ইনকাম" : "Shop Earnings"}
              </span>
              <span className="text-base font-extrabold text-teal-600 font-mono">
                ৳ ১২,৪৫০
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center">
              <span className="text-3xs text-gray-400 block uppercase tracking-wider mb-0.5">
                {lang === "bn" ? "অর্ডার সম্পন্ন" : "Completed Orders"}
              </span>
              <span className="text-base font-extrabold text-slate-800 font-mono">
                ১৮ টি
              </span>
            </div>
          </div>

          {/* Employee manager */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-600" />
              <span>{lang === "bn" ? "টেকনিশিয়ান কর্মচারী ম্যানেজমেন্ট" : "Manage Shop Technicians (Fleet)"}</span>
            </h4>

            {/* List Employees */}
            <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100">
              {activeShop.technicianNames.map((tech, idx) => (
                <div key={idx} className="bg-white px-4 py-3 flex items-center justify-between text-xs md:text-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold font-mono">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{tech}</p>
                      <span className="text-3xs bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-bold uppercase font-mono tracking-wider">
                        Active Agent
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xs font-mono font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      ● Ready to Dispatch
                    </span>
                    <button
                      onClick={() => {
                        const updated = activeShop.technicianNames.filter((_, i) => i !== idx);
                        const updatedShop = { ...activeShop, technicianNames: updated, techniciansCount: updated.length };
                        setActiveShop(updatedShop);
                        onRegisterShop(updatedShop);
                      }}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Employee Form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder={t.techNamePlaceholder}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
              <button
                onClick={() => {
                  if (!techInput.trim()) return;
                  const updated = [...activeShop.technicianNames, techInput.trim()];
                  const updatedShop = { ...activeShop, technicianNames: updated, techniciansCount: updated.length };
                  setActiveShop(updatedShop);
                  onRegisterShop(updatedShop);
                  setTechInput("");
                }}
                className="bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-xl transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Shop Quote */}
          <div className="bg-teal-50/50 rounded-xl p-4 border border-teal-100">
            <h5 className="text-2xs font-bold text-teal-800 uppercase tracking-wider mb-1">
              {lang === "bn" ? "দোকানদারদের জন্য সুসংবাদ!" : "SHOPKEEPER EMPOWERMENT"}
            </h5>
            <p className="text-xs text-teal-700 leading-relaxed italic">
              "{t.aboutQuote}"
            </p>
          </div>
        </div>
      ) : (
        /* Shop Registration form */
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
              <Store className="w-5 h-5 text-teal-600" />
              <span>{t.registerShopBtn}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {lang === "bn" 
                ? "আপনার এসি ওয়ার্কশপ, ইলেকট্রিক দোকান, বা প্লাম্বিং এজেন্সিকে অনলাইন করুন এবং আপনার সম্পূর্ণ কর্মচারী টিমকে সার্ভিস দিতে সরাসরি পাঠান।"
                : "Register your local physical repair shop, workshop, or technician crew. Dispatch multiple helpers together for industrial or home maintenance jobs easily."
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.shopNameLabel}
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Khulna AC Mechanics Center"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.shopOwnerLabel}
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Hasan Master"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {t.shopTypeLabel}
              </label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="AC & Fridge Servicing Workshop">AC & Fridge Servicing Workshop</option>
                <option value="Electric Workshop & Contracting">Electric Workshop & Contracting</option>
                <option value="Plumbing & Sanitary Solutions Agency">Plumbing & Sanitary Solutions Agency</option>
                <option value="CCTV Security Installation Shop">CCTV Security Installation Shop</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                {lang === "bn" ? "দোকানের বিকাশ/নগদ মার্চেন্ট নম্বর" : "bKash/Nagad Merchant MFS Wallet"}
              </label>
              <input
                type="tel"
                value={mfsNumber}
                onChange={(e) => setMfsNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">
              {lang === "bn" ? "দোকান / ওয়ার্কশপের পূর্ণাঙ্গ ঠিকানা" : "Physical Store Address"}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Shib bari Mor, Khulna"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500"
              required
            />
          </div>

          {/* Fleet Initial additions */}
          <div className="bg-slate-50 rounded-xl p-4 border border-gray-100 space-y-3">
            <h4 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teal-600" />
              <span>{lang === "bn" ? "কর্মচারী টেকনিশিয়ানদের তালিকা" : "Add Initial Staff Names"}</span>
            </h4>

            {technicians.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {technicians.map((tech, idx) => (
                  <span key={idx} className="bg-white border border-gray-200 text-slate-700 text-2xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <span>{tech}</span>
                    <button type="button" onClick={() => handleRemoveTech(idx)} className="text-rose-500 font-bold ml-1 hover:text-rose-700">×</button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder={t.techNamePlaceholder}
                className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-teal-500"
              />
              <button
                type="button"
                onClick={handleAddTech}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3.5 rounded-lg text-xs font-bold"
              >
                {lang === "bn" ? "যোগ" : "Add"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all duration-300 text-xs md:text-sm"
          >
            {t.registerShopBtn}
          </button>
        </form>
      )}
    </div>
  );
}
