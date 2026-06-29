import path from "path"
import { NextRequest, NextResponse } from "next/server"
import * as ReactPDF from "@react-pdf/renderer"
import { createElement } from "react"
import type { ReactElement } from "react"
import { getInvoiceById, fetchInvoiceItems } from "@/lib/notion-invoice"
import type { InvoiceItem } from "@/lib/notion-invoice"
import { formatCurrency } from "@/lib/format-currency"
import { ISSUER_NAME, ISSUER_CONTACT } from "@/lib/constants"
import type { Invoice } from "@/lib/notion-invoice"

// react-pdf renderer에서 필요한 요소 추출
const { renderToBuffer, Document, Page, Text, View, StyleSheet, Font } =
  ReactPDF

// 한국어 폰트 등록 — public/fonts 디렉토리의 Noto Sans KR OTF 파일 사용
// @react-pdf/renderer는 기본 Helvetica가 한국어를 지원하지 않으므로 반드시 등록 필요
Font.register({
  family: "NotoSansKR",
  fonts: [
    {
      src: path.join(process.cwd(), "public/fonts/NotoSansKR-Regular.otf"),
      fontWeight: "normal",
    },
    {
      src: path.join(process.cwd(), "public/fonts/NotoSansKR-Bold.otf"),
      fontWeight: "bold",
    },
  ],
})

// Next.js 16: route params는 Promise 타입
interface RouteContext {
  params: Promise<{ id: string }>
}

// PDF 스타일 정의 — NotoSansKR로 한국어 지원
const styles = StyleSheet.create({
  page: {
    fontFamily: "NotoSansKR",
    fontWeight: "normal",
    fontSize: 11,
    padding: 40,
    color: "#111",
  },
  // 헤더 영역
  header: {
    marginBottom: 32,
    borderBottom: "1 solid #e5e7eb",
    paddingBottom: 16,
  },
  invoiceNumber: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: "#6b7280",
  },
  // 발행자/수신자 2컬럼
  row: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 24,
  },
  col: {
    flex: 1,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
  },
  colLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  colValue: {
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 2,
  },
  colSubValue: {
    fontSize: 10,
    color: "#6b7280",
  },
  // 날짜 정보 행
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 28,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 8,
    color: "#9ca3af",
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 10,
    fontWeight: "bold",
  },
  // 섹션 제목
  sectionTitle: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  // 테이블
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    padding: "6 8",
    borderRadius: 4,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: "row",
    padding: "6 8",
    borderBottom: "1 solid #f3f4f6",
  },
  tableIndexCell: {
    width: 24,
    color: "#9ca3af",
    fontSize: 9,
  },
  tableItemCell: {
    flex: 1,
    fontSize: 10,
  },
  tableNumCell: {
    width: 80,
    textAlign: "right",
    fontSize: 9,
    color: "#374151",
  },
  tableQtyCell: {
    width: 36,
    textAlign: "center",
    fontSize: 9,
    color: "#374151",
  },
  tableAmountCell: {
    width: 90,
    textAlign: "right",
    fontSize: 9,
    fontWeight: "bold",
    color: "#111",
  },
  tableHeaderText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#6b7280",
  },
  // 구분선
  separator: {
    borderBottom: "1 solid #e5e7eb",
    marginVertical: 16,
  },
  // 금액 요약
  summaryContainer: {
    alignItems: "flex-end",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 220,
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 10,
    color: "#6b7280",
  },
  summaryValue: {
    fontSize: 10,
    fontWeight: "bold",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 220,
    marginTop: 6,
    paddingTop: 8,
    borderTop: "1 solid #e5e7eb",
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "bold",
  },
  totalValue: {
    fontSize: 12,
    fontWeight: "bold",
  },
  // 상태 배지
  statusBadge: {
    fontSize: 9,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
})

// 날짜 포맷 헬퍼 (PDF 전용)
function formatDateForPdf(isoDate: string): string {
  if (!isoDate) return "-"
  const d = new Date(isoDate)
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`
}

/**
 * 견적서 데이터를 받아 React PDF DocumentProps 요소를 생성합니다.
 * renderToBuffer는 ReactElement<DocumentProps>를 요구하므로
 * Document를 createElement로 직접 생성하여 반환합니다.
 */
function buildInvoicePdfElement(
  invoice: Invoice,
  items: InvoiceItem[]
): ReactElement<ReactPDF.DocumentProps> {
  const taxRateLabel = `부가세 (${Math.round(invoice.taxRate * 100)}%)`

  return createElement(
    Document,
    { title: invoice.invoiceNumber },
    createElement(
      Page,
      { size: "A4", style: styles.page },

      // 헤더: 인보이스 번호 + 상태 배지
      createElement(
        View,
        { style: styles.header },
        createElement(
          View,
          { style: styles.headerTopRow },
          createElement(
            View,
            null,
            createElement(
              Text,
              { style: styles.invoiceNumber },
              invoice.invoiceNumber
            ),
            createElement(Text, { style: styles.subtitle }, "견적서")
          ),
          createElement(Text, { style: styles.statusBadge }, invoice.status)
        )
      ),

      // 발행자 / 수신자 2컬럼 — ISSUER_NAME, ISSUER_CONTACT는 환경 변수로 커스터마이징 가능
      createElement(
        View,
        { style: styles.row },
        createElement(
          View,
          { style: styles.col },
          createElement(Text, { style: styles.colLabel }, "발행자"),
          createElement(Text, { style: styles.colValue }, ISSUER_NAME),
          createElement(Text, { style: styles.colSubValue }, ISSUER_CONTACT)
        ),
        createElement(
          View,
          { style: styles.col },
          createElement(Text, { style: styles.colLabel }, "수신자"),
          createElement(
            Text,
            { style: styles.colValue },
            invoice.clientName || "-"
          ),
          createElement(
            Text,
            { style: styles.colSubValue },
            invoice.clientEmail || "-"
          )
        )
      ),

      // 날짜 및 메타 정보 (4컬럼)
      createElement(
        View,
        { style: styles.metaRow },
        createElement(
          View,
          { style: styles.metaItem },
          createElement(Text, { style: styles.metaLabel }, "발행일"),
          createElement(
            Text,
            { style: styles.metaValue },
            formatDateForPdf(invoice.issueDate)
          )
        ),
        createElement(
          View,
          { style: styles.metaItem },
          createElement(Text, { style: styles.metaLabel }, "마감일"),
          createElement(
            Text,
            { style: styles.metaValue },
            formatDateForPdf(invoice.dueDate)
          )
        ),
        createElement(
          View,
          { style: styles.metaItem },
          createElement(Text, { style: styles.metaLabel }, "통화"),
          createElement(Text, { style: styles.metaValue }, invoice.currency)
        ),
        createElement(
          View,
          { style: styles.metaItem },
          createElement(Text, { style: styles.metaLabel }, "결제 상태"),
          createElement(
            Text,
            { style: styles.metaValue },
            invoice.isPaid ? "완료" : "미완료"
          )
        )
      ),

      // 서비스 항목 테이블 (항목명 / 단가 / 수량 / 금액)
      createElement(Text, { style: styles.sectionTitle }, "서비스 항목"),
      createElement(
        View,
        { style: styles.tableHeader },
        createElement(Text, { style: [styles.tableHeaderText, styles.tableIndexCell] }, "#"),
        createElement(Text, { style: [styles.tableHeaderText, styles.tableItemCell] }, "항목명"),
        createElement(Text, { style: [styles.tableHeaderText, styles.tableNumCell] }, "단가"),
        createElement(Text, { style: [styles.tableHeaderText, styles.tableQtyCell] }, "수량"),
        createElement(Text, { style: [styles.tableHeaderText, styles.tableAmountCell] }, "금액")
      ),
      ...(items.length > 0 ? items : []).map((item, index) =>
        createElement(
          View,
          { key: item.id, style: styles.tableRow },
          createElement(Text, { style: styles.tableIndexCell }, String(index + 1)),
          createElement(Text, { style: styles.tableItemCell }, item.name),
          createElement(Text, { style: styles.tableNumCell }, formatCurrency(item.unitPrice, invoice.currency)),
          createElement(Text, { style: styles.tableQtyCell }, String(item.quantity)),
          createElement(Text, { style: styles.tableAmountCell }, formatCurrency(item.amount, invoice.currency))
        )
      ),

      // 구분선
      createElement(View, { style: styles.separator }),

      // 금액 요약 (공급가액 / 부가세 / 합계)
      createElement(
        View,
        { style: styles.summaryContainer },
        createElement(
          View,
          { style: styles.summaryRow },
          createElement(Text, { style: styles.summaryLabel }, "공급가액"),
          createElement(
            Text,
            { style: styles.summaryValue },
            formatCurrency(invoice.subtotal, invoice.currency)
          )
        ),
        createElement(
          View,
          { style: styles.summaryRow },
          createElement(Text, { style: styles.summaryLabel }, taxRateLabel),
          createElement(
            Text,
            { style: styles.summaryValue },
            formatCurrency(invoice.taxAmount, invoice.currency)
          )
        ),
        createElement(
          View,
          { style: styles.totalRow },
          createElement(Text, { style: styles.totalLabel }, "합계금액"),
          createElement(
            Text,
            { style: styles.totalValue },
            formatCurrency(invoice.totalAmount, invoice.currency)
          )
        )
      )
    )
  )
}

// PDF 생성 API 라우트
export async function GET(
  _request: NextRequest,
  { params }: RouteContext
): Promise<NextResponse> {
  // Next.js 16: params를 await로 언래핑
  const { id } = await params

  const invoice = await getInvoiceById(id)

  if (!invoice) {
    return NextResponse.json(
      { error: "견적서를 찾을 수 없습니다." },
      { status: 404 }
    )
  }

  const items = await fetchInvoiceItems(invoice.itemIds)

  try {
    const pdfBuffer = await renderToBuffer(buildInvoicePdfElement(invoice, items))

    // Buffer → Uint8Array 변환 (NextResponse BodyInit 요구사항)
    const uint8Array = new Uint8Array(pdfBuffer)

    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("PDF 렌더링 오류:", error)
    return NextResponse.json(
      { error: "PDF 생성 중 오류가 발생했습니다." },
      { status: 500 }
    )
  }
}
