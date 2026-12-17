export interface SubscriptionPlanOption {
  code: string;
  name: string;
  profilesCount: number;
  priceInr: number;
  validityMonths: number;
  description: string;
}

export interface SubscriptionStatus {
  profileId: string;
  activationDate?: string | null;
  expiryDate?: string | null;
  planQuota: number;
  viewedCount: number;
  remainingQuota: number;
  isActive: boolean;
  isExpired: boolean;
  unlockedProfileIds: string[];
  availablePlans: SubscriptionPlanOption[];
}

export interface UnlockedContact {
  profileId: string;
  surName: string;
  name: string;
  cell1: string;
  cell1Verified: boolean;
  cell2: string;
  cell2Verified: boolean;
  phone1: string;
  phone2: string;
  email1: string;
  email1Verified: boolean;
  email2: string;
  email2Verified: boolean;
  address: string;
  alreadyUnlocked: boolean;
  remainingQuota: number;
}

export interface HoroscopeCompatibility {
  hasStarData: boolean;
  isCompatible: boolean;
  brideStarPadam?: string | null;
  groomStarPadam?: string | null;
  message: string;
}
