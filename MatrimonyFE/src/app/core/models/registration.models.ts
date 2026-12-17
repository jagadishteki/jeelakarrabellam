import { AuthenticatedMember } from './auth.models';

export interface RegisterStep1Request {
  surName: string;
  name: string;
  email1?: string;
  cell1: string;
  password: string;
  postedById: number;
}

export interface RegisterStep1Response {
  profileId: string;
  accessToken: string;
  expiresAt: string;
  member: AuthenticatedMember;
}

export interface RegisterStep2Request {
  gender: 'M' | 'F';
  maritalStatusId: number;
  childrenCount: number;
  childrenDetails?: string;
  heightId: number;
  weight?: string;
  complexionId: number;
  bodyTypeId: number;
  physicalStatus: number;
  phcDetails?: string;
  dob: string;
  birthTime?: string;
  birthPlace?: string;
  birthDistrict?: string;
  birthState?: string;
  birthCountry?: string;
  starId: number;
  padam?: string;
  rasiId: number;
  birthDetailsNote?: string;
  religionId: number;
  casteId: number;
  subCaste?: string;
  gothram?: string;
  ug?: string;
  qualificationId: number;
  qualificationDetail?: string;
  occupationId: number;
  occupationDetail?: string;
  workingPlaceId: number;
  income: number;
  officeAddress?: string;
  officeCity?: string;
  officeDistrict?: string;
  officeState?: string;
  officeCountry?: string;
  aboutYourself?: string;
  nativeDistrictId: number;
  foreignInterest: number;
  requirements?: string;
}

export interface RegisterStep2Response {
  accessToken: string;
  expiresAt: string;
  member: AuthenticatedMember;
}

export interface RegisterStep3Request {
  fatherName?: string;
  fatherOccupation?: string;
  fatherOccupationAddress?: string;
  motherName?: string;
  motherOccupation?: string;
  motherOccupationAddress?: string;
  brothersCount: number;
  brothersMarriedCount: number;
  sistersCount: number;
  sistersMarriedCount: number;
  familyDetails?: string;
  propertyValue: number;
  propertyUnit: 'lakhs' | 'crores';
  properties?: string;
  address?: string;
  city: string;
  district: string;
  state: string;
  country: string;
  cell2?: string;
  phone1?: string;
  phone2?: string;
  email2?: string;
}
