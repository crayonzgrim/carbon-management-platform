# Carbon Management Platform

제품 탄소 발자국(PCF) 계산 및 시각화를 위한 SaaS형 탄소경영 플랫폼

## 한눈에 보기

Carbon Management Platform은 기업의 Activity 데이터와 배출계수를 연결해 탄소 배출량을 계산하고, 경영자와 실무자가 같은 화면에서 추세와 주요 배출원을 확인할 수 있도록 만든 작은 SaaS 프로토타입입니다.

| 검토 포인트 | 구현 내용                                                               |
| ----------- | ----------------------------------------------------------------------- |
| 도메인 이해 | Activity + EmissionFactor 기반으로 CO2e를 계산하고 월별/배출원별로 집계 |
| 시스템 설계 | 계산 로직, fake backend, server state, filter state, UI state를 분리    |
| 사용자 경험 | KPI, 월별 추이, 배출원 비중, 인사이트, Excel import, 실패 메시지 제공   |
| 설명 가능성 | README에 ERD, trade-off, AI 사용 방식, 개발자 의사결정 범위를 명시      |

### 핵심 판단

- 계산 정확성이 중요한 PCF 도메인이므로 계산 로직은 UI에서 분리했습니다.
- 저장 실패 가능성을 보여주기 위해 fake backend에 지연과 실패를 넣었습니다.
- Excel 원본 파일을 별도 가공 없이 읽되, 저장 경계는 PostgreSQL adapter로 교체 가능하게 분리했습니다.
- 화면은 기능 수보다 “입력 → 계산 → 해석” 흐름이 명확한지에 집중했습니다.
- AI는 코드 생성 도구로 사용했고, 도메인 가정과 설계 결정은 개발자가 책임졌습니다.

### 제품별 PCF 범위

과제 설명에는 “제품별 탄소 발자국(PCF)”이 포함되어 있지만, 제공된 Excel 원본에는 제품명이나 제품코드 컬럼이 없습니다. 그래서 현재 구현은 원본 Excel의 실제 컬럼인 `일자(원본) / 활동 유형 / 설명 / 량 / 단위`를 기준으로 **Activity 단위 탄소 배출량**을 계산하고, 이를 월별·배출원별로 집계합니다.

제품별 PCF로 확장할 때는 Activity에 `productId` 또는 `productCode`를 추가하고, 같은 계산 파이프라인에서 제품 기준 group-by를 하나 더 두면 됩니다. 즉, 현재 구현은 임의의 제품 컬럼을 만들어 넣지 않고, 제공 데이터에 충실한 Activity 기반 PCF 계산 범위를 먼저 완성한 구조입니다.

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
| Excel Parser  | read-excel-file             |
| API Docs      | Swagger UI + OpenAPI 3.0    |
| UI Primitives | Shadcn/ui (base-ui)         |

---

## 실행 방법

```bash
# 1. 의존성 설치
yarn install

# 2. 개발 서버 실행
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

> **프로덕션 실행 확인**: `yarn build && yarn start`

### Swagger API 문서

Swagger 문서는 별도 서버나 별도 script 없이 Next.js 앱 안에서 함께 제공됩니다.

- Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- OpenAPI JSON: [http://localhost:3000/api/openapi.json](http://localhost:3000/api/openapi.json)

`yarn start` 하나로 화면, Route Handler API, Swagger UI를 모두 확인할 수 있도록 구성했습니다.

---

## 구현 화면

| 화면          | 경로          | 주요 기능                                                         |
| ------------- | ------------- | ----------------------------------------------------------------- |
| 개요 대시보드 | `/`           | 총 배출량 KPI, 전월 대비, 월별 트렌드 차트, 배출원 비중, 인사이트 |
| 활동 데이터   | `/activities` | Excel 원본 데이터 import, Activity 입력, 목록 조회, 삭제          |
| 보고서        | `/reports`    | Post 조회, 작성, 수정, 삭제                                       |
| API 문서      | `/api-docs`   | Swagger UI로 Route Handler API 확인                               |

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
  → CalculatedActivity (kgCO2e = quantity × factor)
  → MonthlyEmissionSummary (yearMonth별 집계)
  → Dashboard KPI / Chart 데이터
```

`lib/calculations.ts` 에 순수 함수로 분리되어 있어 UI와 완전히 독립됩니다.  
배출계수 매핑은 `Activity.type + Activity.description` 정확 일치 기준입니다.  
**가정**: description 값은 EmissionFactor.description과 정확히 일치해야 합니다.  
불일치 시 `UnmatchedActivity`로 분류되며, InsightPanel에 경고로 표시됩니다.

### 배출계수 버전 설계

`/activities` 화면의 배출계수 표는 과제 Excel 우측의 참고 표를 읽기 전용으로 보여주는 영역입니다. 현재 제출 빌드에서는 fake backend의 seed 데이터를 사용하지만, 도메인 타입은 실제 DB 테이블로 분리할 수 있도록 `version`, `validFrom`을 포함합니다.

실제 PostgreSQL 적용 시에는 `emission_factors`를 별도 테이블로 두고, 같은 `type + description` 조합이라도 버전과 유효 시작일에 따라 여러 row를 저장합니다. Activity 계산 시점에는 `activityDate` 이하에서 가장 최신인 배출계수를 선택하는 방식으로 이력을 추적합니다.

```
emission_factors
  id
  type
  description
  factor
  unit
  version
  valid_from
  created_at
```

현재 UI에 `version`, `validFrom`을 노출하지 않은 이유는 제공 Excel의 배출계수 표가 `항목 / 계수 / 단위`만 갖고 있기 때문입니다. 버전 이력은 화면 기능이 아니라 저장 모델과 계산 lookup 정책으로 설명하는 것이 더 적절하다고 판단했습니다.

### 상태 분리 전략

| 상태 종류     | 도구              | 위치                        | 설명                                                |
| ------------- | ----------------- | --------------------------- | --------------------------------------------------- |
| Server state  | TanStack Query    | `hooks/`                    | activities, emissionFactors, posts 캐싱·재시도      |
| App state     | Zustand           | `store/filters.ts`          | 기본 `companyId` 공유                               |
| UI state      | `useState`        | 각 컴포넌트                 | 폼 값, 에러, 편집 중인 항목 등 로컬 상태            |
| Derived state | useMemo (in-hook) | `hooks/useDashboardData.ts` | 계산 결과는 쿼리 결과에서 매번 파생, 별도 저장 없음 |

Excel 원본에는 회사 식별자가 없으므로 제출용 화면에서는 회사 선택 UI를 노출하지 않습니다. 내부적으로는 seed의 기본 회사(`c1`)를 기준으로 Activity와 Report를 연결합니다. 서버 데이터는 TanStack Query가 소유하고, 계산 결과는 저장하지 않고 쿼리 결과에서 파생합니다.

### Excel Import Boundary

과제에서 제공된 Excel 원본 파일을 사용자가 별도 가공하지 않고 업로드할 수 있는 인터페이스를 `/activities`에 구현했습니다.

현재 제출 빌드는 과제의 fake backend 조건에 맞춰 import 결과를 in-memory `activities`에 저장합니다. 다만 파싱, 검증, 저장 호출을 분리해 두었기 때문에 실제 PostgreSQL 적용 시에는 `createActivities` 저장부만 DB adapter 또는 API Route로 교체하면 됩니다.

```
.xlsx 업로드
  → read-excel-file로 workbook 파싱
  → Activity 표가 있는 sheet 자동 탐색
  → 일자/활동 유형/설명/량/단위 추출
  → 행별 validation
  → useImportActivities
  → POST /api/activities
  → createActivities
```

PostgreSQL로 확장할 경우 예상 저장 경계는 다음과 같습니다.

```
POST /api/activity-imports
  → transaction 시작
  → emission_factors versioned lookup
  → activities bulk insert
  → unmatched row는 rollback 또는 import_errors에 기록
  → transaction commit
```

따라서 현재 구현 범위는 “PostgreSQL 직접 저장”이 아니라, **PostgreSQL 직접 임포트를 염두에 둔 Excel import 인터페이스와 저장 경계 구현**입니다.

### Fake Backend (`lib/api.ts`)

Next.js Route Handler 뒤에서 다음을 시뮬레이션합니다.

- 지연: 200–800ms (랜덤)
- 실패율: 약 15% (`maybeThrowError`)
- In-memory 상태: `let activities`, `let posts` — 새로고침 시 seed 데이터로 초기화

**설계 이유**: write failure 처리, loading skeleton, error panel + retry 동작을 실제와 비슷한 조건에서 검증하기 위해 지연·실패를 포함했습니다. 프론트엔드는 `fetch('/api/*')`로 Next.js 서버에 요청하고, 서버 라우트가 `lib/api.ts`의 in-memory store를 호출합니다. 실제 PostgreSQL로 교체할 때는 Route Handler 내부 저장부를 DB adapter로 바꾸면 됩니다.

### BFF Route Handler와 Swagger

활동 데이터와 보고서는 Next.js Route Handler를 통해 HTTP endpoint로 제공합니다.

| Endpoint                | Method                           | 설명                                |
| ----------------------- | -------------------------------- | ----------------------------------- |
| `/api/activities`       | `GET`, `POST`, `DELETE`          | Activity 조회, 생성/일괄 생성, 삭제 |
| `/api/emission-factors` | `GET`                            | 배출계수 목록 조회                  |
| `/api/reports`          | `GET`, `POST`, `PATCH`, `DELETE` | Report 조회, 생성, 수정, 삭제       |
| `/api/openapi.json`     | `GET`                            | OpenAPI 3.0 문서 JSON               |

Swagger UI는 `/api-docs`에서 확인할 수 있습니다. 별도 Swagger 실행 script는 두지 않았습니다. 과제 필수 실행 명령이 `yarn start`이므로, 동일 서버에서 앱 화면과 API 문서를 함께 제공하는 편이 제출 확인 흐름에 더 단순합니다.

### 폴더 구조

```
app/
├── page.tsx                  # 개요 대시보드
├── layout.tsx                # 전역 레이아웃, Google Font, AppShell 연결
├── globals.css               # 전역 스타일
├── activities/page.tsx       # 활동 데이터 입력
├── reports/page.tsx          # 보고서
├── api-docs/                 # Swagger UI 화면
│   ├── page.tsx
│   └── SwaggerDocs.tsx
└── api/                      # Route Handler API + OpenAPI JSON
    ├── activities/route.ts
    ├── emission-factors/route.ts
    ├── reports/route.ts
    └── openapi.json/route.ts

components/
├── layout/                   # AppShell, Sidebar, Header, Providers
├── dashboard/                # KpiCard, EmissionTrendChart, SourceBreakdownChart, InsightPanel
├── activities/               # ActivityExcelImporter, ActivityForm, ActivityTable, EmissionFactorTable
├── reports/                  # ReportEditor, ReportList
└── ui/                       # Skeleton, Tooltip, EmptyState, Button

lib/
├── api.ts                    # Fake backend (in-memory CRUD + 지연/실패)
├── api-utils.ts              # Route Handler 응답/에러 유틸
├── api-client/               # fetch 기반 BFF client
├── calculations.ts           # 순수 계산 함수 (UI 의존성 없음)
├── constants.ts              # 색상, 레이블, 설명 상수
├── excel-import.ts           # Excel import 공개 API
├── excel-import/             # Excel cell/parser/mapping 분리
├── format.ts                 # 단위 포맷팅 (kgCO₂e, %, 월 표기)
└── utils.ts                  # 공통 className 유틸

hooks/
├── useDashboardData.ts       # activities + factors → 계산 결과
├── useActivities.ts          # Activity CRUD mutations
└── useReports.ts             # Post CRUD mutations

store/
└── filters.ts                # Zustand: selectedCompanyId

types/
└── domain.ts                 # 도메인 타입 (Activity, EmissionFactor, Post 등)

data/
└── seed.ts                   # 초기 데이터 (2개 회사, 최소 활동 샘플, 4개 배출계수)

public/                       # Next.js 기본 정적 에셋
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
`EmissionFactor`는 실제 DB 확장 시 `version + validFrom` 기준으로 여러 row를 가질 수 있으며, 계산 시 Activity 날짜 기준으로 적용 가능한 최신 계수를 선택합니다.  
`CalculatedActivity`는 저장되지 않고, 매 렌더마다 파생됩니다 (Derived state).

---

## 설계 Trade-off

| 결정                | 선택                           | 이유                                                                           | 비용/리스크                                                   |
| ------------------- | ------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| 저장 전략           | Pessimistic save + refetch     | 배출계수 매핑 실패가 있을 수 있어, 저장 성공 전 계산 결과를 먼저 보여주지 않음 | optimistic update보다 반응이 약 400ms 늦음                    |
| 배출계수 매핑       | `type + description` 정확 일치 | 과제 데이터의 매핑 키가 명확하고, 퍼지 매칭은 오탐 위험이 있음                 | 오타나 표기 차이는 미매핑 경고로 처리됨                       |
| 배출계수 버전       | `version + validFrom` 모델링   | 같은 항목의 계수가 시점에 따라 바뀔 수 있어 DB 확장 시 이력 추적이 필요        | 현재 fake backend에서는 최신 계수 선택 로직까지 구현하지 않음 |
| 배출원 비중 차트    | CSS bar                        | 배출원이 3개로 고정되어 텍스트 수치와 함께 읽는 방식이 더 명확함               | 배출원이 많아지면 Recharts PieChart나 stacked chart가 적합    |
| 기본 회사 상태      | Zustand                        | Excel 원본에 company 컬럼이 없어 seed의 기본 회사(`c1`)를 내부 기준으로 사용   | 다중 회사 UX가 필요해지면 selector 또는 URL param 추가 필요   |
| 계산 결과 저장      | 저장하지 않고 파생             | 원본 Activity와 Factor가 source of truth이므로 불일치 가능성을 줄임            | 데이터가 커지면 memoization 또는 서버 집계가 필요             |
| Excel import        | UI + import boundary           | fake backend 요구사항을 유지하면서 PostgreSQL 저장부로 교체 가능한 경계를 확보 | 현재 빌드는 실제 PostgreSQL insert까지 수행하지 않음          |
| BFF Route Handler   | 적용                           | DevTools Network에서 실제 HTTP 요청처럼 조회/저장/삭제 흐름을 확인 가능        | in-memory store이므로 프로세스 재시작 시 seed로 초기화됨      |
| Swagger 문서        | `/api-docs` 제공               | Route Handler API를 평가자가 직접 확인 가능                                    | OpenAPI schema는 수동 관리라 API 변경 시 함께 갱신 필요       |
| Optimistic rollback | 적용하지 않음                  | 배출계수 매핑 실패가 계산 결과에 영향을 주므로 저장 성공 전 결과 선반영을 피함 | 빠른 체감 응답은 줄지만 실패 인지가 명확함                    |

실제 서비스로 확장한다면 Activity가 `emissionFactorId`를 직접 참조하도록 바꾸고, 계산 결과는 백엔드에서 versioned result로 저장하는 방식이 더 안전합니다. 현재 구조에서는 TanStack Query hook이 `/api/*`를 호출하고, Route Handler가 `lib/api.ts`를 호출하므로 PostgreSQL 적용 시 서버 라우트 내부만 DB adapter로 교체하면 됩니다.

---

## 로딩·에러·실패 처리

| 상황             | 처리 방식                                                         |
| ---------------- | ----------------------------------------------------------------- |
| 데이터 로딩 중   | `Skeleton` 컴포넌트로 레이아웃 유지                               |
| 데이터 조회 실패 | Error panel + "다시 시도" 버튼 (`invalidateQueries`)              |
| 저장/삭제 실패   | 인라인 에러 메시지 표시, 폼 데이터 유지, 자동 재시도 없음         |
| Excel 파싱 실패  | 파일명, 인식 건수, 행별 validation issue 표시                     |
| 배출계수 미매핑  | `InsightPanel` 하단에 경고 메시지 (`UnmatchedActivity` 건수 표시) |
| 데이터 없음      | `EmptyState` 컴포넌트로 안내                                      |

---

## AI 사용 내역

AI는 구현 속도를 높이는 페어 프로그래밍 도구로 사용했습니다. 요구사항 분해, 코드 초안 작성, 리팩터링 후보 점검, README 구조화에 활용했고, 도메인 가정, 데이터 흐름, 상태 분리, UX 우선순위, trade-off는 개발자가 최종 결정했습니다.

### Prompt 사용 방식

| 주요 Prompt                                                                           | AI가 수행한 일                                     | 개발자가 결정/검증한 일                                          |
| ------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| "PCF/GHG Scope 기반 SaaS 과제를 필수/권장/보너스로 나누고 구현 계획을 세워줘"         | 요구사항을 화면, 데이터, README 항목으로 분해      | 필수 범위를 Dashboard, Activity 입력, Reports로 제한             |
| "Excel Activity 데이터와 배출계수를 별도 모델로 두고 CO2e 계산 구조를 설계해줘"       | 도메인 타입과 계산 파이프라인 초안 제안            | `type + description` 매핑과 미매핑 경고 방식을 선택              |
| "제공 Excel을 별도 가공 없이 업로드해 Activity로 변환하는 import boundary를 설계해줘" | Excel parser, mapping, bulk import 흐름 구현       | 실제 PostgreSQL 저장이 아닌 fake backend 저장 경계로 범위를 제한 |
| "Next.js Route Handler로 fake backend를 감싸고 Swagger 문서를 추가해줘"               | BFF endpoint, OpenAPI schema, Swagger UI 초안 작성 | `yarn start` 한 서버에서 앱과 API 문서를 함께 제공하도록 결정    |
| "Vercel React Best Practices 기준으로 성능 리스크를 점검해줘"                         | client/server import 경계, 계산 lookup 개선점 제안 | 배출계수 BFF 경계와 Map lookup처럼 과제 범위 안의 개선만 반영    |
| "trade-off와 AI 사용 범위가 명확하게 보이도록 README를 정리해줘"                      | 문서 초안과 표 구조 제안                           | 실제 구현과 맞지 않는 표현을 제거하고 책임 범위를 명확화         |

### 주요 결정 이유

- **계산 로직 분리**: PCF 계산은 화면 표현보다 도메인 정확성이 중요하므로 `lib/calculations.ts`의 순수 함수로 분리했습니다.
- **Pessimistic save 선택**: 저장 실패가 있는 조건에서는 속도보다 실패 인지가 중요하다고 판단했습니다.
- **전역 상태 최소화**: 모든 상태를 전역화하지 않고, seed의 기본 회사 id만 내부 공유 상태로 분리했습니다.
- **정확 일치 매핑**: 과제 데이터의 매핑 키가 명확하므로 오탐 가능성이 있는 퍼지 매칭은 제외했습니다.
- **Excel import 범위 제한**: 보너스 요구사항을 고려해 업로드/검증/저장 인터페이스는 구현했지만, 과제 기본 조건인 fake backend 구조를 깨지 않기 위해 PostgreSQL adapter는 문서화된 교체 지점으로 남겼습니다.

### 개발자 책임 범위

기본적인 하네스 원칙을 직접 설계하고, AI가 생성한 코드는 그대로 수용하지 않으며, 과제 요구사항과 실제 구현의 일치 여부를 기준으로 검토했습니다. 특히 계산 단위, 상태 소유권, 실패 처리, README의 설계 설명은 개발자가 최종 책임을 갖고 조정했습니다. AI는 구현과 문서화의 생산성을 높이는 도구로 사용했으며, 제품/기술 의사결정의 주체는 개발자입니다.

---

# 제출 전 자가 체크리스트

## 필수

- [x] PCF 계산 결과가 시각화되어 있으며, 사용자가 직관적으로 이해할 수 있고 의미가 명확하게 전달된다.
- [x] 표시되는 데이터 값이 정확하고 단위 등 표시가 적절히 되어 있다.
- [x] 데이터 입력 화면에서 오류 입력 시 에러 메시지가 표시된다.
- [ ] UI 실행 과정을 비디오캡쳐와 스크린샷으로 안내한다.
- [x] README에 로컬 실행 방법이 5단계 이내로 명확히 작성되어 있다. yarn start로 오류 없이 실행된다.
- [x] README에 AI 도구 사용 내역이 기록되어 있다.
- [x] README에 시스템 전체적인 설명과 설계 내용 포함하고 있다.
- [x] GitHub 저장소가 public이고 커밋 히스토리가 있다.

## 권장

- [x] ERD 또는 스키마 다이어그램이 README에 포함되어 있다.(ex. Mermaid)
- [x] 발표에서 “왜 이렇게 설계했는가?” 2개 이상 설명할 수 있다.
- [x] 설계 trade-off 1개 이상을 말할 수 있다.

## 보너스

- [ ] Docker Compose로 즉시 실행 가능하다.
- [x] 이 Excel의 "과제용 데이터"를 그대로 임포트 할 수 있다.
- [x] OpenAPI / Swagger 문서가 있다.
- [ ] 타 시스템과 비교.
