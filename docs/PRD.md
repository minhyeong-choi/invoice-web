# Invoice Web MVP PRD

---

## 목차

1. [PRD 문서](#prd-문서)
2. [메타 프롬프트](#메타-프롬프트)

---

# PRD 문서

## 핵심 정보

**목적**: Notion 데이터베이스에 입력한 견적서를 고객이 별도 앱 없이 웹 브라우저에서 확인하고 PDF로 저장할 수 있게 한다
**사용자**: 프리랜서/1인 개발자(발행자)와 그 고객사 담당자(수신자) — 수신자는 링크만 받으면 별도 계정 없이 열람 가능

---

## 사용자 여정

```
1. [발행자] Notion 데이터베이스에 견적서 행 입력 및 저장
   ↓ Notion에서 페이지 ID 또는 인보이스 번호 복사

2. [발행자] 생성된 고유 URL을 클라이언트에게 공유
   예: https://invoice-web.vercel.app/invoice/INV-0042
   ↓

3. [클라이언트] 링크 접속 → 견적서 뷰어 페이지 로딩
   ↓ Notion API에서 데이터 조회

   조회 성공 → 견적서 웹 뷰 렌더링 → 4번으로
   조회 실패 (없는 ID) → 404 Not Found 페이지

4. [클라이언트] 견적서 내용 확인
   ↓ "PDF 다운로드" 버튼 클릭

5. [시스템] 서버사이드에서 PDF 생성 → 브라우저에 다운로드 제공

6. [완료] 클라이언트가 PDF 저장 → 검토/결제 처리 오프라인 진행
```

---

## 기능 명세

### 1. MVP 핵심 기능

| ID | 기능명 | 설명 | MVP 필수 이유 | 관련 페이지 |
|----|--------|------|--------------|------------|
| **F001** | Notion DB 견적서 조회 | 인보이스 번호 또는 Notion 페이지 ID로 단일 견적서 데이터를 Notion API에서 읽어온다 | 전체 시스템의 데이터 소스 — 없으면 아무것도 동작하지 않음 | 견적서 뷰어 페이지 |
| **F002** | 견적서 웹 뷰 렌더링 | 조회한 데이터를 발행자 정보, 수신자 정보, 서비스 항목 테이블, 금액 요약으로 구조화하여 화면에 표시 | 고객이 내용을 확인하는 핵심 가치 제공 | 견적서 뷰어 페이지 |
| **F003** | PDF 다운로드 | 화면의 견적서를 PDF 파일로 생성하여 브라우저 다운로드 API로 저장 | 클라이언트가 공식 문서로 보관·결제 처리에 사용하는 필수 기능 | 견적서 뷰어 페이지 |
| **F004** | 견적서 상태 배지 표시 | 초안/발행됨/일부납부/완납/취소 상태를 색상 배지로 시각화 | 클라이언트가 현재 처리 상태를 즉시 파악 가능하게 함 | 견적서 뷰어 페이지 |
| **F005** | 금액 자동 계산 표시 | 공급가액 × 세율 = 부가세액, 최종 합계금액을 통화별 형식(KRW/USD/EUR)으로 포맷하여 표시 | Notion formula 필드 값을 정확히 표현하고, 통화별 소수점 처리가 다름 | 견적서 뷰어 페이지 |

### 2. MVP 필수 지원 기능

| ID | 기능명 | 설명 | MVP 필수 이유 | 관련 페이지 |
|----|--------|------|--------------|------------|
| **F010** | Notion API 클라이언트 초기화 | `@notionhq/client`를 환경변수로 초기화하고 재사용 가능한 싱글턴으로 구성 | 모든 데이터 조회의 기반 인프라 | (서버 내부 레이어, 페이지 없음) |
| **F011** | 에러 및 로딩 상태 처리 | 존재하지 않는 ID 접근 시 404, API 오류 시 에러 메시지, 데이터 로딩 중 스켈레톤 UI 제공 | 클라이언트에게 잘못된 링크 접근 또는 서버 오류 시 적절한 피드백 제공 | 404 페이지, 견적서 뷰어 페이지 |
| **F012** | 인쇄 최적화 CSS | PDF 출력 또는 브라우저 인쇄 시 헤더/푸터/배경을 제거하고 인쇄 영역만 렌더링 | PDF 품질이 프로페셔널한 문서 수준이 되어야 발행자의 브랜드 이미지 유지 | 견적서 뷰어 페이지 |

### 3. MVP 이후 기능 (제외)

- 사용자 인증 및 관리자 대시보드
- 견적서 목록 페이지 (발행자용)
- 견적서 승인/거절 워크플로우
- 이메일 자동 발송 (SendGrid 등)
- 고객 서명 기능
- 다국어 지원
- 견적서 편집 UI (Notion에서만 편집)
- 열람 이력 추적 (조회수, 최초 열람 시각)

---

## 메뉴 구조

```
Invoice Web 내비게이션

[공개 접근 — 인증 없음]
├── / (홈)
│   └── 서비스 소개 + 견적서 조회 안내
└── /invoice/[id] (견적서 뷰어)
    ├── 기능: F001 (Notion DB 조회)
    ├── 기능: F002 (웹 뷰 렌더링)
    ├── 기능: F003 (PDF 다운로드)
    ├── 기능: F004 (상태 배지)
    └── 기능: F005 (금액 표시)

[에러 케이스]
└── /404 또는 not-found
    └── 기능: F011 (에러 처리)
```

---

## 페이지별 상세 기능

### 홈 페이지

> **구현 기능:** 없음 (정보성 페이지) | **메뉴 위치:** 루트 경로

| 항목 | 내용 |
|------|------|
| **역할** | 서비스 소개 랜딩 페이지 — 발행자가 클라이언트에게 공유할 URL 형식을 안내 |
| **진입 경로** | 루트 URL 직접 접근 또는 브라우저 주소창 입력 |
| **사용자 행동** | 서비스 용도 확인, URL 패턴 이해 (`/invoice/[인보이스번호]`) |
| **주요 기능** | • 서비스명 및 한 줄 설명 표시<br>• URL 형식 예시 안내 (`/invoice/INV-0001`)<br>• 기존 프로젝트의 SiteHeader / SiteFooter 레이아웃 그대로 활용 |
| **다음 이동** | 직접 URL 입력 → 견적서 뷰어 페이지로 이동 |

---

### 견적서 뷰어 페이지

> **구현 기능:** `F001`, `F002`, `F003`, `F004`, `F005`, `F011`, `F012` | **메뉴 위치:** `/invoice/[id]`

| 항목 | 내용 |
|------|------|
| **역할** | 이 서비스의 핵심 페이지 — 클라이언트가 견적서를 열람하고 PDF로 다운로드하는 유일한 화면 |
| **진입 경로** | 발행자가 공유한 링크 클릭 또는 직접 URL 입력 (`/invoice/INV-0042`) |
| **사용자 행동** | 견적서 전체 내용 읽기, 금액 확인, 상태 확인, PDF 다운로드 버튼 클릭 |
| **주요 기능** | • `[F001]` 페이지 진입 시 URL의 `id` 파라미터로 Notion API 조회 (서버 컴포넌트)<br>• `[F002]` 발행자 블록 (회사명, 이메일), 수신자 블록 (클라이언트명, 이메일), 서비스 항목 테이블 (항목명, 단가, 수량, 금액), 금액 요약 (공급가액 / 부가세 / 합계) 렌더링<br>• `[F004]` 상태값에 따른 색상 배지 표시 (초안=gray, 발행됨=blue, 일부납부=yellow, 완납=green, 취소=red)<br>• `[F005]` 통화별 포맷 (KRW: 원 단위 콤마, USD/EUR: 소수점 2자리)<br>• `[F003]` "PDF 다운로드" 버튼 클릭 시 `/api/invoice/[id]/pdf` 호출 → PDF Blob 수신 → 파일명 `INV-XXXX.pdf`로 저장<br>• `[F011]` 데이터 로딩 중 `components/ui/skeleton.tsx` 기반 스켈레톤 UI<br>• `[F012]` `@media print` CSS: 헤더/버튼 숨김, 견적서 영역만 출력 |
| **다음 이동** | PDF 다운로드 완료 → 동일 페이지 유지 / 없는 ID → 404 페이지 |

---

### 404 / Not Found 페이지

> **구현 기능:** `F011` | **메뉴 위치:** 직접 접근 불가, 에러 시 자동 이동

| 항목 | 내용 |
|------|------|
| **역할** | 존재하지 않는 견적서 ID 접근 시 클라이언트에게 명확한 오류 안내 |
| **진입 경로** | 잘못된 `/invoice/[id]` 접근 시 Next.js `notFound()` 호출로 자동 리다이렉트 |
| **사용자 행동** | 오류 메시지 확인, 홈으로 돌아가기 버튼 클릭 |
| **주요 기능** | • `[F011]` "견적서를 찾을 수 없습니다" 안내 문구<br>• 인보이스 번호 확인 요청 메시지<br>• 홈으로 돌아가기 링크 버튼 (기존 `components/ui/button.tsx` 활용) |
| **다음 이동** | 홈으로 돌아가기 → 홈 페이지 |

---

## 데이터 모델

> Notion DB가 단일 데이터 소스이므로 별도 DB 테이블은 없음.
> 아래는 Notion API 응답을 파싱한 후 앱 내부에서 사용하는 TypeScript 타입 정의.

### Invoice (견적서)

| 필드 | 설명 | 타입 |
|------|------|------|
| id | Notion 페이지 ID (UUID) | string |
| invoiceNumber | 인보이스 번호 (INV-XXXX) | string |
| clientName | 클라이언트 회사명 또는 담당자명 | string |
| clientEmail | 클라이언트 이메일 | string |
| issueDate | 발행일 | string (ISO 8601) |
| dueDate | 마감일 | string (ISO 8601) |
| subtotal | 공급가액 (세전) | number |
| taxRate | 세율 (기본 0.1) | number |
| taxAmount | 부가세액 (formula 결과) | number |
| totalAmount | 합계금액 (formula 결과) | number |
| currency | 통화 | "KRW" \| "USD" \| "EUR" |
| status | 견적서 상태 | "초안" \| "발행됨" \| "일부납부" \| "완납" \| "취소" |
| serviceItems | 서비스 항목 목록 | string[] (multi_select) |
| isPaid | 결제 확인 여부 | boolean |

### ServiceItem (서비스 항목 표시용 — 확장 시)

| 필드 | 설명 | 타입 |
|------|------|------|
| name | 항목명 | string |
| description | 항목 상세 설명 | string |
| quantity | 수량 | number |
| unitPrice | 단가 | number |
| amount | 소계 (quantity × unitPrice) | number |

---

## 기술 스택

### 프론트엔드 프레임워크

- **Next.js 16** (App Router) — 현재 프로젝트에 설치된 버전, 서버 컴포넌트로 Notion API 직접 호출
- **TypeScript 5** — 타입 안전성
- **React 19** — UI 라이브러리

### 스타일링 & UI

- **TailwindCSS v4** (설정 파일 없는 CSS 엔진, `app/globals.css` 기반) — 이미 구성됨
- **shadcn/ui** — `components/ui/`의 기존 컴포넌트 재사용 (badge, card, table, skeleton, button)
- **Radix UI v1.5** (통합 패키지 `radix-ui`) — 이미 구성됨
- **Lucide React** — 아이콘 (다운로드, 인쇄 아이콘)

### 데이터 연동

- **`@notionhq/client`** — Notion API 공식 클라이언트 (신규 설치 필요)
- **Notion API** — 견적서 데이터 단방향 읽기 전용

### PDF 생성

- **`@react-pdf/renderer`** 또는 **`html2canvas` + `jspdf`** — 서버사이드 또는 클라이언트사이드 PDF 생성 (신규 설치 필요, 구현 시 선택)

  > 권장: `@react-pdf/renderer` — Next.js 서버 환경에서 안정적이고 CSS 의존성 없음.
  > 대안: `html2canvas` + `jspdf` — 화면과 동일한 레이아웃 출력 가능하지만 클라이언트 전용.

### 환경 변수 (신규 추가)

| 변수 | 용도 |
|------|------|
| `NOTION_API_KEY` | Notion Integration 시크릿 키 |
| `NOTION_DATABASE_ID` | 견적서 데이터베이스 ID |
| `NEXT_PUBLIC_SITE_URL` | 이미 존재, 유지 |

### 배포

- **Vercel** — Next.js 16 최적화 배포 플랫폼 (예정)

---

## 파일 구조 (신규 추가/변경 대상)

```
invoice-web/
├── app/
│   ├── invoice/
│   │   └── [id]/
│   │       ├── page.tsx          # 견적서 뷰어 (서버 컴포넌트, F001, F002, F004, F005)
│   │       ├── loading.tsx       # 스켈레톤 UI (F011)
│   │       └── not-found.tsx     # 404 처리 (F011)
│   └── api/
│       └── invoice/
│           └── [id]/
│               └── pdf/
│                   └── route.ts  # PDF 생성 API 라우트 (F003)
├── components/
│   └── invoice/
│       ├── invoice-header.tsx    # 발행자/수신자 정보 블록 (F002)
│       ├── invoice-items.tsx     # 서비스 항목 테이블 (F002)
│       ├── invoice-summary.tsx   # 금액 요약 블록 (F002, F005)
│       ├── invoice-status.tsx    # 상태 배지 컴포넌트 (F004)
│       └── invoice-pdf-button.tsx # PDF 다운로드 버튼 (F003, 클라이언트 컴포넌트)
└── lib/
    ├── notion.ts                 # Notion 클라이언트 싱글턴 (F010)
    ├── notion-invoice.ts         # Notion 응답 → Invoice 타입 파서 (F001)
    └── format-currency.ts        # 통화 포맷 유틸리티 (F005)
```

---

## 데이터 흐름

```
[클라이언트 브라우저]
      |
      | GET /invoice/INV-0042
      |
[Next.js 서버 — app/invoice/[id]/page.tsx (서버 컴포넌트)]
      |
      | lib/notion-invoice.ts → lib/notion.ts
      |
[Notion API]
  NOTION_API_KEY + NOTION_DATABASE_ID
  filter: 인보이스번호 = "INV-0042"
      |
      | PageObjectResponse
      |
[파서: notion-invoice.ts]
  Notion 프로퍼티 → Invoice 타입으로 변환
      |
      | Invoice 객체
      |
[invoice/[id]/page.tsx → 컴포넌트 트리]
  <InvoiceHeader />
  <InvoiceItems />
  <InvoiceSummary />
  <InvoiceStatus />
  <InvoicePdfButton />  ← 클라이언트 컴포넌트

[PDF 다운로드 경로]
  클라이언트: PDF 버튼 클릭
      |
      | GET /api/invoice/INV-0042/pdf
      |
  서버: 동일한 Notion 조회 → PDF 생성 → application/pdf 응답
      |
  브라우저: Blob → INV-0042.pdf 로컬 저장
```

---

---

# 메타 프롬프트

아래 프롬프트를 Claude Code에 전달하면 이 PRD를 기반으로 즉시 개발을 시작할 수 있습니다.
섹션별로 분리하여 단계적으로 전달하거나, 전체를 한 번에 전달해도 됩니다.

---

## [메타 프롬프트 전문]

```
# Invoice Web 구현 요청

## 프로젝트 컨텍스트

이 프로젝트는 Next.js 16 (App Router) 기반의 견적서 웹 뷰어입니다.
Notion 데이터베이스에 저장된 견적서를 고객이 웹에서 열람하고 PDF로 다운로드합니다.
인증은 없고, `/invoice/[id]` URL 하나가 핵심입니다.

## 현재 코드베이스 상태

- Next.js 16 + TypeScript + React 19
- TailwindCSS v4: `tailwind.config.ts` 없음, `app/globals.css`의 `@theme inline` 블록에서 CSS 변수 정의
- Radix UI: 개별 패키지가 아닌 통합 패키지 `radix-ui` v1.5 사용
  - import 방식: `import { Dialog, Slot } from "radix-ui"` (NOT `@radix-ui/react-dialog`)
  - 네임스페이스 접근: `Dialog.Root`, `Dialog.Trigger` 형태
- shadcn/ui 컴포넌트 위치: `components/ui/` (button, card, table, badge, skeleton 등 25+개)
- 유틸리티: `lib/utils.ts`의 `cn()`, `lib/constants.ts`의 사이트 상수
- 기존 레이아웃: `app/layout.tsx`에 SiteHeader + SiteFooter 포함

## 구현할 기능 목록

### 1단계: 기반 설정 (먼저 완료해야 함)

1-1. 패키지 설치
  npm install @notionhq/client
  (PDF 라이브러리는 2단계에서 결정)

1-2. 환경 변수 추가 (.env.local)
  NOTION_API_KEY=your_secret_here
  NOTION_DATABASE_ID=your_database_id_here

1-3. Notion 클라이언트 싱글턴 생성
  파일: lib/notion.ts
  - `@notionhq/client`의 `Client` 인스턴스를 export
  - auth: process.env.NOTION_API_KEY

1-4. Notion 응답 파서 생성
  파일: lib/notion-invoice.ts
  - 함수: getInvoiceById(id: string): Promise<Invoice | null>
  - Notion DB 필터: 인보이스 번호(title)가 id와 일치하는 페이지 1개 조회
  - Notion 프로퍼티 → Invoice 타입 매핑 (아래 스키마 참고)
  - 없으면 null 반환

  Notion DB 프로퍼티 → Invoice 필드 매핑:
    인보이스 번호 (title) → invoiceNumber
    고유 ID (unique_id) → id
    클라이언트명 (rich_text) → clientName
    클라이언트 이메일 (email) → clientEmail
    발행일 (date) → issueDate
    마감일 (date) → dueDate
    공급가액 (number) → subtotal
    세율 (number) → taxRate
    부가세액 (formula) → taxAmount
    합계금액 (formula) → totalAmount
    통화 (select) → currency ("KRW" | "USD" | "EUR")
    상태 (select) → status ("초안" | "발행됨" | "일부납부" | "완납" | "취소")
    서비스 항목 (multi_select) → serviceItems (string[])
    결제 확인 (checkbox) → isPaid

1-5. 통화 포맷 유틸리티
  파일: lib/format-currency.ts
  - 함수: formatCurrency(amount: number, currency: "KRW" | "USD" | "EUR"): string
  - KRW: Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW" })
  - USD: Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
  - EUR: Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" })

### 2단계: 컴포넌트 구현

모든 컴포넌트는 `components/invoice/` 디렉토리에 생성.
기존 `components/ui/`의 컴포넌트를 적극 재사용 (card, table, badge, skeleton, button).

2-1. invoice-status.tsx (클라이언트 컴포넌트 불필요, 서버 OK)
  - props: status: Invoice["status"]
  - badge 컴포넌트 사용
  - 상태별 variant 또는 className:
    초안 → gray/secondary
    발행됨 → blue/default
    일부납부 → yellow/warning (className으로 직접 적용)
    완납 → green/success (className으로 직접 적용)
    취소 → red/destructive

2-2. invoice-header.tsx
  - props: invoice: Invoice
  - 발행자 정보 (왼쪽): SITE_NAME (lib/constants.ts에서), 이메일 추후 constants.ts에 추가
  - 수신자 정보 (오른쪽): clientName, clientEmail
  - 발행일, 마감일, 인보이스 번호, 상태 배지 포함
  - card 컴포넌트 활용

2-3. invoice-items.tsx
  - props: serviceItems: string[]
  - table 컴포넌트 사용 (components/ui/table.tsx)
  - MVP에서 serviceItems는 multi_select 문자열 배열이므로 항목명만 나열
  - 각 항목을 행으로 표시 (단가/수량은 Notion에 별도 필드 없으므로 MVP에서 생략)

2-4. invoice-summary.tsx
  - props: invoice: Invoice
  - 공급가액, 부가세액, 합계금액을 formatCurrency로 포맷하여 표시
  - 세율 표시 (예: 10%)
  - card 컴포넌트, 오른쪽 정렬

2-5. invoice-pdf-button.tsx ("use client" 필수)
  - props: invoiceId: string, invoiceNumber: string
  - 버튼 클릭 시 fetch("/api/invoice/[invoiceId]/pdf") 호출
  - 응답 Blob → URL.createObjectURL → <a> 태그 임시 생성 → click() → 파일 다운로드
  - 파일명: `${invoiceNumber}.pdf`
  - 로딩 상태: 다운로드 중 버튼 비활성화 + Loader2 아이콘
  - 에러 시: sonner의 toast.error() 호출

### 3단계: 페이지 구현

3-1. app/invoice/[id]/loading.tsx
  - skeleton 컴포넌트로 견적서 레이아웃 형태의 로딩 UI

3-2. app/invoice/[id]/not-found.tsx
  - "견적서를 찾을 수 없습니다" 제목
  - "인보이스 번호를 다시 확인해주세요" 안내
  - 홈으로 돌아가기 버튼 (button 컴포넌트)

3-3. app/invoice/[id]/page.tsx (서버 컴포넌트)
  - params: { id: string }
  - getInvoiceById(params.id) 호출
  - null이면 notFound() 호출 (next/navigation)
  - 컴포넌트 트리:
    <main>
      <InvoiceHeader invoice={invoice} />
      <InvoiceItems serviceItems={invoice.serviceItems} />
      <InvoiceSummary invoice={invoice} />
      <InvoicePdfButton invoiceId={params.id} invoiceNumber={invoice.invoiceNumber} />
    </main>

  인쇄/PDF 최적화를 위한 @media print 스타일 추가:
    - 버튼, 헤더 네비게이션, 푸터 숨기기
    - 흰 배경 강제 적용

### 4단계: PDF API 라우트

파일: app/api/invoice/[id]/pdf/route.ts

방식 A (권장): @react-pdf/renderer 설치 후 서버사이드 PDF 생성
  npm install @react-pdf/renderer
  - Invoice 데이터로 React PDF 문서 렌더링
  - renderToBuffer()로 Buffer 생성
  - 응답: new Response(buffer, { headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment; filename=INV-XXXX.pdf" } })

방식 B (대안): 클라이언트에서 html2canvas + jspdf 사용
  npm install html2canvas jspdf
  - invoice-pdf-button.tsx에서 직접 처리 (API 라우트 불필요)
  - window.print() 활용도 고려

구현 전에 방식 A와 B의 장단점을 한 줄씩 알려주고 어떤 방식을 사용할지 확인해주세요.

## 주의사항

1. TailwindCSS 4: `tailwind.config.ts`가 없으므로 커스텀 색상은 `app/globals.css`의 `@theme inline` 블록에 CSS 변수로 추가
2. Radix UI: import 방식이 일반적인 shadcn 프로젝트와 다름. `import { Badge } from "radix-ui"` 형태 확인 후 사용. `components/ui/badge.tsx`가 이미 있으면 그것 사용
3. 서버 컴포넌트에서 Notion API 직접 호출 가능 (API 키 서버에서만 사용, 클라이언트에 노출 안 됨)
4. `NOTION_API_KEY`는 `NEXT_PUBLIC_` 접두사 없이 서버 전용으로 유지
5. Notion API 응답의 formula 타입 필드는 `.formula.number` 형태로 접근
6. 기존 `not-found.tsx`가 `app/` 루트에 있음 — `app/invoice/[id]/not-found.tsx`는 별도 파일

## 구현 순서

1단계 완료 확인 → 2단계 컴포넌트 구현 → 3단계 페이지 조립 → 4단계 PDF 방식 논의 후 구현

각 단계 완료 후 빌드 에러 없는지 확인 (`npm run build` 또는 `npm run lint`) 후 다음 단계 진행.
```

---

## 메타 프롬프트 사용 방법

1. **전체 한 번에 전달**: 프롬프트 전문을 복사하여 Claude Code 채팅에 붙여넣기
2. **단계별 전달**: "1단계: 기반 설정" 섹션만 먼저 전달 → 완료 확인 → 2단계 전달
3. **특정 기능만 구현**: 원하는 단계의 섹션만 발췌하여 전달

> 팁: 단계별 전달이 오류 추적과 코드 리뷰에 유리합니다. 각 단계 완료 후 `npm run lint`로 타입 에러를 먼저 잡으세요.
