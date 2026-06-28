import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "이용약관",
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">이용약관</h1>
        <p className="text-muted-foreground">최종 수정일: 2026년 1월 1일</p>
      </div>

      <div className="flex flex-col gap-8 text-sm leading-relaxed">
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">제1조 (목적)</h2>
          <p className="text-muted-foreground">
            본 약관은 NextStarter(이하 &quot;서비스&quot;)의 이용 조건 및 절차,
            이용자와 서비스 제공자의 권리·의무 및 책임사항을 규정함을
            목적으로 합니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">제2조 (서비스의 제공)</h2>
          <p className="text-muted-foreground">
            서비스는 Next.js 기반 웹 스타터킷을 제공하며, 서비스의 내용은
            사전 고지 없이 변경될 수 있습니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">제3조 (이용자의 의무)</h2>
          <p className="text-muted-foreground">
            이용자는 관계 법령, 본 약관의 규정, 이용 안내 및 서비스와 관련하여
            공지한 주의사항을 준수하여야 합니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">제4조 (면책조항)</h2>
          <p className="text-muted-foreground">
            서비스는 천재지변, 전쟁, 기타 불가항력적인 사유로 서비스를 제공할
            수 없는 경우 책임이 면제됩니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">제5조 (문의)</h2>
          <p className="text-muted-foreground">
            이용약관에 관한 문의사항은 아래 이메일로 연락해 주세요.
          </p>
          <p className="font-medium">support@nextstarter.dev</p>
        </section>
      </div>

      <div className="mt-12">
        <Button variant="outline" asChild>
          <Link href="/">홈으로 돌아가기</Link>
        </Button>
      </div>
    </div>
  )
}
