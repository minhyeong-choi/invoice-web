"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileText, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/theme-toggle"
import { SITE_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/admin/invoices", label: "견적서 목록", icon: FileText },
] satisfies { href: string; label: string; icon: typeof FileText }[]

function AdminNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname?.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

export function AdminSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* 데스크톱 고정 사이드바 */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-sidebar-border md:bg-sidebar md:text-sidebar-foreground">
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <Link href="/admin/invoices" className="text-sm font-semibold tracking-tight">
            {SITE_NAME} 관리자
          </Link>
        </div>
        <div className="flex-1 p-3">
          <AdminNavLinks />
        </div>
        <div className="flex items-center justify-between border-t border-sidebar-border p-3">
          <span className="text-sm text-sidebar-foreground/80">테마</span>
          <ThemeToggle />
        </div>
      </aside>

      {/* 모바일 상단 바 + Sheet */}
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 text-sidebar-foreground md:hidden">
        <span className="text-sm font-semibold tracking-tight">{SITE_NAME} 관리자</span>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="메뉴 열기">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64">
            <SheetHeader>
              <SheetTitle className="text-left">{SITE_NAME} 관리자</SheetTitle>
            </SheetHeader>
            <div className="mt-6 px-3">
              <AdminNavLinks onNavigate={() => setOpen(false)} />
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-sidebar-border px-3 pt-4">
              <span className="text-sm text-sidebar-foreground/80">테마</span>
              <ThemeToggle />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
