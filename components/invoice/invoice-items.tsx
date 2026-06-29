import { FileX } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/format-currency"
import type { InvoiceItem } from "@/lib/notion-invoice"
import type { Invoice } from "@/lib/notion-invoice"

interface InvoiceItemsProps {
  items: InvoiceItem[]
  currency: Invoice["currency"]
}

export function InvoiceItems({ items, currency }: InvoiceItemsProps) {
  if (items.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-14 text-center"
        role="status"
        aria-label="서비스 항목 없음"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted dark:bg-muted/50">
          <FileX className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            등록된 서비스 항목이 없습니다
          </p>
          <p className="text-xs text-muted-foreground">
            발행자가 서비스 항목을 추가하면 여기에 표시됩니다.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40 dark:bg-muted/20">
            <TableHead className="w-14 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              #
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              항목명
            </TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              단가
            </TableHead>
            <TableHead className="w-16 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              수량
            </TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              금액
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.id} className="hover:bg-muted/30 dark:hover:bg-muted/20">
              <TableCell className="text-center text-sm text-muted-foreground">
                {index + 1}
              </TableCell>
              <TableCell className="py-3 font-medium text-foreground">
                {item.name}
              </TableCell>
              <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                {formatCurrency(item.unitPrice, currency)}
              </TableCell>
              <TableCell className="text-center text-sm text-muted-foreground">
                {item.quantity}
              </TableCell>
              <TableCell className="text-right text-sm font-semibold tabular-nums text-foreground">
                {formatCurrency(item.amount, currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
