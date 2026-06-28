export const SITE_NAME = "Invoice Web"

export const SITE_DESCRIPTION =
  "Notion 데이터베이스의 견적서를 고객이 웹에서 바로 열람하고 PDF로 저장할 수 있는 서비스"

export const SITE_EMAIL = "yeom6460@naver.com"

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"

// 발행자 정보 — 환경 변수로 커스터마이징 가능 (기본값: SITE_NAME/SITE_URL)
// 프리랜서/1인 개발자가 자신의 이름·상호로 변경하려면 .env.local에 설정
export const ISSUER_NAME =
  process.env.NEXT_PUBLIC_ISSUER_NAME ?? SITE_NAME

export const ISSUER_CONTACT =
  process.env.NEXT_PUBLIC_ISSUER_CONTACT ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"

export const NAV_LINKS = [
  { href: "/", label: "홈" },
] satisfies { href: string; label: string }[]

export const FOOTER_LINKS = {
  legal: [
    { href: "/privacy", label: "개인정보처리방침" },
    { href: "/terms", label: "이용약관" },
  ],
} satisfies Record<string, { href: string; label: string }[]>

export const GITHUB_URL = "https://github.com"
