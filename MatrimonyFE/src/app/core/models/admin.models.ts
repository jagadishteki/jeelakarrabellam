export interface AdminUser {
  id: number;
  username: string;
  isMaintenance: boolean;
}

export interface AdminLoginResponse {
  accessToken: string;
  expiresAt: string;
  staff: AdminUser;
}

export interface PendingProfile {
  id: string;
  surName: string;
  name: string;
  gender: string;
  cell1: string;
  email1: string;
  createdDate?: string | null;
  hasPhoto: boolean;
}

export interface RecentSubscription {
  profileId: string;
  activationDate?: string | null;
  expiryDate?: string | null;
  plan: number;
  viewed: number;
  rap: number;
  type: number;
}

export interface BlocklistEntry {
  sno: number;
  value: string;
  kind: string;
}

export interface BlocklistResponse {
  blockedNumbers: BlocklistEntry[];
  blockedEmails: BlocklistEntry[];
}

export interface FeaturedSlot {
  sno: number;
  profileId: string;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface SuccessStory {
  sno: number;
  groomId: string;
  brideId: string;
  district1: string;
  district2: string;
  marriageDate?: string | null;
  display: boolean;
}
