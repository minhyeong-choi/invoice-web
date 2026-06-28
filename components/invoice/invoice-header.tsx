import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { InvoiceStatus } from "@/components/invoice/invoice-status"
import { ISSUER_NAME, ISSUER_CONTACT } from "@/lib/constants"
import type { Invoice } from "@/lib/notion-invoice"

interface InvoiceHeaderProps {
  invoice: Invoice
}

// ISO 날짜 문자열을 한국어 형식으로 변환하는 헬퍼 (예: 2026년 6월 25일)
function formatDate(isoDate: string): string {
  if (!isoDate) return "-"
  return new Date(isoDate).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

// 견적서 헤더: 인보이스 번호/상태 + 발행자/수신자 2컬럼 + 날짜 메타 그리드
export function InvoiceHeader({ invoice }: InvoiceHeaderProps) {
  return (
    <div className="space-y-6">
      {/* ── 인보이스 번호 및 상태 배지 영역 ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {invoice.invoiceNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">견적서</p>
        </div>
        {/* 상태 배지: 큰 크기로 상단에 강조 표시 */}
        <InvoiceStatus status={invoice.status} size="lg" />
      </div>

      <Separator />

      {/* ── 발행자 / 수신자 2컬럼 카드 (모바일: 1컬럼, sm 이상: 2컬럼) ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* 발행자 정보 카드 */}
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              발행자
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <p className="font-semibold text-foreground">{ISSUER_NAME}</p>
            <p className="text-sm text-muted-foreground break-all">
              {ISSUER_CONTACT}
            </p>
          </CardContent>
        </Card>

        {/* 수신자 정보 카드 */}
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              수신자
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <p className="font-semibold text-foreground">
              {invoice.clientName || "-"}
            </p>
            <p className="text-sm text-muted-foreground break-all">
              {invoice.clientEmail || "-"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── 날짜 및 결제 정보 4컬럼 메타 그리드 ── */}
      {/* 모바일: 2컬럼, sm 이상: 4컬럼 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-lg border border-border bg-muted/30 p-4 text-sm sm:grid-cols-4 dark:bg-muted/10">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            발행일
          </p>
          <p className="font-medium text-foreground">
            {formatDate(invoice.issueDate)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            마감일
          </p>
          <p className="font-medium text-foreground">
            {formatDate(invoice.dueDate)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            통화
          </p>
          <p className="font-medium text-foreground">{invoice.currency}</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            결제 상태
          </p>
          <p
            className={
              invoice.isPaid
                ? "font-medium text-green-600 dark:text-green-400"
                : "font-medium text-muted-foreground"
            }
          >
            {invoice.isPaid ? "완료" : "미완료"}
          </p>
        </div>
      </div>
    </div>
  )
}
