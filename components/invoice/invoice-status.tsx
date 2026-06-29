import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Invoice } from "@/lib/notion-invoice"

// 상태별 배지 스타일 및 레이블 매핑
// 실제 DB 옵션: 대기(To-do) / 거절(In progress) / 승인(Complete)
const STATUS_CONFIG: Record<
  Invoice["status"],
  { className: string; label: string }
> = {
  대기: {
    // 검토 대기 중 — 회색 계열 (To-do)
    className: cn(
      "border border-gray-300 bg-gray-100 text-gray-700",
      "dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
    ),
    label: "대기",
  },
  거절: {
    // 거절됨 — 빨간색 계열 (In progress → 반려 처리)
    className: cn(
      "border border-red-300 bg-red-100 text-red-700",
      "dark:border-red-700 dark:bg-red-900/60 dark:text-red-300"
    ),
    label: "거절",
  },
  승인: {
    // 승인 완료 — 초록색 계열 (Complete)
    className: cn(
      "border border-green-300 bg-green-100 text-green-700",
      "dark:border-green-700 dark:bg-green-900/60 dark:text-green-300"
    ),
    label: "승인",
  },
}

interface InvoiceStatusProps {
  status: Invoice["status"]
  /** 배지 크기 — 기본값 'default', 헤더에서는 'lg' 사용 */
  size?: "default" | "lg"
}

// 견적서 상태를 색상 배지로 표시하는 컴포넌트
export function InvoiceStatus({ status, size = "default" }: InvoiceStatusProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG["대기"]

  return (
    <Badge
      variant="outline"
      className={cn(
        // 기본 스타일 재정의: 더 넉넉한 패딩과 가독성 있는 크기
        "rounded-full font-medium tracking-wide",
        size === "lg" && "h-auto px-3 py-1 text-xs",
        config.className
      )}
    >
      {config.label}
    </Badge>
  )
}
