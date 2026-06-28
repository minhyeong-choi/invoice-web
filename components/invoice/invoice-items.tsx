import { FileX } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface InvoiceItemsProps {
  serviceItems: string[]
}

// 서비스 항목 테이블 컴포넌트 — 각 항목을 행으로 표시
export function InvoiceItems({ serviceItems }: InvoiceItemsProps) {
  // ── 빈 상태(Empty State) UI ──
  if (serviceItems.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-14 text-center"
        role="status"
        aria-label="서비스 항목 없음"
      >
        {/* 빈 상태 아이콘 */}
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
    // 테이블 컨테이너: 테두리와 둥근 모서리로 섹션 구분
    <div className="overflow-hidden rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40 dark:bg-muted/20">
            {/* 번호 열: 좁은 너비로 고정 */}
            <TableHead className="w-14 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              #
            </TableHead>
            {/* 서비스 항목 열: 나머지 공간 차지 */}
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              서비스 항목
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {serviceItems.map((item, index) => (
            <TableRow key={index} className="hover:bg-muted/30 dark:hover:bg-muted/20">
              {/* 순번: 회색으로 구분 */}
              <TableCell className="text-center text-sm text-muted-foreground">
                {index + 1}
              </TableCell>
              {/* 서비스 항목 내용 */}
              <TableCell className="py-3 font-medium text-foreground whitespace-normal">
                {item}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
