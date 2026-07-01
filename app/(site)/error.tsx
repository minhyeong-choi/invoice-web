"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error(error)
    }
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">오류가 발생했습니다</h1>
        <p className="text-muted-foreground">
          예상치 못한 오류가 발생했습니다. 다시 시도해주세요.
          {error.digest && (
            <span className="text-xs text-muted-foreground/60 ml-1">(#{error.digest})</span>
          )}
        </p>
      </div>
      <Button onClick={reset}>다시 시도</Button>
    </div>
  )
}
