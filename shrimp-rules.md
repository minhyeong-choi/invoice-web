# Invoice Web — AI Agent 개발 규칙

## 1. 프로젝트 개요

- **서비스**: Notion DB 기반 견적서 웹 뷰어 + PDF 다운로드 (인증 없음)
- **핵심 라우트**: `/invoice/[id]` 하나. `id`는 인보이스 번호(예: `INV-0001`)
- **스택**: Next.js 16 (App Router) · React 19 · TypeScript 5 · TailwindCSS v4 · radix-ui v1.5 · ShadcnUI · @notionhq/client · @react-pdf/renderer

---

## 2. 디렉토리 구조 및 역할

```
app/
  layout.tsx                        # 루트 레이아웃: Providers + SiteHeader + main + SiteFooter
  page.tsx                          # 홈(랜딩) — 정보성 페이지, Notion 호출 없음
  invoice/[id]/
    page.tsx                        # 견적서 뷰어 (서버 컴포넌트)
    loading.tsx                     # 스켈레톤 UI
    not-found.tsx                   # 404 — notFound() 호출 시 렌더링
  api/invoice/[id]/pdf/
    route.ts                        # PDF 생성 API (서버 전용)
  globals.css                       # TailwindCSS v4 테마 설정 유일 위치

components/
  invoice/
    invoice-header.tsx              # 발행자/수신자 + 날짜 정보 (서버 컴포넌트)
    invoice-items.tsx               # 서비스 항목 테이블 (서버 컴포넌트)
    invoice-summary.tsx             # 금액 요약 (서버 컴포넌트)
    invoice-status.tsx              # 상태 배지 (서버 컴포넌트)
    invoice-pdf-button.tsx          # PDF 다운로드 버튼 (클라이언트 컴포넌트)
  layout/                           # SiteHeader, SiteFooter, NavLinks, MobileNav
  ui/                               # ShadcnUI 컴포넌트 25+개
  providers.tsx                     # ThemeProvider + TooltipProvider + Toaster
  theme-toggle.tsx                  # 라이트/다크/시스템 전환

lib/
  notion.ts                         # Notion 클라이언트 싱글턴 (getNotionClient, getNotionDatabaseId)
  notion-invoice.ts                 # Invoice 타입 정의 + getInvoiceById() + 파서
  format-currency.ts                # formatCurrency(amount, currency) 유틸리티
  constants.ts                      # SSOT: SITE_NAME, NAV_LINKS, FOOTER_LINKS 등
  utils.ts                          # cn() — clsx + tailwind-merge
  validations.ts                    # Zod 스키마 (현재 미사용, showcase 잔재)
```

---

## 3. Next.js 16 필수 패턴

### params는 반드시 await

```typescript
// ✅ 올바름 — 페이지 컴포넌트
interface PageProps { params: Promise<{ id: string }> }
export default async function InvoicePage({ params }: PageProps) {
  const { id } = await params
}

// ✅ 올바름 — generateMetadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
}

// ✅ 올바름 — API route
interface RouteContext { params: Promise<{ id: string }> }
export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params
}

// ❌ 금지 — params를 await 없이 구조분해
export default async function Page({ params: { id } }: ...) { ... }
```

---

## 4. Radix UI 사용 규칙

- **패키지**: `radix-ui` v1.5 통합 패키지만 사용

```typescript
// ✅ 올바름
import { Dialog, Slot } from "radix-ui"
const Comp = asChild ? <Slot.Root /> : <button />
// 네임스페이스 접근: Dialog.Root, Dialog.Trigger, Tabs.Root 등

// ❌ 금지
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Root } from "@radix-ui/react-dialog"
```

- 기존 `components/ui/` 컴포넌트가 있으면 그것을 우선 사용

---

## 5. TailwindCSS v4 커스텀 규칙

- `tailwind.config.ts` **생성 금지** (존재하지 않는 파일)
- 커스텀 색상/토큰 추가 위치: `app/globals.css`의 `@theme inline { }` 블록
- 색상 시스템: OKLCh 기반 CSS 변수
- 다크모드: `.dark` 클래스 기반 (`@custom-variant dark (&:is(.dark *))`)

```css
/* ✅ 커스텀 토큰 추가 방법 */
@theme inline {
  --color-custom: oklch(0.7 0.15 240);
}
```

---

## 6. Notion 데이터 레이어

### 환경 변수

| 변수 | 범위 | 용도 |
|------|------|------|
| `NOTION_API_KEY` | 서버 전용 | Notion Integration 시크릿 |
| `NOTION_DATABASE_ID` | 서버 전용 | 견적서 DB ID |
| `NEXT_PUBLIC_SITE_URL` | 공개 가능 | 사이트 URL |

- **`NOTION_API_KEY`에 `NEXT_PUBLIC_` 접두사 절대 금지**

### Notion DB 프로퍼티 매핑 (한국어 키 사용)

| Notion 프로퍼티명 | 타입 | Invoice 필드 | 파서 함수 |
|-----------------|------|-------------|---------|
| `인보이스 번호` | title | `invoiceNumber` | `extractTitle` |
| `클라이언트명` | rich_text | `clientName` | `extractRichText` |
| `클라이언트 이메일` | email | `clientEmail` | `extractEmail` |
| `발행일` | date | `issueDate` | `extractDate` |
| `마감일` | date | `dueDate` | `extractDate` |
| `공급가액` | number | `subtotal` | `extractNumber` |
| `세율` | number | `taxRate` | `extractNumber` |
| `부가세액` | formula | `taxAmount` | `extractFormula` |
| `합계금액` | formula | `totalAmount` | `extractFormula` |
| `통화` | select | `currency` | `extractSelect` |
| `상태` | select | `status` | `extractSelect` |
| `서비스 항목` | multi_select | `serviceItems` | `extractMultiSelect` |
| `결제 확인` | checkbox | `isPaid` | `extractCheckbox` |

### getInvoiceById() 호출 규칙

- **서버 컴포넌트** 또는 **API route**에서만 호출
- 클라이언트 컴포넌트(`"use client"`)에서 직접 호출 **금지**
- `taxAmount`, `totalAmount`는 Notion formula 필드 결과값 — 별도 계산 **금지**

---

## 7. Invoice 타입 (lib/notion-invoice.ts)

```typescript
interface Invoice {
  id: string                                           // Notion 페이지 UUID
  invoiceNumber: string                               // "INV-XXXX"
  clientName: string
  clientEmail: string
  issueDate: string                                   // ISO 8601
  dueDate: string                                     // ISO 8601
  subtotal: number
  taxRate: number                                     // 0.1 = 10%
  taxAmount: number                                   // formula 결과
  totalAmount: number                                 // formula 결과
  currency: "KRW" | "USD" | "EUR"
  status: "초안" | "발행됨" | "일부납부" | "완납" | "취소"
  serviceItems: string[]                              // multi_select 항목명 배열
  isPaid: boolean
}
```

**status 유효값**: 정확히 `"초안" | "발행됨" | "일부납부" | "완납" | "취소"` — 다른 문자열 사용 금지

---

## 8. 컴포넌트 클라이언트/서버 분리 규칙

| 컴포넌트 | 타입 | 이유 |
|---------|------|------|
| `invoice-pdf-button.tsx` | 클라이언트 (`"use client"`) | `useState`, `fetch`, DOM API 사용 |
| `invoice-header.tsx` | 서버 | 정적 렌더링, 데이터 props 수신만 |
| `invoice-items.tsx` | 서버 | 정적 렌더링 |
| `invoice-summary.tsx` | 서버 | 정적 렌더링 |
| `invoice-status.tsx` | 서버 | 정적 렌더링 |
| `providers.tsx` | 클라이언트 | ThemeProvider, TooltipProvider |

- 새 invoice 컴포넌트 추가 시 인터랙션/훅 없으면 기본 서버 컴포넌트로 작성

---

## 9. PDF 생성 규칙 (app/api/invoice/[id]/pdf/route.ts)

- `@react-pdf/renderer`의 `renderToBuffer()` 사용 (서버사이드)
- **API route에서 JSX 문법 사용 금지** → 반드시 `createElement` 사용

```typescript
// ✅ 올바름
import { createElement } from "react"
import * as ReactPDF from "@react-pdf/renderer"
const { Document, Page, Text, View, StyleSheet } = ReactPDF

createElement(Document, { title: "..." },
  createElement(Page, { size: "A4", style: styles.page },
    createElement(Text, { style: styles.title }, "제목")
  )
)

// ❌ 금지
const element = <Document><Page>...</Page></Document>
```

- `renderToBuffer()` 반환값(`Buffer`) → `new Uint8Array(buffer)` 변환 후 `NextResponse`
- 한국어 폰트 미등록 → `"Helvetica"`, `"Helvetica-Bold"` 계열만 사용
- PDF 파일명은 반드시 `${invoice.invoiceNumber}.pdf` 형식 (`invoiceId` UUID가 아님)
- API 경로: `/api/invoice/${invoiceId}/pdf` (`invoiceId`는 Notion 페이지 UUID 사용)

---

## 10. InvoicePdfButton props 주의

```typescript
// invoiceId = Notion 페이지 UUID (API 경로에 사용)
// invoiceNumber = "INV-XXXX" (파일명에만 사용)
<InvoicePdfButton invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} />

// API fetch 경로: /api/invoice/${invoiceId}/pdf
// 다운로드 파일명: ${invoiceNumber}.pdf
```

---

## 11. 인쇄/PDF 최적화 패턴

- `app/invoice/[id]/page.tsx`에 인라인 `<style>` 태그로 `@media print` 스타일 추가
- 인쇄 시 숨길 요소: `header`, `footer`, `nav`, `.print:hidden`

```tsx
<style>{`
  @media print {
    header, footer, nav { display: none !important; }
    .print\\:hidden { display: none !important; }
    body { margin: 0; }
    @page { margin: 1.5cm; }
  }
`}</style>
```

- PDF 다운로드 버튼에 `className="print:hidden"` 필수

---

## 12. 상태 배지 색상 (invoice-status.tsx)

- `STATUS_STYLES` 맵으로 관리 — 직접 Badge에 className 중복 작성 금지
- 새 상태 추가 시 `STATUS_STYLES` 맵과 `Invoice["status"]` 타입 **동시** 수정

| status | 색상 |
|--------|------|
| 초안 | gray |
| 발행됨 | blue |
| 일부납부 | yellow |
| 완납 | green |
| 취소 | red |

---

## 13. lib/constants.ts — SSOT 규칙

- 내비게이션 링크 추가/변경 → **`NAV_LINKS`만 수정** (SiteHeader, SiteFooter 자동 반영)
- 사이트 이름/설명 변경 → **`SITE_NAME`, `SITE_DESCRIPTION`만 수정**
- 푸터 링크 → `FOOTER_LINKS.legal` 배열 수정
- SiteHeader, SiteFooter, app/layout.tsx 내부에서 직접 텍스트 하드코딩 **금지**

---

## 14. 통화 포맷 규칙

- 금액 표시는 반드시 `formatCurrency(amount, currency)` 사용 (`lib/format-currency.ts`)
- `Intl.NumberFormat` 직접 인스턴스화 금지 (이미 캐싱됨)

---

## 15. UI 컴포넌트 사용 규칙

- `components/ui/` 컴포넌트 우선 재사용
- 다이얼로그 닫기: `DialogClose` 사용 (단순 버튼으로 오버레이 닫기 불가)
- 사이드 패널 닫기: `SheetClose` 사용
- 토스트 알림: `sonner`의 `toast.success()`, `toast.error()` 사용
- 로딩 상태 UI: `components/ui/skeleton.tsx`의 `Skeleton` 컴포넌트 사용

---

## 16. 다중 파일 동시 수정 규칙

| 작업 | 수정 파일 |
|------|---------|
| 내비게이션 항목 추가 | `lib/constants.ts` (NAV_LINKS) |
| 견적서 필드 추가 | `lib/notion-invoice.ts` (Interface + parsePageToInvoice) + 관련 컴포넌트 |
| Invoice status 값 추가 | `lib/notion-invoice.ts` (타입) + `components/invoice/invoice-status.tsx` (STATUS_STYLES) |
| 통화 추가 | `lib/notion-invoice.ts` (타입) + `lib/format-currency.ts` (CURRENCY_FORMATTERS) |
| 사이트 메타데이터 변경 | `lib/constants.ts` + `app/layout.tsx` (필요 시) |

---

## 17. 금지 목록

- `tailwind.config.ts` 파일 생성 금지
- `@radix-ui/react-*` 개별 패키지 설치 및 import 금지
- `NOTION_API_KEY`/`NOTION_DATABASE_ID`에 `NEXT_PUBLIC_` 접두사 금지
- `getInvoiceById()` 클라이언트 컴포넌트에서 직접 호출 금지
- API route(`route.ts`)에서 JSX 문법 사용 금지
- `params`를 `await` 없이 구조분해 금지
- `taxAmount`, `totalAmount` 클라이언트 측에서 재계산 금지 (Notion formula 결과 사용)
- PDF 파일명에 Notion 페이지 UUID 사용 금지 (invoiceNumber 사용)
- `SiteHeader`, `SiteFooter` 내부에 내비게이션 데이터 하드코딩 금지
- 견적서 데이터 쓰기/수정 기능 구현 금지 (읽기 전용 서비스)
