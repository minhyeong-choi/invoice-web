import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import { getNotionDatabaseId } from "@/lib/notion"
import { parsePageToInvoice, type Invoice } from "@/lib/notion-invoice"

// 관리자 목록 테이블에 필요한 견적서 요약 정보
export type InvoiceListItem = Pick<
  Invoice,
  | "id"
  | "invoiceNumber"
  | "clientName"
  | "totalAmount"
  | "currency"
  | "status"
  | "issueDate"
  | "dueDate"
>

export interface GetInvoiceListParams {
  cursor?: string
  pageSize?: number
}

export interface InvoiceListResult {
  items: InvoiceListItem[]
  nextCursor: string | null
  hasMore: boolean
}

// Invoice 전체를 파싱한 뒤 목록 테이블에 필요한 필드만 선택
function toListItem(invoice: Invoice): InvoiceListItem {
  const {
    id,
    invoiceNumber,
    clientName,
    totalAmount,
    currency,
    status,
    issueDate,
    dueDate,
  } = invoice
  return { id, invoiceNumber, clientName, totalAmount, currency, status, issueDate, dueDate }
}

/**
 * Notion DB의 견적서 목록을 발행일 내림차순으로 커서 페이지네이션 조회합니다.
 * lib/notion-invoice.ts의 fetchInvoiceById와 동일하게 REST API를 직접 호출합니다.
 * (@notionhq/client v5의 dataSources.query는 일반 데이터베이스를 지원하지 않음)
 */
export async function getInvoiceList({
  cursor,
  pageSize = 10,
}: GetInvoiceListParams = {}): Promise<InvoiceListResult> {
  const apiKey = process.env.NOTION_API_KEY
  if (!apiKey) throw new Error("NOTION_API_KEY 환경 변수가 설정되지 않았습니다.")

  const databaseId = getNotionDatabaseId()

  const response = await fetch(
    `https://api.notion.com/v1/databases/${databaseId}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        page_size: pageSize,
        ...(cursor ? { start_cursor: cursor } : {}),
        sorts: [{ property: "발행일", direction: "descending" }],
      }),
      cache: "no-store",
    }
  )

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(
      `Notion API 오류 ${response.status}: ${(err as { message?: string }).message ?? "알 수 없는 오류"}`
    )
  }

  const data = (await response.json()) as {
    results: PageObjectResponse[]
    next_cursor: string | null
    has_more: boolean
  }

  return {
    items: data.results.map((page) => toListItem(parsePageToInvoice(page))),
    nextCursor: data.next_cursor,
    hasMore: data.has_more,
  }
}
