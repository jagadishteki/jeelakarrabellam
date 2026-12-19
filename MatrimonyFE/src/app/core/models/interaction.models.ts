import { ProfileSummary } from './profile.models';

export interface InteractionProfileItem {
  profile: ProfileSummary;
  interactionDate?: string | null;
}
