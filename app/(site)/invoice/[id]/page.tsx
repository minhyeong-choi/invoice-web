import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getInvoiceById, fetchInvoiceItems } from "@/lib/notion-invoice"
import { InvoiceHeader } from "@/components/invoice/invoice-header"
import { InvoiceItems } from "@/components/invoice/invoice-items"
import { InvoiceSummary } from "@/components/invoice/invoice-summary"
import { InvoicePdfButton } from "@/components/invoice/invoice-pdf-button"
import { Separator } from "@/components/ui/separator"

// Next.js 16: params는 Promise 타입
interface PageProps {
  params: Promise<{ id: string }>
}

// 동적 메타데이터 생성
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const invoice = await getInvoiceById(id)

  if (!invoice) {
    return { title: "견적서를 찾을 수 없습니다" }
  }

  return {
    title: `${invoice.invoiceNumber} — ${invoice.clientName}`,
    description: `${invoice.clientName}의 견적서 (${invoice.status})`,
  }
}

// 견적서 뷰어 페이지 — 서버 컴포넌트
export default async function InvoicePage({ params }: PageProps) {
  // Next.js 16: params를 await로 언래핑
  const { id } = await params
  const invoice = await getInvoiceById(id)

  if (!invoice) {
    notFound()
  }

  // 인보이스 relation에서 연결된 항목 DB 조회
  const items = await fetchInvoiceItems(invoice.itemIds)

  return (
    <>
      {/*
       * 인쇄 최적화 스타일:
       * - 헤더, 푸터, PDF 버튼 영역을 인쇄 시 숨김
       * - 페이지 여백 최소화
       */}
      <style>{`
        @media print {
          header, footer, nav { display: none !important; }
          .print\\:hidden { display: none !important; }
          body { margin: 0; }
          @page { margin: 1.5cm; }
        }
      `}</style>

      <div className="container max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* 상단 액션 영역: PDF 다운로드 버튼 */}
        <div className="flex justify-end print:hidden">
          <InvoicePdfButton
            invoiceNumber={invoice.invoiceNumber}
          />
        </div>

        {/* 견적서 헤더: 인보이스 번호, 상태, 발행자/수신자, 날짜 */}
        <InvoiceHeader invoice={invoice} />

        <Separator />

        {/* 서비스 항목 테이블 */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            서비스 항목
          </h2>
          <InvoiceItems items={items} currency={invoice.currency} />
        </section>

        <Separator />

        {/* 금액 요약: 공급가액, 부가세, 합계 */}
        <InvoiceSummary invoice={invoice} />
      </div>
    </>
  )
}
