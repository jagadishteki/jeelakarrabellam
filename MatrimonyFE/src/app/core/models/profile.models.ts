export interface ProfileSummary {
  id: string;
  surName: string;
  name: string;
  gender: string;
  ageYears?: number | null;
  dob?: string | null;
  maritalStatus?: string | null;
  height?: string | null;
  caste?: string | null;
  subCaste?: string | null;
  gothram?: string | null;
  star?: string | null;
  padam?: string | null;
  qualification?: string | null;
  occupation?: string | null;
  income: number;
  city?: string | null;
  nativeDistrict?: string | null;
  hasPhoto: boolean;
  isPhotoProtected: boolean;
  thumbnailUrl?: string | null;
  photoUrls?: string[];
  isUnlocked?: boolean;
}

export interface FeaturedProfilesResponse {
  brides: ProfileSummary[];
  grooms: ProfileSummary[];
}

export interface SidebarFeaturedProfilesResponse {
  title: string;
  isRecentlyLoggedFallback: boolean;
  items: ProfileSummary[];
}

export interface SearchProfilesRequest {
  profileId?: string;
  gender?: string;
  religionId?: number;
  casteId?: number;
  ageFrom?: number;
  ageTo?: number;
  heightFrom?: number;
  heightTo?: number;
  maritalStatusIds?: number[];
  qualificationIds?: number[];
  occupationIds?: number[];
  nativeDistrictIds?: number[];
  workingPlaceId?: number;
  foreignInterest?: number;
  incomeFrom?: number;
  incomeTo?: number;
  hasPhoto?: boolean;
  city?: string;
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProfileDetail {
  id: string;
  surName: string;
  name: string;
  gender: string;
  maritalStatus?: string | null;
  childrenCount: number;
  childrenDetails: string;
  height?: string | null;
  weight: string;
  complexion?: string | null;
  bodyType?: string | null;
  physicalStatusLabel: string;
  phcDetails: string;
  dob?: string | null;
  ageYears?: number | null;
  birthTime: string;
  birthPlace: string;
  birthDistrict: string;
  birthState: string;
  birthCountry: string;
  star?: string | null;
  padam: string;
  rasi?: string | null;
  birthDetailsNote: string;
  religion?: string | null;
  caste?: string | null;
  subCaste: string;
  gothram: string;
  ug: string;
  qualification?: string | null;
  qualificationDetail: string;
  occupation?: string | null;
  occupationDetail: string;
  workingPlaceLabel: string;
  income: number;
  officeCity: string;
  officeDistrict: string;
  officeState: string;
  officeCountry: string;
  aboutYourself: string;
  requirements: string;
  nativeDistrict?: string | null;
  region?: string | null;
  foreignInterest: boolean;
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  brothersCount: number;
  brothersMarriedCount: number;
  sistersCount: number;
  sistersMarriedCount: number;
  familyDetails: string;
  propertyValue: number;
  properties: string;
  city: string;
  district: string;
  state: string;
  country: string;
  isVerified: boolean;
  hasPhoto: boolean;
  isPhotoProtected: boolean;
  photoUrls: string[];
  thumbnailUrl?: string | null;
}
