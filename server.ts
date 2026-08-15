import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Provider, Booking, AgentShop, ScoreBreakdown, ServiceType, User } from "./src/types.js";

// Ensure environment variables are loaded
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database State
let users: User[] = [
  {
    id: "p1", // matches Al-Amin Hossain
    name: "Al-Amin Hossain",
    phone: "01712345678",
    role: "provider",
    location: "Khulna",
    created_at: Date.now()
  },
  {
    id: "u2",
    name: "Rafid Ahmed",
    phone: "01711112222",
    role: "customer",
    location: "Banani, Dhaka",
    created_at: Date.now()
  },
  {
    id: "u3",
    name: "Admin Talha",
    phone: "01999888777",
    role: "admin",
    location: "Dhaka",
    created_at: Date.now()
  }
];

let otps: { [phone: string]: string } = {};

let providers: Provider[] = [
  // Electricians (Khulna & Dhaka)
  {
    id: "p1",
    name: "Al-Amin Hossain",
    serviceType: "electrician",
    rating: 4.8,
    completionRate: 98,
    responseTimeMin: 5,
    basePrice: 350,
    distanceKm: 1.2,
    isVerified: true,
    phone: "01712345678",
    avatar: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified",
    nidNumber: "4532987154"
  },
  {
    id: "p2",
    name: "Kamrul Islam",
    serviceType: "electrician",
    rating: 4.5,
    completionRate: 90,
    responseTimeMin: 12,
    basePrice: 300,
    distanceKm: 3.4,
    isVerified: true,
    phone: "01812345679",
    avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },
  {
    id: "p3",
    name: "Sujon Ahmed",
    serviceType: "electrician",
    rating: 4.2,
    completionRate: 85,
    responseTimeMin: 20,
    basePrice: 400,
    distanceKm: 5.8,
    isVerified: false,
    phone: "01912345680",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    status: "offline",
    nidStatus: "none"
  },

  // Plumbers
  {
    id: "p4",
    name: "Milon Khan",
    serviceType: "plumber",
    rating: 4.9,
    completionRate: 100,
    responseTimeMin: 3,
    basePrice: 400,
    distanceKm: 0.8,
    isVerified: true,
    phone: "01512345681",
    avatar: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },
  {
    id: "p5",
    name: "Rofiqul Islam",
    serviceType: "plumber",
    rating: 4.3,
    completionRate: 92,
    responseTimeMin: 15,
    basePrice: 350,
    distanceKm: 4.1,
    isVerified: true,
    phone: "01612345682",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },

  // AC Technicians
  {
    id: "p6",
    name: "Hasan Master (Hasan AC Care)",
    serviceType: "ac",
    rating: 4.7,
    completionRate: 95,
    responseTimeMin: 8,
    basePrice: 600,
    distanceKm: 2.1,
    isVerified: true,
    phone: "01312345683",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified",
    agentId: "shop1" // Belongs to "Hasan & Sons AC Repair"
  },
  {
    id: "p7",
    name: "Monirul AC Expert",
    serviceType: "ac",
    rating: 4.6,
    completionRate: 94,
    responseTimeMin: 10,
    basePrice: 550,
    distanceKm: 2.9,
    isVerified: true,
    phone: "01723456789",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified",
    agentId: "shop1"
  },

  // CCTV Technicians
  {
    id: "p8",
    name: "Tariqul CCTV Solutions",
    serviceType: "cctv",
    rating: 4.9,
    completionRate: 99,
    responseTimeMin: 6,
    basePrice: 500,
    distanceKm: 1.5,
    isVerified: true,
    phone: "01823456780",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },

  // Cleaners
  {
    id: "p9",
    name: "Momena Begum",
    serviceType: "cleaner",
    rating: 4.7,
    completionRate: 97,
    responseTimeMin: 14,
    basePrice: 250,
    distanceKm: 2.5,
    isVerified: true,
    phone: "01923456781",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },

  // Drivers
  {
    id: "p10",
    name: "Zahid Sarwar (Professional Driver)",
    serviceType: "driver",
    rating: 4.8,
    completionRate: 96,
    responseTimeMin: 9,
    basePrice: 800,
    distanceKm: 1.9,
    isVerified: true,
    phone: "01523456782",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },

  // Tutors
  {
    id: "p11",
    name: "Farhana Yasmin (KUET Graduate)",
    serviceType: "tutor",
    rating: 4.9,
    completionRate: 100,
    responseTimeMin: 15,
    basePrice: 1200,
    distanceKm: 3.1,
    isVerified: true,
    phone: "01623456783",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  },

  // Masons (Rajmistry)
  {
    id: "p12",
    name: "Abdul Kuddus Rajmistry",
    serviceType: "mason",
    rating: 4.4,
    completionRate: 89,
    responseTimeMin: 25,
    basePrice: 700,
    distanceKm: 4.8,
    isVerified: true,
    phone: "01734567890",
    avatar: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80",
    status: "online",
    nidStatus: "verified"
  }
];

// Seed other providers dynamically to approach a larger pool
const names = [
  "Abul", "Babul", "Sajib", "Mehedi", "Tufan", "Arif", "Shakil", "Raju", "Sumon", "Selim",
  "Nipa", "Sultana", "Khadija", "Tariq", "Hasan", "Rashed", "Asif", "Monir", "Masud", "Imran"
];
const avatars = [
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150"
];

const services: ServiceType[] = ["electrician", "plumber", "ac", "cctv", "cleaner", "driver", "tutor", "mason"];

for (let i = 13; i <= 60; i++) {
  const serviceType = services[i % services.length];
  const randName = `${names[i % names.length]} ${names[(i + 3) % names.length]}`;
  const isVerified = i % 3 !== 0;
  providers.push({
    id: `p${i}`,
    name: randName,
    serviceType,
    rating: parseFloat((4.0 + Math.random() * 1.0).toFixed(1)),
    completionRate: Math.floor(80 + Math.random() * 20),
    responseTimeMin: Math.floor(5 + Math.random() * 25),
    basePrice: serviceType === "ac" ? 550 : serviceType === "tutor" ? 1000 : serviceType === "driver" ? 750 : 300 + Math.floor(Math.random() * 200),
    distanceKm: parseFloat((0.5 + Math.random() * 7.0).toFixed(1)),
    isVerified,
    phone: `017${Math.floor(10000000 + Math.random() * 90000000)}`,
    avatar: avatars[i % avatars.length],
    status: Math.random() > 0.2 ? "online" : "offline",
    nidStatus: isVerified ? "verified" : "none"
  });
}

// Suggested Market Price Ranges dictionary editable by Admin
let suggestedPrices: Record<ServiceType, { min: number; max: number }> = {
  electrician: { min: 400, max: 800 },
  plumber: { min: 300, max: 700 },
  ac: { min: 500, max: 1500 },
  cctv: { min: 400, max: 1200 },
  cleaner: { min: 200, max: 600 },
  driver: { min: 600, max: 1500 },
  tutor: { min: 1000, max: 3500 },
  mason: { min: 500, max: 1000 }
};

// Enrich providers with walletBalance, completedJobsCount, portfolio, skillsCertificate, and detailed profile fields
providers = providers.map((p) => {
  const exp = p.id === "p1" ? 8 : Math.floor(3 + Math.random() * 12);
  return {
    ...p,
    walletBalance: p.walletBalance ?? (p.id === "p1" ? 250 : 150),
    completedJobsCount: p.completedJobsCount ?? (p.id === "p1" ? 8 : 4), // p1 starts at 8 to easily test 10-job loyalty bonus!
    portfolioUrls: p.portfolioUrls ?? [
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300",
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300",
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300"
    ],
    skillsCertificateUrl: p.skillsCertificateUrl ?? "https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=300",
    experienceYears: exp,
    aboutMeEn: p.id === "p1" 
      ? "Professional electrician with extensive training. Specialized in house wiring, short circuits, and DB board installations with safety certification."
      : `Experienced ${p.serviceType} expert. Committed to high quality workmanship, clean setup, and customer safety.`,
    aboutMeBn: p.id === "p1"
      ? "পেশাদার ইলেকট্রিশিয়ান। হাউস ওয়্যারিং, শর্ট সার্কিট এবং ডিবি বোর্ড মেরামতে বিশেষ প্রশিক্ষণপ্রাপ্ত ও সনদধারী।"
      : `দক্ষ ${p.serviceType} মেকানিক। যত্ন সহকারে সব ধরনের গৃহস্থালি মেরামতের কাজ সম্পন্ন করি ও সর্বোচ্চ নিরাপত্তা বজায় রাখি।`,
    serviceAreaEn: "Khulna City, Shib bari Mor, Sonadanga, Gollamari, Boyra Mor",
    serviceAreaBn: "খুলনা শহর, শিব বাড়ি মোড়, সোনাডাঙ্গা, গল্লামারী, বয়রা মোড়",
    languages: ["Bangla", "English"],
    reviews: [
      { customerName: "Sabbir Rahman", rating: 5, comment: "দারুণ কাজ করেছেন। শর্ট সার্কিট খুব দ্রুত সমাধান করে দিলেন। (Great job!)", date: "2026-06-15" },
      { customerName: "Farhana Parvin", rating: 4, comment: "ব্যবহার খুব অমায়িক ও কাজ অত্যন্ত নিখুঁত। (Highly recommended!)", date: "2026-06-22" }
    ]
  };
});

let bookings: Booking[] = [];

// Seed 65 historical bookings spanning the last 12 months (for robust investor charts)
const seedCategories: ServiceType[] = ["electrician", "plumber", "ac", "cctv", "cleaner", "driver", "tutor", "mason"];
const seedCustomers = ["Nabil Al-Hasan", "Sumaiya Begum", "Adnan Chowdhury", "Tariqul Islam", "Sadia Afrin", "Mahbubur Rahman", "Nusrat Jahan", "Kamal Hossain"];
const seedAreas: { [key: string]: string[] } = {
  "Khulna": ["Shib bari Mor", "Sonadanga", "Boyra Mor", "Gollamari", "Khalishpur"],
  "Dhaka": ["Banani", "Dhanmondi", "Mirpur", "Gulshan", "Savar EPZ"]
};
const seedDivisions = ["Khulna", "Dhaka"];

// Generate seed data spanning the last 12 months
const oneYearAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;
for (let i = 0; i < 65; i++) {
  const serviceType = seedCategories[i % seedCategories.length];
  const customerName = seedCustomers[i % seedCustomers.length];
  const division = seedDivisions[i % seedDivisions.length];
  const areas = seedAreas[division];
  const area = areas[i % areas.length];
  const budget = 300 + ((i * 17) % 12) * 100; // variations between BDT 300 and BDT 1500
  const urgency = i % 5 === 0 ? "instant" : i % 3 === 0 ? "today" : "scheduled";
  const status = i % 15 === 0 ? "cancelled" : "completed";
  const createdAt = oneYearAgo + (i * 5.6 * 24 * 60 * 60 * 1000); // spread across 1 year
  
  bookings.push({
    id: "b_seed_" + i,
    serviceType,
    customerName,
    customerPhone: "0171111" + (1000 + i),
    division,
    area,
    addressDetails: "Block-C, Road-4, House-12",
    budget,
    urgency,
    status,
    matchedProviderId: "p" + (1 + (i % 10)), // maps to initial providers p1 to p10
    scoreBreakdown: {
      distanceScore: 35,
      ratingScore: 18,
      completionScore: 14,
      responseScore: 12,
      priceScore: 8,
      totalScore: 87
    },
    createdAt,
    paymentMethod: i % 3 === 0 ? "bkash" : i % 5 === 0 ? "nagad" : "cash",
    paymentStatus: status === "completed" ? "paid" : "pending",
    transactionId: status === "completed" && i % 2 === 0 ? "TXN" + Math.floor(100000 + Math.random() * 900000) : undefined,
    completionOtp: "1234"
  });
}

// Administrative platform revenue settings
let platformCommissionRate = 8; // default 8% (range 5-10%)
let verificationFee = 150;      // default 150 BDT
let featuredProviderSubscription = {
  free: 0,
  silver: 500,
  gold: 1000,
  platinum: 2000
};
let featuredAdsSlots = [
  { id: "ad1", title: "Khulna AC Repair Services LTD", banner: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300", clickCount: 142, costPerClick: 5 },
  { id: "ad2", title: "Bashundhara CCTV Protection Group", banner: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300", clickCount: 98, costPerClick: 5 }
];
let disputes = [
  { id: "d1", bookingId: "b_seed_4", complainant: "Sumaiya Begum", details: "The technician requested ৳200 extra for materials without prior receipt.", status: "pending", createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000 },
  { id: "d2", bookingId: "b_seed_15", complainant: "Adnan Chowdhury", details: "AC water leak occurred again after 2 days of cleaning.", status: "resolved", createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000 }
];

let agentShops: AgentShop[] = [
  {
    id: "shop1",
    shopName: "Hasan & Sons AC Repair Shop",
    ownerName: "Hasan Master",
    phone: "01312345683",
    businessType: "AC & Fridge Servicing Workshop",
    address: "Shib bari Mor, Khulna",
    isVerified: true,
    mfsNumber: "01312345683",
    techniciansCount: 2,
    technicianNames: ["Hasan Master", "Monirul AC Expert"]
  }
];

// Matchmaking Scoring Engine
function calculateMatchScore(provider: Provider, requestedBudget: number, distanceKm: number): ScoreBreakdown {
  // 1. Distance (40%)
  // Score drops by 5 points for each km, 0km = 40 pts, >= 8km = 0 pts
  const distanceScore = Math.max(0, parseFloat((40 - distanceKm * 5).toFixed(1)));

  // 2. Rating (20%)
  // 5.0 Rating = 20 pts (Rating * 4)
  const ratingScore = Math.max(0, parseFloat((provider.rating * 4).toFixed(1)));

  // 3. Completion Rate (15%)
  // 100% completion = 15 pts
  const completionScore = Math.max(0, parseFloat(((provider.completionRate / 100) * 15).toFixed(1)));

  // 4. Response Time (15%)
  // 0 min = 15 pts, each minute subtracts 0.75 points
  const responseScore = Math.max(0, parseFloat((15 - provider.responseTimeMin * 0.75).toFixed(1)));

  // 5. Price Match (10%)
  // Closer to requested budget receives more points
  const percentDiff = Math.abs(requestedBudget - provider.basePrice) / provider.basePrice;
  const priceScore = Math.max(0, parseFloat((10 - percentDiff * 10).toFixed(1)));

  // 6. Premium Subscriptions Matching Booster Facility
  let premiumBoost = 0;
  if (provider.subscriptionTier === "silver") {
    premiumBoost = 3;
  } else if (provider.subscriptionTier === "gold") {
    premiumBoost = 6;
  } else if (provider.subscriptionTier === "platinum") {
    premiumBoost = 10;
  }

  const rawTotal = distanceScore + ratingScore + completionScore + responseScore + priceScore + premiumBoost;
  const totalScore = parseFloat(Math.min(100, rawTotal).toFixed(1));

  return {
    distanceScore,
    ratingScore,
    completionScore,
    responseScore,
    priceScore,
    premiumBoost,
    totalScore
  };
}

// ----------------------
// API ROUTES
// ----------------------

// Auth 1: Send OTP
app.post("/api/auth/send-otp", (req: Request, res: Response) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "Phone number is required" });
  }
  // Generate a random 4-digit code
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  otps[phone] = otp;
  console.log(`[SMS GATEWAY] OTP for ${phone} is ${otp}`);
  res.json({ success: true, otp, message: `OTP sent successfully to ${phone}` });
});

// Auth 2: Verify OTP
app.post("/api/auth/verify-otp", (req: Request, res: Response) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP are required" });
  }
  
  // Bypass code 1234 or real matched otp
  if (otp === "1234" || otps[phone] === otp) {
    const foundUser = users.find(u => u.phone === phone);
    if (foundUser) {
      const foundProvider = providers.find(p => p.id === foundUser.id || p.phone === phone);
      return res.json({ success: true, user: foundUser, provider: foundProvider || null });
    } else {
      return res.json({ success: true, user: null, registerRequired: true });
    }
  } else {
    return res.status(400).json({ error: "Invalid OTP code. Use 1234 for instant testing!" });
  }
});

// Auth 3: Register Customer
app.post("/api/auth/register-customer", (req: Request, res: Response) => {
  const { phone, name, location } = req.body;
  if (!phone || !name || !location) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const newUser: User = {
    id: "u_cust_" + Date.now(),
    name,
    phone,
    role: "customer",
    location,
    created_at: Date.now()
  };
  users.push(newUser);
  res.json({ success: true, user: newUser });
});

// Auth 4: Register Provider
app.post("/api/auth/register-provider", (req: Request, res: Response) => {
  const { phone, name, serviceType, district, nidNumber, mfsNumber, avatar } = req.body;
  if (!phone || !name || !serviceType || !district) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const userId = "u_prov_" + Date.now();
  const newUser: User = {
    id: userId,
    name,
    phone,
    role: "provider",
    location: district,
    created_at: Date.now()
  };
  const newProvider: Provider = {
    id: userId,
    name,
    serviceType,
    rating: 5.0,
    completionRate: 100,
    responseTimeMin: 10,
    basePrice: serviceType === "ac" ? 600 : serviceType === "tutor" ? 1200 : 350,
    distanceKm: 1.5,
    isVerified: false,
    phone,
    avatar: avatar || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150",
    status: "offline",
    nidStatus: "pending",
    nidNumber: nidNumber || ("NID_" + Math.floor(10000000 + Math.random() * 90000000)),
    mfsNumber: mfsNumber || phone
  };
  users.push(newUser);
  providers.push(newProvider);
  res.json({ success: true, user: newUser, provider: newProvider });
});

// Admin 1: Get Pending Providers
app.get("/api/admin/pending-providers", (req: Request, res: Response) => {
  const pending = providers.filter(p => p.nidStatus === "pending");
  res.json(pending);
});

// Admin 2: Verify Provider NID/Selfie
app.post("/api/admin/providers/verify", (req: Request, res: Response) => {
  const { providerId, status } = req.body; // status: 'approved' | 'rejected'
  if (!providerId || !status) {
    return res.status(400).json({ error: "Provider ID and status are required" });
  }
  const idx = providers.findIndex(p => p.id === providerId);
  if (idx !== -1) {
    providers[idx].nidStatus = status === "approved" ? "verified" : "none";
    providers[idx].isVerified = status === "approved";
    res.json({ success: true, provider: providers[idx] });
  } else {
    res.status(404).json({ error: "Provider not found" });
  }
});

// 1. Get All Providers
app.get("/api/providers", (req: Request, res: Response) => {
  res.json(providers);
});

// 2. Register / Update Provider
app.post("/api/providers", (req: Request, res: Response) => {
  const newProvider: Provider = req.body;
  if (!newProvider.id) {
    newProvider.id = "p_user_" + Date.now();
  }
  
  // Check if exists
  const idx = providers.findIndex(p => p.id === newProvider.id);
  if (idx !== -1) {
    providers[idx] = { ...providers[idx], ...newProvider };
    res.json(providers[idx]);
  } else {
    providers.push(newProvider);
    res.json(newProvider);
  }
});

// 3. Get Shops
app.get("/api/shops", (req: Request, res: Response) => {
  res.json(agentShops);
});

// 4. Register Agent Shop
app.post("/api/shops", (req: Request, res: Response) => {
  const shop: AgentShop = req.body;
  shop.id = "shop_" + Date.now();
  shop.isVerified = true; // Approve automatically for the MVP experience
  agentShops.push(shop);

  // Link any technicians mentioned under this shop
  if (shop.technicianNames && shop.technicianNames.length > 0) {
    shop.technicianNames.forEach((name, i) => {
      const techId = `p_shop_${shop.id}_${i}`;
      providers.push({
        id: techId,
        name: name,
        serviceType: shop.businessType.toLowerCase().includes("ac") ? "ac" : "electrician",
        rating: 4.5,
        completionRate: 95,
        responseTimeMin: 10,
        basePrice: 400,
        distanceKm: 2.0,
        isVerified: true,
        phone: shop.phone,
        avatar: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80",
        status: "online",
        nidStatus: "verified",
        agentId: shop.id
      });
    });
  }

  res.json(shop);
});

// 5. Get Bookings
app.get("/api/bookings", (req: Request, res: Response) => {
  res.json(bookings);
});

// 6. Submit Booking (Triggers Matchmaking Scoring)
app.post("/api/bookings", (req: Request, res: Response) => {
  const { serviceType, customerName, customerPhone, division, area, addressDetails, budget, urgency, paymentMethod } = req.body;

  const newBooking: Booking = {
    id: "b_" + Date.now(),
    serviceType,
    customerName,
    customerPhone,
    division,
    area,
    addressDetails,
    budget: Number(budget),
    urgency,
    status: "searching",
    createdAt: Date.now(),
    paymentMethod,
    paymentStatus: "pending",
    completionOtp: Math.floor(1000 + Math.random() * 9000).toString()
  };

  // Find eligible online providers of matching service category
  const candidates = providers.filter(p => p.serviceType === serviceType && p.status === "online");

  if (candidates.length > 0) {
    // Generate simulated distance for matching candidates
    // Distance varies from 0.5km to 6.0km randomly for each candidate for realistic tracking
    const scoredCandidates = candidates.map(p => {
      const distance = parseFloat((0.5 + Math.random() * 5).toFixed(1));
      const breakdown = calculateMatchScore(p, Number(budget), distance);
      return { provider: p, breakdown, distance };
    });

    // Sort by highest totalScore
    scoredCandidates.sort((a, b) => b.breakdown.totalScore - a.breakdown.totalScore);

    const bestMatch = scoredCandidates[0];
    newBooking.matchedProviderId = bestMatch.provider.id;
    newBooking.scoreBreakdown = bestMatch.breakdown;
    // Set simulated distance in provider model temporarily or just output
    bestMatch.provider.distanceKm = bestMatch.distance;
    newBooking.status = "matched";
  } else {
    // If no online providers are found, find any provider of this service and make them online
    const backupCandidates = providers.filter(p => p.serviceType === serviceType);
    if (backupCandidates.length > 0) {
      const selected = backupCandidates[0];
      selected.status = "online";
      const distance = 1.8;
      const breakdown = calculateMatchScore(selected, Number(budget), distance);
      newBooking.matchedProviderId = selected.id;
      newBooking.scoreBreakdown = breakdown;
      newBooking.status = "matched";
    } else {
      // Create a dynamic custom provider to ensure MATCHING NEVER FAILS
      const fallbackId = `p_fallback_${Date.now()}`;
      const fallbackProvider: Provider = {
        id: fallbackId,
        name: "Raju Mia (Instant Match Service)",
        serviceType,
        rating: 4.7,
        completionRate: 94,
        responseTimeMin: 8,
        basePrice: Number(budget) || 400,
        distanceKm: 1.4,
        isVerified: true,
        phone: "01755554433",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
        status: "online",
        nidStatus: "verified"
      };
      providers.push(fallbackProvider);
      newBooking.matchedProviderId = fallbackId;
      newBooking.scoreBreakdown = calculateMatchScore(fallbackProvider, Number(budget), 1.4);
      newBooking.status = "matched";
    }
  }

  bookings.push(newBooking);
  res.json(newBooking);
});

// 7. Update Booking Status (Simulate accepting / tracking / completing)
app.post("/api/bookings/:id/status", (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  booking.status = status;
  
  // If completed, update payment if Cash
  if (status === "completed" && booking.paymentMethod === "cash") {
    booking.paymentStatus = "paid";
  }

  // If order is accepted, we change provider status to busy
  if (status === "accepted" && booking.matchedProviderId) {
    const prov = providers.find(p => p.id === booking.matchedProviderId);
    if (prov) prov.status = "busy";
  }

  // If completed/cancelled, release the provider to online
  if ((status === "completed" || status === "cancelled") && booking.matchedProviderId) {
    const prov = providers.find(p => p.id === booking.matchedProviderId);
    if (prov) prov.status = "online";
  }

  res.json(booking);
});

// 8. Submit Payment
app.post("/api/bookings/:id/pay", (req: Request, res: Response) => {
  const { id } = req.params;
  const { transactionId, paymentMethod } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  booking.transactionId = transactionId;
  booking.paymentMethod = paymentMethod;
  booking.paymentStatus = "paid";

  res.json(booking);
});

// 8b. Complete Job with Secure OTP Verification & Bonus Triggering
app.post("/api/bookings/:id/complete-with-otp", (req: Request, res: Response) => {
  const { id } = req.params;
  const { otp } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  // Validate completion OTP code
  if (booking.completionOtp !== otp) {
    return res.status(400).json({ error: "Invalid completion OTP. Please request the 4-digit code from your customer!" });
  }

  // Settle Booking
  booking.status = "completed";
  if (booking.paymentMethod === "cash") {
    booking.paymentStatus = "paid";
  }

  // Rewards & Wallet calculations
  let bonusMessageEn = "";
  let bonusMessageBn = "";
  let subtotal = booking.budget;
  let totalAdded = subtotal;

  if (booking.matchedProviderId) {
    const prov = providers.find(p => p.id === booking.matchedProviderId);
    if (prov) {
      prov.status = "online"; // release back to online
      prov.completedJobsCount = (prov.completedJobsCount || 0) + 1;

      // Platform commission: 8% on Free tier, 0% on premium tiers (Silver, Gold, Platinum)
      const isPremium = prov.subscriptionTier && prov.subscriptionTier !== "free";
      const commRate = isPremium ? 0 : 8;
      const commissionAmount = Math.round(subtotal * (commRate / 100));

      if (booking.paymentMethod === "cash") {
        // Customer paid the provider directly in cash. Provider got the full subtotal in hand.
        // Platform commission is tracked as "dueCommission" that the provider owes to the platform.
        if (commissionAmount > 0) {
          prov.dueCommission = (prov.dueCommission || 0) + commissionAmount;
          if (!prov.dueCommissionDeadline) {
            prov.dueCommissionDeadline = "7days"; // Default deadline option chosen by provider (can be customized)
          }
        }
        totalAdded = 0; // No wallet balance added since they got cash in hand directly
      } else {
        // Online payment (bKash / Nagad) routed via platform. 
        // Platform collects the money, deducts the platform fee, and credits the provider's wallet.
        const netEarnings = subtotal - commissionAmount;
        prov.walletBalance = (prov.walletBalance || 0) + netEarnings;
        totalAdded = netEarnings;
      }

      const earnedBonuses: string[] = [];
      const earnedBonusesBn: string[] = [];

      // 1. Fast Delivery Bonus
      const fastDeliveryBonus = 50;
      prov.walletBalance += fastDeliveryBonus;
      totalAdded += fastDeliveryBonus;
      earnedBonuses.push(`Fast Delivery Bonus (৳${fastDeliveryBonus})`);
      earnedBonusesBn.push(`ফাস্ট ডেলিভারি বোনাস (৳${fastDeliveryBonus})`);

      // 2. 5★ Rating Bonus
      const ratingBonus = 30;
      prov.walletBalance += ratingBonus;
      totalAdded += ratingBonus;
      earnedBonuses.push(`5★ Rating Bonus (৳${ratingBonus})`);
      earnedBonusesBn.push(`৫★ রেটিং বোনাস (৳${ratingBonus})`);

      // 3. Loyalty Bonus (10 jobs complete -> ৳100 bonus)
      if (prov.completedJobsCount % 10 === 0) {
        const loyaltyBonus = 100;
        prov.walletBalance += loyaltyBonus;
        totalAdded += loyaltyBonus;
        earnedBonuses.push(`10-Job Loyalty Bonus (৳${loyaltyBonus})`);
        earnedBonusesBn.push(`১০টি কাজ সম্পূর্ণ করায় লয়ালটি বোনাস (৳${loyaltyBonus})`);
      }

      if (earnedBonuses.length > 0) {
        bonusMessageEn = "Awesome! You earned: " + earnedBonuses.join(", ");
        bonusMessageBn = "দারুণ! আপনি পেয়েছেন: " + earnedBonusesBn.join(", ");
      }
    }
  }

  res.json({
    success: true,
    booking,
    bonusMessageEn,
    bonusMessageBn,
    totalAdded
  });
});

// 8c. Provider MFS Wallet Recharge System
app.post("/api/providers/:id/recharge", (req: Request, res: Response) => {
  const { id } = req.params;
  const { amount, senderPhone, paymentMethod } = req.body;

  if (!amount || !senderPhone || !paymentMethod) {
    return res.status(400).json({ error: "Amount, sender details, and payment method are required" });
  }

  const prov = providers.find(p => p.id === id);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  const rechargeAmount = Number(amount);
  if (isNaN(rechargeAmount) || rechargeAmount <= 0) {
    return res.status(400).json({ error: "Invalid recharge amount" });
  }

  // Credit provider wallet instantly
  prov.walletBalance = (prov.walletBalance || 0) + rechargeAmount;

  res.json({
    success: true,
    provider: prov,
    messageEn: `Successfully recharged ৳${rechargeAmount} via ${paymentMethod.toUpperCase()} from Sender ID ending in ...${senderPhone.slice(-4)}`,
    messageBn: `গ্রাহক ${paymentMethod.toUpperCase()} (Sender ...${senderPhone.slice(-4)})-এর মাধ্যমে ৳${rechargeAmount} সফলভাবে রিচার্জ হয়েছে`
  });
});

// 8c-2. Provider Subscription Upgrade System
app.post("/api/providers/:id/upgrade-subscription", (req: Request, res: Response) => {
  const { id } = req.params;
  const { tier } = req.body; // 'free' | 'silver' | 'gold' | 'platinum'

  const prov = providers.find(p => p.id === id);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  const prices = {
    free: 0,
    silver: 500,
    gold: 1000,
    platinum: 2000
  };

  const cost = prices[tier as keyof typeof prices];
  if (cost === undefined) {
    return res.status(400).json({ error: "Invalid subscription tier selected" });
  }

  if (cost > 0) {
    const currentBalance = prov.walletBalance || 0;
    if (currentBalance < cost) {
      return res.status(400).json({
        error: `Insufficient wallet balance. You need ৳${cost} to buy the ${tier.toUpperCase()} Plan. Your current balance is ৳${currentBalance}. Please recharge first!`
      });
    }
    // Deduct cost
    prov.walletBalance = currentBalance - cost;
  }

  // Set new subscription tier
  prov.subscriptionTier = tier;

  res.json({
    success: true,
    provider: prov,
    messageEn: `Successfully upgraded to ${tier.toUpperCase()} Plan! Your commission rate is now 0% and you received a prioritization match score booster!`,
    messageBn: `অভিনন্দন! আপনার সাবস্ক্রিপশন সফলভাবে ${tier.toUpperCase()} প্ল্যানে আপগ্রেড হয়েছে। এখন থেকে কোনো কাজ সম্পূর্ণ করলে আপনার কোনো কমিশন কাটা হবে না এবং ম্যাচিং স্কোরে বোনাস পাবেন!`
  });
});

// 8c-3. Provider Settle Platform Commission Due
app.post("/api/providers/:id/pay-commission", (req: Request, res: Response) => {
  const { id } = req.params;
  const { method } = req.body; // 'wallet' | 'bkash' | 'nagad'

  const prov = providers.find(p => p.id === id);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  const due = prov.dueCommission || 0;
  if (due <= 0) {
    return res.status(400).json({ error: "You have no outstanding platform commission due." });
  }

  if (method === "wallet") {
    const balance = prov.walletBalance || 0;
    if (balance < due) {
      return res.status(400).json({
        error: `Insufficient wallet balance. You owe ৳${due} but only have ৳${balance} in your wallet. Please recharge first or pay directly using bKash/Nagad!`
      });
    }
    // Deduct from wallet
    prov.walletBalance = balance - due;
  }

  // Clear due commission and any warning/suspension
  prov.dueCommission = 0;
  prov.isSuspended = false;
  prov.suspensionWarning = false;

  res.json({
    success: true,
    provider: prov,
    messageEn: `Successfully paid ৳${due} commission. Your account is fully active with clean status! Thank you for being a premium trusted ServiceNeed member.`,
    messageBn: `সফলভাবে ৳${due} কোম্পানির কমিশন পরিশোধ করা হয়েছে! আপনার অ্যাকাউন্টটি সম্পূর্ণ সচল ও সতেজ রয়েছে। সার্ভিসনিড পরিবারের সাথে যুক্ত থাকার জন্য ধন্যবাদ!`
  });
});

// 8c-4. Provider Set Commission Payment Deadline Preference
app.post("/api/providers/:id/set-commission-deadline", (req: Request, res: Response) => {
  const { id } = req.params;
  const { deadline } = req.body; // '7days' | '30days'

  const prov = providers.find(p => p.id === id);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  prov.dueCommissionDeadline = deadline;
  res.json({
    success: true,
    provider: prov,
    messageEn: `Successfully updated your commission payment choice to ${deadline === '7days' ? 'Weekly (7 Days)' : 'Monthly (30 Days)'}.`,
    messageBn: `আপনার কমিশন পরিশোধের মেয়াদটি সফলভাবে পরিবর্তন করা হয়েছে: ${deadline === '7days' ? '৭ দিন (সাপ্তাহিক)' : '৩০ দিন (মাসিক)'}।`
  });
});

// 8c-5. Simulate Fraud/Non-payment Warning or Suspension
app.post("/api/providers/:id/simulate-suspension-trigger", (req: Request, res: Response) => {
  const { id } = req.params;
  const { action } = req.body; // 'warn' | 'suspend' | 'clear'

  const prov = providers.find(p => p.id === id);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  if (action === "warn") {
    prov.suspensionWarning = true;
    prov.isSuspended = false;
    // ensure they have some due commission to look real
    if (!prov.dueCommission || prov.dueCommission <= 0) {
      prov.dueCommission = 250;
    }
  } else if (action === "suspend") {
    prov.isSuspended = true;
    prov.suspensionWarning = false;
    if (!prov.dueCommission || prov.dueCommission <= 0) {
      prov.dueCommission = 450;
    }
  } else {
    prov.isSuspended = false;
    prov.suspensionWarning = false;
    prov.dueCommission = 0;
  }

  res.json({
    success: true,
    provider: prov,
    messageEn: `Simulation successful: Provider status updated to action [${action.toUpperCase()}]`,
    messageBn: `সিমুলেশন সফল: প্রোভাইডারের অ্যাকাউন্ট স্ট্যাটাস আপডেট করা হয়েছে: [${action.toUpperCase()}]`
  });
});

// 8d. Suggested Market Prices Endpoints
app.get("/api/suggested-prices", (req: Request, res: Response) => {
  res.json(suggestedPrices);
});

app.post("/api/suggested-prices", (req: Request, res: Response) => {
  const { prices } = req.body;
  if (prices) {
    suggestedPrices = { ...suggestedPrices, ...prices };
  }
  res.json({ success: true, suggestedPrices });
});

// 8e. Booking Ratings and Reviews Endpoint
app.post("/api/bookings/:id/review", (req: Request, res: Response) => {
  const { id } = req.params;
  const { rating, comment, customerName } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  const pId = booking.matchedProviderId;
  if (!pId) {
    return res.status(400).json({ error: "No matched provider for this booking" });
  }

  const prov = providers.find(p => p.id === pId);
  if (!prov) {
    return res.status(404).json({ error: "Provider not found" });
  }

  const numericRating = Number(rating);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: "Rating must be between 1 and 5" });
  }

  // Ensure reviews list exists
  if (!prov.reviews) {
    prov.reviews = [];
  }

  const newReview = {
    customerName: customerName || booking.customerName || "Customer",
    rating: numericRating,
    comment: comment || "No comment provided.",
    date: new Date().toISOString().split('T')[0]
  };

  prov.reviews.unshift(newReview);

  // Recalculate average rating
  const totalReviews = prov.reviews.length;
  const sumRatings = prov.reviews.reduce((sum, r) => sum + r.rating, 0);
  prov.rating = parseFloat((sumRatings / totalReviews).toFixed(1));

  res.json({ success: true, provider: prov });
});

// Admin config, settings, suspend, dispute and CSV export endpoints
app.get("/api/admin/settings", (req: Request, res: Response) => {
  res.json({
    platformCommissionRate,
    verificationFee,
    featuredProviderSubscription,
    featuredAdsSlots,
    disputes
  });
});

app.post("/api/admin/settings", (req: Request, res: Response) => {
  const { commissionRate, vFee, subSettings, ads } = req.body;
  if (commissionRate !== undefined) platformCommissionRate = Number(commissionRate);
  if (vFee !== undefined) verificationFee = Number(vFee);
  if (subSettings !== undefined) featuredProviderSubscription = { ...featuredProviderSubscription, ...subSettings };
  if (ads !== undefined) featuredAdsSlots = ads;
  res.json({
    success: true,
    platformCommissionRate,
    verificationFee,
    featuredProviderSubscription,
    featuredAdsSlots
  });
});

app.post("/api/admin/disputes/:id/resolve", (req: Request, res: Response) => {
  const { id } = req.params;
  const dispute = disputes.find(d => d.id === id);
  if (dispute) {
    dispute.status = "resolved";
    res.json({ success: true, dispute });
  } else {
    res.status(404).json({ error: "Dispute not found" });
  }
});

app.post("/api/admin/providers/:id/status", (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // 'online' | 'offline' | 'busy' | 'suspended'
  const prov = providers.find(p => p.id === id);
  if (prov) {
    prov.status = status;
    res.json({ success: true, provider: prov });
  } else {
    res.status(404).json({ error: "Provider not found" });
  }
});

app.post("/api/admin/providers/:id/toggle-featured", (req: Request, res: Response) => {
  const { id } = req.params;
  const prov = providers.find(p => p.id === id);
  if (prov) {
    const isFeatured = !(prov as any).isFeatured;
    (prov as any).isFeatured = isFeatured;
    res.json({ success: true, isFeatured, provider: prov });
  } else {
    res.status(404).json({ error: "Provider not found" });
  }
});

app.get("/api/admin/export-csv", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="serviceneed_bookings_report.csv"');
  
  let csv = "Booking ID,Service Category,Customer,Phone,Division,Area,Budget,Status,Payment,Created At\n";
  bookings.forEach(b => {
    csv += `${b.id},${b.serviceType},"${b.customerName}",${b.customerPhone},${b.division},"${b.area}",${b.budget},${b.status},${b.paymentStatus},${new Date(b.createdAt).toISOString()}\n`;
  });
  res.send(csv);
});

// 9. Gemini AI Assistant Route (Bangla and English Troubleshooting / Cost Estimates)
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

app.post("/api/assistant", async (req: Request, res: Response) => {
  const { message, history } = req.body;

  try {
    const ai = getAIClient();
    
    // Format chat history for the Gemini SDK format if available
    const contents = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const systemInstruction = `You are "Sheba AI" (সেবা এআই), the smart technical assistant of "ServiceNeed" — Bangladesh's premier local Service Super App.
Your goals:
1. Speak in a helpful, friendly mix of Bengali and English (commonly known as "Banglish" or switching between Bangla and English naturally) because your audience is in Bangladesh.
2. Recommend the exact service category they should book on ServiceNeed based on their problem. The available categories are:
   - Electrician (ইলেকট্রিশিয়ান)
   - Plumber (প্লাম্বার)
   - AC Technician (এসি টেকনিশিয়ান)
   - CCTV Technician (সিসিটিভি টেকনিশিয়ান)
   - Cleaner (ক্লিনার)
   - Driver (ড্রাইভার)
   - Tutor (গৃহশিক্ষক/টিউটর)
   - Mason (রাজমিস্ত্রি/নির্মাণ কর্মী)
3. Provide helpful, immediate troubleshooting steps for household problems (e.g. what to do if an AC is leaking water, a fuse is blown, or a toilet is clogged). Always advise safety first (e.g., turning off main electrical switch before touching wires).
4. Give a realistic estimated price range in Taka (BDT) for standard local service repairs in Bangladesh (e.g., Khulna, Dhaka, Chittagong, Sylhet, Rajshahi).
Keep the tone welcoming, humble, encouraging, and local. Include encouraging advice for local technicians and shopkeepers looking to make custom earnings.`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: result.text || "আমি দুঃখিত, অনুগ্রহ করে আবার চেষ্টা করুন।" });
  } catch (error: any) {
    console.error("Gemini Assistant Error:", error);
    
    // Highly intelligent offline fallback so the MVP is fully robust even without keys!
    let fallbackReply = "আসসালামু আলাইকুম! আমি সেবা এআই সহকারী। আপনার সার্ভিস সংক্রান্ত যেকোনো সমস্যার সমাধান দিতে প্রস্তুত। ";
    const msgLower = message.toLowerCase();
    
    if (msgLower.includes("ac") || msgLower.includes("এসি")) {
      fallbackReply += "আপনার এসি (AC) সার্ভিসিং-এর জন্য আমাদের 'AC Technician' ক্যাটাগরি বুক করতে পারেন। আনুমানিক চার্জ ৫০০ - ১৫০০ টাকা হতে পারে। সাময়িকভাবে এসি বন্ধ করে ফিল্টার চেক করুন বা ওয়াটার পাইপ ব্লক আছে কি না দেখুন।";
    } else if (msgLower.includes("electric") || msgLower.includes("কারেন্ট") || msgLower.includes("লাইট") || msgLower.includes("ফ্যান")) {
      fallbackReply += "বিদ্যুৎ বা ওয়ারিং সমস্যার জন্য 'Electrician' ক্যাটাগরি বেছে নিন। চার্জ ৩০০ - ৮০০ টাকা। যেকোনো বৈদ্যুতিক কাজ করার আগে দয়া করে মেইন সুইচ বন্ধ করে নিন।";
    } else if (msgLower.includes("water") || msgLower.includes("কল") || msgLower.includes("পাইপ") || msgLower.includes("plumb")) {
      fallbackReply += "পানির লাইনের বা কল মেরামতের জন্য আমাদের 'Plumber' ক্যাটাগরি বুক করুন। সাধারণত ৩০০ - ৬০০ টাকা চার্জ হতে পারে। পানির প্রধান ভালভটি আপাদত বন্ধ রাখতে পারেন।";
    } else if (msgLower.includes("cctv") || msgLower.includes("ক্যামেরা")) {
      fallbackReply += "সিসিটিভি ক্যামেরা সেটআপ বা সমস্যার জন্য 'CCTV Technician' বুক করুন। সাধারণত চার্জ ৫০০ - ১২০০ টাকা হতে পারে। আপনার ডিভিআর (DVR) পাওয়ার কানেকশন পুনরায় চেক করে দেখতে পারেন।";
    } else if (msgLower.includes("clean") || msgLower.includes("পরিস্কার")) {
      fallbackReply += "ঘর-দুয়ার বা অফিস ক্লিন করার জন্য 'Cleaner' বুক করুন। কাজের পরিধি অনুযায়ী চার্জ ২৫০ - ১৫০০ টাকা।";
    } else if (msgLower.includes("driver") || msgLower.includes("গাড়ি") || msgLower.includes("ড্রাইভার")) {
      fallbackReply += "পেশাদার ড্রাইভারের জন্য আমাদের 'Driver' ক্যাটাগরি সিলেক্ট করুন। চার্জ ৮০০ - ১৫০০ টাকা প্রতিদিন।";
    } else if (msgLower.includes("tutor") || msgLower.includes("পড়াশোনা") || msgLower.includes("শিক্ষক")) {
      fallbackReply += "আপনার বাচ্চার জন্য সেরা গৃহশিক্ষক পেতে 'Tutor' ক্যাটাগরি বেছে নিন। খুলনা এবং ঢাকা শহরের জন্য ১০০০ - ৫০০০ টাকা পর্যন্ত টিউশন ফি হতে পারে।";
    } else if (msgLower.includes("mason") || msgLower.includes("রাজমিস্ত্রি") || msgLower.includes("ইট")) {
      fallbackReply += "যেকোনো রাজমিস্ত্রি বা মেরামতের কাজের জন্য 'Mason' ক্যাটাগরি বুক করতে পারেন। দৈনিক মজুরি ৬০০ - ৯০০ টাকা হতে পারে।";
    } else {
      fallbackReply += "আমি বুঝতে পারছি আপনি কোনো টেকনিক্যাল সমস্যার মুখোমুখি হয়েছেন। দয়া করে আপনার সমস্যাটি আমাদের বিস্তারিত জানান (যেমন: এসি, পানির লাইন বা কারেন্টের সমস্যা) এবং আমি আপনাকে সঠিক সার্ভিস এবং আনুমানিক খরচ জানিয়ে দিচ্ছি।";
    }
    
    res.json({ 
      reply: fallbackReply, 
      warning: "Running in Offline/Fallback Mode (Gemini API key missing or error occurred)." 
    });
  }
});

// ----------------------
// VITE OR STATIC SERVING
// ----------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode with Compiled Assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ServiceNeed] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
