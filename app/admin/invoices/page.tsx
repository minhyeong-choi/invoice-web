import type { Metadata } from "next"
import { getInvoiceList } from "@/lib/notion-invoice-list"
import { InvoiceListTable } from "@/components/admin/invoice-list-table"

export const metadata: Metadata = {
  title: "견적서 목록",
}

interface InvoicesPageProps {
  searchParams: Promise<{ cursor?: string }>
}

// 견적서 목록 서버 컴포넌트 — Notion DB를 발행일 내림차순 커서 페이지네이션으로 조회
export default async function InvoicesPage({ searchParams }: InvoicesPageProps) {
  const { cursor } = await searchParams
  const { items, nextCursor, hasMore } = await getInvoiceList({ cursor, pageSize: 10 })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">견적서 목록</h1>
        <p className="text-sm text-muted-foreground">
          Notion DB에 등록된 전체 견적서를 최신 발행 순으로 확인합니다.
        </p>
      </div>

      <InvoiceListTable items={items} nextCursor={nextCursor} hasMore={hasMore} />
    </div>
  )
}
