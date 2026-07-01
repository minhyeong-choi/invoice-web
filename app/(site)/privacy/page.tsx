import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "개인정보처리방침",
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">개인정보처리방침</h1>
        <p className="text-muted-foreground">최종 수정일: 2026년 1월 1일</p>
      </div>

      <div className="flex flex-col gap-8 text-sm leading-relaxed">
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">1. 수집하는 개인정보</h2>
          <p className="text-muted-foreground">
            NextStarter는 서비스 제공을 위해 다음과 같은 개인정보를 수집할 수
            있습니다: 이름, 이메일 주소, 접속 로그 및 쿠키 정보.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">2. 개인정보의 이용 목적</h2>
          <p className="text-muted-foreground">
            수집된 개인정보는 서비스 제공, 고객 지원, 서비스 개선 및 법적 의무
            이행을 위해 사용됩니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">3. 개인정보의 보유 기간</h2>
          <p className="text-muted-foreground">
            개인정보는 수집 목적 달성 후 즉시 파기하며, 관련 법령에 따라 보존이
            필요한 경우 해당 기간 동안 보관합니다.
          </p>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">4. 문의</h2>
          <p className="text-muted-foreground">
            개인정보 처리에 관한 문의사항은 아래 이메일로 연락해 주세요.
          </p>
          <p className="font-medium">privacy@nextstarter.dev</p>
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
