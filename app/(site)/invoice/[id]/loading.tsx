import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

// 견적서 페이지 로딩 중 표시하는 스켈레톤 UI
// 실제 InvoicePage의 레이아웃 구조와 1:1 대응
export default function InvoiceLoading() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 space-y-8">

      {/* ── 상단 PDF 버튼 영역 스켈레톤 ── */}
      <div className="flex justify-end">
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>

      {/* ── 헤더 영역 스켈레톤 ── */}
      <div className="space-y-6">
        {/* 인보이스 번호 + 상태 배지 */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-4 w-14" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        <Separator />

        {/* 발행자/수신자 카드 2컬럼 스켈레톤 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* 발행자 카드 */}
          <div className="rounded-xl border border-border p-4 space-y-3">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-36" />
          </div>
          {/* 수신자 카드 */}
          <div className="rounded-xl border border-border p-4 space-y-3">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>

        {/* 날짜/통화/결제 상태 4컬럼 그리드 스켈레톤 */}
        <div className="rounded-lg border border-border bg-muted/30 p-4 dark:bg-muted/10">
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Separator />

      {/* ── 서비스 항목 테이블 스켈레톤 ── */}
      <div className="space-y-3">
        {/* 섹션 제목 */}
        <Skeleton className="h-4 w-20" />
        {/* 테이블 컨테이너 */}
        <div className="overflow-hidden rounded-xl border border-border">
          {/* 테이블 헤더 행: 실제 레이아웃과 동일하게 # 열 + 서비스 항목 열 2컬럼 */}
          <div className="flex items-center gap-4 border-b border-border bg-muted/40 px-4 py-3 dark:bg-muted/20">
            {/* # 열 헤더 (w-14 고정) */}
            <Skeleton className="h-3 w-6 shrink-0" />
            {/* 서비스 항목 열 헤더 */}
            <Skeleton className="h-3 w-20" />
          </div>
          {/* 테이블 바디 행 3개 */}
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border px-4 py-3 last:border-0"
            >
              {/* 순번 셀 (# 열) */}
              <Skeleton className="h-4 w-6 shrink-0" />
              {/* 서비스 항목 내용 셀 */}
              <Skeleton className="h-4 w-full max-w-xs" />
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* ── 금액 요약 스켈레톤 ── */}
      <div className="ml-auto w-full max-w-sm space-y-3">
        {/* 공급가액 행 */}
        <div className="flex justify-between gap-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>
        {/* 부가세 행 */}
        <div className="flex justify-between gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>

        <Separator />

        {/* 합계금액 행 (강조) */}
        <div className="rounded-lg bg-muted/40 px-3 py-2.5 dark:bg-muted/20">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-28" />
          </div>
        </div>
      </div>
    </div>
  )
}
