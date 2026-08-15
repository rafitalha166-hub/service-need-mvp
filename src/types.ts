export type Language = 'bn' | 'en';

export type ServiceType = 'electrician' | 'plumber' | 'ac' | 'cctv' | 'cleaner' | 'driver' | 'tutor' | 'mason';

export interface ServiceInfo {
  id: ServiceType;
  nameEn: string;
  nameBn: string;
  icon: string;
  descriptionEn: string;
  descriptionBn: string;
  basePrice: number;
}

export interface Provider {
  id: string;
  name: string;
  serviceType: ServiceType;
  rating: number;
  completionRate: number; // e.g. 95 (for 95%)
  responseTimeMin: number; // response time in minutes
  basePrice: number;
  distanceKm: number;
  isVerified: boolean;
  phone: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
  nidStatus: 'none' | 'pending' | 'verified';
  agentId?: string; // Links to an Agent Shop if managed
  mfsNumber?: string;
  nidNumber?: string;
  walletBalance?: number;
  completedJobsCount?: number;
  portfolioUrls?: string[];
  skillsCertificateUrl?: string;
  experienceYears?: number;
  aboutMeEn?: string;
  aboutMeBn?: string;
  serviceAreaEn?: string;
  serviceAreaBn?: string;
  languages?: string[];
  reviews?: { customerName: string; rating: number; comment: string; date: string }[];
  subscriptionTier?: 'free' | 'silver' | 'gold' | 'platinum';
  dueCommission?: number;
  dueCommissionDeadline?: string; // e.g. "7days" | "30days"
  isSuspended?: boolean;
  suspensionWarning?: boolean;
}

export interface AgentShop {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  businessType: string;
  address: string;
  isVerified: boolean;
  mfsNumber: string;
  techniciansCount: number;
  technicianNames: string[];
}

export interface ScoreBreakdown {
  distanceScore: number;     // max 40
  ratingScore: number;       // max 20
  completionScore: number;   // max 15
  responseScore: number;     // max 15
  priceScore: number;        // max 10
  premiumBoost?: number;     // max 10
  totalScore: number;        // max 100
}

export interface Booking {
  id: string;
  serviceType: ServiceType;
  customerName: string;
  customerPhone: string;
  division: string; // e.g., 'Khulna', 'Dhaka'
  area: string;     // e.g., 'Shib bari Mor', 'EPZ', 'Banani'
  addressDetails: string;
  budget: number;
  urgency: 'instant' | 'today' | 'scheduled';
  status: 'searching' | 'matched' | 'accepted' | 'on_the_way' | 'completed' | 'cancelled';
  matchedProviderId?: string;
  scoreBreakdown?: ScoreBreakdown;
  createdAt: number;
  paymentMethod: 'cash' | 'bkash' | 'nagad';
  paymentStatus: 'pending' | 'paid';
  transactionId?: string;
  completionOtp?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'customer' | 'provider' | 'admin';
  location: string;
  created_at: number;
}

