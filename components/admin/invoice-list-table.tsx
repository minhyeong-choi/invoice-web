"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ExternalLink } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { InvoiceStatus } from "@/components/invoice/invoice-status"
import { CopyLinkButton } from "@/components/admin/copy-link-button"
import { formatCurrency } from "@/lib/format-currency"
import type { InvoiceListItem } from "@/lib/notion-invoice-list"

interface InvoiceListTableProps {
  items: InvoiceListItem[]
  nextCursor: string | null
  hasMore: boolean
}

// ISO 날짜 문자열을 표 형식에 맞는 짧은 형식으로 변환 (예: 2026.06.25)
function formatDate(isoDate: string): string {
  if (!isoDate) return "-"
  return new Date(isoDate).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export function InvoiceListTable({ items, nextCursor, hasMore }: InvoiceListTableProps) {
  const router = useRouter()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border py-24 text-center">
        <p className="text-sm text-muted-foreground">등록된 견적서가 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>인보이스 번호</TableHead>
              <TableHead>클라이언트명</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>합계금액</TableHead>
              <TableHead>발행일</TableHead>
              <TableHead>마감일</TableHead>
              <TableHead className="text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow
                key={item.id}
                className="cursor-pointer"
                onClick={() =>
                  window.open(`/invoice/${item.invoiceNumber}`, "_blank", "noopener,noreferrer")
                }
              >
                <TableCell className="font-medium">{item.invoiceNumber}</TableCell>
                <TableCell>{item.clientName}</TableCell>
                <TableCell>
                  <InvoiceStatus status={item.status} />
                </TableCell>
                <TableCell>{formatCurrency(item.totalAmount, item.currency)}</TableCell>
                <TableCell>{formatDate(item.issueDate)}</TableCell>
                <TableCell>{formatDate(item.dueDate)}</TableCell>
                <TableCell className="text-right">
                  <CopyLinkButton invoiceNumber={item.invoiceNumber} />
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    aria-label="상세 보기"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link href={`/invoice/${item.invoiceNumber}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {hasMore && nextCursor && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/invoices?cursor=${encodeURIComponent(nextCursor)}`)}
          >
            다음 페이지
          </Button>
        </div>
      )}
    </div>
  )
}
