"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

export function FeedbackShowcase() {
  const [progress, setProgress] = useState(40)

  function simulateProgress() {
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          toast.success("완료되었습니다!")
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Toast 알림 */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          Toast 알림 (Sonner)
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => toast("기본 알림 메시지입니다.")}
          >
            기본
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.success("성공", { description: "작업이 완료되었습니다." })
            }
          >
            성공
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error("오류 발생", {
                description: "요청을 처리하는 중 문제가 발생했습니다.",
              })
            }
          >
            오류
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.warning("경고", { description: "저장하지 않은 내용이 있습니다." })
            }
          >
            경고
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.info("안내", { description: "새 버전이 출시되었습니다." })
            }
          >
            정보
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.loading("업로드 중...", {
                description: "파일을 업로드하고 있습니다.",
              })
            }
          >
            로딩
          </Button>
        </div>
      </div>

      <Separator />

      {/* Progress */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">Progress</p>
        <div className="flex flex-col gap-4 max-w-sm">
          <Progress value={25} />
          <Progress value={50} />
          <Progress value={75} />
          <Progress value={progress} />
          <Button size="sm" onClick={simulateProgress} className="w-fit">
            진행 시뮬레이션
          </Button>
        </div>
      </div>

      <Separator />

      {/* Skeleton */}
      <div>
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          Skeleton (로딩 플레이스홀더)
        </p>
        <div className="flex flex-col gap-6">
          {/* 카드 스켈레톤 */}
          <div className="flex flex-col gap-3 rounded-xl border p-4 max-w-sm">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>

          {/* 리스트 스켈레톤 */}
          <div className="flex flex-col gap-2 max-w-sm">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded" />
                <div className="flex flex-col gap-1 flex-1">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
