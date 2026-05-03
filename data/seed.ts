import type { Activity, Company, EmissionFactor, Post } from '@/types/domain';

// ─── 배출계수 ─────────────────────────────────────────────────────────────────

export const emissionFactors: EmissionFactor[] = [
  {
    id: 'ef1',
    type: 'electricity',
    description: '한국전력 전력',
    factor: 0.4747,
    unit: 'kgCO2e/kWh',
    version: '2022',
    validFrom: '2022-01'
  },
  {
    id: 'ef2',
    type: 'raw_material',
    description: '플라스틱 (일반)',
    factor: 2.53,
    unit: 'kgCO2e/kg',
    version: 'ecoinvent-3.9',
    validFrom: '2023-01'
  },
  {
    id: 'ef3',
    type: 'raw_material',
    description: '플라스틱 (재활용)',
    factor: 0.56,
    unit: 'kgCO2e/kg',
    version: 'ecoinvent-3.9',
    validFrom: '2023-01'
  },
  {
    id: 'ef4',
    type: 'transport',
    description: '트럭 운송',
    factor: 0.11,
    unit: 'kgCO2e/ton-km',
    version: 'IPCC-AR6',
    validFrom: '2023-01'
  }
];

// ─── Activities ───────────────────────────────────────────────────────────────

export const activities: Activity[] = [
  {
    id: 'a1',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-01-15',
    yearMonth: '2024-01',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 12000,
    unit: 'kWh'
  },
  {
    id: 'a2',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-01-20',
    yearMonth: '2024-01',
    type: 'raw_material',
    description: '플라스틱 (일반)',
    quantity: 3200,
    unit: 'kg'
  },
  {
    id: 'a3',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-01-25',
    yearMonth: '2024-01',
    type: 'transport',
    description: '트럭 운송',
    quantity: 8500,
    unit: 'ton-km'
  },
  {
    id: 'a4',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-02-10',
    yearMonth: '2024-02',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 11000,
    unit: 'kWh'
  },
  {
    id: 'a5',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-02-18',
    yearMonth: '2024-02',
    type: 'raw_material',
    description: '플라스틱 (재활용)',
    quantity: 2800,
    unit: 'kg'
  },
  {
    id: 'a6',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-02-22',
    yearMonth: '2024-02',
    type: 'transport',
    description: '트럭 운송',
    quantity: 7200,
    unit: 'ton-km'
  },
  {
    id: 'a7',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-03-12',
    yearMonth: '2024-03',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 9500,
    unit: 'kWh'
  },
  {
    id: 'a8',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-03-19',
    yearMonth: '2024-03',
    type: 'raw_material',
    description: '플라스틱 (재활용)',
    quantity: 2500,
    unit: 'kg'
  },
  {
    id: 'a9',
    companyId: 'c1',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-03-27',
    yearMonth: '2024-03',
    type: 'transport',
    description: '트럭 운송',
    quantity: 6000,
    unit: 'ton-km'
  },
  {
    id: 'a10',
    companyId: 'c2',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-01-10',
    yearMonth: '2024-01',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 8000,
    unit: 'kWh'
  },
  {
    id: 'a11',
    companyId: 'c2',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-01-15',
    yearMonth: '2024-01',
    type: 'raw_material',
    description: '플라스틱 (일반)',
    quantity: 1800,
    unit: 'kg'
  },
  {
    id: 'a12',
    companyId: 'c2',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-02-14',
    yearMonth: '2024-02',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 10500,
    unit: 'kWh'
  },
  {
    id: 'a13',
    companyId: 'c2',
    productCode: 'CT-045',
    productName: '컴퓨터 화면',
    activityDate: '2024-03-08',
    yearMonth: '2024-03',
    type: 'electricity',
    description: '한국전력 전력',
    quantity: 12000,
    unit: 'kWh'
  }
];

// ─── Companies ────────────────────────────────────────────────────────────────
// emissions는 Activity 기반으로 파생되므로 초기값은 빈 배열로 설정
// 가정: 이 seed는 UI 렌더링용이며, 실제 emissions는 calculations.ts에서 파생

export const companies: Company[] = [
  {
    id: 'c1',
    name: 'Acme Corp',
    country: 'US',
    emissions: []
  },
  {
    id: 'c2',
    name: 'Globex',
    country: 'DE',
    emissions: []
  }
];

// ─── Posts ────────────────────────────────────────────────────────────────────

export const posts: Post[] = [
  {
    id: 'p1',
    title: 'Sustainability Report Q1 2024',
    resourceUid: 'c1',
    dateTime: '2024-03',
    content:
      '2024년 1분기 탄소 배출량 보고서입니다. 전분기 대비 약 15% 감소하였으며, 재활용 플라스틱 소재 전환이 주요 원인입니다.'
  },
  {
    id: 'p2',
    title: 'Carbon Reduction Roadmap',
    resourceUid: 'c1',
    dateTime: '2024-02',
    content:
      '2030년까지 탄소 중립 달성을 위한 단계별 로드맵입니다. 전력 재생에너지 전환, 물류 최적화, 원소재 대체 전략을 포함합니다.'
  }
];
