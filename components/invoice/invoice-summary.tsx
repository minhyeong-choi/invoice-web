import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/format-currency"
import type { Invoice } from "@/lib/notion-invoice"

interface InvoiceSummaryProps {
  invoice: Invoice
}

// 금액 항목 한 줄을 렌더링하는 내부 컴포넌트
function SummaryRow({
  label,
  value,
  isBold = false,
  className,
}: {
  label: string
  value: string
  isBold?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        isBold ? "text-base font-semibold" : "text-sm",
        className
      )}
    >
      <span className={cn(isBold ? "text-foreground" : "text-muted-foreground")}>
        {label}
      </span>
      {/* tabular-nums: 숫자 너비를 고정하여 오른쪽 정렬 시 깔끔하게 표시 */}
      <span className="tabular-nums font-mono text-right">{value}</span>
    </div>
  )
}

// 견적서 금액 요약 블록 — 공급가액, 부가세, 합계 오른쪽 정렬 표시
export function InvoiceSummary({ invoice }: InvoiceSummaryProps) {
  const { subtotal, taxRate, taxAmount, totalAmount, currency } = invoice

  // 세율을 퍼센트 문자열로 변환 (예: 0.1 → "부가세 (10%)")
  const taxRateLabel = `부가세 (${Math.round(taxRate * 100)}%)`

  return (
    // 최대 너비 제한 + 오른쪽 정렬로 회계 스타일 레이아웃 구현
    <div className="ml-auto w-full max-w-sm space-y-3">
      {/* 공급가액 행 */}
      <SummaryRow
        label="공급가액"
        value={formatCurrency(subtotal, currency)}
      />
      {/* 부가세 행 */}
      <SummaryRow
        label={taxRateLabel}
        value={formatCurrency(taxAmount, currency)}
      />

      <Separator />

      {/* 합계금액 행: 시각적으로 강조 */}
      <div className="rounded-lg bg-muted/40 px-3 py-2.5 dark:bg-muted/20">
        <SummaryRow
          label="합계금액"
          value={formatCurrency(totalAmount, currency)}
          isBold
        />
      </div>
    </div>
  )
}
