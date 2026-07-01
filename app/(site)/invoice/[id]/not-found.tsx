import Link from "next/link"
import { FileSearch, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

// 견적서를 찾을 수 없을 때 표시하는 인보이스 전용 404 페이지
export default function InvoiceNotFound() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-8 px-4 py-16 text-center"
      role="main"
      aria-labelledby="not-found-heading"
    >
      {/* 아이콘 영역 */}
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted dark:bg-muted/50">
        <FileSearch
          className="h-10 w-10 text-muted-foreground"
          aria-hidden="true"
        />
      </div>

      {/* 텍스트 영역 */}
      <div className="space-y-3">
        {/* 404 대형 텍스트 */}
        <p
          className="text-8xl font-black tracking-tighter text-muted-foreground/20 select-none sm:text-9xl"
          aria-hidden="true"
        >
          404
        </p>
        {/* 메인 제목 */}
        <h1
          id="not-found-heading"
          className="text-2xl font-semibold text-foreground"
        >
          견적서를 찾을 수 없습니다
        </h1>
        {/* 부가 설명 */}
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          요청하신 인보이스 번호가 존재하지 않거나 삭제되었습니다.
          <br />
          URL을 다시 확인하거나 발행자에게 문의해주세요.
        </p>
      </div>

      {/* 홈으로 돌아가기 버튼 */}
      <Button asChild size="lg" className="min-w-40">
        <Link href="/">
          <Home className="mr-2 h-4 w-4" aria-hidden="true" />
          홈으로 돌아가기
        </Link>
      </Button>

      {/* 안내 텍스트 */}
      <p className="text-xs text-muted-foreground">
        올바른 URL 형식:{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
          /invoice/INV-0001
        </code>
      </p>
    </div>
  )
}
