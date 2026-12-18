import { ProfileSummary } from './profile.models';

export interface InteractionProfileItem {
  profile: ProfileSummary;
  interactionDate?: string | null;
  replyStatus?: number | null;
}

export interface ProfileInteractionStatus {
  isShortlisted: boolean;
  interestStatus: 'none' | 'sent' | 'received' | 'accepted' | 'declined';
}

export interface ProfileRequestItem {
  sno: number;
  profileId: string;
  otherProfileId: string;
  otherName: string;
  requestType: number;
  requestLabel: string;
  reply: number;
  createdAt?: string | null;
}

export interface ProfileRequestsResponse {
  sent: ProfileRequestItem[];
  received: ProfileRequestItem[];
}
