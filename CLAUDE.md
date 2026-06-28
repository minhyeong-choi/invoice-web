# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 중요 경고

**이 프로젝트는 Next.js 16 (최신)을 사용합니다.** 학습 데이터의 Next.js와 API, 컨벤션, 파일 구조가 다를 수 있습니다. 코드 작성 전에 `node_modules/next/dist/docs/`의 관련 가이드를 먼저 확인하고, deprecation 경고를 반드시 준수하세요.

---

## 개발 명령어

```bash
npm run dev      # 개발 서버 시작 (Turbopack 사용, localhost:3000)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버 시작
npm run lint     # ESLint 실행
```

테스트 프레임워크는 현재 설정되어 있지 않습니다.

---

## 핵심 아키텍처

### 패키지 의존성 주의사항

**`radix-ui` v1.5 통합 패키지를 사용합니다** — 개별 `@radix-ui/react-*` 패키지가 아닙니다.

```tsx
// ✅ 올바른 import
import { Dialog, Slot } from "radix-ui"
const Comp = asChild ? Slot.Root : "button"

// ❌ 잘못된 import
import * as DialogPrimitive from "@radix-ui/react-dialog"
```

모든 Radix 프리미티브는 네임스페이스 객체로 접근합니다: `Dialog.Root`, `Dialog.Trigger`, `Tabs.Root` 등.

### TailwindCSS 4

`tailwind.config.ts`가 없습니다. 테마 설정은 `app/globals.css`의 `@theme inline` 블록에서 CSS 변수로 정의됩니다. 색상 시스템은 OKLch 기반이며, 다크 모드는 `.dark` 클래스 기반으로 `next-themes`가 관리합니다.

```css
/* globals.css */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));
@theme inline { /* CSS 변수 → Tailwind 유틸리티 매핑 */ }
```

### 앱 구조

```
app/
  layout.tsx          # 루트 레이아웃: Providers + SiteHeader + main + SiteFooter
  page.tsx            # 홈페이지
  showcase/           # 컴포넌트 쇼케이스 (탭 기반 갤러리)
    sections/         # 각 탭의 섹션 컴포넌트
  privacy/page.tsx    # 개인정보처리방침
  terms/page.tsx      # 이용약관
  error.tsx           # 클라이언트 에러 바운더리
  not-found.tsx       # 404 페이지

components/
  layout/             # SiteHeader, SiteFooter, NavLinks, MobileNav
  ui/                 # ShadcnUI 컴포넌트 (button, dialog, sheet 등 25+개)
  providers.tsx       # ThemeProvider + TooltipProvider + Toaster 통합
  theme-toggle.tsx    # 라이트/다크/시스템 전환 드롭다운

lib/
  constants.ts        # SITE_NAME, NAV_LINKS, FOOTER_LINKS, GITHUB_URL
  validations.ts      # Zod 스키마 (loginSchema, registerSchema, contactSchema)
  utils.ts            # cn() — clsx + tailwind-merge 조합
```

### 레이아웃 데이터 흐름

`lib/constants.ts`가 단일 진실 공급원(SSOT)입니다. 내비게이션 항목을 추가하거나 변경할 때 이 파일만 수정하면 `SiteHeader`와 `SiteFooter` 모두 반영됩니다.

### 폼 패턴

`react-hook-form` + `zodResolver` + `lib/validations.ts` 스키마의 조합을 표준으로 사용합니다. `app/showcase/sections/forms.tsx`가 참조 구현입니다.

```tsx
const form = useForm<ContactInput>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", subject: "", message: "" },
})
```

### UI 컴포넌트 패턴

`components/ui/`의 모든 컴포넌트는 ShadcnUI 기반이며 `data-slot` 속성으로 식별됩니다. 다이얼로그 닫기에는 반드시 `DialogClose`를, 사이드 패널 닫기에는 `SheetClose`를 사용해야 합니다. 단순 버튼만으로는 오버레이가 닫히지 않습니다.

### 환경 변수

| 변수 | 용도 | 기본값 |
|------|------|--------|
| `NEXT_PUBLIC_SITE_URL` | 사이트 URL (SEO, OG 등) | `http://localhost:3000` |
