import Link from "next/link"
import { SITE_NAME, FOOTER_LINKS } from "@/lib/constants"
import { Separator } from "@/components/ui/separator"

// FOOTER_LINKS의 키에 맞는 한국어 섹션 레이블 — lib/constants.ts의 키와 반드시 동기화
const FOOTER_SECTION_LABELS: Record<keyof typeof FOOTER_LINKS, string> = {
  legal: "법적 고지",
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          {/* 브랜드 */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold">{SITE_NAME}</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Next.js 16 + React 19 + TailwindCSS 4 + ShadcnUI 기반 범용 웹
              스타터킷
            </p>
          </div>

          {/* 링크 그룹 */}
          <div className="flex gap-12">
            {(Object.keys(FOOTER_LINKS) as Array<keyof typeof FOOTER_LINKS>).map((key) => (
              <div key={key} className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {FOOTER_SECTION_LABELS[key]}
                </p>
                {FOOTER_LINKS[key].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-6" />

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
