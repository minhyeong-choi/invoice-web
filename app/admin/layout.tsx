import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Providers } from "@/components/providers"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { SITE_NAME } from "@/lib/constants"
import "../globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    template: `%s | ${SITE_NAME} 관리자`,
    default: `${SITE_NAME} 관리자`,
  },
}

// 관리자 전용 독립 루트 레이아웃 — 고객용 SiteHeader/SiteFooter를 포함하지 않음
export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>
          <div className="flex min-h-screen flex-col md:flex-row">
            <AdminSidebar />
            <main className="flex-1 p-4 md:p-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  )
}
