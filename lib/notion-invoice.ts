import { unstable_cache } from "next/cache"
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import { getNotionDatabaseId } from "@/lib/notion"

// 견적서 데이터 타입 정의
export interface Invoice {
  id: string // Notion 페이지 ID
  invoiceNumber: string // 인보이스 번호 (INV-XXXX)
  clientName: string // 클라이언트명
  clientEmail: string // 클라이언트 이메일
  issueDate: string // 발행일 (ISO 8601)
  dueDate: string // 마감일 (ISO 8601)
  subtotal: number // 공급가액
  taxRate: number // 세율 (0.1 = 10%)
  taxAmount: number // 부가세액 (formula: 공급가액 × 세율)
  totalAmount: number // 합계금액 (총금액 number 필드 우선, 없으면 formula 폴백)
  currency: "KRW" | "USD" | "EUR" // 통화
  // 실제 DB 상태 옵션: 대기(To-do) / 거절(In progress) / 승인(Complete)
  status: "대기" | "거절" | "승인"
  serviceItems: string[] // 서비스 항목 (multi_select)
  itemIds: string[] // 항목 relation — Items DB 페이지 ID 목록
  isPaid: boolean // 결제 확인 여부
}

// Notion 프로퍼티 원시 타입 (unknown으로 수신 후 좁히기)
type NotionProp = Record<string, unknown>

// 프로퍼티 타입 가드 헬퍼 — type 필드가 특정 값인지 확인
function hasType(prop: unknown, type: string): prop is NotionProp {
  return (
    typeof prop === "object" &&
    prop !== null &&
    "type" in prop &&
    (prop as NotionProp)["type"] === type
  )
}

// 각 Notion 프로퍼티 타입에서 값을 안전하게 추출하는 헬퍼 함수들
function extractTitle(prop: unknown): string {
  if (!hasType(prop, "title")) return ""
  const items = (prop as unknown as { title: Array<{ plain_text: string }> })
    .title
  return Array.isArray(items) ? items.map((t) => t.plain_text).join("") : ""
}

function extractRichText(prop: unknown): string {
  if (!hasType(prop, "rich_text")) return ""
  const items = (
    prop as unknown as { rich_text: Array<{ plain_text: string }> }
  ).rich_text
  return Array.isArray(items) ? items.map((t) => t.plain_text).join("") : ""
}

function extractEmail(prop: unknown): string {
  if (!hasType(prop, "email")) return ""
  const val = (prop as unknown as { email: string | null }).email
  return val ?? ""
}

function extractDate(prop: unknown): string {
  if (!hasType(prop, "date")) return ""
  const val = (prop as unknown as { date: { start: string } | null }).date
  return val?.start ?? ""
}

function extractNumber(prop: unknown): number {
  if (!hasType(prop, "number")) return 0
  const val = (prop as unknown as { number: number | null }).number
  return val ?? 0
}

function extractFormula(prop: unknown): number {
  if (!hasType(prop, "formula")) return 0
  const formula = (
    prop as unknown as { formula: { type: string; number?: number } }
  ).formula
  return formula?.type === "number" ? (formula.number ?? 0) : 0
}

function extractSelect(prop: unknown): string {
  if (!hasType(prop, "select")) return ""
  const val = (prop as unknown as { select: { name: string } | null }).select
  return val?.name ?? ""
}

// Notion status 타입 지원 (select와 별도 타입)
function extractStatus(prop: unknown): string {
  if (!hasType(prop, "status")) return ""
  const val = (prop as unknown as { status: { name: string } | null }).status
  return val?.name ?? ""
}

function extractMultiSelect(prop: unknown): string[] {
  if (!hasType(prop, "multi_select")) return []
  const items = (
    prop as unknown as { multi_select: Array<{ name: string }> }
  ).multi_select
  return Array.isArray(items) ? items.map((item) => item.name) : []
}

function extractCheckbox(prop: unknown): boolean {
  if (!hasType(prop, "checkbox")) return false
  return (prop as unknown as { checkbox: boolean }).checkbox === true
}

// relation 타입에서 연결된 페이지 ID 목록 추출
function extractRelation(prop: unknown): string[] {
  if (!hasType(prop, "relation")) return []
  const items = (prop as unknown as { relation: Array<{ id: string }> }).relation
  return Array.isArray(items) ? items.map((item) => item.id) : []
}

// Notion 페이지 객체를 Invoice 타입으로 변환
export function parsePageToInvoice(page: PageObjectResponse): Invoice {
  const props = page.properties as Record<string, unknown>

  const currency = extractSelect(props["통화"]) as Invoice["currency"]
  // 상태는 Notion status 타입 (select 폴백 포함)
  const statusRaw =
    extractStatus(props["상태"]) || extractSelect(props["상태"])
  // 실제 DB 상태 옵션: 대기 / 거절 / 승인
  const VALID_STATUSES: Invoice["status"][] = ["대기", "거절", "승인"]
  const status = VALID_STATUSES.includes(statusRaw as Invoice["status"])
    ? (statusRaw as Invoice["status"])
    : "대기"

  // 총금액(number 필드)을 우선 사용하고, 없으면 합계금액(formula) 폴백
  // — 공급가액이 비어있을 때 formula가 0을 반환하므로 총금액이 더 신뢰성 높음
  const totalFromNumber = extractNumber(props["총금액"])
  const totalFromFormula = extractFormula(props["합계금액"])
  const totalAmount = totalFromNumber > 0 ? totalFromNumber : totalFromFormula

  return {
    id: page.id,
    invoiceNumber: extractTitle(props["인보이스 번호"]),
    clientName: extractRichText(props["클라이언트명"]),
    clientEmail: extractEmail(props["클라이언트 이메일"]) || extractRichText(props["클라이언트 이메일"]),
    issueDate: extractDate(props["발행일"]),
    dueDate: extractDate(props["마감일"]),
    subtotal: extractNumber(props["공급가액"]),
    taxRate: extractNumber(props["세율"]),
    taxAmount: extractFormula(props["부가세액"]),
    totalAmount,
    currency: (["KRW", "USD", "EUR"].includes(currency)
      ? currency
      : "KRW") as Invoice["currency"],
    status,
    serviceItems: extractMultiSelect(props["서비스 항목"]),
    itemIds: extractRelation(props["항목"]),
    isPaid: extractCheckbox(props["결제 확인"] ?? props["결제 완료 여부"]),
  }
}

// 항목 DB의 개별 항목 타입
export interface InvoiceItem {
  id: string
  name: string      // 항목명 (title)
  unitPrice: number // 단가
  quantity: number  // 수량
  amount: number    // 금액 (단가 × 수량)
}

// 단일 항목 페이지를 Notion pages API로 조회
async function fetchItemPage(pageId: string, apiKey: string): Promise<InvoiceItem | null> {
  try {
    const response = await fetch(`https://api.notion.com/v1/pages/${pageId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Notion-Version": "2022-06-28",
      },
      cache: "no-store",
    })

    if (!response.ok) return null

    const page = (await response.json()) as PageObjectResponse
    const props = page.properties as Record<string, unknown>

    const unitPrice = extractNumber(props["단가"])
    const quantity = extractNumber(props["수량"])
    const amountFromFormula = extractFormula(props["금액"])
    // formula가 0이면 단가 × 수량으로 직접 계산
    const amount = amountFromFormula > 0 ? amountFromFormula : unitPrice * quantity

    return {
      id: page.id,
      name: extractTitle(props["항목명"]),
      unitPrice,
      quantity,
      amount,
    }
  } catch {
    return null
  }
}

/**
 * 인보이스 relation에서 가져온 항목 ID 목록으로 Items DB 상세를 조회합니다.
 */
export async function fetchInvoiceItems(itemIds: string[]): Promise<InvoiceItem[]> {
  const apiKey = process.env.NOTION_API_KEY
  if (!apiKey || itemIds.length === 0) return []

  const results = await Promise.all(itemIds.map((id) => fetchItemPage(id, apiKey)))
  return results.filter((item): item is InvoiceItem => item !== null)
}

/**
 * 인보이스 번호로 견적서를 조회합니다. (내부 구현)
 * @notionhq/client v5의 dataSources.query는 일반 Notion 데이터베이스를
 * 지원하지 않으므로 Notion REST API를 직접 호출합니다.
 */
async function fetchInvoiceById(id: string): Promise<Invoice | null> {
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
        filter: {
          property: "인보이스 번호",
          title: { equals: id },
        },
        page_size: 1,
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

  const data = (await response.json()) as { results: PageObjectResponse[] }
  if (data.results.length === 0) return null

  return parsePageToInvoice(data.results[0])
}

/**
 * 인보이스 번호로 견적서를 조회합니다. (캐시 적용)
 * Next.js unstable_cache를 사용하여 동일한 견적서의 반복 요청 시 Notion API 호출을 절약합니다.
 * - revalidate: 60초
 * - tags: ["invoice", `invoice-${id}`] — 특정 견적서 또는 전체 무효화 지원
 */
export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const cachedFetch = unstable_cache(
    async (invoiceId: string) => {
      try {
        return await fetchInvoiceById(invoiceId)
      } catch (error) {
        console.error("Notion 견적서 조회 중 오류 발생:", error)
        return null
      }
    },
    [`invoice-${id}`],
    {
      revalidate: 60,
      tags: ["invoice", `invoice-${id}`],
    }
  )

  return cachedFetch(id)
}
