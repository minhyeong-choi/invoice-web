# Invoice Web 고도화 개발 로드맵

> 마지막 업데이트: 2026-07-06 | 버전: 2.2

---

## 개요

**제품 비전**: 프리랜서/1인 개발자가 Notion DB에 입력한 견적서를 고객에게 URL 하나로 즉시 공유하고, 발행자 본인은 웹 대시보드에서 모든 견적서를 관리할 수 있는 경량 인보이스 플랫폼

**이 로드맵의 전제**: MVP(Phase 0~4, v1.4)는 완전히 구현 및 QA 완료되었습니다. 이 문서는 MVP 이후 고도화 단계를 다룹니다.

**고도화 핵심 목표**

1. 발행자(관리자)가 웹 대시보드에서 전체 견적서 목록을 확인하고 클라이언트 공유 링크를 원클릭으로 복사할 수 있다
2. 견적서 뷰어 및 관리자 대시보드에서 다크/라이트 모드를 자유롭게 전환할 수 있다
3. MVP에서 식별된 기술 부채(발행자 정보 하드코딩, 한국어 PDF 폰트, Notion 쿼리 방식, 캐싱, 서비스 항목 단가) 5가지를 해소한다

**타겟 사용자**

- 발행자: 프리랜서, 1인 개발자 (관리자 대시보드 신규 사용자)
- 수신자: 고객사 담당자 (기존 MVP 사용자, 뷰어 개선 체감)

---

## 성공 지표

| 지표 | 목표 | 측정 방법 |
|------|------|----------|
| 관리자 목록 로딩 시간 | 2초 이내 (최대 50건 기준) | Playwright MCP 성능 측정 |
| 링크 복사 성공률 | 100% (Clipboard API 지원 환경) | E2E 테스트 검증 |
| 다크 모드 렌더링 오류 | 0건 | 스크린샷 비교 |
| PDF 한국어 폰트 깨짐 | 0건 | PDF 실물 확인 |
| Notion API 호출 중복 제거 | 동일 견적서 10분 내 재조회 시 캐시 히트 | 서버 로그 확인 |

---

## 전체 타임라인

| 단계 | 내용 | 기간 | 상태 |
|------|------|------|------|
| Phase 1 | 관리자 레이아웃 & 견적서 목록 페이지 (F010~F013) | Week 1~2 | 완료 |
| Phase 2 | 클라이언트 링크 복사 기능 (F014~F015) | Week 3 | 완료 |
| Phase 3 | 다크/라이트 모드 토글 개선 (F016) | Week 3 | 완료 |
| Phase 4 | 미결 사항 해소 — 기술 부채 5종 (F017~F021) | Week 4~5 | 예정 |
| Phase 5 | 통합 검증 및 QA | Week 6 | 예정 |

> Phase 2와 Phase 3은 독립적이므로 동일 주차에 병렬 진행 가능합니다.

---

## Phase 1: 관리자 레이아웃 & 견적서 목록 페이지 (Week 1~2)

### 목표

발행자가 `/admin/invoices` 경로에서 Notion DB의 전체 견적서 목록을 페이지네이션으로 조회하고, 각 항목의 주요 정보(상태, 클라이언트명, 금액, 날짜)를 테이블 형태로 확인할 수 있는 관리자 전용 레이아웃을 구성한다.

### 주요 태스크

- [x] `lib/notion-invoice-list.ts` — 견적서 목록 조회 함수 구현 (복잡도: L) — 담당: 개발자
  - `databases.query` 방식으로 Notion DB 전체 조회 (기존 `search` 방식과 별도 파일로 분리)
  - 함수: `getInvoiceList({ cursor?: string; pageSize?: number }): Promise<InvoiceListResult>`
  - `InvoiceListResult`: `{ items: InvoiceListItem[]; nextCursor: string | null; hasMore: boolean }`
  - `InvoiceListItem` 타입: `id`, `invoiceNumber`, `clientName`, `totalAmount`, `currency`, `status`, `issueDate`, `dueDate`
  - 정렬: `issueDate` 내림차순 (최신 발행 순)
  - Notion API `start_cursor` 기반 커서 페이지네이션 구현
- [x] `app/admin/layout.tsx` — 관리자 전용 레이아웃 (복잡도: M) — 담당: 개발자
  - 기존 `app/layout.tsx`의 `SiteHeader`, `SiteFooter` 제거 (관리자 전용 UI)
  - `components/admin/admin-sidebar.tsx` 포함
  - 사이드바 + 메인 콘텐츠 2컬럼 레이아웃 (데스크톱: 사이드바 고정, 모바일: 접히는 Sheet)
  - 라이트/다크 모드 대응 (`ThemeProvider` 포함)
- [x] `app/admin/page.tsx` — 관리자 대시보드 홈 (복잡도: S) — 담당: 개발자
  - `/admin/invoices`로 즉시 리다이렉트 (`redirect("/admin/invoices")`)
- [x] `app/admin/invoices/page.tsx` — 견적서 목록 서버 컴포넌트 (복잡도: M) — 담당: 개발자
  - `searchParams`에서 `cursor` 파라미터 읽어 페이지네이션 처리
  - `getInvoiceList()` 호출 → `InvoiceListTable` 클라이언트 컴포넌트에 데이터 전달
  - `generateMetadata()`: `title: "견적서 목록 | Invoice Web"`
- [x] `app/admin/invoices/loading.tsx` — 목록 로딩 스켈레톤 UI (복잡도: S) — 담당: 개발자
  - `shadcn/ui Skeleton` 기반 테이블 행 스켈레톤 (5~10행)
- [x] `components/admin/admin-sidebar.tsx` — 관리자 사이드바 (복잡도: M) — 담당: 개발자
  - 서비스 로고 + 내비게이션 링크: "견적서 목록" (`/admin/invoices`)
  - 모바일에서 `Sheet` 컴포넌트로 오버레이 처리 (`components/ui/sheet.tsx` 활용)
  - 현재 경로에 따른 활성 링크 강조 (`usePathname`)
- [x] `components/admin/invoice-list-table.tsx` — 견적서 목록 테이블 (복잡도: M) — 담당: 개발자
  - `"use client"` 선언
  - `shadcn/ui Table` 컴포넌트 활용
  - 컬럼: 인보이스 번호 / 클라이언트명 / 상태 배지 / 합계금액 / 발행일 / 마감일 / 액션(링크 복사, 상세 보기)
  - 행 클릭 시 `/invoice/[invoiceNumber]` 새 탭 열기
  - 빈 목록 시 Empty State UI ("등록된 견적서가 없습니다")

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- `/admin/invoices` 접속 → 견적서 목록 테이블 정상 렌더링 확인 (인보이스 번호, 클라이언트명, 상태 배지, 금액 표시)
- 목록에서 특정 행 클릭 → `/invoice/[invoiceNumber]` 신규 탭으로 이동 확인
- 빈 Notion DB 환경에서 목록 접속 → "등록된 견적서가 없습니다" Empty State 표시 확인
- 모바일 뷰포트(375px)에서 `/admin/invoices` 접속 → 사이드바 Sheet 전환 및 테이블 스크롤 동작 확인

**API 연동 검증**:
- `getInvoiceList({ pageSize: 10 })`: Notion DB에서 최신 10건 조회 → 올바른 `InvoiceListItem[]` 반환 확인
- `getInvoiceList({ cursor: "[유효한 커서값]" })`: 다음 페이지 데이터 반환 + `hasMore` 플래그 확인
- Notion DB가 비어 있을 때 `getInvoiceList()`: `{ items: [], nextCursor: null, hasMore: false }` 반환 확인
- `NOTION_DATABASE_ID` 미설정 시: 명확한 에러 메시지 throw 확인

**비즈니스 로직 검증**:
- `InvoiceListItem`의 `totalAmount`가 `currency`에 따라 올바른 포맷으로 테이블에 표시되는지 확인 (KRW/USD/EUR 3종)
- 정렬 기준: 발행일 내림차순이 실제 목록에 반영되는지 확인

**테스트 완료 기준**: `/admin/invoices` 페이지에서 실제 Notion DB 데이터가 테이블로 정상 표시되고, 모바일/데스크톱 레이아웃 모두 Playwright MCP 스크린샷으로 시각적 확인 완료.

### 완료 기준

- [x] `/admin/invoices` 접속 시 Notion DB의 견적서 목록이 테이블로 정상 렌더링됨
- [ ] 페이지네이션: "다음 페이지" 버튼 클릭 시 다음 10건 조회 동작
- [ ] 빈 목록 시 Empty State UI 표시
- [x] 모바일(375px)에서 사이드바 Sheet 전환 및 테이블 수평 스크롤 정상 동작
- [x] `npm run build` 및 `npm run lint` 오류 없이 통과

### 산출물

- `lib/notion-invoice-list.ts`
- `app/admin/layout.tsx`
- `app/admin/page.tsx`
- `app/admin/invoices/page.tsx`
- `app/admin/invoices/loading.tsx`
- `components/admin/admin-sidebar.tsx`
- `components/admin/invoice-list-table.tsx`

---

## Phase 2: 클라이언트 링크 복사 기능 (Week 3)

### 목표

관리자 견적서 목록의 각 행에서 "링크 복사" 버튼 클릭 시 해당 견적서의 공개 URL(`/invoice/[invoiceNumber]`)을 클립보드에 복사하고 `sonner` toast로 성공/실패 피드백을 제공한다.

### 주요 태스크

- [x] `components/admin/copy-link-button.tsx` — 링크 복사 버튼 (복잡도: S) — 담당: 개발자
  - `"use client"` 선언
  - props: `invoiceNumber: string`
  - `navigator.clipboard.writeText()` 사용
  - 복사 URL: `${process.env.NEXT_PUBLIC_SITE_URL}/invoice/${invoiceNumber}`
  - 아이콘: `lucide-react`의 `Copy` 아이콘 (복사 전) → `Check` 아이콘 (복사 후 2초간)
  - `shadcn/ui Button` 컴포넌트 (`variant="ghost"`, `size="icon"`)
  - Clipboard API 미지원 환경 폴백: `document.execCommand("copy")` 처리
- [x] `components/admin/invoice-list-table.tsx` 수정 — 복사 버튼 통합 (복잡도: S) — 담당: 개발자
  - 액션 컬럼에 `CopyLinkButton` 컴포넌트 추가
  - `shadcn/ui Tooltip` 으로 버튼 호버 시 "클립보드에 복사" 툴팁 표시

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- `/admin/invoices` 접속 → 첫 번째 행의 "링크 복사" 버튼 클릭 → 클립보드 내용이 `https://.../invoice/[invoiceNumber]` 형식인지 확인 (`browser_evaluate`로 클립보드 내용 읽기)
- 복사 버튼 클릭 후: `Check` 아이콘으로 전환 확인 → 2초 후 `Copy` 아이콘 복귀 확인
- `sonner` toast 성공 메시지("링크가 복사되었습니다") 표시 확인 (`browser_screenshot`)
- `NEXT_PUBLIC_SITE_URL`이 설정된 경우: 복사된 URL이 올바른 도메인을 포함하는지 확인

**API 연동 검증**: 별도 API 호출 없음 (클라이언트 Clipboard API 직접 사용).

**비즈니스 로직 검증**:
- `NEXT_PUBLIC_SITE_URL`이 `http://localhost:3000`으로 설정된 경우: 복사 URL이 `http://localhost:3000/invoice/INV-XXXX` 형식 확인
- `NEXT_PUBLIC_SITE_URL`이 미설정된 경우: 폴백 URL(`http://localhost:3000/invoice/INV-XXXX`) 처리 확인

**테스트 완료 기준**: 목록 테이블에서 링크 복사 버튼 클릭 → 올바른 URL이 클립보드에 복사되고 toast 피드백 표시 — Playwright MCP로 전체 플로우 확인 완료.

### 완료 기준

- [x] 목록 각 행의 "링크 복사" 버튼 클릭 시 올바른 `/invoice/[invoiceNumber]` URL이 클립보드에 복사됨
- [x] 복사 성공 시 `sonner` toast 메시지 표시
- [x] 복사 후 버튼 아이콘이 `Check`로 2초간 전환 후 원복
- [x] Clipboard API 미지원 환경에서 폴백 처리 정상 동작
- [x] `npm run build` 및 `npm run lint` 오류 없이 통과

### 산출물

- `components/admin/copy-link-button.tsx`
- `components/admin/invoice-list-table.tsx` (수정)

---

## Phase 3: 다크/라이트 모드 토글 개선 (Week 3)

### 목표

이미 설치된 `next-themes`와 `components/theme-toggle.tsx`를 활용하여 견적서 뷰어 페이지(`/invoice/[id]`)와 관리자 대시보드(`/admin`) 양쪽에서 다크/라이트 모드 전환 버튼에 접근할 수 있도록 개선한다.

### 주요 태스크

- [x] `app/invoice/[id]/page.tsx` 검토 — 테마 토글 버튼 배치 (복잡도: S) — 담당: 개발자
  - `SiteHeader`에 이미 `ThemeToggle`이 포함되어 있어 별도 페이지 레벨 배치 불필요 (중복 제거 대상 없음)
  - 기존 `@media print { header, footer, nav { display: none !important } }` 규칙으로 인쇄 시 헤더 전체(테마 토글 포함)가 숨겨짐을 확인 — 별도 수정 불필요
- [x] `components/admin/admin-sidebar.tsx` 수정 — 사이드바에 테마 토글 통합 (복잡도: S) — 담당: 개발자
  - 사이드바 하단 영역에 `ThemeToggle` 컴포넌트 배치
  - 모바일 Sheet 메뉴 내에도 동일하게 접근 가능하도록 배치

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- `/invoice/[invoiceNumber]` 접속 → 페이지 내 테마 토글 버튼 클릭 → 다크 모드 전환 (`document.documentElement.classList.contains('dark')` 확인) → `browser_screenshot`으로 다크 모드 렌더링 캡처
- `/admin/invoices` 접속 → 사이드바 테마 토글 클릭 → 다크 모드 전환 → 테이블 다크 모드 렌더링 확인
- 다크 모드 전환 후 페이지 새로고침 → 테마 유지 여부 확인 (`localStorage` 기반 `next-themes` 동작)
- 브라우저 인쇄 미리보기에서 테마 토글 버튼 숨김 확인

**비즈니스 로직 검증**:
- `InvoiceStatus` 배지(초안/발행됨/일부납부/완납/취소) 5종이 다크 모드에서 가독성 있는 색상으로 렌더링되는지 확인
- 관리자 테이블의 `shadcn/ui Table` 다크 모드 대응 확인

**테스트 완료 기준**: 견적서 뷰어와 관리자 대시보드 양쪽에서 테마 토글 동작 확인 — Playwright MCP 스크린샷으로 라이트/다크 두 모드 렌더링 결과 기록 완료.

### 완료 기준

- [x] `/invoice/[id]` 페이지에서 테마 토글 버튼에 접근 가능하고 전환 동작 (`SiteHeader` 토글, Playwright 검증)
- [x] `/admin/invoices` 사이드바에서 테마 토글 버튼에 접근 가능하고 전환 동작
- [x] 페이지 새로고침 후 선택한 테마 유지 (`next-themes` `localStorage` 퍼시스턴스, Playwright 검증)
- [x] 인쇄 미리보기에서 토글 버튼 숨김 (`header, footer, nav { display: none }` 규칙으로 헤더 전체 숨김)
- [x] 다크 모드에서 모든 컴포넌트 렌더링 이상 없음 (관리자 목록/사이드바 스크린샷 확인, 색상 깨짐 0건)

### 산출물

- `components/admin/admin-sidebar.tsx` (수정)

---

## Phase 4: 미결 사항 해소 — 기술 부채 5종 (Week 4~5)

### 목표

MVP 완료 후 식별된 5가지 미결 사항(Open Questions)을 순서대로 해소하여 서비스 안정성과 사용성을 높인다.

### 주요 태스크

**F017: 발행자 정보 환경변수화**

- [ ] `.env.local`에 발행자 관련 환경 변수 추가 (복잡도: S) — 담당: 개발자
  - `NEXT_PUBLIC_ISSUER_NAME`: 발행자 이름/상호 (예: "홍길동 개발")
  - `NEXT_PUBLIC_ISSUER_EMAIL`: 발행자 이메일
  - `NEXT_PUBLIC_ISSUER_PHONE`: 발행자 연락처 (선택)
- [ ] `components/invoice/invoice-header.tsx` 수정 — 환경 변수 기반 발행자 정보 표시 (복잡도: S) — 담당: 개발자
  - 하드코딩된 `"Invoice Web"` → `process.env.NEXT_PUBLIC_ISSUER_NAME` 대체
  - 미설정 시 `"Invoice Web"` 기본값 폴백
- [ ] `app/api/invoice/[id]/pdf/route.ts` 수정 — PDF 내 발행자 정보 환경 변수 적용 (복잡도: S) — 담당: 개발자

**F018: PDF 한국어 폰트 (Noto Sans KR)**

- [ ] `@react-pdf/renderer` `Font.register()` 적용 (복잡도: M) — 담당: 개발자
  - Noto Sans KR CDN URL로 폰트 등록 (Google Fonts CDN 또는 로컬 파일 `/public/fonts/`)
  - `app/api/invoice/[id]/pdf/route.ts` 최상단에 `Font.register()` 호출
  - 폰트 패밀리: `NotoSansKR` (regular, bold 2종 등록)
  - PDF 스타일시트 `fontFamily: "NotoSansKR"` 적용

**F019: Notion 쿼리 최적화 (databases.query)**

- [ ] `lib/notion-invoice.ts` 리팩토링 — `search` → `databases.query` (복잡도: M) — 담당: 개발자
  - `notion.search()` 제거 → `notion.databases.query()` + `filter` 조건으로 대체
  - filter: `{ property: "인보이스 번호", title: { equals: id } }`
  - 응답 첫 번째 결과를 `parsePageToInvoice()`로 변환 (기존 파서 재사용)
  - 환경 변수 `NOTION_DATABASE_ID` 명시적 사용
  - Phase 1에서 신규 작성한 `notion-invoice-list.ts`와 일관된 방식으로 통일

**F020: 캐싱 전략 (unstable_cache)**

- [ ] `lib/notion-invoice.ts`에 `unstable_cache` 적용 (복잡도: M) — 담당: 개발자
  - Next.js `cache` 함수 또는 `unstable_cache` 래핑
  - 캐시 키: `["invoice", invoiceId]`
  - `revalidate`: 600초 (10분) — 견적서 데이터 변경 빈도 고려
  - `tags`: `["invoice", invoiceId]` (향후 on-demand revalidation 대비)
- [ ] `lib/notion-invoice-list.ts`에 `unstable_cache` 적용 (복잡도: S) — 담당: 개발자
  - 캐시 키: `["invoice-list"]`
  - `revalidate`: 300초 (5분) — 목록은 단건보다 더 빈번히 갱신될 수 있음

**F021: 서비스 항목 단가/수량 표시**

- [ ] Notion DB 스키마 확장 방향 결정 및 문서화 (복잡도: M) — 담당: 개발자
  - 옵션 A: 기존 `serviceItems` (multi_select) 유지 + Items 관계형 DB 연결 (현재 `relation` 필드 `항목`이 이미 존재함 — v1.4 DB 스키마 확인)
  - 옵션 B: Notion DB에 단가/수량 Number 필드 추가 (단순하지만 항목이 여러 개일 때 제한)
  - 권장: Items DB relation 방식 (이미 `relation` 필드가 연결되어 있으므로 옵션 A 진행)
- [ ] `lib/notion-invoice.ts` 수정 — Items DB relation 데이터 파싱 추가 (복잡도: L) — 담당: 개발자
  - `Invoice` 타입에 `serviceItemDetails: ServiceItem[]` 필드 추가
  - `ServiceItem` 타입: `{ name: string; description: string; quantity: number; unitPrice: number; amount: number }`
  - Notion relation 필드 `항목`에서 연결된 Items DB 페이지 ID 배열 추출
  - `notion.pages.retrieve(pageId)`로 각 Items 페이지 조회 → `ServiceItem` 파싱
- [ ] `components/invoice/invoice-items.tsx` 수정 — 단가/수량 컬럼 추가 (복잡도: M) — 담당: 개발자
  - `serviceItemDetails`가 있을 경우: 항목명 / 수량 / 단가 / 금액 4컬럼 테이블 표시
  - `serviceItemDetails`가 없고 `serviceItems`(string[])만 있을 경우: 기존 항목명만 표시 (하위 호환성 유지)
  - `formatCurrency()` 로 단가/금액 포맷
- [ ] `app/api/invoice/[id]/pdf/route.ts` 수정 — PDF에 단가/수량 반영 (복잡도: M) — 담당: 개발자
  - PDF 항목 테이블: 항목명 / 수량 / 단가 / 금액 컬럼 추가

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP)**:
- F017: `/invoice/[invoiceNumber]` 접속 → 발행자 정보 영역에 환경 변수 값(`NEXT_PUBLIC_ISSUER_NAME`)이 표시되는지 확인
- F018: PDF 다운로드 후 PDF 열기 → 한국어 텍스트(클라이언트명, 서비스 항목명 등) 깨짐 없이 표시 확인 (`browser_screenshot` + 수동 검토)
- F019: 동일 인보이스 URL 연속 2회 접속 → 두 번째 접속 응답 시간이 첫 번째보다 유의미하게 빠른지 확인 (캐시 효과)
- F020: `/invoice/[invoiceNumber]` 접속 후 Notion DB에서 같은 레코드 수정 → 10분 이내 재접속 시 이전 캐시 데이터 표시 확인 (캐시 TTL 동작)
- F021: Items DB가 연결된 견적서 접속 → 항목 테이블에 항목명/수량/단가/금액 4컬럼 표시 확인

**API 연동 검증**:
- F019 (databases.query): `notion.databases.query({ filter: { property: "인보이스 번호", title: { equals: "INV-0001" } } })` → 올바른 페이지 반환, 존재하지 않는 번호 → 빈 results 배열 반환 확인
- F021 (Items DB): `notion.pages.retrieve(itemPageId)` → `ServiceItem` 필드(name, quantity, unitPrice) 올바르게 파싱 확인
- F021 에러 케이스: Items DB 연결이 없는 견적서(`serviceItemDetails: []`) → 기존 `serviceItems` 표시로 폴백 확인

**비즈니스 로직 검증**:
- F018: 한국어 문자열 포함 PDF 생성 시 `Font.register()` 호출 후 렌더링 실패 없음 확인
- F020: `unstable_cache` 적용 후 동일 인보이스 10회 연속 요청 → Notion API 호출이 1회만 발생하는지 서버 로그 확인
- F021: `ServiceItem.amount = quantity × unitPrice` 계산이 `InvoiceSummary`의 `subtotal`과 일치하는지 확인

**테스트 완료 기준**: 5종 기술 부채 항목 각각 Playwright MCP E2E 시나리오 통과 + API 연동 정상/에러 케이스 검증 완료.

### 완료 기준

- [ ] F017: 발행자 정보가 환경 변수 기반으로 표시되며, 미설정 시 기본값 폴백 동작
- [ ] F018: PDF 다운로드 시 한국어 텍스트 깨짐 없음 (Noto Sans KR 적용)
- [ ] F019: `databases.query` 방식으로 견적서 조회 성공 + 존재하지 않는 번호 처리 정상
- [ ] F020: `unstable_cache` 적용 후 동일 데이터 반복 조회 시 Notion API 재호출 방지 확인
- [ ] F021: Items DB 연결 견적서에서 단가/수량 컬럼 표시, Items DB 미연결 견적서 기존 방식 폴백
- [ ] `npm run build` 및 `npm run lint` 오류 없이 통과

### 산출물

- `.env.local` (수정, Git 제외)
- `components/invoice/invoice-header.tsx` (수정)
- `app/api/invoice/[id]/pdf/route.ts` (수정)
- `lib/notion-invoice.ts` (수정)
- `lib/notion-invoice-list.ts` (수정)
- `components/invoice/invoice-items.tsx` (수정)

---

## Phase 5: 통합 검증 및 QA (Week 6)

### 목표

Phase 1~4에서 구현된 모든 고도화 기능을 실제 Notion DB 데이터와 함께 종합 검증하고, 회귀 버그 및 UX 이슈를 해소한 뒤 프로덕션 배포 준비를 완료한다.

### 주요 태스크

**통합 기능 검증**

- [ ] 전체 사용자 여정 E2E 검증 (복잡도: M) — 담당: 개발자
  - 발행자: `/admin/invoices` → 목록 확인 → 링크 복사 → URL 공유
  - 수신자: 공유된 URL로 `/invoice/[id]` 접속 → 내용 확인 → PDF 다운로드
- [ ] 다크/라이트 모드 회귀 테스트 (복잡도: S) — 담당: 개발자
  - 모든 신규 컴포넌트(admin 레이아웃, 테이블, 복사 버튼)의 다크 모드 렌더링 이상 없음 확인
- [ ] 반응형 레이아웃 검증 (복잡도: S) — 담당: 개발자
  - 모바일(375px): 사이드바 Sheet 전환, 테이블 수평 스크롤
  - 태블릿(768px): 중간 레이아웃 이상 없음
  - 데스크톱(1280px): 2컬럼 레이아웃 정상

**성능 검증**

- [ ] Notion API 캐시 효과 확인 (복잡도: S) — 담당: 개발자
  - 동일 견적서 연속 조회 시 응답 시간 단축 확인 (개발 서버 로그)
- [ ] 목록 페이지 로딩 시간 측정 (복잡도: S) — 담당: 개발자
  - Playwright MCP `browser_navigate` 타이밍으로 2초 이내 목표 달성 확인

**빌드 및 배포 준비**

- [ ] `npm run build` 오류 없이 통과 (복잡도: S) — 담당: 개발자
- [ ] `npm run lint` 오류 없이 통과 (복잡도: S) — 담당: 개발자
- [ ] 신규 환경 변수(`NEXT_PUBLIC_ISSUER_NAME`, `NEXT_PUBLIC_ISSUER_EMAIL`) Vercel 환경 변수 설정 확인 (복잡도: S) — 담당: 개발자

### 🧪 테스트 계획

**E2E 시나리오 (Playwright MCP) — 전체 회귀 테스트**:
- [ ] **시나리오 A — 관리자 전체 플로우**: `/admin/invoices` 목록 렌더링 → 링크 복사 → 새 탭에서 `/invoice/[invoiceNumber]` 정상 접속 확인
- [ ] **시나리오 B — PDF 한국어 다운로드**: `/invoice/[invoiceNumber]` → PDF 다운로드 → 파일 생성 확인 (한국어 깨짐 없음)
- [ ] **시나리오 C — 다크 모드 전체 화면**: 관리자 대시보드 + 견적서 뷰어 양쪽 다크 모드 스크린샷 캡처 — 색상 깨짐 없음 확인
- [ ] **시나리오 D — Items DB 단가/수량 표시**: Items DB 연결 견적서 URL 접속 → 항목 테이블에 단가/수량/금액 컬럼 확인
- [ ] **시나리오 E — 404 및 에러 처리 회귀**: `/invoice/INVALID-9999` → 404 페이지 → 홈 복귀 플로우 이상 없음 확인 (MVP 시나리오 회귀)
- [ ] **시나리오 F — 페이지네이션**: Notion DB에 10건 초과 견적서 존재 시 "다음 페이지" 클릭 → 다음 10건 정상 로딩 확인

**API 연동 회귀 테스트**:
- [ ] `GET /api/invoice/[invoiceNumber]/pdf`: 정상 응답 + 한국어 폰트 적용 확인
- [ ] `getInvoiceList()`: `databases.query` 방식으로 데이터 반환 + 페이지네이션 커서 정상 동작
- [ ] `getInvoiceById()`: `databases.query` 방식으로 단건 조회 + 캐시 적용 확인

**테스트 완료 기준**: 시나리오 A~F 모두 Playwright MCP로 통과, `npm run build` 성공, 신규 기능 및 MVP 기능 전체 회귀 이상 없음 확인.

### 완료 기준

- [ ] 시나리오 A~F 6가지 E2E 시나리오 Playwright MCP 통과
- [ ] 관리자 + 수신자 전체 사용자 여정 무결 동작
- [ ] 다크 모드 렌더링 이상 0건
- [ ] `npm run build` 성공 + 알려진 버그 0건
- [ ] Vercel 프로덕션 환경 변수 설정 완료

### 산출물

- QA 체크리스트 완료 기록
- Playwright MCP 스크린샷 (시나리오별)

---

## 🧪 테스트 전략

### 테스트 레벨 정의

| 레벨 | 도구 | 대상 | 자동화 |
|------|------|------|--------|
| 단위 테스트 | 수동 검증 (별도 프레임워크 미설정) | `formatCurrency()`, `parsePageToInvoice()`, `getInvoiceList()` 파싱 로직 | 선택 사항 |
| 통합 테스트 | 수동 검증 (별도 프레임워크 미설정) | Notion API 연동, PDF API 라우트, 캐시 동작 | 선택 사항 |
| E2E 테스트 | Playwright MCP | 핵심 사용자 플로우 (목록 조회, 링크 복사, 견적서 열람, PDF 다운로드) | Phase 완료 시 의무 |

> 이 프로젝트는 별도의 테스트 프레임워크(Jest, Vitest 등)가 설정되어 있지 않습니다. 단위/통합 레벨은 수동 검증 위주로 진행하며, E2E 검증은 Playwright MCP를 통해 수행합니다.

### 핵심 E2E 시나리오 (Playwright MCP 검증 목록)

**신규 (Phase 1~4)**

- [x] 시나리오 1: `/admin/invoices` 접속 → 견적서 목록 테이블 렌더링 확인 — Phase 1 완료 후 검증
- [x] 시나리오 2: 목록에서 행 클릭 → 신규 탭에서 `/invoice/[invoiceNumber]` 접속 확인 — Phase 1 완료 후 검증
- [x] 시나리오 3: "링크 복사" 버튼 클릭 → 클립보드 URL 형식 확인 + toast 메시지 확인 — Phase 2 완료 후 검증
- [x] 시나리오 4: 견적서 뷰어 + 관리자 대시보드에서 다크 모드 전환 동작 확인 — Phase 3 완료 후 검증
- [ ] 시나리오 5: 발행자 정보 환경 변수 값이 뷰어 페이지와 PDF에 반영되는지 확인 — Phase 4 완료 후 검증
- [ ] 시나리오 6: PDF 다운로드 → 한국어 텍스트 깨짐 없음 확인 — Phase 4 완료 후 검증
- [ ] 시나리오 7: Items DB 연결 견적서에서 단가/수량 컬럼 표시 확인 — Phase 4 완료 후 검증

**회귀 (MVP)**

- [ ] 시나리오 R1: `/invoice/[invoiceNumber]` 접속 → 견적서 전체 렌더링 확인 — Phase 5 회귀 테스트
- [ ] 시나리오 R2: PDF 다운로드 버튼 클릭 → 파일 다운로드 성공 확인 — Phase 5 회귀 테스트
- [ ] 시나리오 R3: `/invoice/INVALID-9999` → 404 페이지 표시 + 홈 복귀 확인 — Phase 5 회귀 테스트

### API 연동 테스트 항목

- [ ] `GET /api/invoice/[invoiceNumber]/pdf`: 정상 응답 (`Content-Type: application/pdf`) / 존재하지 않는 번호 (`404 JSON`) / PDF 생성 실패 (`500 JSON`)
- [ ] `getInvoiceById(invoiceNumber)` (databases.query): 정상 `Invoice` 객체 반환 / 존재하지 않는 번호 → `null` / `NOTION_API_KEY` 미설정 → 에러
- [ ] `getInvoiceList({ pageSize: 10 })`: 최신 10건 반환 + `hasMore` 플래그 / 빈 DB → `{ items: [], nextCursor: null }`
- [ ] `getInvoiceList({ cursor: "[커서값]" })`: 다음 페이지 정상 반환 / 잘못된 커서 → Notion API 에러 처리

> **Playwright MCP 활성화 확인**: E2E 테스트 실행 전 `.claude/settings.local.json`의 `disabledMcpjsonServers` 목록에서 `"playwright"` 항목을 제거하고 Claude Code를 재시작해야 합니다.

---

## 리스크 및 의존성

| 리스크 | 심각도 | 대응 전략 |
|--------|--------|----------|
| Notion API `databases.query` 권한 부재 — Integration이 DB에 연결되지 않은 경우 | 높음 | Notion Integration 설정에서 해당 DB에 "연결" 여부 사전 확인. `search` API는 Integration 권한 범위가 더 넓으므로 폴백 가능 |
| Items DB relation 조회 시 N+1 문제 — 항목이 많을수록 `pages.retrieve` 호출 급증 | 높음 | `Promise.all()`로 병렬 호출 처리. 항목이 20개 이상인 경우 배치 처리 또는 별도 API 라우트 분리 검토 |
| Noto Sans KR CDN 폰트 등록 실패 — `@react-pdf/renderer`에서 외부 URL 폰트 로드 실패 가능성 | 중간 | 폰트 파일을 `/public/fonts/NotoSansKR.ttf`에 로컬 복사하여 상대 경로 등록. CDN 대비 번들 크기 증가 허용 |
| Clipboard API 미지원 환경 (HTTP, 구형 Safari) | 중간 | `document.execCommand("copy")` 폴백 구현. HTTPS 환경에서만 클립보드 API 사용 가능함을 안내 |
| `unstable_cache` API 안정성 — Next.js 16에서 `unstable_cache`는 실험적 API | 중간 | Next.js 16 릴리스 노트에서 `cache` API 안정화 여부 확인 후 적용. 불안정 시 `fetch` 캐싱 또는 `revalidate` 옵션으로 대체 |
| 관리자 라우트 무인증 접근 — `/admin` 경로에 인증 없이 접근 가능 | 중간 | 현재 구현 범위에서는 인증 제외. 추후 `middleware.ts`에 IP 기반 차단 또는 간단한 패스워드 보호 추가 검토. 공개 배포 전 Vercel Preview 비밀번호 보호 옵션 활용 가능 |
| 관리자 목록 페이지 Notion API 레이트 리밋 — 목록 + 단건 조회 동시 발생 시 3 req/s 초과 | 낮음 | `unstable_cache` 적용 후 캐시 히트율 모니터링. 목록 조회는 단건 조회와 별도 캐시 전략 유지 |

---

## 기술 결정사항

### 확정된 기술 스택 (MVP에서 이어받음)

| 분류 | 기술 | 버전 | 비고 |
|------|------|------|------|
| 프레임워크 | Next.js | 16.x | App Router, Turbopack |
| 언어 | TypeScript | 5.x | strict 모드 |
| 스타일링 | TailwindCSS | v4 | `globals.css` @theme inline |
| 컴포넌트 | shadcn/ui + radix-ui | v1.5 통합 패키지 | `import { Sheet, Table } from "radix-ui"` 방식 |
| Notion 클라이언트 | @notionhq/client | 5.x | 서버 전용 |
| PDF 생성 | @react-pdf/renderer | 4.x | 서버사이드 렌더링 |
| 테마 | next-themes | - | 라이트/다크 토글, 이미 설치됨 |
| 토스트 | sonner | - | 링크 복사 피드백에 재사용 |
| 아이콘 | lucide-react | - | Copy, Check, Menu 등 관리자 UI 아이콘 |

### Phase별 주요 기술 결정

**Phase 1**
- Notion 목록 조회: `databases.query` 방식 (기존 `search` 대비 성능 및 정확도 우위)
- 관리자 레이아웃: `app/admin/layout.tsx` 별도 분리 (기존 `app/layout.tsx`의 `SiteHeader`/`SiteFooter` 상속 없음)
- 모바일 사이드바: `shadcn/ui Sheet` 컴포넌트 활용 (별도 라이브러리 없이 기존 컴포넌트 재사용)

**Phase 4**
- PDF 한국어 폰트: 로컬 파일(`/public/fonts/`) 방식 권장 (CDN 실패 위험 최소화)
- 캐싱 전략: Next.js `unstable_cache` 적용 (별도 Redis 등 외부 캐시 스토어 없이 서버 메모리 캐시 활용)
- Notion 쿼리: Phase 1의 `databases.query` 방식으로 `notion-invoice.ts`도 통일 (코드 일관성)

### 검토 중인 기술 (결정 필요 항목)

- **관리자 인증**: 현재 구현 범위 외. 추후 `next-auth` (GitHub/Google OAuth) 또는 `clerk` 중 선택 필요
- **PDF 폰트 제공 방식**: CDN(`fonts.gstatic.com`) vs 로컬 파일(`/public/fonts/NotoSansKR.ttf`) — 서버 환경에서 외부 URL 접근 가능 여부 사전 확인 후 결정
- **목록 실시간 갱신**: 현재 서버 컴포넌트 방식으로 페이지 새로고침 필요. SWR 또는 `router.refresh()`로 자동 갱신 추가 여부 검토

---

## 미결 사항 (Open Questions)

1. **관리자 인증 범위**: 현재 `/admin` 경로는 인증 없이 접근 가능하게 설계. 프로덕션 배포 전에 최소한의 접근 제한(환경 변수 기반 패스워드, Vercel Preview 보호 등)이 필요한지 결정 필요

2. **PDF 폰트 파일 용량**: Noto Sans KR 폰트 전체(Regular + Bold)는 약 8~16MB. `/public/fonts/`에 포함 시 빌드 결과물 크기 증가. 서브셋 폰트(한글 범위만) 사용 여부 결정 필요

3. **Items DB 스키마 확정**: Phase 4의 F021 구현 전에 Notion Items DB의 정확한 프로퍼티명(단가, 수량, 항목명 필드명)을 사전 확인해야 함. 현재 `notion-invoice.ts`에서 `relation` 타입 `itemIds`로 ID만 파싱 중 — Items DB 실제 프로퍼티명에 따라 파서 수정 필요

4. **캐시 무효화 전략**: `unstable_cache`의 TTL 만료 전에 Notion DB 데이터가 변경된 경우 즉시 반영이 필요한지 결정 필요. 즉시 반영이 필요하면 on-demand revalidation (`revalidateTag`) API 라우트 추가 구현 검토

5. **페이지네이션 UX**: 커서 기반 페이지네이션에서 "이전 페이지"로 돌아가는 기능이 필요한지 결정 필요. Notion API는 backward cursor를 공식 지원하지 않으므로 cursor 히스토리 관리가 필요할 수 있음

---

## 변경 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| 2.0 | 2026-07-01 | 고도화 로드맵 최초 작성. MVP(v1.4) 완료 기반으로 Phase 1~5 설계. 관리자 레이아웃(F010~F013), 링크 복사(F014~F015), 다크 모드(F016), 기술 부채 해소(F017~F021) 포함 |
| 2.1 | 2026-07-02 | Phase 1 구현 완료. `app/(site)` route group 분리로 `/admin` 독립 루트 레이아웃 구성, `getInvoiceList()` 커서 페이지네이션, 관리자 사이드바/목록 테이블 구현 및 Playwright 검증. 10건 초과 페이지네이션·빈 목록 Empty State는 실데이터 부족으로 미검증 |
| 2.2 | 2026-07-06 | Phase 2·3 구현 완료. `CopyLinkButton` 컴포넌트로 링크 복사(Clipboard API + `execCommand` 폴백) 구현, 관리자 사이드바 데스크톱/모바일에 `ThemeToggle` 통합. 견적서 뷰어는 기존 `SiteHeader`의 토글을 그대로 활용(중복 배치 불필요). `npm run lint`/`npm run build` 통과, Playwright MCP로 링크 복사·다크 모드 전환·라이트/다크 새로고침 유지·모바일 Sheet 렌더링 검증 완료 |
