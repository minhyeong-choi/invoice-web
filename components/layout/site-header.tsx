import Link from "next/link"
import { SITE_NAME } from "@/lib/constants"
import { NavLinks } from "@/components/layout/nav-links"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/layout/mobile-nav"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        {/* 로고 */}
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight hover:opacity-80 transition-opacity"
        >
          {SITE_NAME}
        </Link>

        {/* 데스크톱 네비게이션 */}
        <div className="hidden md:flex">
          <NavLinks />
        </div>

        {/* 우측 액션: 테마 토글은 모바일/데스크톱 모두 표시 */}
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
