import { Separator } from "@/components/ui/separator"

export function TypographyShowcase() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Heading 1 — 제목</h1>
        <h2 className="text-3xl font-semibold tracking-tight">Heading 2 — 부제목</h2>
        <h3 className="text-2xl font-semibold">Heading 3 — 섹션 제목</h3>
        <h4 className="text-xl font-semibold">Heading 4 — 소제목</h4>
        <h5 className="text-lg font-medium">Heading 5</h5>
        <h6 className="text-base font-medium">Heading 6</h6>
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <p className="text-base leading-7">
          기본 본문 텍스트입니다. 읽기 편한 행간과 자간으로 긴 내용도
          편안하게 읽을 수 있습니다.
        </p>
        <p className="text-sm text-muted-foreground">
          보조 텍스트 (muted-foreground) — 설명이나 캡션에 사용합니다.
        </p>
        <p className="text-xs text-muted-foreground">
          소형 텍스트 — 라벨, 메타 정보에 사용합니다.
        </p>
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <p className="font-semibold">인라인 요소</p>
        <p className="text-sm">
          <strong>Bold 텍스트</strong>, <em>Italic 텍스트</em>,{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            inline code
          </code>
          , <span className="underline">밑줄 텍스트</span>
        </p>
      </div>

      <Separator />

      <div>
        <p className="mb-2 font-semibold text-sm">blockquote</p>
        <blockquote className="border-l-2 border-border pl-4 text-muted-foreground italic">
          &ldquo;좋은 코드는 한 번 작성되지만 수백 번 읽힌다.&rdquo;
        </blockquote>
      </div>
    </div>
  )
}
