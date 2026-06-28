"use client"

import { useState } from "react"
import { Loader2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface InvoicePdfButtonProps {
  invoiceId: string      // Notion 페이지 ID (API 호출에 사용)
  invoiceNumber: string  // 다운로드 파일명에 사용 (예: INV-0001.pdf)
}

// PDF 다운로드 버튼 — 클라이언트 컴포넌트
// 인쇄 시 print:hidden으로 숨겨짐 (인쇄본에는 버튼 불필요)
export function InvoicePdfButton({
  invoiceId,
  invoiceNumber,
}: InvoicePdfButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleDownload() {
    setIsLoading(true)

    try {
      // TODO: PDF 생성 API 연동 (/api/invoice/[id]/pdf)
      const response = await fetch(`/api/invoice/${invoiceId}/pdf`)

      if (!response.ok) {
        throw new Error(`PDF 생성 실패: ${response.status}`)
      }

      // Blob으로 변환 후 브라우저 다운로드 API 사용
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = `${invoiceNumber}.pdf`
      document.body.appendChild(anchor)
      anchor.click()

      // 메모리 해제
      document.body.removeChild(anchor)
      URL.revokeObjectURL(url)

      toast.success("PDF가 다운로드되었습니다.")
    } catch (error) {
      console.error("PDF 다운로드 오류:", error)
      toast.error("PDF 다운로드에 실패했습니다. 잠시 후 다시 시도해주세요.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    // print:hidden — 인쇄 시 이 버튼은 출력되지 않음
    <Button
      onClick={handleDownload}
      disabled={isLoading}
      size="sm"
      className="print:hidden gap-2"
      aria-label={isLoading ? "PDF 생성 중입니다" : "PDF 다운로드"}
    >
      {isLoading ? (
        <>
          {/* Loader2: 회전 애니메이션 스피너 */}
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>PDF 생성 중...</span>
        </>
      ) : (
        <>
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>PDF 다운로드</span>
        </>
      )}
    </Button>
  )
}
