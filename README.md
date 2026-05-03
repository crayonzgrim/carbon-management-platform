# Carbon Management Platform

제품 탄소 발자국(PCF) 계산 및 시각화를 위한 SaaS형 탄소경영 플랫폼

## 한눈에 보기

Carbon Management Platform은 기업의 Activity 데이터와 배출계수를 연결해 제품별 탄소 배출량을 계산하고, 경영자와 실무자가 같은 화면에서 추세와 주요 배출원을 확인할 수 있도록 만든 작은 SaaS 프로토타입입니다.

| 검토 포인트 | 구현 내용                                                                |
| ----------- | ------------------------------------------------------------------------ |
| 도메인 이해 | Activity + EmissionFactor 기반으로 CO2e를 계산하고 월별/배출원별로 집계  |
| 시스템 설계 | 계산 로직, fake backend, server state, filter state, UI state를 분리     |
| 사용자 경험 | KPI, 월별 추이, 배출원 비중, 인사이트, 입력 validation, 실패 메시지 제공 |
| 설명 가능성 | README에 ERD, trade-off, AI 사용 방식, 개발자 의사결정 범위를 명시       |

### 핵심 판단

- 계산 정확성이 중요한 PCF 도메인이므로 계산 로직은 UI에서 분리했습니다.
- 저장 실패 가능성을 보여주기 위해 fake backend에 지연과 실패를 넣었습니다.
- 화면은 기능 수보다 “입력 → 계산 → 해석” 흐름이 명확한지에 집중했습니다.
- AI는 코드 생성 도구로 사용했고, 도메인 가정과 설계 결정은 개발자가 책임졌습니다.

---

## 실행 방법

```bash
# 1. 의존성 설치
pnpm install

# 2. 개발 서버 실행
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

> **프로덕션 실행 확인**: `pnpm build && pnpm start`

---

## 구현 화면

| 화면          | 경로          | 주요 기능                                                         |
| ------------- | ------------- | ----------------------------------------------------------------- |
| 개요 대시보드 | `/`           | 총 배출량 KPI, 전월 대비, 월별 트렌드 차트, 배출원 비중, 인사이트 |
| 활동 데이터   | `/activities` | Activity 입력 (Zod validation), 목록 조회, 삭제                   |
| 보고서        | `/reports`    | Post 조회, 작성, 수정, 삭제                                       |

---

## 시스템 설계

### 전체 흐름

```
사용자 입력
  → Activity 저장
  → 배출계수 매핑
  → CO2e 계산
  → 월별/배출원별 집계
  → Dashboard 시각화와 Insight 표시
```

이 구조는 실제 API나 DB가 붙더라도 계산 로직과 화면을 크게 바꾸지 않도록 분리했습니다.

### 계산 파이프라인

```
Activity (입력)
  + EmissionFactor (배출계수 lookup by type + description)
  → CalculatedActivity (CO2e = quantity × factor / 1000)
  → MonthlyEmissionSummary (yearMonth별 집계)
  → Dashboard KPI / Chart 데이터
```

`lib/calculations.ts` 에 순수 함수로 분리되어 있어 UI와 완전히 독립됩니다.  
배출계수 매핑은 `Activity.type + Activity.description` 정확 일치 기준입니다.  
**가정**: description 값은 EmissionFactor.description과 정확히 일치해야 합니다.  
불일치 시 `UnmatchedActivity`로 분류되며, InsightPanel에 경고로 표시됩니다.

### 상태 분리 전략

| 상태 종류     | 도구              | 위치                        | 설명                                                |
| ------------- | ----------------- | --------------------------- | --------------------------------------------------- |
| Server state  | TanStack Query    | `hooks/`                    | activities, emissionFactors, posts 캐싱·재시도      |
| Filter state  | Zustand           | `store/filters.ts`          | `selectedCompanyId` — 전역 필터, URL과 분리         |
| UI state      | `useState`        | 각 컴포넌트                 | 폼 값, 에러, 편집 중인 항목 등 로컬 상태            |
| Derived state | useMemo (in-hook) | `hooks/useDashboardData.ts` | 계산 결과는 쿼리 결과에서 매번 파생, 별도 저장 없음 |

회사 필터는 모든 페이지에서 공유되지만 북마크 가능한 URL 상태까지는 필요하지 않다고 판단했습니다. 그래서 URL param 대신 Zustand로 관리했습니다. 서버 데이터는 TanStack Query가 소유하고, 계산 결과는 저장하지 않고 쿼리 결과에서 파생합니다.

### Fake Backend (`lib/api.ts`)

실제 API 없이 다음을 시뮬레이션합니다.

- 지연: 200–800ms (랜덤)
- 실패율: 약 10% (`maybeThrowError`)
- In-memory 상태: `let activities`, `let posts` — 새로고침 시 seed 데이터로 초기화

**설계 이유**: write failure 처리, loading skeleton, error panel + retry 동작을 실제와 비슷한 조건에서 검증하기 위해 지연·실패를 포함했습니다. 실제 API로 교체할 때는 `lib/api.ts`와 query hook의 fetcher만 바꾸면 됩니다.

### 폴더 구조

```
app/
├── page.tsx                  # 개요 대시보드
├── activities/page.tsx       # 활동 데이터 입력
└── reports/page.tsx          # 보고서

components/
├── layout/                   # AppShell, Sidebar, Header, Providers
├── dashboard/                # KpiCard, EmissionTrendChart, SourceBreakdownChart, InsightPanel
├── activities/               # ActivityForm, ActivityTable
├── reports/                  # ReportEditor, ReportList
└── ui/                       # Skeleton, Tooltip, EmptyState, Button

lib/
├── api.ts                    # Fake backend (in-memory CRUD + 지연/실패)
├── calculations.ts           # 순수 계산 함수 (UI 의존성 없음)
├── constants.ts              # 색상, 레이블, 설명 상수
└── format.ts                 # 단위 포맷팅 (tCO₂e, %, 월 표기)

hooks/
├── useDashboardData.ts       # activities + factors → 계산 결과
├── useActivities.ts          # Activity CRUD mutations
└── useReports.ts             # Post CRUD mutations

store/
└── filters.ts                # Zustand: selectedCompanyId

types/
└── domain.ts                 # 도메인 타입 (Activity, EmissionFactor, Post 등)

data/
└── seed.ts                   # 초기 데이터 (2개 회사, 12개월 활동, 4개 배출계수)
```

---

## 데이터 모델 (ERD)

```mermaid
erDiagram
    Company {
        string id PK
        string name
        string country
    }
    Activity {
        string id PK
        string companyId FK
        string productCode
        string productName
        string activityDate
        string yearMonth
        ActivityType type
        string description
        number quantity
        ActivityUnit unit
    }
    EmissionFactor {
        string id PK
        ActivityType type
        string description
        number factor
        string unit
        string version
        string validFrom
    }
    Post {
        string id PK
        string resourceUid FK
        string title
        string dateTime
        string content
    }
    CalculatedActivity {
        string id
        number co2e
        string emissionFactorId
    }

    Company ||--o{ Activity : "has"
    Company ||--o{ Post : "has"
    Activity ||--o| CalculatedActivity : "derives"
    EmissionFactor ||--o{ CalculatedActivity : "used by"
```

`Activity.type + Activity.description` 조합으로 `EmissionFactor`를 매핑합니다.  
`CalculatedActivity`는 저장되지 않고, 매 렌더마다 파생됩니다 (Derived state).

---

## 설계 Trade-off

| 결정             | 선택                           | 이유                                                                           | 비용/리스크                                                |
| ---------------- | ------------------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| 저장 전략        | Pessimistic save + refetch     | 배출계수 매핑 실패가 있을 수 있어, 저장 성공 전 계산 결과를 먼저 보여주지 않음 | optimistic update보다 반응이 약 400ms 늦음                 |
| 배출계수 매핑    | `type + description` 정확 일치 | 과제 데이터의 매핑 키가 명확하고, 퍼지 매칭은 오탐 위험이 있음                 | 오타나 표기 차이는 미매핑 경고로 처리됨                    |
| 배출원 비중 차트 | CSS bar                        | 배출원이 3개로 고정되어 텍스트 수치와 함께 읽는 방식이 더 명확함               | 배출원이 많아지면 Recharts PieChart나 stacked chart가 적합 |
| 필터 상태        | Zustand                        | 회사 선택은 페이지 간 공유 상태지만 URL 공유까지는 필요하지 않음               | 북마크 가능한 필터가 필요해지면 URL param으로 전환 필요    |
| 계산 결과 저장   | 저장하지 않고 파생             | 원본 Activity와 Factor가 source of truth이므로 불일치 가능성을 줄임            | 데이터가 커지면 memoization 또는 서버 집계가 필요          |

실제 서비스로 확장한다면 Activity가 `emissionFactorId`를 직접 참조하도록 바꾸고, 계산 결과는 백엔드에서 versioned result로 저장하는 방식이 더 안전합니다.

---

## 로딩·에러·실패 처리

| 상황             | 처리 방식                                                         |
| ---------------- | ----------------------------------------------------------------- |
| 데이터 로딩 중   | `Skeleton` 컴포넌트로 레이아웃 유지                               |
| 데이터 조회 실패 | Error panel + "다시 시도" 버튼 (`invalidateQueries`)              |
| 저장/삭제 실패   | 인라인 에러 메시지 표시, 폼 데이터 유지, 자동 재시도 없음         |
| 배출계수 미매핑  | `InsightPanel` 하단에 경고 메시지 (`UnmatchedActivity` 건수 표시) |
| 데이터 없음      | `EmptyState` 컴포넌트로 안내                                      |

---

## 기술 스택

| 분류          | 사용 기술                   |
| ------------- | --------------------------- |
| Framework     | Next.js 16.2.4 (App Router) |
| Language      | TypeScript (strict)         |
| Styling       | Tailwind CSS v4             |
| Server State  | TanStack Query v5           |
| Client State  | Zustand                     |
| Chart         | Recharts                    |
| Validation    | Zod v4                      |
| UI Primitives | Shadcn/ui (base-ui)         |

---

## AI 사용 내역

본 프로젝트는 **Claude Sonnet 4.6** (Anthropic)을 사용하여 개발되었습니다.

AI는 구현 속도를 높이는 페어 프로그래밍 도구로 사용했습니다. 도메인 가정, 데이터 흐름, 상태 분리, UX 우선순위, trade-off는 개발자가 먼저 결정했고, AI는 그 결정을 코드와 문서로 구체화하는 데 사용했습니다.

### Prompt 사용 방식

| Prompt 의도                                                                     | AI가 수행한 일                                | 개발자가 결정/검증한 일                                    |
| ------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| "PCF/GHG Scope 기반 SaaS 과제를 필수/권장/보너스로 나누고 구현 계획을 세워줘"   | 요구사항을 화면, 데이터, README 항목으로 분해 | 필수 범위를 Dashboard, Activity 입력, Reports로 제한       |
| "Excel Activity 데이터와 배출계수를 별도 모델로 두고 CO2e 계산 구조를 설계해줘" | 도메인 타입과 계산 파이프라인 초안 제안       | `type + description` 매핑과 미매핑 경고 방식을 선택        |
| "UI와 분리된 순수 함수로 PCF 계산, 월별 집계, 배출원 비중을 구현해줘"           | `lib/calculations.ts` 구조와 함수 구현        | kgCO2e 계산 후 tCO2e 표시 기준을 검토                      |
| "실제 API 없이 지연과 실패가 있는 CRUD API를 만들어줘"                          | in-memory CRUD와 실패 시뮬레이션 구현         | 실패를 화면에 노출하고 retry/error state를 유지하도록 결정 |
| "trade-off와 AI 사용 범위가 명확하게 보이도록 README를 정리해줘"                | 문서 초안과 표 구조 제안                      | 실제 구현과 맞지 않는 표현을 제거하고 책임 범위를 명확화   |

### 주요 결정 이유

- **계산 로직 분리**: PCF 계산은 화면 표현보다 도메인 정확성이 중요하므로 `lib/calculations.ts`의 순수 함수로 분리했습니다.
- **Pessimistic save 선택**: 저장 실패가 있는 조건에서는 속도보다 실패 인지가 중요하다고 판단했습니다.
- **전역 상태 최소화**: 모든 상태를 전역화하지 않고, 페이지 간 공유가 필요한 `selectedCompanyId`만 Zustand로 분리했습니다.
- **정확 일치 매핑**: 과제 데이터의 매핑 키가 명확하므로 오탐 가능성이 있는 퍼지 매칭은 제외했습니다.

### 개발자 책임 범위

AI가 생성한 코드는 그대로 수용하지 않고, 과제 요구사항과 실제 구현의 일치 여부를 기준으로 검토했습니다. 특히 계산 단위, 상태 소유권, 실패 처리, README의 설계 설명은 개발자가 최종 책임을 갖고 조정했습니다. AI는 구현과 문서화의 생산성을 높이는 도구로 사용했으며, 제품/기술 의사결정의 주체는 개발자입니다.
