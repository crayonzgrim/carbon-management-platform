// ─── Core Domain ─────────────────────────────────────────────────────────────

export type Company = {
  id: string;
  name: string;
  country: string; // Country.code
  emissions: GhgEmission[];
};

export type GhgEmission = {
  yearMonth: string; // "yyyy-MM"
  source: string; // gasoline | lpg | diesel etc.
  emissions: number; // tons of CO2 equivalent
};

export type Post = {
  id: string;
  title: string;
  resourceUid: string; // Company.id
  dateTime: string; // "yyyy-MM"
  content: string;
};

// ─── PCF Extension ───────────────────────────────────────────────────────────

export type ActivityType = 'electricity' | 'raw_material' | 'transport';

export type ActivityUnit = 'kWh' | 'kg' | 'ton-km';

export type Activity = {
  id: string;
  companyId: string;
  productCode: string;
  productName: string;
  activityDate: string; // "yyyy-MM-dd"
  yearMonth: string; // activityDate에서 파생 "yyyy-MM"
  type: ActivityType;
  description: string; // 배출계수 Mapping Key
  quantity: number;
  unit: ActivityUnit;
};

export type EmissionFactorUnit = 'kgCO2e/kWh' | 'kgCO2e/kg' | 'kgCO2e/ton-km';

export type EmissionFactor = {
  id: string;
  type: ActivityType;
  description: string; // Activity.description과 매핑
  factor: number;
  unit: EmissionFactorUnit;
  version: string;
  validFrom: string; // "yyyy-MM"
};

// ─── Derived / UI ─────────────────────────────────────────────────────────────

export type CalculatedActivity = Activity & {
  co2e: number; // kgCO2e
  emissionFactorId: string;
};

export type MonthlyEmissionSummary = {
  yearMonth: string;
  total: number; // tCO2e
  byType: Record<ActivityType, number>; // tCO2e
};
