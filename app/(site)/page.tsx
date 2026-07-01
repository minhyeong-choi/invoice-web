import Link from "next/link"
import { FileText, ArrowRight, Clipboard, Download, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants"

// 사용 방법 3단계 데이터
const HOW_IT_WORKS = [
  {
    step: "1",
    icon: Clipboard,
    title: "Notion에 견적서 입력",
    description:
      "Notion 데이터베이스에 견적서 정보를 입력하고 인보이스 번호를 복사합니다.",
  },
  {
    step: "2",
    icon: FileText,
    title: "링크 공유",
    description:
      "생성된 고유 URL을 클라이언트에게 공유합니다. 별도 계정 없이 바로 열람 가능합니다.",
  },
  {
    step: "3",
    icon: Download,
    title: "PDF 저장",
    description:
      "클라이언트가 견적서를 확인하고 PDF 다운로드 버튼으로 문서를 저장합니다.",
  },
] as const

// URL 형식 예시 데이터
const URL_EXAMPLES = [
  "/invoice/INV-0001",
  "/invoice/INV-0002",
  "/invoice/QUOTE-2026-001",
] as const

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl px-4">
      {/* ── Hero 섹션 ── */}
      <section
        aria-labelledby="hero-heading"
        className="flex flex-col items-center gap-6 py-20 text-center sm:py-28"
      >
        {/* 서비스 레이블 배지 */}
        <Badge
          variant="secondary"
          className="rounded-full px-4 py-1 text-xs font-medium"
        >
          Notion 연동 견적서 서비스
        </Badge>

        {/* 메인 타이틀 */}
        <h1
          id="hero-heading"
          className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
        >
          {SITE_NAME}
        </h1>

        {/* 서비스 설명 */}
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {SITE_DESCRIPTION}
        </p>

        {/* URL 형식 안내 */}
        <div className="w-full max-w-md space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            견적서 URL 형식
          </p>
          <div className="overflow-hidden rounded-xl border border-border bg-muted/50 dark:bg-muted/20">
            {/* 대표 URL 예시 */}
            <code className="block px-6 py-3 font-mono text-sm text-foreground">
              /invoice/<span className="text-primary font-semibold">INV-0001</span>
            </code>
          </div>
          <p className="text-xs text-muted-foreground">
            인보이스 번호를 URL 끝에 입력하면 해당 견적서가 열립니다
          </p>
        </div>

        {/* CTA 버튼 */}
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="min-w-40">
            <Link href="/invoice/INV-0001">
              예시 견적서 보기
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="min-w-40">
            <a
              href="https://www.notion.so"
              target="_blank"
              rel="noopener noreferrer"
            >
              Notion 열기
              <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>

      <Separator />

      {/* ── 사용 방법 섹션 ── */}
      <section
        aria-labelledby="how-it-works-heading"
        className="py-16"
      >
        {/* 섹션 제목 */}
        <div className="mb-10 text-center">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            사용 방법
          </h2>
          <p className="mt-2 text-muted-foreground">
            3단계로 견적서를 고객에게 전달하세요
          </p>
        </div>

        {/* 3단계 카드 그리드 (모바일: 1컬럼, sm 이상: 3컬럼) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon
            return (
              <Card
                key={item.step}
                className="transition-shadow duration-200 hover:shadow-md"
              >
                <CardHeader className="pb-2">
                  {/* 단계 번호 원형 배지 */}
                  <div
                    className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
                    aria-label={`${item.step}단계`}
                  >
                    {item.step}
                  </div>
                  {/* 아이콘 + 제목 */}
                  <div className="flex items-center gap-2">
                    <Icon
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      <Separator />

      {/* ── 견적서 직접 열기 섹션 ── */}
      <section
        aria-labelledby="open-invoice-heading"
        className="flex flex-col items-center gap-8 py-20 text-center"
      >
        <div className="space-y-2">
          <h2
            id="open-invoice-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            견적서 바로 열기
          </h2>
          <p className="max-w-md text-muted-foreground">
            발행자에게 받은 인보이스 번호로 URL을 직접 입력하거나,
            아래 예시 링크를 통해 형식을 확인하세요.
          </p>
        </div>

        {/* URL 예시 목록 */}
        <div className="w-full max-w-sm space-y-2">
          {URL_EXAMPLES.map((url) => (
            <Link
              key={url}
              href={url}
              className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground transition-colors hover:bg-muted/60 dark:bg-muted/10 dark:hover:bg-muted/30"
            >
              <span>{url}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          ))}
        </div>

        {/* 안내 텍스트 */}
        <p className="text-xs text-muted-foreground">
          실제 견적서는 발행자가 공유한 URL로 접근하세요
        </p>
      </section>
    </div>
  )
}
