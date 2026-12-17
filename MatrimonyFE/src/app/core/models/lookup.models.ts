export interface LookupItem {
  id: number;
  name: string;
}

export interface CasteLookup {
  id: number;
  religionId: number;
  name: string;
}

export interface GothramLookup {
  id: number;
  casteId: number;
  name: string;
}

export interface DistrictLookup {
  id: number;
  regionId: number;
  name: string;
}

export interface AllLookups {
  religions: LookupItem[];
  maritalStatuses: LookupItem[];
  heights: LookupItem[];
  complexions: LookupItem[];
  bodyTypes: LookupItem[];
  stars: LookupItem[];
  padams: LookupItem[];
  rasis: LookupItem[];
  qualifications: LookupItem[];
  occupations: LookupItem[];
  regions: LookupItem[];
  districts: DistrictLookup[];
  postedByOptions: LookupItem[];
}

export interface HealthStatus {
  status: string;
  database: string;
  profileCount?: number;
  timestamp: string;
}
