// 지원하는 통화 타입
type Currency = "KRW" | "USD" | "EUR"

// 통화별 Intl.NumberFormat 설정 맵
const CURRENCY_FORMATTERS: Record<Currency, Intl.NumberFormat> = {
  KRW: new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW" }),
  USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
  EUR: new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }),
}

/**
 * 금액을 통화 형식 문자열로 변환합니다.
 * @param amount - 변환할 금액 (숫자)
 * @param currency - 통화 코드 (KRW | USD | EUR)
 * @returns 통화 기호와 함께 포맷된 문자열
 */
export function formatCurrency(amount: number, currency: Currency): string {
  const formatter = CURRENCY_FORMATTERS[currency]
  return formatter.format(amount)
}
