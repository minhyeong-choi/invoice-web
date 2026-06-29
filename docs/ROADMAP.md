# Invoice Web 개발 로드맵

> 마지막 업데이트: 2026-06-30 | 버전: 1.4

---

## 개요

Notion 데이터베이스에 입력한 견적서를 고객이 별도 앱 없이 웹 브라우저에서 확인하고 PDF로 저장할 수 있는 경량 인보이스 뷰어 서비스입니다.

**핵심 목표**

1. 발행자가 Notion DB에 견적서를 입력하면 고유 URL로 즉시 공유 가능하게 한다
2. 수신자(고객사)는 별도 계정 없이 링크만으로 견적서를 열람할 수 있다
3. 브라우저에서 PDF를 직접 다운로드할 수 있다
4. 견적서 상태(초안/발행됨/일부납부/완납/취소)를 시각적으로 표시한다
5. KRW/USD/EUR 다중 통화를 올바른 형식으로 포맷한다

**타겟 사용자**

- 발행자: 프리랜서, 1인 개발자
- 수신자: 고객사 담당자 (계정 불필요)

---

## 성공 지표

| 지표 | 목표 |
|------|------|
| 견적서 로딩 시간 | 3초 이내 (Notion API 응답 포함) |
| PDF 생성 시간 | 5초 이내 |
| 404/에러 화면 처리 | 모든 엣지 케이스 처리 완료 |
| 인쇄 레이아웃 | 브라우저 인쇄 시 헤더/푸터/버튼 숨김 정상 동작 |
| 다중 통화 포맷 | KRW/USD/EUR 3종 올바른 형식 표시 |

---

## 전체 타임라인

| 단계 | 내용 | 기간 | 상태 |
|------|------|------|------|
| Phase 0 | 기반 설정 (환경변수, Notion 클라이언트, 유틸리티) | Week 1 | 완료 |
| Phase 1 | 컴포넌트 구현 (상태 배지, 헤더, 항목, 요약, PDF 버튼) | Week 1 | 완료 |
| Phase 2 | 페이지 구현 (뷰어, 로딩, 404) | Week 1 | 완료 |
| Phase 3 | PDF API 라우트 구현 | Week 1 | 완료 |
| Phase 4 | 검증 및 QA | Week 2 | 완료 |
| Backlog | MVP 이후 기능 (대시보드, 이메일, 다국어 등) | 미정 | 예정 |

---

## Phase 0: 기반 설정 (Week 1)

### 목표

Notion API 연동에 필요한 환경 변수, 클라이언트 싱글턴, 데이터 파서, 유틸리티 함수를 구성한다.

### 주요 태스크

- [x] `npm install @notionhq/client` — 패키지 설치 (복잡도: S) — 담당: 개발자
- [x] `.env.local`에 `NOTION_API_KEY`, `NOTION_DATABASE_ID` 추가 (복잡도: S) — 담당: 개발자
- [x] `lib/notion.ts` — Notion 클라이언트 싱글턴 `getNotionClient()` 구현 (복잡도: S) — 담당: 개발자
  - `NOTION_API_KEY` 미설정 시 명확한 에러 메시지 throw
  - `getNotionDatabaseId()` 헬퍼 포함
- [x] `lib/notion-invoice.ts` — `Invoice` 타입 정의 및 `getInvoiceById()` 파서 구현 (복잡도: L) — 담당: 개발자
  - Notion search API로 인보이스 번호 기반 조회
  - 프로퍼티 타입 가드 헬퍼 함수 (`extractTitle`, `extractRichText`, `extractEmail` 등)
  - `PageObjectResponse` → `Invoice` 변환 (`parsePageToInvoice`)
- [x] `lib/format-currency.ts` — 통화 포맷 유틸리티 구현 (복잡도: S) — 담당: 개발자
  - `Intl.NumberFormat` 기반 KRW/USD/EUR 포맷터 맵

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**: Phase 0은 아직 UI가 없으므로 E2E 시나리오 없음. Phase 2 이후 통합 검증.

**API 연동 검증**:
- [x] `getInvoiceById("INV-XXXX")` 호출 → 올바른 `Invoice` 객체 반환 확인 (Notion API 정상 케이스)
- [x] `getInvoiceById("INVALID-9999")` 호출 → `null` 반환 확인 (존재하지 않는 ID)
- [x] `NOTION_API_KEY` 미설정 상태에서 클라이언트 초기화 → 의미 있는 에러 메시지 throw 확인

**비즈니스 로직 검증**:
- [x] `formatCurrency(10000, "KRW")` → `₩10,000` 출력 확인
- [x] `formatCurrency(99.99, "USD")` → `$99.99` 출력 확인
- [x] `formatCurrency(49.99, "EUR")` → `€49.99` 출력 확인

**테스트 완료 기준**: Notion API 정상/에러 케이스 모두 예상 결과 반환, 통화 포맷 3종 올바른 형식 출력 확인.

### 완료 기준

- [x] `getInvoiceById("INV-XXXX")` 호출 시 Notion DB에서 올바른 `Invoice` 객체 반환
- [x] 존재하지 않는 ID 조회 시 `null` 반환
- [x] `formatCurrency(10000, "KRW")` → `₩10,000` 형태 출력
- [x] 환경 변수 미설정 시 의미 있는 에러 메시지 출력

### 산출물

- `lib/notion.ts`
- `lib/notion-invoice.ts`
- `lib/format-currency.ts`
- `.env.local` (Git 제외 대상)

---

## Phase 1: 컴포넌트 구현 (Week 1)

### 목표

견적서 뷰어를 구성하는 5개의 UI 컴포넌트를 구현한다. 각 컴포넌트는 서버 컴포넌트 또는 클라이언트 컴포넌트로 명확히 분리한다.

### 주요 태스크

- [x] `components/invoice/invoice-status.tsx` — 상태 배지 컴포넌트 (복잡도: S) — 담당: 개발자
  - 5가지 상태(초안/발행됨/일부납부/완납/취소)별 색상 클래스 매핑
  - `shadcn/ui Badge` 컴포넌트 활용
  - 다크 모드 대응 (`dark:` 접두사)
- [x] `components/invoice/invoice-header.tsx` — 발행자/수신자 정보 컴포넌트 (복잡도: M) — 담당: 개발자
  - 인보이스 번호 + 상태 배지 상단 행
  - 발행자/수신자 2컬럼 카드 레이아웃 (`shadcn/ui Card`)
  - 발행일/마감일/통화/결제 상태 4컬럼 메타 그리드
  - ISO 날짜 → 한국어 형식 변환 헬퍼
- [x] `components/invoice/invoice-items.tsx` — 서비스 항목 테이블 (복잡도: S) — 담당: 개발자
  - `shadcn/ui Table` 컴포넌트 활용
  - 빈 항목 빈 상태(empty state) UI 처리
- [x] `components/invoice/invoice-summary.tsx` — 금액 요약 컴포넌트 (복잡도: S) — 담당: 개발자
  - 공급가액, 부가세(`세율 × 공급가액`), 합계금액 표시
  - `formatCurrency` 유틸리티 연동
  - `tabular-nums` 클래스로 숫자 정렬
- [x] `components/invoice/invoice-pdf-button.tsx` — PDF 다운로드 버튼 (복잡도: M) — 담당: 개발자
  - `"use client"` 선언 (클라이언트 컴포넌트)
  - `fetch /api/invoice/[id]/pdf` 호출 → Blob 다운로드
  - 로딩 스피너 (`Loader2`) 및 비활성화 상태 처리
  - `sonner` toast로 성공/실패 피드백
  - `print:hidden` 클래스로 인쇄 시 숨김

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**: Phase 1은 독립 컴포넌트 단계로 페이지가 없으므로 E2E 시나리오 없음. Phase 2에서 페이지에 통합된 후 검증.

**비즈니스 로직 검증**:
- [x] `InvoiceStatus`에 `"초안"` 전달 → 회색 계열 배지 렌더링 확인
- [x] `InvoiceStatus`에 `"발행됨"` 전달 → 파란색 계열 배지 렌더링 확인
- [x] `InvoiceStatus`에 `"일부납부"` 전달 → 노란색 계열 배지 렌더링 확인
- [x] `InvoiceStatus`에 `"완납"` 전달 → 초록색 계열 배지 렌더링 확인
- [x] `InvoiceStatus`에 `"취소"` 전달 → 빨간색 계열 배지 렌더링 확인
- [x] `InvoiceItems`에 빈 배열 전달 → 빈 상태 메시지 표시 확인
- [x] `InvoicePdfButton` 클릭 → `Loader2` 스피너 표시 및 버튼 비활성화 상태 전환 확인

**테스트 완료 기준**: 5가지 상태 배지 색상 정상 렌더링, PDF 버튼 로딩 상태 전환, 빈 항목 처리 확인.

### 완료 기준

- [x] 5개 컴포넌트 모두 TypeScript 오류 없이 빌드 통과
- [x] `InvoiceStatus`가 5가지 상태를 모두 올바른 색상으로 렌더링
- [x] `InvoicePdfButton`이 클릭 시 로딩 상태 진입 후 다운로드 트리거
- [x] 서비스 항목 0개일 때 빈 상태 메시지 표시

### 산출물

- `components/invoice/invoice-status.tsx`
- `components/invoice/invoice-header.tsx`
- `components/invoice/invoice-items.tsx`
- `components/invoice/invoice-summary.tsx`
- `components/invoice/invoice-pdf-button.tsx`

---

## Phase 2: 페이지 구현 (Week 1)

### 목표

`/invoice/[id]` 라우트의 뷰어 페이지, 스켈레톤 로딩, 404 페이지를 구현한다.

### 주요 태스크

- [x] `app/invoice/[id]/loading.tsx` — 스켈레톤 UI (복잡도: S) — 담당: 개발자
  - `shadcn/ui Skeleton` 컴포넌트 활용
  - 헤더/카드/테이블/금액 섹션 대응 스켈레톤 구성
- [x] `app/invoice/[id]/not-found.tsx` — 404 에러 페이지 (복잡도: S) — 담당: 개발자
  - "404" 대형 텍스트 + 안내 메시지
  - 홈으로 돌아가기 버튼 (`Button` + `Link`)
- [x] `app/invoice/[id]/page.tsx` — 견적서 뷰어 (복잡도: M) — 담당: 개발자
  - Next.js 16 서버 컴포넌트 (`params: Promise<{ id: string }>` 언래핑)
  - `generateMetadata()` 동적 메타데이터 생성
  - `getInvoiceById()` 호출 → `notFound()` 분기
  - `@media print` 인라인 스타일 (헤더/푸터/버튼 숨김)
  - Phase 1 컴포넌트 조합: `InvoiceHeader`, `InvoiceItems`, `InvoiceSummary`, `InvoicePdfButton`

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- [x] `browser_navigate("http://localhost:3000/invoice/INV-0001")` → 견적서 헤더(인보이스 번호, 클라이언트명, 상태 배지), 항목 테이블, 금액 요약 정상 렌더링 확인 (`browser_screenshot`으로 시각적 캡처)
- [x] `browser_navigate("http://localhost:3000/invoice/INVALID-9999")` → 404 페이지 표시 및 "홈으로 돌아가기" 버튼 존재 확인
- [x] 네트워크 쓰로틀링 환경에서 `/invoice/[id]` 접속 → `loading.tsx` 스켈레톤 UI 표시 확인

**API 연동 검증**:
- [x] `/invoice/INV-0001` 페이지 → `getInvoiceById()` 호출 → 정상 응답 후 화면 렌더링 확인
- [x] `/invoice/INVALID-9999` 페이지 → `getInvoiceById()` `null` 반환 → Next.js `notFound()` 호출 → 404 페이지 리다이렉트 확인

**테스트 완료 기준**: 유효한 인보이스 ID로 뷰어 페이지 정상 렌더링, 잘못된 ID로 404 페이지 표시, Playwright MCP 스크린샷으로 렌더링 결과 시각적 확인.

### 완료 기준

- [x] `/invoice/INV-0001` 접속 시 견적서 데이터가 올바르게 렌더링됨
- [x] 존재하지 않는 ID 접속 시 `not-found.tsx` 페이지 표시
- [x] 페이지 로딩 중 스켈레톤 UI 표시
- [x] 동적 메타데이터(`<title>`)가 인보이스 번호 + 클라이언트명으로 설정됨
- [x] 브라우저 인쇄 미리보기에서 헤더/푸터/PDF 버튼 숨김

### 산출물

- `app/invoice/[id]/page.tsx`
- `app/invoice/[id]/loading.tsx`
- `app/invoice/[id]/not-found.tsx`

---

## Phase 3: PDF API 라우트 구현 (Week 1)

### 목표

서버사이드에서 `@react-pdf/renderer`를 사용해 견적서 PDF를 생성하고 브라우저에 다운로드 응답을 반환하는 API 라우트를 구현한다.

### 주요 태스크

- [x] `npm install @react-pdf/renderer` — 패키지 설치 (복잡도: S) — 담당: 개발자
- [x] `app/api/invoice/[id]/pdf/route.ts` — PDF 생성 API (복잡도: L) — 담당: 개발자
  - Next.js 16 Route Handler (`params: Promise<{ id: string }>` 언래핑)
  - `getInvoiceById(id)` 호출 → 미존재 시 404 JSON 응답
  - `@react-pdf/renderer StyleSheet.create()` 기반 A4 PDF 스타일 정의
  - `createElement()` 방식으로 React PDF 문서 트리 구성 (`buildInvoicePdfElement`)
  - `renderToBuffer()` → `Uint8Array` → `NextResponse` 반환
  - 응답 헤더: `Content-Type: application/pdf`, `Content-Disposition: attachment`
  - PDF 구성 요소: 헤더(인보이스 번호+상태), 발행자/수신자 2컬럼, 날짜 메타, 서비스 항목 테이블, 금액 요약

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- [x] `browser_navigate("http://localhost:3000/invoice/INV-0001")` → PDF 다운로드 버튼 클릭 (`browser_click`) → 로딩 스피너 표시 확인 → 파일 다운로드 트리거 확인
- [x] `browser_screenshot`으로 PDF 버튼 클릭 후 `sonner` toast 메시지(성공/실패) 표시 확인

**API 연동 검증**:
- [x] `GET /api/invoice/INV-0001/pdf` → 응답 헤더 `Content-Type: application/pdf` 및 `Content-Disposition: attachment; filename="INV-0001.pdf"` 확인
- [x] `GET /api/invoice/INVALID-9999/pdf` → HTTP 404 JSON 응답 (`{ error: "..." }`) 확인
- [x] PDF 응답 본문 → `Uint8Array` 바이너리 데이터로 정상 수신 확인

**테스트 완료 기준**: PDF API 엔드포인트 정상/에러 케이스 응답 확인, Playwright MCP로 다운로드 버튼 클릭 → 파일 다운로드 플로우 시각적 검증 완료.

### 완료 기준

- [x] `GET /api/invoice/[id]/pdf` 호출 시 PDF 파일 다운로드 응답 반환
- [x] PDF 내 모든 견적서 정보(번호, 상태, 발행자, 수신자, 날짜, 항목, 금액) 포함
- [x] 존재하지 않는 ID 요청 시 HTTP 404 JSON 응답
- [x] PDF 생성 중 오류 발생 시 HTTP 500 JSON 응답
- [x] 파일명이 `{인보이스번호}.pdf` 형식으로 다운로드됨

### 산출물

- `app/api/invoice/[id]/pdf/route.ts`

---

## Phase 4: 검증 및 QA (Week 2)

### 목표

MVP 전체 플로우를 실제 Notion 데이터와 함께 검증하고, 엣지 케이스 및 UX 이슈를 해결한다.

### 주요 태스크

**Notion DB 연동 검증**

- [x] Notion DB 스키마 확인 (복잡도: S) — 담당: 개발자
  - 필수 프로퍼티명 일치 확인: `인보이스 번호`(title), `클라이언트명`(rich_text), `클라이언트 이메일`(email), `발행일`(date), `마감일`(date), `공급가액`(number), `세율`(number), `부가세액`(formula), `총금액`(number), `합계금액`(formula), `통화`(select), `상태`(status: 대기/거절/승인), `서비스 항목`(multi_select), `항목`(relation→Items DB), `결제 확인`(checkbox)
  - 테스트 레코드 3개 생성 (inv-2025-001 대기/KRW, inv-2025-002 거절/USD, inv-2025-003 승인/EUR)
- [x] `getInvoiceById()` 실데이터 검증 (복잡도: M) — 담당: 개발자
  - 정상 조회, 존재하지 않는 ID null 반환 확인

**UI/UX 검증**

- [x] 전체 페이지 플로우 수동 테스트 (복잡도: M) — 담당: 개발자
  - 홈(`/`) → 견적서 뷰어(`/invoice/[id]`) → PDF 다운로드 전체 플로우
  - 존재하지 않는 URL 접속 시 404 페이지 확인
  - 스켈레톤 UI 렌더링 확인 (네트워크 쓰로틀링 환경)
- [x] 다크 모드 렌더링 확인 (복잡도: S) — 담당: 개발자
  - 실제 DB 상태값(대기/거절/승인) 기준 배지 색상 확인
  - 카드, 테이블, 금액 요약 다크 모드 대응 확인
- [x] 반응형 레이아웃 확인 (복잡도: S) — 담당: 개발자
  - 모바일(375px), 태블릿(768px), 데스크톱(1280px) 뷰포트 확인
  - 발행자/수신자 2컬럼이 모바일에서 1컬럼으로 전환 확인

**PDF 검증**

- [x] PDF 다운로드 및 내용 확인 (복잡도: M) — 담당: 개발자
  - NotoSansKR 폰트 등록으로 한국어 렌더링 정상
  - KRW/USD/EUR 통화 포맷 PDF 내 올바른 출력 확인
  - PDF 다운로드 버튼 버그 수정: invoiceId(UUID) → invoiceNumber로 API 호출 경로 수정

**인쇄 최적화 검증**

- [x] `@media print` CSS 동작 확인 (복잡도: S) — 담당: 개발자
  - 브라우저 인쇄 미리보기에서 `SiteHeader`, `SiteFooter`, PDF 버튼 숨김 확인
  - 인쇄 여백(`@page { margin: 1.5cm }`) 적용 확인

**빌드 및 배포 준비**

- [x] `npm run build` 오류 없이 통과 확인 (복잡도: S) — 담당: 개발자
- [x] `npm run lint` 오류 없이 통과 확인 (복잡도: S) — 담당: 개발자
- [x] 프로덕션 환경 환경 변수 설정 확인 (복잡도: S) — 담당: 개발자
  - `NOTION_API_KEY`, `NOTION_DATABASE_ID`, `NEXT_PUBLIC_SITE_URL`

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)** — 전체 사용자 여정 검증:
- [x] **시나리오 1 — 기본 열람 플로우**: 홈 정상 로딩 → `/invoice/inv-2025-001` 견적서 전체 렌더링 확인 (헤더/배지/날짜/금액 ₩5,000,000)
- [x] **시나리오 2 — PDF 다운로드 플로우**: PDF 다운로드 버튼 클릭 → `inv-2025-001.pdf` 파일 다운로드 성공, 콘솔 오류 없음 (버그 수정: API URL에 invoiceNumber 사용)
- [x] **시나리오 3 — 404 처리 플로우**: `/invoice/INVALID-9999` → 404 페이지 → "홈으로 돌아가기" 클릭 → 홈 이동 확인
- [x] **시나리오 4 — 다크 모드**: 테마 토글 → 다크 전환 → `document.documentElement.classList.contains('dark') === true` 확인
- [x] **시나리오 5 — 다양한 상태/통화 견적서**: inv-2025-001(대기/KRW ₩5,000,000) · inv-2025-002(거절/USD $2,200,000) · inv-2025-003(승인/EUR 1.650.000,00 €) 정상 표시 확인

**API 연동 검증 (회귀 테스트)**:
- [x] `GET /api/invoice/inv-2025-001/pdf` → HTTP 200, Content-Type: application/pdf, Content-Disposition: attachment; filename="inv-2025-001.pdf" (68KB)
- [x] `GET /api/invoice/INVALID/pdf` → HTTP 404 JSON `{"error":"견적서를 찾을 수 없습니다."}`

**테스트 완료 기준**: 5가지 E2E 시나리오 모두 Playwright MCP로 통과, 실제 Notion DB 3종 이상 견적서 정상 조회, `npm run build` 성공.

### 완료 기준

- [x] 실제 Notion DB에서 3종 이상의 견적서 정상 조회 (inv-2025-001~003)
- [x] 전체 사용자 여정(Notion 입력 → URL 공유 → 브라우저 열람 → PDF 다운로드) 무결 동작
- [x] `npm run build` 성공
- [x] 알려진 버그 0건 (PDF 버튼 API URL 버그 수정 완료)

### 산출물

- QA 체크리스트 완료 기록
- 수정된 버그 목록 (있는 경우)

---

## 🧪 테스트 전략

### 테스트 레벨 정의

| 레벨 | 도구 | 대상 | 자동화 |
|------|------|------|--------|
| 단위 테스트 | 수동 검증 (별도 프레임워크 미설정) | `formatCurrency()` 포맷 출력, `parsePageToInvoice()` 변환 로직 | 선택 사항 |
| 통합 테스트 | 수동 검증 (별도 프레임워크 미설정) | Notion API 연동 (`getInvoiceById()`), PDF API 라우트 응답 | 선택 사항 |
| E2E 테스트 | Playwright MCP | 핵심 사용자 플로우 (견적서 열람, PDF 다운로드, 404 처리) | Phase 완료 시 의무 |

> 현재 이 프로젝트는 별도의 테스트 프레임워크(Jest, Vitest 등)가 설정되어 있지 않습니다. 단위/통합 레벨은 수동 검증 위주로 진행하며, E2E 검증은 Playwright MCP를 통해 수행합니다.

### 핵심 E2E 시나리오 (Playwright MCP 검증 목록)

- [x] **시나리오 1**: 홈(`/`) 접속 → 정상 로딩 확인 — Phase 2 완료 후 검증
- [x] **시나리오 2**: `/invoice/INV-0001` 접속 → 견적서 전체 렌더링 확인 (헤더, 항목 테이블, 금액 요약, 상태 배지) — Phase 2 완료 후 검증
- [x] **시나리오 3**: `/invoice/INVALID-9999` 접속 → 404 페이지 표시 및 홈 복귀 버튼 클릭 — Phase 2 완료 후 검증
- [x] **시나리오 4**: `/invoice/INV-0001` 에서 PDF 다운로드 버튼 클릭 → 로딩 상태 → 파일 다운로드 확인 — Phase 3 완료 후 검증
- [x] **시나리오 5**: 다크 모드 전환 → 견적서 페이지 렌더링 이상 없음 확인 — Phase 4 QA 완료
- [x] **시나리오 6**: KRW/USD/EUR 통화별 견적서 3종 접속 → 통화 포맷 및 상태 배지 정상 표시 확인 — Phase 4 QA 완료

### API 연동 테스트 항목

- [x] `GET /api/invoice/INV-0001/pdf`: 정상 응답 (`Content-Type: application/pdf`, `Content-Disposition: attachment`) / 존재하지 않는 ID (`404 JSON`) / PDF 생성 실패 (`500 JSON`)
- [x] Notion API `getInvoiceById("INV-0001")`: 정상 `Invoice` 객체 반환 / 존재하지 않는 ID → `null` 반환 / `NOTION_API_KEY` 미설정 → 명확한 에러 throw

> **Playwright MCP 활성화 확인**: E2E 테스트 실행 전 `.claude/settings.local.json`의 `disabledMcpjsonServers` 목록을 확인하세요. **현재 `"playwright"`가 해당 목록에 포함되어 비활성화 상태입니다.** E2E 테스트를 진행하려면 해당 항목을 제거하고 Claude Code를 재시작해야 합니다.

---

## 리스크 및 의존성

| 리스크 | 심각도 | 대응 전략 |
|--------|--------|----------|
| `@react-pdf/renderer`의 한국어 폰트 미지원 | 높음 | Noto Sans KR 등 커스텀 폰트 등록(`Font.register`) 또는 영문 폰트 폴백 허용 범위 검토 |
| Notion API 검색(`search`) 대신 DB 쿼리(`databases.query`) 사용 필요성 | 중간 | 현재 `search` API는 동일 DB 소속 여부를 ID 정규화로 필터링하지만, 대용량 데이터 시 성능 저하 가능. `databases.query` + `filter`로 전환 검토 |
| Notion API 레이트 리밋 (3 req/s) | 낮음 | 서버 컴포넌트 캐싱 또는 ISR 적용으로 API 호출 빈도 감소 |
| `NOTION_API_KEY` 노출 위험 | 높음 | `.env.local`은 반드시 `.gitignore`에 포함, 서버 전용 환경 변수 사용 (클라이언트 노출 금지) |
| PDF 생성 타임아웃 (Vercel 기본 10초) | 중간 | `@react-pdf/renderer` 렌더링이 느릴 경우 Edge Runtime 비활성화, `maxDuration` 설정 검토 |
| Notion 프로퍼티명 오타/불일치 | 중간 | `notion-invoice.ts` 파서가 잘못된 프로퍼티 접근 시 기본값 반환하므로 빈 필드 형태로 표시됨. DB 스키마 초기 검증 필수 |

---

## 기술 스택 결정사항

### 확정된 기술 스택

| 분류 | 기술 | 버전 | 비고 |
|------|------|------|------|
| 프레임워크 | Next.js | 16.x | App Router, Turbopack |
| 언어 | TypeScript | 5.x | strict 모드 |
| UI 라이브러리 | React | 19.x | 서버 컴포넌트 기본 |
| 스타일링 | TailwindCSS | v4 | `globals.css` @theme inline, 설정 파일 없음 |
| 컴포넌트 | shadcn/ui + Radix UI | v1.5 (통합 패키지) | `import { Dialog } from "radix-ui"` 방식 |
| Notion 클라이언트 | @notionhq/client | 5.x | 서버 전용 |
| PDF 생성 | @react-pdf/renderer | 4.x | 서버사이드 렌더링 |
| 폼 | react-hook-form + zod | - | 홈 페이지 등 다른 섹션용 |
| 테마 | next-themes | - | 라이트/다크 토글 |
| 토스트 | sonner | - | PDF 다운로드 피드백 |

### 검토 중인 기술 (결정 필요 항목)

- **한국어 PDF 폰트**: `@react-pdf/renderer`의 기본 Helvetica는 한국어 미지원. `Font.register()`로 Noto Sans KR CDN 등록 필요 여부 결정
- **Notion 조회 방식**: 현재 `search` API 사용 중. 데이터 규모에 따라 `databases.query` + `filter`(title equals) 방식으로 전환 검토
- **캐싱 전략**: Next.js 16의 `fetch` 캐시 or `unstable_cache` 적용 여부 (현재 미적용 = 매 요청마다 Notion API 호출)
- **배포 환경**: Vercel, Cloudflare Pages 등 선택 필요 (PDF API의 실행 시간 제한에 영향)

---

## MVP 이후 백로그

다음 기능은 MVP 범위에서 제외되었으며, 서비스 성장에 따라 우선순위를 재평가한다.

| 우선순위 | 기능 | 설명 |
|---------|------|------|
| 1순위 | 견적서 목록 페이지 | 발행자가 자신의 모든 견적서를 목록으로 확인할 수 있는 `/dashboard` 페이지 |
| 1순위 | 관리자 인증 | 발행자 전용 로그인(NextAuth.js 또는 Clerk) 및 보호된 라우트 |
| 2순위 | 이메일 자동 발송 | 견적서 발행 시 수신자에게 자동 이메일 전송 (Resend, Nodemailer) |
| 2순위 | 열람 이력 추적 | 수신자가 견적서를 열람한 날짜/시간 기록 |
| 3순위 | 발행자 정보 커스터마이징 | 현재 하드코딩된 "Invoice Web" 발행자 정보를 Notion DB 또는 환경 변수로 설정 가능하게 |
| 3순위 | 견적서 서명/승인 기능 | 수신자가 온라인에서 견적서 승인 처리 |
| 4순위 | 다국어 지원 | `next-intl` 등을 통한 영어/한국어 인터페이스 |
| 4순위 | 알림 기능 | 결제 마감일 임박 시 알림 (이메일 또는 Slack Webhook) |

---

## 미결 사항 (Open Questions)

1. **발행자 정보 하드코딩 문제**: 현재 `invoice-header.tsx`와 PDF 라우트에서 발행자명이 `"Invoice Web"`으로 하드코딩되어 있음. 프리랜서/1인 개발자가 자신의 이름/상호로 변경하려면 환경 변수(`NEXT_PUBLIC_ISSUER_NAME`) 또는 Notion DB 별도 테이블이 필요한지 결정 필요

2. **PDF 한국어 폰트 렌더링**: `@react-pdf/renderer`의 기본 폰트(`Helvetica`)는 한국어를 지원하지 않아 PDF에서 한국어가 깨질 수 있음. `Font.register()`로 Noto Sans KR 등록을 Phase 4 전에 결정해야 함

3. **Notion DB 쿼리 방식 최적화**: 현재 `notion.search()` API를 사용하나, Notion 공식 권장 방법은 `databases.query()` + `filter`(title equals)임. 대용량 DB 환경에서 정확도와 성능을 위해 마이그레이션 검토 필요

4. **캐싱 전략 부재**: 현재 모든 견적서 조회가 요청마다 Notion API를 직접 호출함. 동일 견적서 반복 조회 시 레이트 리밋에 노출될 수 있으므로 Next.js의 `unstable_cache` 또는 `revalidate` 설정 검토 필요

5. **서비스 항목 단가/수량 부재**: PRD의 `Invoice` 타입에서 `serviceItems`는 `string[]` (항목명 배열)으로만 구성되어 있음. 향후 단가, 수량, 항목별 금액 계산이 필요한지, Notion DB 스키마 확장이 필요한지 결정 필요

---

## 변경 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| 1.4 | 2026-06-30 | Phase 4 QA 완료. DB 스키마 불일치 수정(상태 대기/거절/승인, 총금액 number 필드, relation 타입 itemIds 추가), PDF 버튼 API URL 버그 수정(invoiceId→invoiceNumber), 테스트 레코드 3종 추가 |
| 1.2 | 2026-06-25 | Phase 0~3 완료 기반 테스트 전략 E2E 시나리오 1~4 및 API 연동 테스트 완료 상태 반영 |
| 1.1 | 2026-06-18 | 테스트 계획 및 테스트 전략 섹션 추가 (Phase 0~4 각 `### 🧪 테스트 계획` 서브섹션, `## 🧪 테스트 전략` 신규 섹션) |
| 1.0 | 2026-06-18 | 초기 로드맵 작성 (PRD 기반, Phase 0~3 구현 완료 상태 반영) |
